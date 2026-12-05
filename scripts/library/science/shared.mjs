// Helpers the science verticals share (statenet-library.md, "Science verticals"), over the industry helpers. A vertical
// is the scope `science.<name>`; its part names are `science.<name>.<subject>.<name>` and its addresses
// `library.<kind>.science.<name>.<subject>.<name>`. A vertical adds models and screens over the science scope (samples,
// instruments, protocols, observations, investigations) and never redefines one of its models or a common one.
import { scopeKit } from '../kit.mjs';
import { partName } from '../lib.mjs';

export * from '../industry/shared.mjs';

/** A science part name, for the models a vertical builds on: `s('sample', 'sample')` */
export const s = (subject, name) => partName('science', subject, name);

/** A vertical's part namer and bundle constructor: `vertical('ecology')` names `science.ecology.<subject>.<name>` */
export const vertical = (name) => scopeKit(`science.${name}`);
