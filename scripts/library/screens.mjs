// The library's general screens and composed components (docs/design/packs.md, "What stays in code"): the screen
// patterns and composed components that were the component library's code, now parts of the library owner like any
// other. Each pattern is a `screens/<name>.pattern.json` file (summary, purposes, tree, slots and params, the pattern
// format, checked by ui_pattern_write) and each composed component a `composed/<name>.composed.json` file (its tree
// with summary, category, purposes and exposes beside it, checked by ui_composed_write). They ship as two packs,
// `universal.screen.bundle` and `universal.composed.bundle`.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fitsAll, partName } from './lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const S = 'universal';

/** The JSON files of a folder beside this one with a suffix, by the name before it, sorted */
function filesOf(folder, suffix) {
    const dir = join(HERE, folder);
    return readdirSync(dir).filter((file) => file.endsWith(suffix)).sort()
        .map((file) => ({ name: file.slice(0, -suffix.length), json: JSON.parse(readFileSync(join(dir, file), 'utf8')) }));
}

/** The keys of a composed file that are its search fields and exposed paths, not its tree */
const COMPOSED_KEYS = ['summary', 'category', 'purposes', 'exposes', 'package'];

/** 1 when a composed file places another composed part of the library, so it is written after the ones it places */
const placesComposed = ({ json }) => (JSON.stringify(json).includes('"universal.composed.') ? 1 : 0);

const screen = {
    scope: S, subject: 'screen', key: `${S}.screen`, fits: fitsAll, preview: partName(S, 'screen', 'preview'),
    title: 'Screens and shells',
    summary: 'General screens to start an app from: shells with a header and a menu (bottom tabs, side and top '
        + 'navigation, three panes), dashboards, lists with a detail, feeds, settings, sign-in, checkout and booking',
    sources: [],
    terms: { licence: 'free' },
    patterns: filesOf('screens', '.pattern.json').map(({ name, json }) => ({ name: partName(S, 'screen', name), ...json }))
};

const composed = {
    scope: S, subject: 'composed', key: `${S}.composed`, fits: fitsAll, preview: partName(S, 'composed', 'preview'),
    title: 'Composed components',
    summary: 'Ready sections made of components: a record table with its actions, a list beside its detail, a form '
        + 'in a dialog, a confirm dialog, a wizard, a settings panel, a dashboard grid and a chat view',
    sources: [],
    terms: { licence: 'free' },
    // a component that places another of these is written after it
    components: filesOf('composed', '.composed.json').sort((a, b) => placesComposed(a) - placesComposed(b)).map(({ name, json }) => {
        const tree = Object.fromEntries(Object.entries(json).filter(([key]) => !COMPOSED_KEYS.includes(key)));
        const { summary, category, purposes, exposes } = json;
        const listed = Object.entries(exposes ?? {}).map(([path, description]) => ({ path, description }));
        return { name: partName(S, 'composed', name), summary, category, purposes, ...(listed.length > 0 && { exposes: listed }), tree };
    })
};

/** The general screens and composed components, as two bundles */
export const bundles = [screen, composed];
