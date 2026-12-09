// The images org's generators (docs/design/packs.md, "Images"): every picture is made here from a recipe, with no
// download, so each is CC0 by construction. A recipe is `{ generator, seed, colors, ...settings }`; the same recipe
// always gives the same pixels. Textures tile: their noise is periodic over the image, so the right edge meets the left
// and the bottom meets the top.

/** A seeded random number generator (mulberry32): the same seed gives the same numbers */
export function randomOf(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** `#rrggbb` as [r, g, b] */
export function rgbOf(hex) {
    const value = Number.parseInt(hex.slice(1, 7), 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** [r, g, b] as `#rrggbb` */
export function hexOf([r, g, b]) {
    return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

/** A colour along a ramp of colours at `t` in 0..1 */
function ramp(colors, t) {
    const stops = colors.map(rgbOf);
    if (stops.length === 1) return stops[0];
    const at = clamp01(t) * (stops.length - 1);
    const index = Math.min(stops.length - 2, Math.floor(at));
    const local = at - index;
    return [0, 1, 2].map((channel) => mix(stops[index][channel], stops[index + 1][channel], local));
}

/**
 * Periodic value noise: a lattice of `cells` by `cells` random values that wraps, so the noise over 0..1 tiles. `u` and
 * `v` are in 0..1 of the image
 */
function latticeOf(random, cells) {
    const values = new Float32Array(cells * cells);
    for (let i = 0; i < values.length; i++) values[i] = random();
    return (u, v) => {
        const x = u * cells;
        const y = v * cells;
        const x0 = Math.floor(x);
        const y0 = Math.floor(y);
        const fx = smooth(x - x0);
        const fy = smooth(y - y0);
        const at = (i, j) => values[(((j % cells) + cells) % cells) * cells + (((i % cells) + cells) % cells)];
        return mix(mix(at(x0, y0), at(x0 + 1, y0), fx), mix(at(x0, y0 + 1), at(x0 + 1, y0 + 1), fx), fy);
    };
}

/** Periodic fractal noise in 0..1: octaves of value noise, each twice as fine and half as strong */
function fractalOf(random, cells, octaves) {
    const layers = Array.from({ length: octaves }, (_, octave) => latticeOf(random, cells * 2 ** octave));
    return (u, v) => {
        let sum = 0;
        let weight = 0;
        layers.forEach((layer, octave) => {
            const strength = 0.5 ** octave;
            sum += layer(u, v) * strength;
            weight += strength;
        });
        return sum / weight;
    };
}

/** Periodic cell noise: the distance to the nearest and second nearest of `count` random points, wrapping, in cells */
function cellsOf(random, count) {
    const points = Array.from({ length: count }, () => [random(), random(), random()]);
    const size = 1 / Math.sqrt(count);
    return (u, v) => {
        let first = Infinity;
        let second = Infinity;
        let id = 0;
        for (const [px, py, value] of points) {
            let dx = Math.abs(u - px);
            let dy = Math.abs(v - py);
            if (dx > 0.5) dx = 1 - dx;
            if (dy > 0.5) dy = 1 - dy;
            const distance = Math.hypot(dx, dy) / size;
            if (distance < first) {
                second = first;
                first = distance;
                id = value;
            } else if (distance < second) second = distance;
        }
        return { first, second, id };
    };
}

/** The generators: each takes the recipe and gives a function of (u, v) in 0..1 to [r, g, b] */
const GENERATORS = {
    wood(recipe, random) {
        const grain = fractalOf(random, 4, 4);
        const fibre = latticeOf(random, 64);
        const rings = recipe.rings ?? 9;
        return (u, v) => {
            const warp = grain(u, v) * 2.2;
            const ring = (Math.sin((u * rings + warp) * Math.PI * 2) + 1) / 2;
            const streak = fibre(u * 0.25, v) * 0.35;
            return ramp(recipe.colors, clamp01(ring ** 2.2 * 0.75 + streak));
        };
    },
    stone(recipe, random) {
        const cells = cellsOf(random, recipe.cells ?? 24);
        const grit = fractalOf(random, 8, 5);
        return (u, v) => {
            const { first, second, id } = cells(u, v);
            const crack = clamp01((second - first) * 6);
            const tone = id * 0.45 + grit(u, v) * 0.55;
            const [r, g, b] = ramp(recipe.colors, tone);
            const shade = 0.55 + 0.45 * crack;
            return [r * shade, g * shade, b * shade];
        };
    },
    fabric(recipe, random) {
        const threads = recipe.threads ?? 96;
        const slub = latticeOf(random, 32);
        const fuzz = fractalOf(random, 32, 3);
        return (u, v) => {
            const warp = Math.sin(u * threads * Math.PI * 2);
            const weft = Math.sin(v * threads * Math.PI * 2);
            const over = (Math.floor(u * threads) + Math.floor(v * threads)) % 2 === 0 ? warp : weft;
            const tone = 0.5 + over * 0.22 + (slub(u, v) - 0.5) * 0.25 + (fuzz(u, v) - 0.5) * 0.2;
            return ramp(recipe.colors, tone);
        };
    },
    metal(recipe, random) {
        const brush = latticeOf(random, 256);
        const sheen = fractalOf(random, 2, 3);
        return (u, v) => {
            const lines = brush(u * 0.02, v) * 0.5 + brush(u * 0.05 + 0.5, v) * 0.5;
            const tone = 0.35 + lines * 0.3 + sheen(u, v) * 0.35;
            return ramp(recipe.colors, tone);
        };
    },
    concrete(recipe, random) {
        const base = fractalOf(random, 4, 6);
        const pores = latticeOf(random, 128);
        return (u, v) => {
            const pore = pores(u, v) > 0.86 ? -0.25 : 0;
            return ramp(recipe.colors, clamp01(base(u, v) + pore));
        };
    },
    foliage(recipe, random) {
        const leaves = cellsOf(random, recipe.cells ?? 90);
        const light = fractalOf(random, 3, 4);
        return (u, v) => {
            const { first, second, id } = leaves(u, v);
            const edge = clamp01((second - first) * 4);
            const vein = clamp01(1 - first * 1.6);
            const tone = clamp01(id * 0.5 + light(u, v) * 0.4 + vein * 0.2);
            const [r, g, b] = ramp(recipe.colors, tone);
            const shade = 0.35 + 0.65 * edge;
            return [r * shade, g * shade, b * shade];
        };
    },
    water(recipe, random) {
        const swell = fractalOf(random, 3, 5);
        return (u, v) => {
            const distort = swell(u, v) * 3;
            const wave = (Math.sin((v * 6 + distort) * Math.PI * 2) + Math.sin((u * 4 + v * 3 + distort * 0.7) * Math.PI * 2)) / 4 + 0.5;
            const glint = wave > 0.9 ? (wave - 0.9) * 6 : 0;
            return ramp(recipe.colors, clamp01(wave * 0.8 + glint));
        };
    },
    ground(recipe, random) {
        const soil = fractalOf(random, 6, 6);
        const pebbles = cellsOf(random, recipe.cells ?? 160);
        return (u, v) => {
            const { first, id } = pebbles(u, v);
            const pebble = first < 0.32 && id > 0.55 ? 0.35 + id * 0.4 : 0;
            const tone = pebble > 0 ? pebble + (0.32 - first) : soil(u, v) * 0.7;
            return ramp(recipe.colors, clamp01(tone));
        };
    },
    tiles(recipe, random) {
        const across = recipe.across ?? 8;
        const grout = recipe.grout ?? 0.06;
        const wear = fractalOf(random, 8, 4);
        const tones = Array.from({ length: across * across }, () => random());
        return (u, v) => {
            const x = u * across;
            const y = v * across;
            const fx = x - Math.floor(x);
            const fy = y - Math.floor(y);
            if (fx < grout || fy < grout) return rgbOf(recipe.colors[0]);
            const tone = 0.3 + tones[Math.floor(y) * across + Math.floor(x)] * 0.4 + (wear(u, v) - 0.5) * 0.3;
            return ramp(recipe.colors.slice(1), tone);
        };
    },
    linear(recipe) {
        const angle = ((recipe.angle ?? 135) * Math.PI) / 180;
        const dx = Math.sin(angle);
        const dy = -Math.cos(angle);
        const reach = Math.abs(dx) + Math.abs(dy);
        return (u, v) => ramp(recipe.colors, ((u - 0.5) * dx + (v - 0.5) * dy) / reach + 0.5);
    },
    radial(recipe) {
        const [cx, cy] = recipe.centre ?? [0.5, 0.5];
        return (u, v, aspect) => ramp(recipe.colors, Math.hypot((u - cx) * aspect, v - cy) / Math.max(aspect, 1) / 0.75);
    },
    mesh(recipe, random) {
        const points = recipe.colors.map((color) => ({ color: rgbOf(color), x: random(), y: random() }));
        return (u, v) => {
            let total = 0;
            const sum = [0, 0, 0];
            for (const { color, x, y } of points) {
                const weight = 1 / (0.02 + (u - x) ** 2 + (v - y) ** 2) ** 2;
                total += weight;
                for (let channel = 0; channel < 3; channel++) sum[channel] += color[channel] * weight;
            }
            return sum.map((channel) => channel / total);
        };
    },
    blobs(recipe, random) {
        const blobs = Array.from({ length: recipe.count ?? 7 }, () => ({ x: random(), y: random(), r: 0.12 + random() * 0.25, tone: random() }));
        const grain = fractalOf(random, 4, 3);
        return (u, v, aspect) => {
            let field = 0;
            let tone = 0;
            for (const blob of blobs) {
                const strength = Math.exp(-(((u - blob.x) * aspect) ** 2 + (v - blob.y) ** 2) / (blob.r * blob.r));
                field += strength;
                tone += strength * blob.tone;
            }
            const t = field > 0.001 ? tone / field : 0;
            return ramp(recipe.colors, clamp01(0.15 + Math.min(1, field) * 0.6 * (0.5 + t) + (grain(u, v) - 0.5) * 0.08));
        };
    },
    waves(recipe) {
        const bands = recipe.bands ?? 6;
        return (u, v) => {
            const line = v * bands + Math.sin(u * Math.PI * 2 * (recipe.cycles ?? 2)) * 0.6;
            return ramp(recipe.colors, (line - Math.floor(line)) * 0.4 + Math.floor(line) / bands);
        };
    },
    stripes(recipe) {
        const count = recipe.count ?? 8;
        //whole steps across and down, so the stripes tile: [1, 1] diagonal, [0, 1] horizontal, [1, 0] vertical
        const [across, down] = recipe.direction ?? [1, 1];
        return (u, v) => {
            const t = Math.floor((u * across + v * down) * count);
            return rgbOf(recipe.colors[((t % recipe.colors.length) + recipe.colors.length) % recipe.colors.length]);
        };
    },
    dots(recipe) {
        const count = recipe.count ?? 8;
        const radius = recipe.radius ?? 0.3;
        return (u, v) => {
            const x = u * count;
            const y = v * count;
            const inside = Math.hypot(x - Math.floor(x) - 0.5, y - Math.floor(y) - 0.5) < radius;
            return rgbOf(recipe.colors[inside ? 1 : 0]);
        };
    },
    checks(recipe) {
        const count = recipe.count ?? 8;
        return (u, v) => rgbOf(recipe.colors[(Math.floor(u * count) + Math.floor(v * count)) % 2]);
    },
    chevron(recipe) {
        const count = recipe.count ?? 6;
        return (u, v) => {
            const x = u * count;
            const y = v * count + Math.abs(x - Math.floor(x) - 0.5);
            return rgbOf(recipe.colors[Math.floor(y * 2) % recipe.colors.length]);
        };
    },
    grid(recipe) {
        const count = recipe.count ?? 8;
        const width = recipe.width ?? 0.06;
        return (u, v) => {
            const fx = u * count - Math.floor(u * count);
            const fy = v * count - Math.floor(v * count);
            return rgbOf(recipe.colors[fx < width || fy < width ? 1 : 0]);
        };
    }
};

/** The generators' names */
export const GENERATOR_NAMES = Object.freeze(Object.keys(GENERATORS));

/** The RGBA pixels of a recipe at a size: every pixel opaque */
export function generatePixels(recipe, width, height) {
    const make = GENERATORS[recipe.generator];
    if (make === undefined) throw new Error(`Unknown generator "${recipe.generator}"`);
    const colorAt = make(recipe, randomOf(recipe.seed ?? 1));
    const aspect = width / height;
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const [r, g, b] = colorAt((x + 0.5) / width, (y + 0.5) / height, aspect);
            const at = (y * width + x) * 4;
            pixels[at] = r;
            pixels[at + 1] = g;
            pixels[at + 2] = b;
            pixels[at + 3] = 255;
        }
    }
    return pixels;
}

/** The most common colours of pixels, up to `count`, as `#rrggbb`: colours are counted in bins of 32 per channel */
export function dominantColors(pixels, count = 4) {
    const bins = new Map();
    for (let at = 0; at < pixels.length; at += 16) {
        const key = ((pixels[at] >> 5) << 6) | ((pixels[at + 1] >> 5) << 3) | (pixels[at + 2] >> 5);
        const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
        bin.n++;
        bin.r += pixels[at];
        bin.g += pixels[at + 1];
        bin.b += pixels[at + 2];
        bins.set(key, bin);
    }
    return [...bins.values()]
        .sort((a, b) => b.n - a.n)
        .slice(0, count)
        .map((bin) => hexOf([bin.r / bin.n, bin.g / bin.n, bin.b / bin.n]));
}
