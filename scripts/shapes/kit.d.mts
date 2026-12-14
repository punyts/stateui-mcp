import type { JsonObject } from '@punyts/stateui-app/core';

/** The painted nodes of a shape that have no own colour for a fill or stroke they paint: `<path> fill` */
export declare function ownGaps(tree: JsonObject): string[];
