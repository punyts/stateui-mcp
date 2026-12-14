import type { Notation } from './index.mjs';

/** A column of the board: a field's title and the notations stacked under it */
export interface Field {
    readonly title: string;
    readonly notations: readonly string[];
}

/** A screen of the showcase app */
export interface ShowcaseScreen {
    readonly name: string;
    readonly title: string;
    readonly root: Record<string, unknown>;
}

/** The showcase app as the build makes it */
export interface ShowcaseApp {
    readonly name: string;
    readonly title: string;
    readonly home: ShowcaseScreen;
    readonly screens: readonly ShowcaseScreen[];
    readonly logic: Readonly<Record<string, Record<string, unknown>>>;
}

export const SHOWCASE_APP: string;
export const FIELDS: readonly Field[];
export const SHOT_WIDTH: number;
export function sizeOf(part: Notation['parts'][number]): [number, number];
export function boardDrawing(notations: readonly Notation[]): { width: number; height: number; node: Record<string, unknown> };
export function shapeShowcase(notations: readonly Notation[]): ShowcaseApp;
