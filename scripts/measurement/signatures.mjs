// How alike the screens of measured builds are (docs/design/varied-screens.md):
// node scripts/measurement/signatures.mjs <phase>...
// For each phase in .measurements/, reads the app parts each build left and reduces every screen to its signature
// (screenSignature of @punyts/stateui-app: components and layout types three levels deep). It prints, per phase, the
// screens, the distinct signatures among them, the signatures more than one build shares, and the pairs of screens
// one app has alike. A framed screen (docs/design/framed-screens.md) is read from its content, below the frame.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { contentKeys, libraryFromCatalog, screenSignature } from '@punyts/stateui-app/core';
import { loadCatalogFile } from '../../dist/index.js';
import { LIB, partsOf } from './common.mjs';

const phases = process.argv.slice(2);
if (phases.length === 0) throw new Error('usage: signatures.mjs <phase>...');
const library = libraryFromCatalog(loadCatalogFile());

/** A screen's own content: the node below its frame, or the root of an unframed screen */
function contentOf(root) {
    let node = root;
    for (const key of contentKeys(root)) node = node.children[key];
    return node;
}

/** Every screen of every app part of one build: { build, app, screen, signature } */
function screensOf(phase, build) {
    return partsOf(join(LIB, '.measurements', phase, build, 'data'), 'apps').flatMap((part) => {
        return Object.entries(part.body?.screens ?? {})
            .filter(([, screen]) => typeof screen?.root?.component === 'string')
            .map(([screen, { root }]) => ({ build, app: part.name, screen, ...screenSignature(contentOf(root), library) }));
    });
}

for (const phase of phases) {
    const dir = join(LIB, '.measurements', phase);
    const builds = readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const screens = builds.flatMap((build) => screensOf(phase, build));
    const byBuilds = new Map();
    for (const { build, signature } of screens) byBuilds.set(signature, (byBuilds.get(signature) ?? new Set()).add(build));
    const shared = [...byBuilds.values()].filter((set) => set.size > 1).length;
    const alikeInApp = screens.filter((one, index) =>
        screens.some((other, before) => before < index && other.build === one.build && other.app === one.app && other.signature === one.signature && one.nodes >= 6)
    ).length;
    console.log(`${phase}: ${builds.length} builds, ${screens.length} screens, ${byBuilds.size} distinct signatures, ${shared} shared by more than one build, ${alikeInApp} screens alike another of their app`);
}
