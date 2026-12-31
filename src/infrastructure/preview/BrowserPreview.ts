import type { Browser, ElementHandle, Frame, Page } from 'playwright';
import { report } from '@punyts/core';
import { BrowserUnavailableError, KeyedLock, MAX_FULL_PAGE_HEIGHT, MAX_HOLD_MS, msSince, screenQuery } from '@punyts/statenet/stateui';
import type { InteractAction, InteractResult, InteractStep, InteractStepResult, PreviewBrowser, PreviewHub, PreviewOpenResult, PreviewScreen, RenderedNode, ScreenshotOptions, ScreenshotResult, UiBuildError, UiEvent } from '@punyts/statenet/stateui';
import type { PageSource } from './SharedChromium.js';
import { DRAG_OFFSET_FORM, dragTargetOf, formatDragOffset } from '@punyts/statenet/stateui';
import type { DragOffset } from '@punyts/statenet/stateui';
import { DRAGGABLE_ATTRIBUTE, INTERACTIVE_SHAPE_SELECTOR, isAtOrBelow, notDraggableError, shapeActionError, shapeSelector } from './shapeTargets.js';

/** A path that names no rendered element, or an action the element cannot take */
export class InteractionError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'InteractionError';
    }
}

/** How long an interaction waits for the games it started to come to rest (`data-play="moving"`) */
const REST_TIMEOUT_MS = 5000;

const DEFAULT_VIEWPORT = { width: 1280, height: 800 } as const;
const RENDER_TIMEOUT_MS = 10_000;
const SETTLE_MS = 300;
/** A visible element is captured at once; this bounds the wait for one that never becomes stable */
const ELEMENT_SHOT_TIMEOUT_MS = 5_000;
/** How often a full-page capture measures again while the content grows (a virtual list drawing more rows) */
const FULL_PAGE_PASSES = 3;

/** Where the controls of a component are: the first native control in its shadow root, else the element */
const CONTROL_SELECTORS: Readonly<Record<InteractAction, string>> = {
    click: 'button, [role="menuitem"], [role="button"], [role="tab"], a, input[type="checkbox"], input[type="radio"], summary',
    hover: 'button, [role="menuitem"], [role="button"], a',
    fill: 'input, textarea',
    press: 'input, textarea, select, button, [role="button"], [role="menuitem"], [tabindex]',
    select: 'select',
    choose: 'input[type="radio"], [role="radio"], .segment, select',
    focus: '',
    key: '',
    drag: ''
};

/** How often an action is tried again when its element was replaced while it ran (a tab switch re-rendering) */
const DETACHED_RETRIES = 3;
const DETACHED_WAIT_MS = 150;
const DETACHED = /not attached to the DOM|Element is detached|Execution context was destroyed|JSHandle is disposed/;

/** The element a root component renders: its `scope` knows the state path of its node. Declared for the type checker; the code runs in the page */
interface ScopedElement extends HTMLElement {
    scope?: { basePath?: string };
}

/** What the page code reports of an element it found: a node's host, or the element or proxy of an interactive shape */
export interface FoundNode extends RenderedNode {
    readonly shape: boolean;
}

/**
 * How a shape is reached: `svg` for an SVG element (clicked with a real pointer, so hit testing runs), `proxy` for the
 * hidden button of a canvas shape (`pointer-events: none`, so clicked at element level)
 */
type ShapeTarget = { readonly kind: string; readonly via: 'svg' | 'proxy' };

/** The category of the preview's reports: the browser started and closed, pages loaded, previews, screenshots and interactions with their durations */
const PREVIEW_CATEGORY = 'statenet.preview';

/**
 * One page per app that was asked for, from a headless Chromium of its own (started on first use and closed with the
 * server) or from a `PageSource`, such as a context of a `SharedChromium`. A page loads the same view page a human
 * opens, so what it renders and reports is what a person sees. Tool calls on one app run one at a time
 */
export interface BrowserPreviewOptions {
    /**
     * Extra Chromium arguments, for tests (such as `--disable-3d-apis` for a browser without WebGL). The server
     * passes none: G3.1 found that headless Chromium draws WebGL2 on SwiftShader without any (G3.10). Unused with `pages`
     */
    readonly launchArgs?: readonly string[];
    /** Where the pages come from; default a Chromium of this preview's own */
    readonly pages?: PageSource;
}

export class BrowserPreview implements PreviewBrowser {
    private browser: Promise<Browser> | undefined;
    private readonly pages = new Map<string, Page>();
    private readonly lock = new KeyedLock();
    private closed = false;

    constructor(
        private readonly hub: PreviewHub,
        /**
         * The page of an app's live view, such as `http://127.0.0.1:4100/apps/<id>` (a page its server serves) or
         * `http://127.0.0.1:5180/?app=<id>&statenet=…` (the statenet view page). Called on each open, because the
         * port may be chosen at listen time
         */
        private readonly pageUrl: (appId: string) => string,
        private readonly options: BrowserPreviewOptions = {}
    ) {}

    /** Runs a tool call on an app, one at a time per app, marking the page source as in use */
    private run<T>(appId: string, work: () => Promise<T>): Promise<T> {
        this.options.pages?.touch();
        return this.lock.run(appId, work);
    }

    /** True when a Chromium build is installed for Playwright. It does not start one */
    static async isInstalled(): Promise<boolean> {
        try {
            const { chromium } = await import('playwright');
            const { existsSync } = await import('node:fs');
            return existsSync(chromium.executablePath());
        } catch {
            return false;
        }
    }

