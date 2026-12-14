// The own colours of the clip art notations, by notation key: the notations whose shapes draw in colours of their own
// until a drawing sets colors: theme (docs/design/shape-own-colours.md). Diagram and engineering notations have none.
import objects from './objects.mjs';
import nature from './nature.mjs';
import transport from './transport.mjs';
import buildings from './buildings.mjs';
import food from './food.mjs';
import games from './games.mjs';
import science from './science.mjs';
import medical from './medical.mjs';
import devices from './devices.mjs';
import energy from './energy.mjs';
import people from './people.mjs';
import business from './business.mjs';
import office from './office.mjs';
import education from './education.mjs';
import maps from './maps.mjs';
import animals from './animals.mjs';
import construction from './construction.mjs';
import sports from './sports.mjs';
import music from './music.mjs';

export const OWN_COLOURS = { objects, nature, transport, buildings, food, games, science, medical, devices, energy, people, business, office, education, maps, animals, construction, sports, music };
