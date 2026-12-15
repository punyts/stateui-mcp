// Genogram and pedigree shapes in the style of the NSGC's recommendations: square male, circle female, diamond for sex
// not stated; a shape is filled when affected, half filled for a carrier, crossed when deceased.
import { box, diamond, dot, group, lines, mark, notation, paint, path, poly, segment, symbol } from './kit.mjs';

const S = 40;
const ink = paint.line(1.5);
const BODY = { ...paint.surface(), stroke: '{color.text.base}', strokeWidth: 1.5 };
const outlines = { male: () => box(S, S, BODY), female: () => dot(S / 2, BODY), unknown: () => poly(diamond(S + 6, S + 6), BODY) };
const halves = { male: 'M 0 -20 L 20 -20 L 20 20 L 0 20 Z', female: 'M 0 -20 A 20 20 0 0 1 0 20 Z', unknown: 'M 0 -23 L 23 0 L 0 23 Z' };
const SEXES = { male: 'male', female: 'female', unknown: 'person of unstated sex' };

function person(sex, state) {
    const parts = { outline: state === 'affected' ? { ...outlines[sex](), ...paint.solid(), stroke: '{color.text.base}', strokeWidth: 1.5 } : outlines[sex]() };
    if (state === 'carrier') parts.half = path(halves[sex], paint.solid());
    if (state === 'obligate') parts.centre = dot(4.5, paint.solid());
    if (state === 'deceased') parts.cross = segment([-26, 26], [26, -26], ink);
    if (state === 'proband') parts.arrow = group(-30, 30, { shaft: segment([0, 0], [10, -10], ink), head: poly([[13, -13], [5, -11], [11, -5]], paint.solid()) });
    const name = `${sex}${state === undefined ? '' : state.charAt(0).toUpperCase() + state.slice(1)}`;
    const words = `${sex === 'unknown' ? 'Unknown sex' : sex.charAt(0).toUpperCase() + sex.slice(1)}${state === undefined ? '' : `, ${state === 'obligate' ? 'obligate carrier' : state}`}`;
    const meaning = state === undefined ? `a ${SEXES[sex]}` : state === 'obligate' ? `an obligate carrier ${SEXES[sex]}` : `a ${state} ${SEXES[sex]}`;
    // A purpose holds at most 60 characters: a long meaning goes without the tree
    const purpose = `Show ${meaning} in a family tree`.length <= 60 ? `Show ${meaning} in a family tree` : `Show ${meaning}`;
    return symbol(name, words, purpose, [S, S], parts, { text: '', summary: meaning });
}