    /**
     * Opens the headless page of the app and waits until it has rendered `revision`. A page that is already open is
     * loaded again, so it shows the current document and state and not what it held since the last write. An app with
     * screens opens on the screen its instance is on (its `start` screen at first), or on `at` when given
     */
    async open(appId: string, revision: number, at?: PreviewScreen): Promise<PreviewOpenResult> {
        return this.run(appId, async () => {
            const start = performance.now();
            const existing = this.pages.get(appId);
            if (existing !== undefined && !existing.isClosed()) {
                this.hub.markStale(appId, 'headless');
                if (at === undefined) await existing.reload({ waitUntil: 'domcontentloaded' });
                else await existing.goto(this.viewUrl(appId, at), { waitUntil: 'domcontentloaded' });
            } else {
                await this.pageFor(appId, at);
            }
            const rendered = await this.hub.waitRendered(appId, revision, 'headless', RENDER_TIMEOUT_MS);
            report(PREVIEW_CATEGORY, 'Preview opened', { appId, revision, rendered, ms: msSince(start) });
            return { rendered };
        });
    }

    async screenshot(appId: string, revision: number, options: ScreenshotOptions): Promise<ScreenshotResult> {
        return this.run(appId, async () => {
            const start = performance.now();
            const page = await this.pageFor(appId);
            if (!(await this.hub.waitRendered(appId, revision, 'headless', RENDER_TIMEOUT_MS))) {
                // A shot now would show the page's "Loading…": the runtime never mounted (its bundle missing or being rebuilt, or a load error)
                report(PREVIEW_CATEGORY, 'Screenshot not rendered', { appId, revision, ms: msSince(start) });
                throw new InteractionError(`The page did not render revision ${revision} within ${RENDER_TIMEOUT_MS / 1000} s, so it shows only "Loading…": the runtime never mounted (its bundle missing or being rebuilt, or an error at load). ui_preview lists the page's errors; try again once the build is done`);
            }
            const viewport = { width: options.width ?? DEFAULT_VIEWPORT.width, height: options.height ?? DEFAULT_VIEWPORT.height };
            await page.setViewportSize(viewport);
            try {
                if (options.mode !== undefined) {
                    this.hub.publish(appId, { type: 'theme', kind: 'mode', name: options.mode }, 'headless');
                }
                // The resize and the mode switch both start a redraw of every drawing: wait for them, then settle
                let pending = await this.waitSettled(page);
                if (options.path === undefined) {
                    if (options.fullPage === true) pending = await this.growToContent(page, viewport, pending);
                    const png = await page.screenshot({ type: 'png' });
                    report(PREVIEW_CATEGORY, 'Screenshot taken', { appId, revision, target: 'page', fullPage: options.fullPage === true, ...viewport, pending: pending.length, ms: msSince(start) });
                    return { png, ...viewport, target: 'page', ...pendingOf(pending) };
                }
                const statePath = toStatePath(options.path);
                const handle = await this.boxOf(await this.elementAt(page, statePath));
                try {
                    //Playwright waits for an element to become visible, so a hidden one (such as the body of a closed
                    //modal) would hold the call until its timeout: refuse it at once instead
                    const box = await handle.boundingBox();
                    if (box === null || box.width === 0 || box.height === 0) {
                        throw new InteractionError(
                            `${statePath} is rendered but not visible (hidden, closed or zero size), so it has no image. Show it first, or take a screenshot of the page`
                        );
                    }
                    const png = await handle.screenshot({ type: 'png', timeout: ELEMENT_SHOT_TIMEOUT_MS }).catch((error: unknown) => {
                        if (error instanceof Error && error.name === 'TimeoutError') {
                            throw new InteractionError(`${statePath} did not settle for a screenshot within ${ELEMENT_SHOT_TIMEOUT_MS / 1000} s`);
                        }
                        throw error;
                    });
                    report(PREVIEW_CATEGORY, 'Screenshot taken', { appId, revision, target: statePath, width: Math.round(box.width), height: Math.round(box.height), pending: pending.length, ms: msSince(start) });
                    return { png, width: Math.round(box.width), height: Math.round(box.height), target: statePath, ...pendingOf(pending) };
                } finally {
                    await handle.dispose();
                }
            } finally {
                await page.setViewportSize(DEFAULT_VIEWPORT);
            }
        });
    }

    /**
     * The nodes the headless page draws at or below `under` (a state path), in page order: the nodes of the document,
     * the ones a component renders from a template (the rows of a list, the cards of a board), whose state paths
     * exist only while the app runs, and the interactive shapes of drawings (`component` from `data-shape-kind`,
     * `…rows.<recordKey>` for a repeat copy)
     */
    async rendered(appId: string, revision: number, under: string): Promise<RenderedNode[]> {
        return this.run(appId, async () => {
            const page = await this.pageFor(appId);
            await this.hub.waitRendered(appId, revision, 'headless', RENDER_TIMEOUT_MS);
            await this.waitDrawn(page);
            await this.settle(page);
            const frame = this.runtimeFrame(page);
            const all = await frame.evaluate((shapes: string) => {
                const found: FoundNode[] = [];
                const hasBox = (element: Element): boolean => {
                    if (element.getClientRects().length > 0 && (element as HTMLElement).offsetParent !== null) return true;
                    // A host drawn with display: contents (a modal, a drawer) has its box in its shadow root
                    const shadow = (element as HTMLElement).shadowRoot;
                    return shadow !== null && Array.from(shadow.children).some((child) => child.getClientRects().length > 0 && (child as HTMLElement).offsetParent !== null);
                };
                // An SVG element has no offsetParent: a shape is visible when its box has an extent (a level line has no height)
                const shapeHasBox = (element: Element): boolean => {
                    const box = element.getBoundingClientRect();
                    return element.getClientRects().length > 0 && (box.width > 0 || box.height > 0);
                };
                const walk = (scope: ParentNode): void => {
                    for (const element of Array.from(scope.querySelectorAll('*')) as ScopedElement[]) {
                        const path = element.scope?.basePath;
                        if (element.localName.startsWith('ui-') && typeof path === 'string') {
                            const component = element.localName.slice(3).replace(/-([a-z])/g, (_match: string, letter: string) => letter.toUpperCase());
                            found.push({ path, component, visible: hasBox(element), shape: false });
                        } else if (element.matches(shapes) && element.closest('defs') === null) {
                            const component = element.getAttribute('data-shape-kind') ?? 'shape';
                            found.push({ path: element.getAttribute('data-shape-path') ?? '', component, visible: shapeHasBox(element), shape: true });
                        }
                        if (element.shadowRoot) walk(element.shadowRoot);
                    }
                };
                walk(document);
                return found;
            }, INTERACTIVE_SHAPE_SELECTOR);
            return renderedUnder(all, under);
        });
    }

