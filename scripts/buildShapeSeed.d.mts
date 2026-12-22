import type { JsonObject } from '@punyts/stateui-app/core';

/** The notations' packs: one free bundle per notation, `universal.<notation>.bundle`, of its shapes */
export declare function shapeTaxonomy(name: string): string;

export declare function shapeAsset(part: { name: string; tree: JsonObject; exposes: readonly unknown[]; summary: string; purposes: readonly string[] }): JsonObject;

export declare function shapeBundles(): { kind: 'bundles'; name: string; body: JsonObject }[];
