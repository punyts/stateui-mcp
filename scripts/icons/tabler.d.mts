/** One icon of the Tabler set, as an icon part with its name */
export interface TablerIcon {
    readonly name: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly outline: readonly unknown[];
    readonly filled?: readonly unknown[];
}

/** One pack of the icons org: the core pack or a Tabler category */
export interface TablerPack {
    readonly name: string;
    readonly title: string;
    readonly summary: string;
    readonly icons: readonly string[];
}

/** The credit every icon pack carries in its terms */
export declare const TABLER_CREDIT: string;

/** The semantic names of the core pack and the Tabler icon each draws like */
export declare const ICON_ALIASES: Readonly<Record<string, string>>;

/** The folder of the installed `@tabler/icons` */
export declare function findTablerRoot(from?: string): string;

/** A Tabler category as a pack name's last word */
export declare function categorySlug(category: string): string;

/** The Tabler set as icon parts and packs, in name order */
export declare function readTabler(coreNames: readonly string[], tablerRoot?: string): Promise<{ version: string; icons: TablerIcon[]; packs: TablerPack[] }>;