    async interact(appId: string, revision: number, steps: readonly InteractStep[]): Promise<InteractResult> {
        return this.run(appId, async () => {
            const page = await this.pageFor(appId);
            await this.hub.waitRendered(appId, revision, 'headless', RENDER_TIMEOUT_MS);
            await this.waitDrawn(page);
            const start = performance.now();
            const errorCursor = this.hub.errorCursor(appId);
            const eventCursor = this.hub.readEvents(appId, undefined).cursor;
            const results: InteractStepResult[] = [];
            for (const [index, step] of steps.entries()) {
                const where = step.path === undefined ? {} : { path: step.path };
                try {
                    await this.performSettled(page, step);
                    results.push({ index, action: step.action, ...where, ok: true });
                } catch (error) {
                    const message = error instanceof Error ? error.message.split('\n')[0] ?? error.message : String(error);
                    results.push({ index, action: step.action, ...where, ok: false, error: message });
                    break;
                }
            }
            // An action may change what a drawing shows (a press that moves a shape): wait for it to draw, then settle
            const pending = await this.waitDrawn(page);
            // A key held in a game may leave bodies moving (a ball still falling): wait for them to rest
            const moving = await this.waitResting(page);
            await this.settle(page);
            const { events, cursor } = this.hub.readEvents(appId, eventCursor);
            report(PREVIEW_CATEGORY, 'Interaction run', { appId, revision, steps: steps.length, done: results.filter((result) => result.ok).length, failed: results.some((result) => !result.ok), ms: msSince(start) });
            return { results, errors: this.hub.errorsSince(appId, errorCursor), events, cursor, ...pendingOf(pending), ...(moving.length > 0 && { moving }) };
        });
    }

    /** Closes the page of an app, such as after the app was deleted */
    async closePage(appId: string): Promise<void> {
        const page = this.pages.get(appId);
        this.pages.delete(appId);
        if (page !== undefined && !page.isClosed()) await page.close();
    }

    /** Closes every page and the browser. Safe to call twice and when nothing was started */
    async close(): Promise<void> {
        this.closed = true;
        const launching = this.browser;
        this.browser = undefined;
        this.pages.clear();
        await this.options.pages?.close();
        if (launching === undefined) return;
        report(PREVIEW_CATEGORY, 'Headless browser closed', {});
        try {
            await (await launching).close();
        } catch {
            // the browser is already gone
        }
    }

    /**
     * The running browser, started on first use. A browser that closed or crashed is dropped with its pages on its
     * `disconnected` event, and one found disconnected before that event arrives is dropped here, so the next call
     * starts a new browser instead of failing on the dead one until the server restarts
     */
    private async launch(): Promise<Browser> {
        if (this.closed) throw new BrowserUnavailableError('the server is shutting down');
        const cached = this.browser;
        if (cached !== undefined) {
            const browser = await cached;
            if (browser.isConnected()) return browser;
            if (this.browser === cached) this.forgetBrowser(cached);
            if (this.browser !== undefined) return this.browser;
        }
        const launching: Promise<Browser> = (async () => {
            const start = performance.now();
            try {
                const { chromium } = await import('playwright');
                const args = this.options.launchArgs ?? [];
                const browser = await chromium.launch({ headless: true, ...(args.length > 0 && { args: [...args] }) });
                report(PREVIEW_CATEGORY, 'Headless browser started', { ms: msSince(start) });
                browser.on('disconnected', () => this.forgetBrowser(launching));
                return browser;
            } catch (error) {
                this.browser = undefined;
                report(PREVIEW_CATEGORY, 'Headless browser not started', { ms: msSince(start) });
                throw new BrowserUnavailableError(error instanceof Error ? (error.message.split('\n')[0] ?? 'launch failed') : 'launch failed');
            }
        })();
        this.browser = launching;
        return launching;
    }

    /** Drops `browser` and the pages it held when it is still the cached one, so the next page starts a new browser */
    private forgetBrowser(browser: Promise<Browser>): void {
        if (this.browser !== browser) return;
        report(PREVIEW_CATEGORY, 'Headless browser disconnected', {});
        this.browser = undefined;
        this.pages.clear();
    }

    private viewUrl(appId: string, at?: PreviewScreen): string {
        const page = this.pageUrl(appId);
        const query = screenQuery(at);
        return query === '' ? page : `${page}${page.includes('?') ? '&' : '?'}${query.slice(1)}`;
    }

    private async pageFor(appId: string, at?: PreviewScreen): Promise<Page> {
        const existing = this.pages.get(appId);
        if (existing !== undefined && !existing.isClosed()) return existing;
        const page = this.options.pages !== undefined ? await this.options.pages.newPage(DEFAULT_VIEWPORT) : await (await this.launch()).newPage({ viewport: DEFAULT_VIEWPORT });
        this.pages.set(appId, page);
        page.on('close', () => {
            if (this.pages.get(appId) === page) this.pages.delete(appId);
        });
        const start = performance.now();
        await page.goto(this.viewUrl(appId, at), { waitUntil: 'domcontentloaded' });
        report(PREVIEW_CATEGORY, 'Headless page loaded', { appId, ms: msSince(start) });
        return page;
    }

    private runtimeFrame(page: Page): Frame {
        const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
        if (frame === undefined) throw new InteractionError('The app has not been loaded into the page yet');
        return frame;
    }

