// Staging (docs/design/scene-org.md): light rigs, composed group3ds of lights whose colours are palette tokens, and
// camera moves, records of the camera clip model.
import { n } from './kit.mjs';

const PURPOSES = ['light a 3D scene', 'lighting set-up for a scene'];
const p = (own) => [...own, ...PURPOSES].slice(0, 8);

const light = (kind, color, intensity, position, extra = {}) => ({ component: 'light', kind, color, intensity, ...(position !== undefined && { position }), ...extra });

function rig(name, title, summary, purposes, lights) {
    return {
        kind: 'components',
        name: n('staging', name),
        tree: { component: 'group3d', position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], children: lights },
        exposes: [
            { path: 'rotation', description: 'The rig\'s turn about y: where its key light comes from' },
            { path: 'scale', description: 'Its spread, [1, 1, 1] for a scene about 10 m across' },
            ...Object.keys(lights).map((key) => ({ path: `children.${key}.intensity`, description: `The ${key} light's brightness` }))
        ],
        summary: `${title}: ${summary}`.slice(0, 120),
        category: 'graphics',
        purposes: p(purposes)
    };
}

export const lightRigs = [
    rig('studio', 'Studio lights', 'a key, a fill and a rim light, soft and neutral, for showing a model', ['three-point lighting', 'light a product or figure'], {
        key: light('directional', '{palette.white}', 2.2, [4, 6, 5], { shadows: true }),
        fill: light('directional', '{palette.blue.100}', 0.8, [-5, 3, 3]),
        rim: light('directional', '{palette.white}', 1.2, [0, 5, -6]),
        ambient: light('ambient', '{palette.white}', 0.3)
    }),
    rig('daylight', 'Daylight', 'a high warm sun with shadows and a blue sky fill', ['sunny outdoor scene', 'midday sun'], {
        sun: light('directional', '{palette.amber.50}', 2.5, [6, 12, 4], { shadows: true }),
        sky: light('directional', '{palette.blue.200}', 0.7, [-4, 6, -4]),
        ambient: light('ambient', '{palette.blue.100}', 0.45)
    }),
    rig('overcast', 'Overcast', 'soft even light with faint shadows, a grey day', ['cloudy day', 'flat soft outdoor light'], {
        sky: light('directional', '{palette.neutral.100}', 1.1, [1, 10, 2], { shadows: true }),
        ambient: light('ambient', '{palette.neutral.200}', 0.9)
    }),
    rig('dusk', 'Dusk', 'a low orange sun and a violet sky, long shadows', ['sunset scene', 'golden hour light'], {
        sun: light('directional', '{palette.amber.400}', 1.8, [-8, 2, 3], { shadows: true }),
        sky: light('directional', '{palette.violet.300}', 0.6, [4, 6, -3]),
        ambient: light('ambient', '{palette.violet.200}', 0.35)
    }),
    rig('night', 'Night', 'cool dim moonlight and one warm point light', ['night scene', 'moonlit street'], {
        moon: light('directional', '{palette.blue.200}', 0.5, [-3, 8, -4], { shadows: true }),
        lamp: light('point', '{palette.amber.300}', 3, [2, 3, 2]),
        ambient: light('ambient', '{palette.blue.900}', 0.25)
    }),
    rig('stageSpot', 'Stage spot', 'one bright spot from above at the centre and a dim fill', ['spotlight on a stage', 'theatre lighting'], {
        spot: light('spot', '{palette.white}', 6, [0, 8, 3], { target: [0, 0, 0], shadows: true }),
        fill: light('ambient', '{palette.neutral.800}', 0.2)
    })
];

/** A camera move: keys of position and target at shares of the duration, or a path */
const move = (duration, keys, loop = false) => ({ duration, loop, keys: keys.map(([at, position, target]) => ({ at, position, target })) });

/** Points round a circle of radius r at height y, looking at the centre */
const orbit = (r, y, steps) => Array.from({ length: steps + 1 }, (_, i) => {
    const a = (2 * Math.PI * i) / steps;
    return [i / steps, [Math.round(r * Math.sin(a) * 1000) / 1000, y, Math.round(r * Math.cos(a) * 1000) / 1000], [0, 1, 0]];
});

/** The camera moves, records of the camera clip model, for a subject at the origin about 2 m tall */
export const cameraMoves = {
    orbit: move(12000, orbit(6, 2.5, 8), true),
    dollyIn: move(3000, [[0, [0, 1.6, 8], [0, 1, 0]], [1, [0, 1.5, 3], [0, 1, 0]]]),
    dollyOut: move(3000, [[0, [0, 1.5, 3], [0, 1, 0]], [1, [0, 1.6, 8], [0, 1, 0]]]),
    craneUp: move(4000, [[0, [0, 0.6, 5], [0, 1, 0]], [1, [0, 6, 5], [0, 0.5, 0]]]),
    follow: move(2000, [[0, [0, 2, -4], [0, 1, 0]], [1, [0, 2, -4], [0, 1, 0]]], true),
    flythrough: move(10000, [[0, [-8, 3, 8], [0, 1, 0]], [0.3, [-3, 2, 3], [2, 1, -2]], [0.6, [3, 2, -1], [6, 1, -6]], [1, [8, 4, -8], [0, 1, 0]]]),
    reveal: move(5000, [[0, [0.5, 0.4, 1.2], [0.5, 0.4, 0]], [0.5, [1.5, 1.2, 4], [0, 1, 0]], [1, [3, 3, 9], [0, 1, 0]]])
};
