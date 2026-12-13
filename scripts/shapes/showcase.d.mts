import type { Notation } from './index.mjs';

/** One showcase app of the shapes org: its name, title, the notations it draws and whether it has the drawing controls */
export interface Showcase {
    readonly name: string;
    readonly title: string;
    readonly notations: readonly string[];
    readonly controls: boolean;
}

/** A screen of a showcase app */
export interface ShowcaseScreen {
    readonly name: string;
    readonly title: string;
    readonly root: Record<string, unknown>;
}

/** A showcase app as the build makes it */
export interface ShowcaseApp {
    readonly name: string;
    readonly title: string;
    readonly home: ShowcaseScreen;
    readonly screens: readonly ShowcaseScreen[];
    /** The rules that select the picked shape's tile, one per notation screen */
    readonly logic: Readonly<Record<string, Record<string, unknown>>>;
}

export const SHOWCASES: readonly Showcase[];
export const SHOT_WIDTH: number;
export function sizeOf(part: Notation['parts'][number]): [number, number];
export function tilesOf(notation: Notation): Record<string, unknown>;
export function selectionOf(notation: Notation): Record<string, unknown>;
export function shapeShowcases(notations: readonly Notation[]): ShowcaseApp[];
