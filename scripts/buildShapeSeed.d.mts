import type { JsonObject } from '@punyts/stateui-app/core';

/** The notations' packs: one free bundle per notation, `universal.<notation>.bundle`, of its shapes */
export declare function shapeBundles(): { kind: 'bundles'; name: string; body: JsonObject }[];
