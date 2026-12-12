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
}

export const SHOWCASES: readonly Showcase[];
export const CELL: { readonly width: number; readonly height: number };
export const COLUMNS: number;
export function sizeOf(part: Notation['parts'][number]): [number, number];
export function sheetOf(notation: Notation): Record<string, unknown>;
export function shapeShowcases(notations: readonly Notation[]): ShowcaseApp[];
