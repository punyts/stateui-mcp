// The industry verticals (statenet-library.md, "`industry`"), one file each, in the order they are written.
import { bundles as software } from './software.mjs';
import { bundles as retail } from './retail.mjs';
import { bundles as manufacturing } from './manufacturing.mjs';
import { bundles as healthcare } from './healthcare.mjs';
import { bundles as travel } from './travel.mjs';
import { bundles as hospitality } from './hospitality.mjs';
import { bundles as education } from './education.mjs';
import { bundles as construction } from './construction.mjs';
import { bundles as realEstate } from './realEstate.mjs';
import { bundles as agriculture } from './agriculture.mjs';
import { bundles as legal } from './legal.mjs';
import { bundles as finance } from './finance.mjs';
import { bundles as insurance } from './insurance.mjs';
import { bundles as professionalServices } from './professionalServices.mjs';
import { bundles as publicSector } from './publicSector.mjs';

/** Every bundle of the industry verticals */
export const bundles = [...software, ...retail, ...manufacturing, ...healthcare, ...travel, ...hospitality,
    ...education, ...construction, ...realEstate, ...agriculture, ...legal, ...finance, ...insurance,
    ...professionalServices, ...publicSector];
