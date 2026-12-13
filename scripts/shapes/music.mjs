// Music: instruments and media as flat clip art for slides, posters and infographics. Each is two to five parts a duotone
// or tritone scheme colours apart: the thing's body, its other pieces, and the small details (strings, grooves, stripes).
import { box, cylinder, dot, group, notation, oval, paint, path, poly, segment, symbol, text } from './kit.mjs';

const ink = paint.line(1.5);
const BODY = { ...paint.surface(), strokeWidth: 1.5 };
const SOLID = paint.solid();
const drum = cylinder(68, 40, BODY, 14);

export default notation({
    key: 'music',
    short: 'Music',
    title: 'Music and media',
    industries: ['media', 'entertainment', 'education'],
    workTypes: ['illustration', 'presentations', 'infographics'],
    uses: ['add clip art of music, film or a show to a slide', 'illustrate a concert, a playlist or a film night'],
    shapes: [
        symbol('guitar', 'Guitar', 'Draw an acoustic guitar for music or a band', [64, 92], {
            neck: group(-6, 9, {
                neck: box(7, 40, BODY, { cy: -30, radius: 1 }),
                head: box(12, 14, BODY, { cy: -55, radius: 3 })
            }, 30),
            outline: group(-6, 9, {
                body: path('M 0 -16 C 11 -16 15 -9 13 -1 C 12 4 19 6 19 18 C 19 29 10 36 0 36 C -10 36 -19 29 -19 18 C -19 6 -12 4 -13 -1 C -15 -9 -11 -16 0 -16 Z', BODY)
            }, 30),
            details: group(-6, 9, {
                hole: dot(5.5, BODY, { cy: 6 }),
                bridge: box(14, 3.5, BODY, { cy: 24, radius: 1 })
            }, 30),
            strings: group(-6, 9, { strings: path('M -1.5 -50 L -1.5 24 M 1.5 -50 L 1.5 24', paint.line(0.6)) }, 30)
        }, { layers: { neck: 2, details: 3, strings: 3 } }),
        symbol('pianoKeys', 'Piano keys', 'Draw piano keys for music or a lesson', [92, 52], {
            outline: box(92, 52, BODY, { radius: 3 }),
            white: path('M -33 -22 L -33 26 M -20 -22 L -20 26 M -7 -22 L -7 26 M 6 -22 L 6 26 M 19 -22 L 19 26 M 32 -22 L 32 26 M -46 -22 L 46 -22', ink),
            black: group(0, 0, {
                a: box(7, 28, SOLID, { cx: -33, cy: -8, radius: 1 }),
                b: box(7, 28, SOLID, { cx: -20, cy: -8, radius: 1 }),
                c: box(7, 28, SOLID, { cx: 6, cy: -8, radius: 1 }),
                d: box(7, 28, SOLID, { cx: 19, cy: -8, radius: 1 }),
                e: box(7, 28, SOLID, { cx: 32, cy: -8, radius: 1 })
            })
        }, { layers: { white: 1, black: 2 } }),
        symbol('snareDrum', 'Drum', 'Draw a drum and sticks for rhythm or a beat', [76, 72], {
            outline: group(0, 10, { shell: drum.body }),
            rim: group(0, 10, { top: drum.rim }),
            lacing: path('M -34 6 L -24 25 L -12 4 L 0 28 L 12 4 L 24 25 L 34 6', paint.line(1)),
            sticks: group(0, -20, {
                left: group(0, 0, { stick: box(4, 46, BODY, { radius: 2 }), tip: dot(3, BODY, { cy: -23 }) }, 58),
                right: group(0, 0, { stick: box(4, 46, BODY, { radius: 2 }), tip: dot(3, BODY, { cy: -23 }) }, -58)
            })
        }, { layers: { sticks: 3, rim: 2, lacing: 3 } }),
        symbol('stageMicrophone', 'Microphone', 'Draw a microphone for a talk, a song or a podcast', [52, 84], {
            stand: group(0, 0, {
                pole: segment([0, 8], [0, 36], paint.line(3)),
                base: oval(38, 8, BODY, { cy: 38 })
            }),
            outline: group(0, 0, {
                handle: path('M -7 -10 L 7 -10 L 4 10 L -4 10 Z', BODY),
                grille: path('M -12 -24 A 12 13 0 0 1 12 -24 L 12 -14 Q 12 -9 7 -9 L -7 -9 Q -12 -9 -12 -14 Z', BODY)
            }),
            mesh: path('M -11 -24 L 11 -24 M -10 -30 L 10 -30 M -6 -35 L 6 -35 M -4 -36 L -4 -10 M 4 -36 L 4 -10', paint.line(0.75)),
            band: box(26, 4, BODY, { cy: -10, radius: 2 })
        }, { layers: { stand: 2, mesh: 3, band: 2 } }),
        symbol('musicNotes', 'Music notes', 'Draw music notes for a song or sound', [64, 64], {
            outline: group(0, 0, {
                left: group(-17, 22, { head: oval(15, 11, BODY) }, -20),
                right: group(19, 16, { head: oval(15, 11, BODY) }, -20)
            }),
            stems: path('M -10.5 20 L -10.5 -22 M 25.5 14 L 25.5 -28', paint.line(2.5)),
            beam: poly([[-11.75, -22], [26.75, -28], [26.75, -20], [-11.75, -14]], BODY)
        }, { layers: { stems: 1, beam: 2 } }),
        symbol('filmReel', 'Film reel', 'Draw a film reel for a movie or video', [84, 72], {
            strip: group(0, 0, {
                film: path('M 8 26 Q 24 36 42 30 L 44 36 Q 22 44 4 32 Z', BODY)
            }),
            outline: dot(32, BODY, { cx: -8, cy: -2 }),
            holes: group(-8, -2, {
                a: dot(7, BODY, { cy: -17 }),
                b: dot(7, BODY, { cx: 16.2, cy: -5.3 }),
                c: dot(7, BODY, { cx: 10, cy: 13.8 }),
                d: dot(7, BODY, { cx: -10, cy: 13.8 }),
                e: dot(7, BODY, { cx: -16.2, cy: -5.3 })
            }),
            hub: dot(3.5, SOLID, { cx: -8, cy: -2 })
        }, { layers: { strip: 2, holes: 2, hub: 3 } }),
        symbol('clapperboard', 'Clapperboard', 'Draw a clapperboard for filming or a take', [72, 68], {
            outline: box(68, 44, BODY, { cy: 12, radius: 2 }),
            bar: group(0, 0, {
                strip: box(68, 10, BODY, { cy: -15 }),
                stripes: path('M -26 -20 L -20 -10 L -12 -10 L -18 -20 Z M -6 -20 L 0 -10 L 8 -10 L 2 -20 Z M 14 -20 L 20 -10 L 28 -10 L 22 -20 Z', SOLID)
            }),
            clapper: group(-34, -20, {
                arm: box(68, 10, BODY, { cx: 34, cy: -5 }),
                stripes: path('M 8 -10 L 14 0 L 22 0 L 16 -10 Z M 28 -10 L 34 0 L 42 0 L 36 -10 Z M 48 -10 L 54 0 L 62 0 L 56 -10 Z', SOLID)
            }, -14),
            hinge: dot(2.5, BODY, { cx: -31, cy: -20 })
        }, { layers: { bar: 2, clapper: 2, hinge: 3 }, texts: { scene: text('the board', [[-30, -6], [30, 30]]) } }),
        symbol('playButton', 'Play button', 'Draw a play button for a video or start', [64, 64], {
            outline: dot(30, BODY),
            ring: dot(24, ink),
            triangle: path('M -7 -14 L 15 0 L -7 14 Z', { ...BODY, join: 'round' })
        }, { layers: { ring: 3, triangle: 2 } }),
        symbol('vinylRecord', 'Vinyl record', 'Draw a vinyl record for music or an album', [72, 72], {
            outline: dot(35, BODY),
            grooves: path('M 0 -29 A 29 29 0 0 1 29 0 M 0 29 A 29 29 0 0 1 -29 0 M 0 -23 A 23 23 0 0 1 23 0 M 0 23 A 23 23 0 0 1 -23 0', paint.line(0.75)),
            label: dot(15, BODY),
            hole: dot(1.8, SOLID)
        }, { layers: { grooves: 3, label: 2, hole: 3 }, texts: { label: text('the label', [[-11, -11], [11, -2]]) } }),
        symbol('ticketStub', 'Ticket', 'Draw a ticket for an event, a show or entry', [96, 52], {
            outline: path('M -48 -26 L 48 -26 L 48 -8 A 8 8 0 0 0 48 8 L 48 26 L -48 26 L -48 8 A 8 8 0 0 0 -48 -8 Z', BODY),
            stub: box(20, 40, paint.sunken(), { cx: 30, radius: 2 }),
            perforation: path('M 18 -24 L 18 -20 M 18 -14 L 18 -10 M 18 -4 L 18 0 M 18 6 L 18 10 M 18 16 L 18 20', ink),
            star: poly([[30, -8], [32.4, -2.4], [38, -2], [33.6, 1.6], [35, 7], [30, 4], [25, 7], [26.4, 1.6], [22, -2], [27.6, -2.4]], BODY)
        }, { layers: { stub: 2, perforation: 3, star: 3 }, texts: { title: text('the ticket', [[-36, -14], [12, 14]]) } }),
        symbol('speakerCabinet', 'Speaker cabinet', 'Draw a loudspeaker box for sound or a party', [52, 80], {
            outline: box(52, 80, BODY, { radius: 4 }),
            woofer: group(0, 0, { cone: dot(17, BODY, { cy: 14 }), surround: dot(12, ink, { cy: 14 }) }),
            tweeter: dot(8, BODY, { cy: -22 }),
            caps: group(0, 0, { woofer: dot(5, SOLID, { cy: 14 }), tweeter: dot(3, SOLID, { cy: -22 }) })
        }, { layers: { woofer: 2, tweeter: 2, caps: 3 } })
    ]
});
