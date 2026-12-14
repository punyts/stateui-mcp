// Checks one clip art notation's own colours and renders its contact sheet in them, to look at while choosing.
// node stateui-mcp/scripts/shapes/own/check.mjs <notation> <out.png>
// Lists every painted node with no own colour (a fill or stroke the theme would still paint) and fails on any.
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ownGaps } from '../kit.mjs';

const [key, out] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const notation = (await import(`../${key}.mjs`)).default;
let gaps = 0;
for (const part of notation.parts) {
    const missing = ownGaps(part.tree);
    gaps += missing.length;
    if (missing.length > 0) console.log(`${part.name}: ${missing.join(', ')}`);
}
if (out !== undefined) execFileSync(process.execPath, [join(here, '..', 'render.mjs'), join(here, '..', `${key}.mjs`), out, 'own'], { stdio: 'inherit' });
console.log(gaps === 0 ? `${notation.parts.length} shapes, every painted node has its own colour` : `${gaps} painted nodes have no own colour`);
process.exitCode = gaps === 0 ? 0 : 1;
