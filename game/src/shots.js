// Deterministic screenshot scenes (?shot=cover|bite|catch|summary&seed=1):
// real game states, posed so each frame shows a complete fishing moment.
import { SPECIES } from './config.js';

const LOG = [
  { name: 'Dawn Minnow', kg: 0.4, value: 5, spot: 'Reed Shallows', time: 'Dawn 05:40' },
  { name: 'Reed Perch', kg: 1.3, value: 14, spot: 'Reed Shallows', time: 'Morning 08:10' },
  { name: 'Falls Trout', kg: 2.1, value: 27, spot: 'Rocky Falls', time: 'Afternoon 15:50' },
  { name: 'Lantern Carp', kg: 4.8, value: 34, spot: 'Lantern Pool', time: 'Dusk 18:20' },
];
export function applyShot(world, name) {
  world.caught = [...LOG]; world.coins = 208; world.casts = 9; world.t = 12.4;
  if (name === 'cover' || name === 'play') {
    world.phase = 'fight'; world.spot = 1; world.timeIdx = 4;
    world.fish = { species: SPECIES[3], kg: 4.8, x: 790, y: 352, leap: 0.95 };
    world.tension = 0.68; world.fishDist = 0.55;
    world.message = 'Hooked a Lantern Carp! Hold to reel, release when tension runs red.';
  } else if (name === 'bite' || name === 'start') {
    world.phase = 'bite'; world.spot = 0; world.timeIdx = 0;
    world.bobber = { x: 760, y: 458, vx: 0 }; world.biteWindow = 0.8;
    world.message = 'BITE at Reed Shallows - strike on the plunge, not the nibble!';
  } else if (name === 'catch') {
    world.phase = 'caught'; world.spot = 1; world.timeIdx = 4;
    world.lastCatch = { ...LOG[3], species: SPECIES[3] };
    world.message = 'Lantern Carp landed - 4.8 kg, sold for 34 coins.';
  } else if (name === 'summary' || name === 'end') {
    world.phase = 'summary'; world.spot = 1; world.timeIdx = 5;
    world.caught = [...LOG, { name: 'Ember Koi', kg: 3.1, value: 71, spot: 'Lantern Pool', time: 'Lantern-lit 19:40' }];
    world.message = 'Lanterns lit. The creel is counted and the day is sold.';
  }
  return world;
}