    /**
     * The element a root component rendered for the node at `statePath`, searching open shadow roots. When no `ui-*`
     * element has that scope, the element that draws the shape at that path (`data-shape-path`): an SVG shape, or the
     * proxy button of a canvas shape (a clip shape in `defs` is not it)
     */
    private async elementAt(page: Page, statePath: string): Promise<ElementHandle<HTMLElement>> {
        const frame = this.runtimeFrame(page);
        const handle = await frame.evaluateHandle(
            ({ wanted, shape }: { wanted: string; shape: string }) => {
                const find = (root: ParentNode): HTMLElement | undefined => {
                    for (const element of Array.from(root.querySelectorAll('*')) as ScopedElement[]) {
                        if (element.scope?.basePath === wanted && element.localName.startsWith('ui-')) return element;
                        if (element.shadowRoot) {
                            const inner = find(element.shadowRoot);
                            if (inner) return inner;
                        }
                    }
                    return undefined;
                };
                const findShape = (root: ParentNode): HTMLElement | undefined => {
                    const own = Array.from(root.querySelectorAll<HTMLElement>(shape)).find((element) => element.closest('defs') === null);
                    if (own) return own;
                    for (const element of Array.from(root.querySelectorAll('*'))) {
                        if (!element.shadowRoot) continue;
                        const inner = findShape(element.shadowRoot);
                        if (inner) return inner;
                    }
                    return undefined;
                };
                return find(document) ?? findShape(document) ?? null;
            },
            { wanted: statePath, shape: shapeSelector(statePath) }
        );
        const element = handle.asElement() as ElementHandle<HTMLElement> | null;
        if (element === null) {
            await handle.dispose();
            throw new InteractionError(`Nothing is rendered at ${statePath}. Check the path with ui_tree; a hidden or closed node has no element`);
        }
        return element;
    }

    /**
     * The element that draws a node: the host itself, or for a host with no box of its own (`display: contents`, such
     * as a modal or drawer, whose dialog is in its shadow root) the first element of its shadow root that has one
     */
    private async boxOf(element: ElementHandle<HTMLElement>): Promise<ElementHandle<HTMLElement>> {
        const found = await element.evaluateHandle((host: HTMLElement) => {
            if (host.getClientRects().length > 0 || host.shadowRoot === null) return null;
            return Array.from(host.shadowRoot.children).find((child): child is HTMLElement => child instanceof HTMLElement && child.getClientRects().length > 0) ?? null;
        });
        const drawn = found.asElement() as ElementHandle<HTMLElement> | null;
        if (drawn === null) {
            await found.dispose();
            return element;
        }
        await element.dispose();
        return drawn;
    }

    /** True when an open modal dialog that does not hold `control` covers the page, so a press cannot reach it */
    private async behindModal(page: Page, control: ElementHandle<HTMLElement>): Promise<boolean> {
        const frame = this.runtimeFrame(page);
        const modals = await frame.evaluateHandle(() => {
            const found: HTMLDialogElement[] = [];
            const walk = (root: ParentNode): void => {
                for (const element of Array.from(root.querySelectorAll('*'))) {
                    if (element instanceof HTMLDialogElement && element.matches(':modal')) found.push(element);
                    if (element.shadowRoot) walk(element.shadowRoot);
                }
            };
            walk(document);
            return found;
        });
        try {
            return await control.evaluate((node: HTMLElement, open: HTMLDialogElement[]) => {
                if (open.length === 0) return false;
                const top = open[open.length - 1] as HTMLDialogElement;
                // The control is inside the dialog, or it is the host that draws the dialog in its shadow root
                for (let current: Node | null = node; current !== null; current = current.parentNode ?? (current as ShadowRoot).host ?? null) {
                    if (current === top) return false;
                }
                for (let current: Node | null = top; current !== null; current = current.parentNode ?? (current as ShadowRoot).host ?? null) {
                    if (current === node) return false;
                }
                return true;
            }, modals);
        } finally {
            await modals.dispose();
        }
    }

    private async controlOf(element: ElementHandle<HTMLElement>, action: InteractAction): Promise<ElementHandle<HTMLElement>> {
        const found = await element.evaluateHandle((host: HTMLElement, selector: string) => {
            const own = host.shadowRoot?.querySelector<HTMLElement>(selector);
            if (own) return own;
            return host.matches(selector) ? host : (host.querySelector<HTMLElement>(selector) ?? null);
        }, CONTROL_SELECTORS[action]);
        const control = found.asElement() as ElementHandle<HTMLElement> | null;
        if (control === null) {
            await found.dispose();
            return element;
        }
        return control;
    }

    /** Runs an action, and runs it again when the element it found was replaced meanwhile (a re-render after a tab switch) */
    private async performSettled(page: Page, step: InteractStep): Promise<void> {
        for (let attempt = 0; ; attempt += 1) {
            try {
                await this.perform(page, step);
                return;
            } catch (error) {
                if (attempt >= DETACHED_RETRIES || !(error instanceof Error) || !DETACHED.test(error.message)) throw error;
                await page.waitForTimeout(DETACHED_WAIT_MS);
            }
        }
    }

