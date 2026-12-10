import { EventEmitter } from 'node:events';
import type { PreviewHub } from '@punyts/statenet/stateui';

/** A stand-in for a Playwright page: it loads anything and stays open */
class FakePage extends EventEmitter {
    isClosed(): boolean {
        return false;
    }
    async goto(): Promise<void> {}
    async reload(): Promise<void> {}
    async close(): Promise<void> {}
    async setViewportSize(): Promise<void> {}
}

/** A stand-in for a Playwright browser that can be made to close the way a crashed Chromium does */
class FakeBrowser extends EventEmitter {
    connected = true;
    isConnected(): boolean {
        return this.connected;
    }
    async newPage(): Promise<FakePage> {
        if (!this.connected) throw new Error('browser.newPage: Target page, context or browser has been closed');
        return new FakePage();
    }
    async newContext(): Promise<{ newPage: () => Promise<FakePage>; close: () => Promise<void>; browser: () => FakeBrowser }> {
        return { newPage: () => this.newPage(), close: async () => {}, browser: () => this };
    }
    async close(): Promise<void> {
        this.crash();
    }
    /** Closes without telling anyone, then emits `disconnected` when `emit` is set */
    crash(emit = true): void {
        this.connected = false;
        if (emit) this.emit('disconnected');
    }
}

const launched: FakeBrowser[] = [];

vi.mock('playwright', () => ({
    chromium: {
        launch: async () => {
            const browser = new FakeBrowser();
            launched.push(browser);
            return browser;
        }
    }
}));

const { BrowserPreview } = await import('./BrowserPreview.js');
const { SharedChromium } = await import('./SharedChromium.js');

const hub = { markStale: () => {}, waitRendered: async () => true } as unknown as PreviewHub;

describe('BrowserPreview', () => {
    beforeEach(() => {
        launched.length = 0;
    });

    it('should launch a new browser after the cached one disconnects', async () => {
        // Arrange
        const preview = new BrowserPreview(hub, (appId) => `http://127.0.0.1:5180/?app=${appId}`);
        await preview.open('app1', 1);
        launched[0]?.crash();

        // Act
        const result = await preview.open('app1', 2);

        // Assert
        expect(result.rendered).toBe(true);
        expect(launched).toHaveLength(2);
        await preview.close();
    });

    it('should launch a new browser when the cached one is closed before its disconnected event arrives', async () => {
        // Arrange
        const preview = new BrowserPreview(hub, (appId) => `http://127.0.0.1:5180/?app=${appId}`);
        await preview.open('app1', 1);
        launched[0]?.crash(false);

        // Act
        await preview.open('app2', 1);

        // Assert
        expect(launched).toHaveLength(2);
        expect(launched[1]?.isConnected()).toBe(true);
        await preview.close();
    });
});

describe('SharedChromium', () => {
    beforeEach(() => {
        launched.length = 0;
    });

    it('should launch a new browser and open the context again after the browser disconnects', async () => {
        // Arrange
        const shared = new SharedChromium();
        const source = shared.source('workspace1');
        await source.newPage({ width: 800, height: 600 });
        launched[0]?.crash();

        // Act
        await source.newPage({ width: 800, height: 600 });

        // Assert
        expect(launched).toHaveLength(2);
        expect(shared.contexts).toBe(1);
        await shared.close();
    });

    it('should open the context again when the browser closed before its disconnected event arrives', async () => {
        // Arrange
        const shared = new SharedChromium();
        const source = shared.source('workspace1');
        await source.newPage({ width: 800, height: 600 });
        launched[0]?.crash(false);

        // Act
        await source.newPage({ width: 800, height: 600 });

        // Assert
        expect(launched).toHaveLength(2);
        expect(shared.running).toBe(true);
        await shared.close();
    });
});