export default notation({
    key: 'genogram',
    short: 'Genogram',
    title: 'Genogram and pedigree',
    industries: ['healthcare', 'genetics', 'social work'],
    workTypes: ['family history', 'counselling'],
    uses: ['draw a family pedigree or genogram', 'record a family medical history'],
    shapes: [
        ...['male', 'female', 'unknown'].flatMap((sex) => [undefined, 'affected', 'carrier', 'obligate', 'deceased', 'proband'].map((state) => person(sex, state))),
        symbol('pregnancy', 'Pregnancy', 'Show a pregnancy in a pedigree', [S, S], { outline: poly(diamond(S, S), BODY) }, { label: 'inside', text: 'P' }),
        symbol('loss', 'Pregnancy loss', 'Show a miscarriage or pregnancy loss', [S, 30], { outline: poly([[0, -15], [18, 15], [-18, 15]], BODY) }, { text: '' }),
        symbol('terminatedPregnancy', 'Termination', 'Show a terminated pregnancy in a pedigree', [S, 30], { outline: poly([[0, -15], [18, 15], [-18, 15]], BODY), slash: segment([-20, 20], [14, -18], ink) }, { text: '', summary: 'a small triangle crossed by a slash' }),
        symbol('stillbirth', 'Stillbirth', 'Show a stillborn child in a pedigree', [S, S], { outline: poly(diamond(S + 6, S + 6), BODY), cross: segment([-26, 26], [26, -26], ink) }, { text: 'SB', summary: 'a crossed symbol marked SB' }),
        symbol('multipleIndividuals', 'Several people', 'Show several siblings of one sex as one symbol', [S, S], { outline: poly(diamond(S + 6, S + 6), BODY), count: mark('n', 0, 1, { size: 14 }) }, { text: '', summary: 'a symbol with the number of people inside' }),
        symbol('infertility', 'Infertility', 'Show a person or couple with no children by infertility', [40, 24], { outline: path('M 0 -12 L 0 4 M -14 4 L 14 4 M -14 9 L 14 9', ink) }, { label: 'none', slot: 'line', anchors: { n: [0, -12] }, summary: 'a line of descent ending in two bars' }),
        symbol('union', 'Union', 'Join two partners in a family tree', [120, 4], { outline: segment([-60, 0], [60, 0], ink) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0], s: [0, 0] } }),
        symbol('separation', 'Separation', 'Show a separated union in a family tree', [120, 20], { outline: segment([-60, 0], [60, 0], ink), slash: segment([-6, 8], [2, -8], ink) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0], s: [0, 0] } }),
        symbol('divorce', 'Divorce', 'Show a divorce in a family tree', [120, 20], { outline: segment([-60, 0], [60, 0], ink), slashes: path('M -8 8 L 0 -8 M 0 8 L 8 -8', ink) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0], s: [0, 0] } }),
        symbol('consanguinity', 'Related union', 'Show a union of relatives in a pedigree', [120, 10], { outline: segment([-60, -3], [60, -3], ink), second: segment([-60, 3], [60, 3], ink) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0], s: [0, 3] } }),
        symbol('sibship', 'Siblings', 'Join brothers and sisters under their parents', [160, 30], { outline: lines([[-80, 15], [-80, 0], [80, 0], [80, 15]], ink), stem: segment([0, 0], [0, -15], ink) }, { label: 'none', anchors: { n: [0, -15], w: [-80, 15], e: [80, 15] } }),
        symbol('twins', 'Twins', 'Show twins from one line of descent', [80, 40], { outline: path('M 0 -20 L -40 20 M 0 -20 L 40 20', ink) }, { label: 'none', anchors: { n: [0, -20], w: [-40, 20], e: [40, 20] } }),
        symbol('identicalTwins', 'Identical twins', 'Show monozygotic twins', [80, 40], { outline: path('M 0 -20 L -40 20 M 0 -20 L 40 20 M -20 0 L 20 0', ink) }, { label: 'none', anchors: { n: [0, -20], w: [-40, 20], e: [40, 20] } }),
        symbol('adopted', 'Adopted', 'Show a person adopted into a family', [56, 48], { outline: box(S, S, BODY), brackets: path('M -22 -24 L -28 -24 L -28 24 L -22 24 M 22 -24 L 28 -24 L 28 24 L 22 24', ink) }, { text: '' }),
        symbol('noChildren', 'No children', 'Show a couple with no children', [40, 20], { outline: path('M 0 -10 L 0 4 M -14 4 L 14 4', ink) }, { label: 'none', anchors: { n: [0, -10] } }),
        symbol('closeRelation', 'Close', 'Show a close relationship in a genogram', [120, 10], { outline: segment([-60, -3], [60, -3], { ...ink, stroke: '{color.success.base}' }), second: segment([-60, 3], [60, 3], { ...ink, stroke: '{color.success.base}' }) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0] } }),
        symbol('conflict', 'Conflict', 'Show a relationship in conflict in a genogram', [120, 16], { outline: lines([[-60, 0], [-45, -7], [-30, 7], [-15, -7], [0, 7], [15, -7], [30, 7], [45, -7], [60, 0]], { ...ink, stroke: '{color.danger.base}' }) }, { label: 'none', anchors: { w: [-60, 0], e: [60, 0] } })
    ]
});
