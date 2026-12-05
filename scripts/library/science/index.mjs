// The science verticals (statenet-library.md, "Science verticals"), one file each, in the order they are written.
import { bundles as ecology } from './ecology.mjs';
import { bundles as chemistry } from './chemistry.mjs';
import { bundles as biology } from './biology.mjs';
import { bundles as clinical } from './clinical.mjs';
import { bundles as earth } from './earth.mjs';
import { bundles as astronomy } from './astronomy.mjs';
import { bundles as physics } from './physics.mjs';
import { bundles as social } from './social.mjs';

/** Every bundle of the science verticals */
export const bundles = [...ecology, ...chemistry, ...biology, ...clinical, ...earth, ...astronomy, ...physics,
    ...social];
