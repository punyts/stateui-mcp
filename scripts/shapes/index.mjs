// The shapes org's notations, in the order the catalog lists them (docs/design/shapes-org.md).
import bpmn from './bpmn.mjs';
import c4 from './c4.mjs';
import dataflow from './dataflow.mjs';
import electrical from './electrical.mjs';
import electronics from './electronics.mjs';
import er from './er.mjs';
import floorplan from './floorplan.mjs';
import fluidpower from './fluidpower.mjs';
import flowchart from './flowchart.mjs';
import geometry from './geometry.mjs';
import genogram from './genogram.mjs';
import lean from './lean.mjs';
import logic from './logic.mjs';
import mechanical from './mechanical.mjs';
import network from './network.mjs';
import org from './org.mjs';
import pid from './pid.mjs';
import safety from './safety.mjs';
import seating from './seating.mjs';
import statechart from './statechart.mjs';
import thinking from './thinking.mjs';
import uml from './uml.mjs';

/** Every notation */
export const NOTATIONS = [flowchart, bpmn, uml, c4, er, dataflow, statechart, network, floorplan, seating, electrical, electronics, logic, pid, mechanical, fluidpower, lean, org, genogram, thinking, safety, geometry];

/** The most a search phrase may hold, as the composed write checks */
const MAX_PURPOSE = 60;

/** Every shape part, checked: names unique, three to eight purposes of at most 60 characters each */
export function shapeParts() {
    const parts = NOTATIONS.flatMap((notation) => notation.parts);
    const seen = new Set();
    for (const part of parts) {
        if (seen.has(part.name)) throw new Error(`Two shapes are named ${part.name}`);
        seen.add(part.name);
        if (part.purposes.length < 3 || part.purposes.length > 8) throw new Error(`${part.name} has ${part.purposes.length} purposes`);
        const long = part.purposes.find((purpose) => purpose.length > MAX_PURPOSE);
        if (long !== undefined) throw new Error(`${part.name}: "${long}" is longer than ${MAX_PURPOSE} characters`);
    }
    return parts;
}
