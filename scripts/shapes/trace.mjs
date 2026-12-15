// Moves traced artwork into a shape's drawing units: SVG path data drawn in another box, scaled and shifted.

const COUNTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
const num = (value) => String(Math.round(value * 100) / 100);

/** Path data `d` scaled by `scale` about the origin, then shifted by [dx, dy] */
export function fit(d, scale, dx = 0, dy = 0) {
    const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
    const out = [];
    let command = '';
    for (let index = 0; index < tokens.length;) {
        if (/[a-zA-Z]/.test(tokens[index])) {
            command = tokens[index];
            index += 1;
            out.push(command);
            if (command.toUpperCase() === 'Z') continue;
        }
        const upper = command.toUpperCase();
        const relative = command !== upper;
        const args = tokens.slice(index, index + COUNTS[upper]).map(Number);
        if (args.length < COUNTS[upper] || args.some(Number.isNaN)) throw new Error(`fit: bad ${command} at token ${index}`);
        index += COUNTS[upper];
        const x = (value) => value * scale + (relative ? 0 : dx);
        const y = (value) => value * scale + (relative ? 0 : dy);
        let moved;
        if (upper === 'H') moved = [x(args[0])];
        else if (upper === 'V') moved = [y(args[0])];
        else if (upper === 'A') moved = [args[0] * scale, args[1] * scale, args[2], args[3], args[4], x(args[5]), y(args[6])];
        else moved = args.map((value, at) => (at % 2 === 0 ? x(value) : y(value)));
        out.push(moved.map(num).join(' '));
        // A move's further pairs are lines
        if (upper === 'M') command = relative ? 'l' : 'L';
    }
    return out.join(' ').replace(/ ([a-zA-Z])/g, ' $1');
}

/** Path data `d` drawn in the box [x0, y0, x1, y1], scaled by `scale` about the box's centre and moved to [cx, cy] */
export function centre(d, scale, [x0, y0, x1, y1], cx = 0, cy = 0) {
    return fit(d, scale, cx - ((x0 + x1) / 2) * scale, cy - ((y0 + y1) / 2) * scale);
}