    /** The middle of the element that draws a node, in page coordinates */
    private async centerOf(page: Page, statePath: string, scroll = true): Promise<{ x: number; y: number }> {
        const handle = await this.boxOf(await this.elementAt(page, statePath));
        try {
            if (scroll) await handle.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => undefined);
            const box = await handle.boundingBox();
            if (box === null || box.width === 0 || box.height === 0) throw new InteractionError(`${statePath} is rendered but not visible, so it cannot be dragged or dropped on`);
            return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        } finally {
            await handle.dispose();
        }
    }

    /**
     * Drags with the mouse from the middle of one node to the middle of another, in steps, as a user does. Both ends are
     * scrolled into view and measured before the button goes down: a board reads its column boxes when the drag starts, so
     * scrolling during the drag would drop on the wrong column
     */
    private async drag(page: Page, from: string, to: string): Promise<void> {
        await this.centerOf(page, to);
        await this.centerOf(page, from);
        const start = await this.centerOf(page, from, false);
        const end = await this.centerOf(page, to, false);
        const viewport = page.viewportSize();
        if (viewport !== null && (end.x < 0 || end.y < 0 || end.x > viewport.width || end.y > viewport.height)) {
            throw new InteractionError(`${from} and ${to} do not fit on the screen together, so one cannot be dragged onto the other; try a wider viewport or a nearer target`);
        }
        await page.mouse.move(start.x, start.y);
        await page.mouse.down();
        await page.mouse.move(start.x + 6, start.y + 6, { steps: 3 });
        await page.mouse.move(end.x, end.y, { steps: 12 });
        await page.waitForTimeout(100);
        await page.mouse.up();
    }

    /**
     * Drags with the mouse from the middle of a node's box by an offset in page pixels, in steps, as a user does
     * (G1.10b). A shape on canvas is pressed through its proxy's box: the proxy takes no pointer events, so the press
     * lands on the canvas beneath it, where the drawing starts its drag
     */
    private async dragBy(page: Page, from: string, offset: DragOffset): Promise<void> {
        await this.centerOf(page, from);
        const start = await this.centerOf(page, from, false);
        const end = { x: start.x + offset.dx, y: start.y + offset.dy };
        const viewport = page.viewportSize();
        if (viewport !== null && (end.x < 0 || end.y < 0 || end.x > viewport.width || end.y > viewport.height)) {
            throw new InteractionError(`${from} dragged by ${formatDragOffset(offset)} would end off the screen, so it was not dragged; try a smaller offset or a larger viewport`);
        }
        await page.mouse.move(start.x, start.y);
        await page.mouse.down();
        await page.mouse.move(end.x, end.y, { steps: 12 });
        await page.waitForTimeout(100);
        await page.mouse.up();
    }

    /**
     * Refuses the drag of a shape that is not draggable, before the mouse goes down, so its position stays as it was.
     * An SVG shape that can be dragged carries `data-draggable`; on canvas the mouse is moved onto the proxy's box,
     * and the canvas beneath shows the `move` cursor over a draggable 2D shape (and anywhere in a 3D scene with controls,
     * where the drag turns the camera) and `grab` over a draggable 3D node. A node that is not a shape passes
     */
    private async ensureDraggable(page: Page, statePath: string): Promise<void> {
        const element = await this.elementAt(page, statePath);
        try {
            const shape = await this.shapeOf(element);
            if (shape === undefined) return;
            if (shape.via === 'svg') {
                const draggable = await element.evaluate((node: HTMLElement, attribute: string) => node.hasAttribute(attribute), DRAGGABLE_ATTRIBUTE);
                if (!draggable) throw new InteractionError(notDraggableError(statePath, shape.kind));
                return;
            }
            await element.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => undefined);
            const box = await element.boundingBox();
            if (box === null || box.width === 0 || box.height === 0) throw new InteractionError(`${statePath} is drawn but has no box on screen, so it cannot be dragged`);
            const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
            // From a point beside the centre, so the canvas sees a move even when the mouse was there already
            await page.mouse.move(center.x - 1, center.y - 1);
            await page.mouse.move(center.x, center.y);
            const cursor = await element.evaluate((proxy: HTMLElement) => {
                const beside = proxy.parentElement?.nextElementSibling;
                const canvas = beside instanceof HTMLCanvasElement ? beside : (proxy.getRootNode() as ParentNode).querySelector('canvas');
                return canvas?.style.cursor ?? '';
            });
            if (cursor !== 'move' && cursor !== 'grab') throw new InteractionError(notDraggableError(statePath, shape.kind));
        } finally {
            await element.dispose();
        }
    }

    /** How the element is reached when it draws a shape; undefined for the host of a node */
    private async shapeOf(element: ElementHandle<HTMLElement>): Promise<ShapeTarget | undefined> {
        return element.evaluate((node: HTMLElement) => {
            const kind = node.getAttribute('data-shape-path') === null ? null : (node.getAttribute('data-shape-kind') ?? 'shape');
            if (kind === null || node.localName.startsWith('ui-')) return undefined;
            return { kind, via: node instanceof SVGElement ? ('svg' as const) : ('proxy' as const) };
        });
    }

    /**
     * Runs an action on the element of a shape. An SVG shape is clicked with a real pointer click, so the drawing's hit
     * testing runs; the proxy button of a canvas shape has `pointer-events: none` and is clicked at element level.
     * `hover` moves the mouse to the middle of the element's or proxy's box, `focus` focuses it, `press` and `key`
     * focus it and press the key
     */
    private async performOnShape(page: Page, step: InteractStep, statePath: string, element: ElementHandle<HTMLElement>, shape: ShapeTarget): Promise<void> {
        const refused = shapeActionError(statePath, shape.kind, step.action);
        if (refused !== undefined) throw new InteractionError(refused);
        if (await this.behindModal(page, element)) throw new InteractionError(behindModalMessage(statePath));
        const timeout = 5000;
        const focus = async (): Promise<void> => {
            const focused = await element.evaluate((node: HTMLElement) => {
                node.focus();
                return node.matches(':focus');
            });
            if (!focused) throw new InteractionError(`${statePath} takes no focus: only an interactive shape does (interactive: true)`);
        };
        switch (step.action) {
            case 'click':
                // Playwright waits for a box to hold still; a shape that pulses or spins never does, so it is clicked at once
                if (shape.via === 'svg') await element.click({ timeout, force: await isAnimating(element) });
                else await element.evaluate((node: HTMLElement) => node.click());
                return;
            case 'hover': {
                await element.scrollIntoViewIfNeeded({ timeout }).catch(() => undefined);
                const box = await element.boundingBox();
                if (box === null || (box.width === 0 && box.height === 0)) throw new InteractionError(`${statePath} is drawn but has no box on screen, so it cannot be hovered`);
                await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
                return;
            }
            case 'focus':
                await focus();
                return;
            case 'press':
            case 'key':
                if (step.value === undefined) throw new InteractionError(`${step.action} needs a key, such as Enter or Space`);
                await focus();
                await this.pressKey(page, step.value, step.hold);
                return;
            default:
                throw new InteractionError(`${step.action} is not done on a shape`);
        }
    }

    private async perform(page: Page, step: InteractStep): Promise<void> {
        if (step.action === 'key' && step.path === undefined) {
            if (step.value === undefined) throw new InteractionError('key needs a key, such as Space or ArrowRight');
            // The key goes to whatever has focus: a focus action, or the control an earlier action left focused
            await this.pressKey(page, step.value, step.hold);
            return;
        }
        if (step.path === undefined) throw new InteractionError(`${step.action} needs a path`);
        const statePath = toStatePath(step.path);
        if (step.action === 'drag') {
            if (step.value === undefined) throw new InteractionError(`drag needs a value: the state path of the drop target, or an offset ${DRAG_OFFSET_FORM} in page pixels`);
            const target = dragTargetOf(step.value);
            if ('error' in target) throw new InteractionError(target.error);
            await this.ensureDraggable(page, statePath);
            if ('offset' in target) await this.dragBy(page, statePath, target.offset);
            else await this.drag(page, statePath, toStatePath(target.path));
            return;
        }
        const element = await this.elementAt(page, statePath);
        const shape = await this.shapeOf(element);
        if (shape !== undefined) {
            try {
                await this.performOnShape(page, step, statePath, element, shape);
            } finally {
                await element.dispose();
            }
            return;
        }
        if (step.action === 'key') {
            // A key with the path of a node that is not a shape goes to whatever has focus, as without a path
            await element.dispose();
            if (step.value === undefined) throw new InteractionError('key needs a key, such as Space or ArrowRight');
            await this.pressKey(page, step.value, step.hold);
            return;
        }
        if (step.action === 'focus') {
            try {
                if (await this.behindModal(page, element)) throw new InteractionError(behindModalMessage(statePath));
                // The control the node draws (the input of a searchBox), else the node's element or its nearest
                // focusable ancestor: a board card's slot, a list row
                const focused = await element.evaluate((host: HTMLElement) => {
                    const FOCUSABLE = 'input:not([type="hidden"]), textarea, select, button, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
                    const own = host.tabIndex >= 0 ? null : (host.shadowRoot ?? host).querySelector<HTMLElement>(FOCUSABLE);
                    if (own !== null) {
                        own.focus();
                        return true;
                    }
                    let current: HTMLElement | null = host;
                    while (current !== null && current.tabIndex < 0) {
                        current = current.parentElement ?? ((current.getRootNode() as ShadowRoot).host as HTMLElement | undefined) ?? null;
                    }
                    const target = current ?? host;
                    target.focus();
                    return target.matches(':focus') || target.getRootNode() !== document;
                });
                if (!focused) throw new InteractionError(`${statePath} and its ancestors take no focus`);
            } finally {
                await element.dispose();
            }
            return;
        }
        const control = await this.controlOf(element, step.action);
        const timeout = 5000;
        try {
            // A modal dialog covers the page: an action on anything outside it would do nothing, so say so
            if (await this.behindModal(page, control)) throw new InteractionError(behindModalMessage(statePath));
            try {
                await this.act(step, element, control, statePath, timeout);
            } catch (error) {
                if (error instanceof Error && error.name === 'TimeoutError') throw new InteractionError(await notActionableMessage(control, statePath, step.action));
                throw error;
            }
        } finally {
            if (control !== element) await control.dispose();
            await element.dispose();
        }
    }

    /** Runs one action on the control a node draws, waiting up to `timeout` for it to take it */
    private async act(step: InteractStep, element: ElementHandle<HTMLElement>, control: ElementHandle<HTMLElement>, statePath: string, timeout: number): Promise<void> {
        {
            switch (step.action) {
                case 'click':
                    await control.click({ timeout });
                    break;
                case 'hover':
                    await control.hover({ timeout });
                    break;
                case 'fill':
                    if (step.value === undefined) throw new InteractionError('fill needs a value');
                    await control.fill(step.value, { timeout });
                    // A user's change event fires on blur; fire it here so a field that listens for it sees the value
                    await control.evaluate((node: HTMLElement) => node.dispatchEvent(new Event('change', { bubbles: true, composed: true })));
                    break;
                case 'press':
                    if (step.value === undefined) throw new InteractionError('press needs a key, such as Enter');
                    await control.press(step.value, { timeout });
                    break;
                case 'select':
                    if (step.value === undefined) throw new InteractionError('select needs an option value or label');
                    await control.selectOption(step.value, { timeout });
                    break;
                case 'choose': {
                    if (step.value === undefined) throw new InteractionError('choose needs an option value or label');
                    // The option whose value or label is the value: a radio, a segment or an option of a native select
                    const option = await element.evaluateHandle((host: HTMLElement, wanted: string) => {
                        const root: ParentNode = host.shadowRoot ?? host;
                        const choices = Array.from(root.querySelectorAll<HTMLElement>('input[type="radio"], [role="radio"], .segment, select option'));
                        const valueOf = (choice: HTMLElement): string =>
                            choice.dataset['key'] ?? choice.dataset['value'] ?? (choice as HTMLInputElement | HTMLOptionElement).value ?? '';
                        const labelOf = (choice: HTMLElement): string =>
                            (choice.closest('label')?.textContent ?? choice.querySelector('.label')?.textContent ?? choice.getAttribute('aria-label') ?? choice.textContent ?? '').trim();
                        return choices.find((choice) => valueOf(choice) === wanted) ?? choices.find((choice) => labelOf(choice) === wanted.trim()) ?? null;
                    }, step.value);
                    const chosen = option.asElement() as ElementHandle<HTMLElement> | null;
                    if (chosen === null) {
                        await option.dispose();
                        throw new InteractionError(await this.noOptionMessage(element, statePath, step.value));
                    }
                    try {
                        const listed = await chosen.evaluate((node: HTMLElement) => node instanceof HTMLOptionElement);
                        if (listed) {
                            const select = (await chosen.evaluateHandle((node: HTMLElement) => node.closest('select'))).asElement() as ElementHandle<HTMLSelectElement> | null;
                            const value = await chosen.evaluate((node: HTMLElement) => (node as HTMLOptionElement).value);
                            try {
                                await select?.selectOption(value, { timeout });
                            } finally {
                                await select?.dispose();
                            }
                        } else {
                            // A timeout here is the option's, so say why the option took no click
                            await chosen.click({ timeout }).catch(async (error: unknown) => {
                                if (error instanceof Error && error.name === 'TimeoutError') throw new InteractionError(await notActionableMessage(chosen, statePath, 'choose'));
                                throw error;
                            });
                        }
                    } finally {
                        await chosen.dispose();
                    }
                    break;
                }
            }
        }
    }

    /** Says which options a choice component has, by value and by label, when none matched */
    private async noOptionMessage(element: ElementHandle<HTMLElement>, statePath: string, wanted: string): Promise<string> {
        const listed = await element.evaluate((host: HTMLElement) => {
            const root: ParentNode = host.shadowRoot ?? host;
            const choices = Array.from(root.querySelectorAll<HTMLElement>('input[type="radio"], [role="radio"], .segment, select option'));
            return choices.map((choice) => ({
                value: choice.dataset['key'] ?? choice.dataset['value'] ?? (choice as HTMLInputElement | HTMLOptionElement).value ?? '',
                label: (choice.closest('label')?.textContent ?? choice.querySelector('.label')?.textContent ?? choice.getAttribute('aria-label') ?? choice.textContent ?? '').trim()
            }));
        });
        if (listed.length === 0) return `${statePath} has no options to choose from`;
        const quote = (items: readonly string[]): string => items.map((item) => `"${item}"`).join(', ');
        return `${statePath} has no option "${wanted}". Values: ${quote(listed.map((item) => item.value))}. Labels: ${quote(listed.map((item) => item.label))}`;
    }

    /**
     * Grows the viewport (in place) to the height the app's content needs: the app may scroll its document or a
     * scrolling element of a component (the main area of a page), so the height is the viewport plus the most any of
     * them can still scroll. Measures again after each growth, since a taller view can draw more (virtual rows)
     */
    private async growToContent(page: Page, viewport: { width: number; height: number }, pending: readonly string[]): Promise<readonly string[]> {
        let stillPending = pending;
        for (let pass = 0; pass < FULL_PAGE_PASSES && viewport.height < MAX_FULL_PAGE_HEIGHT; pass += 1) {
            const extra = await this.runtimeFrame(page).evaluate(() => {
                let most = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                const walk = (root: ParentNode): void => {
                    for (const element of Array.from(root.querySelectorAll('*'))) {
                        const overflow = getComputedStyle(element).overflowY;
                        if ((overflow === 'auto' || overflow === 'scroll') && element.clientHeight > 0) {
                            most = Math.max(most, element.scrollHeight - element.clientHeight);
                        }
                        if (element.shadowRoot) walk(element.shadowRoot);
                    }
                };
                walk(document);
                return Math.ceil(most);
            });
            if (extra <= 1) return stillPending;
            viewport.height = Math.min(MAX_FULL_PAGE_HEIGHT, viewport.height + extra);
            await page.setViewportSize(viewport);
            // A resize redraws every drawing
            stillPending = await this.waitSettled(page);
        }
        return stillPending;
    }

    /** Presses a key, or holds it down `hold` milliseconds and lets go */
    private async pressKey(page: Page, key: string, hold: number | undefined): Promise<void> {
        if (hold === undefined) {
            await page.keyboard.press(key);
            return;
        }
        await page.keyboard.down(key);
        try {
            await page.waitForTimeout(Math.min(hold, MAX_HOLD_MS));
        } finally {
            await page.keyboard.up(key);
        }
    }

    /**
     * Waits until no scene in the runtime frame is marked `data-play="moving"` (its game loop moves bodies), up to
     * `REST_TIMEOUT_MS`, and gives the state paths of those still moving then: a game whose bodies never stop
     */
    private async waitResting(page: Page): Promise<readonly string[]> {
        const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
        if (frame === undefined) return [];
        const movingPaths = (): string[] => {
            const found: string[] = [];
            const walk = (root: ParentNode): void => {
                for (const element of Array.from(root.querySelectorAll('*')) as ScopedElement[]) {
                    if (element.getAttribute('data-play') === 'moving') found.push(element.scope?.basePath ?? element.localName);
                    if (element.shadowRoot) walk(element.shadowRoot);
                }
            };
            walk(document);
            return found;
        };
        try {
            await frame.waitForFunction(`(${movingPaths.toString()})().length === 0`, undefined, { timeout: REST_TIMEOUT_MS, polling: 'raf' });
            return [];
        } catch (error) {
            if (error instanceof Error && error.name === 'TimeoutError') return frame.evaluate(`(${movingPaths.toString()})()`) as Promise<string[]>;
            if (error instanceof Error && DETACHED.test(error.message)) return [];
            throw error;
        }
    }

    /**
     * Waits until no drawing or scene in the runtime frame is marked `data-render="pending"`, up to `RENDER_TIMEOUT_MS`,
     * and gives the state paths of those still pending then (none when all drew). Two frames pass first, so a redraw
     * that a resize or a theme message just started has marked itself
     */
    private async waitDrawn(page: Page): Promise<readonly string[]> {
        const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
        if (frame === undefined) return [];
        const pendingPaths = (): string[] => {
            const found: string[] = [];
            const walk = (root: ParentNode): void => {
                for (const element of Array.from(root.querySelectorAll('*')) as ScopedElement[]) {
                    if (element.getAttribute('data-render') === 'pending') found.push(element.scope?.basePath ?? element.localName);
                    if (element.shadowRoot) walk(element.shadowRoot);
                }
            };
            walk(document);
            return found;
        };
        try {
            await frame.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
            await frame.waitForFunction(`(${pendingPaths.toString()})().length === 0`, undefined, { timeout: RENDER_TIMEOUT_MS, polling: 'raf' });
            return [];
        } catch (error) {
            if (error instanceof Error && error.name === 'TimeoutError') return frame.evaluate(`(${pendingPaths.toString()})()`) as Promise<string[]>;
            // The frame was replaced meanwhile (a reload): the next wait sees the new one
            if (error instanceof Error && DETACHED.test(error.message)) return [];
            throw error;
        }
    }

    /**
     * Waits for the drawings (`waitDrawn`), lets the page settle, and looks again: a drawing can turn pending while
     * the page settles. A scene whose WebGL context is lost is pending until it has drawn again after the restore
     * (G3.10), and Chromium loses the contexts made early in the first page after it starts (G3.1), so a capture taken
     * then would show the broken canvas. Gives the state paths still pending when a wait ran out
     */
    private async waitSettled(page: Page): Promise<readonly string[]> {
        const pending = await this.waitDrawn(page);
        await this.settle(page);
        if (pending.length > 0) return pending;
        return this.waitDrawn(page);
    }

    private async settle(page: Page): Promise<void> {
        await page.waitForTimeout(SETTLE_MS);
    }
}

/** Whether the element, a shape inside it, or a group around it in its drawing runs an animation (`animate: pulse`, a spin) */
function isAnimating(element: ElementHandle<HTMLElement>): Promise<boolean> {
    return element.evaluate((node: Element) => {
        const running = (target: Element, subtree: boolean): boolean => target.getAnimations({ subtree }).some((animation) => animation.playState === 'running');
        if (running(node, true)) return true;
        for (let around = node.parentElement; around instanceof SVGElement; around = around.parentElement) {
            if (running(around, false)) return true;
        }
        return false;
    });
}

function behindModalMessage(statePath: string): string {
    return `${statePath} is behind an open modal dialog: act inside the modal, or close it first`;
}

/**
 * Why the control a node draws did not take an action in time, read from the page: it is disabled, it is not shown
 * (hidden, closed, of no size, or folded away on a narrow page), or another node lies over its middle
 */
async function notActionableMessage(control: ElementHandle<HTMLElement>, statePath: string, action: string): Promise<string> {
    const reason = await control
        .evaluate((node: HTMLElement, own: string) => {
            // Disabled itself, or inside a disabled element, across the shadow roots on the way up
            for (let current: Node | null = node; current !== null; current = current.parentNode ?? (current as ShadowRoot).host ?? null) {
                if (current instanceof HTMLElement && ((current as HTMLButtonElement).disabled === true || current.hasAttribute('disabled') || current.getAttribute('aria-disabled') === 'true')) return 'disabled';
            }
            const box = node.getBoundingClientRect();
            if (box.width === 0 || box.height === 0 || !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return 'hidden';
            const x = box.left + box.width / 2;
            const y = box.top + box.height / 2;
            let hit: Element | null = document.elementFromPoint(x, y);
            while (hit?.shadowRoot) {
                const inner = hit.shadowRoot.elementFromPoint(x, y);
                if (inner === null || inner === hit) break;
                hit = inner;
            }
            if (hit === null) return 'hidden';
            for (let current: Node | null = hit; current !== null; current = current.parentNode ?? (current as ShadowRoot).host ?? null) {
                if (current === node) return 'slow';
            }
            for (let current: Node | null = hit; current !== null; current = current.parentNode ?? (current as ShadowRoot).host ?? null) {
                const path = (current as { scope?: { basePath?: unknown } }).scope?.basePath;
                // A part of the node's own element lies over the control: nothing else covers it
                if (path === own) return 'slow';
                if (typeof path === 'string') return `covered:${path}`;
            }
            return `covered:<${hit.localName}>`;
        }, statePath)
        .catch(() => 'gone');
    if (reason === 'disabled') return `${statePath} is disabled, so it takes no ${action}: a submit button stays disabled until its form is valid, so fill the required fields first`;
    if (reason === 'hidden') return `${statePath} is not shown, so it takes no ${action}: it is hidden, closed or of no size (a menu folded into a Menu button on a narrow page hides its items until it is opened)`;
    if (reason === 'gone') return `${statePath} was drawn again while waiting, so it took no ${action}: read the page with ui_tree and act again`;
    if (reason.startsWith('covered:')) return `${statePath} is covered by ${reason.slice('covered:'.length)}, so it takes no ${action}: close or move what lies over it`;
    return `${statePath} did not take the ${action} within 5 seconds`;
}

/** The `pending` field of a result: the drawings still pending, or nothing when all drew */
function pendingOf(pending: readonly string[]): { pending?: readonly string[] } {
    return pending.length === 0 ? {} : { pending };
}

/**
 * The nodes and interactive shapes the page code found that are at or below `under`, in page order, each path once
 * (the first element that draws it)
 */
export function renderedUnder(found: readonly FoundNode[], under: string): RenderedNode[] {
    const seen = new Set<string>();
    const nodes: RenderedNode[] = [];
    for (const { path, component, visible } of found) {
        if (seen.has(path) || !isAtOrBelow(path, under)) continue;
        seen.add(path);
        nodes.push({ path, component, visible });
    }
    return nodes;
}

/** Accepts `$.app.children.x` and `app.children.x` */
export function toStatePath(path: string): string {
    return path.startsWith('$') ? path : `$.${path}`;
}

