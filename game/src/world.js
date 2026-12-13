// World state and rules: cast, wait, hook, fight, land, sell, upgrade.
import { SPOTS, SPECIES, GEAR, TIMES, speciesAtSpot, fishValue } from './config.js';
import { makeRng, range } from './random.js';

export function createWorld(seed = 7) {
  return {
    rng: makeRng(seed), t: 0, phase: 'ready', // ready|charging|casting|waiting|bite|fight|caught|shop|summary
    spot: 1, timeIdx: 4, casts: 0, coins: 128, caught: [], escaped: 0,
    aim: 0.62, charge: 0, bobber: null, biteIn: 0, biteWindow: 0, nibbles: 0,
    fish: null, tension: 0.45, fishDist: 1, stamina: 1, pullDir: 0, message: 'Hold SPACE or mouse to charge your cast',
    gear: { rod: 0, lure: 0, line: 0, net: 0 }, lastCatch: null, splash: [],
  };
}

export function spotOf(world) { return SPOTS[world.spot]; }
export function timeOf(world) { return TIMES[Math.min(world.timeIdx, TIMES.length - 1)]; }
export function dayWorth(world) { return world.caught.reduce((s, c) => s + c.value, 0); }

export function startCharge(world) {
  if (world.phase === 'ready') { world.phase = 'charging'; world.charge = 0; }
}
export function releaseCast(world) {
  if (world.phase !== 'charging') return;
  const power = 0.25 + world.charge * 0.75;
  const x = 430 + power * (world.gear.rod ? 560 : 470) + world.aim * 60;
  world.bobber = { x, y: 452 + world.spot * 26, vx: 0 };
  world.phase = 'waiting'; world.casts++;
  world.nibbles = 0;
  const lureBonus = world.gear.lure ? 0.55 : 1;
  world.biteIn = range(world.rng, 1.6, 4.2) * lureBonus * (world.spot === 0 ? 0.75 : 1.15);
  world.message = 'Bobber down... watch the rings. Nibbles are not the bite.';
  world.splash.push({ x, y: world.bobber.y, r: 6, a: 1 });
}

export function hookAttempt(world) {
  if (world.phase === 'waiting') {
    world.phase = 'ready'; world.bobber = null;
    world.message = 'Too soon - that was only a nibble. Cast again.';
    return;
  }
  if (world.phase !== 'bite') return;
  const pool = speciesAtSpot(spotOf(world).id);
  // Rarer (later, pricier) fish favour deep casts and the firefly lure.
  const weights = pool.map((s, i) => 1 + i * (0.35 + world.aim * 0.5 + world.gear.lure * 0.4));
  let roll = world.rng() * weights.reduce((a, b) => a + b, 0), species = pool[0];
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { species = pool[i]; break; } }
  const kg = range(world.rng, species.minKg, species.maxKg);
  world.fish = { species, kg, x: world.bobber.x, y: world.bobber.y + 46, leap: 0 };
  world.phase = 'fight'; world.tension = 0.5; world.fishDist = 1; world.stamina = 0.55 + species.fight * 0.6;
  world.message = 'Hooked! Hold to reel, release when tension runs red.';
}

export function landFish(world) {
  const { species, kg } = world.fish;
  const value = fishValue(species, kg, world.gear.net);
  const entry = { name: species.name, kg: Math.round(kg * 10) / 10, value, spot: spotOf(world).name, time: timeOf(world) };
  world.caught.push(entry); world.lastCatch = { ...entry, species };
  world.coins += value; world.phase = 'caught'; world.fish = null; world.bobber = null;
  world.message = `${species.name} landed - ${entry.kg} kg, sold for ${value} coins.`;
  if (world.casts % 3 === 0 && world.timeIdx < TIMES.length - 1) world.timeIdx++;
}

export function buyGear(world, index) {
  const item = GEAR[index];
  if (!item || world.gear[item.id] || world.coins < item.cost) return false;
  world.coins -= item.cost; world.gear[item.id] = 1;
  world.message = `Bought: ${item.name}`;
  return true;
}

export function updateWorld(world, dt, input) {
  world.t += dt;
  world.splash = world.splash.filter(s => (s.r += dt * 46, s.a -= dt * 0.9, s.a > 0));
  if (world.phase === 'charging') world.charge = Math.min(1, world.charge + dt * 0.85);
  if (world.phase === 'waiting') {
    world.biteIn -= dt;
    if (world.biteIn < 1.1 && world.nibbles === 0) { world.nibbles = 1; world.splash.push({ x: world.bobber.x, y: world.bobber.y, r: 4, a: 0.8 }); }
    if (world.biteIn <= 0) {
      world.phase = 'bite'; world.biteWindow = 0.85;
      world.message = 'BITE! Press SPACE / click NOW to set the hook!';
      world.splash.push({ x: world.bobber.x, y: world.bobber.y, r: 10, a: 1 });
    }
  }
  if (world.phase === 'bite') {
    world.biteWindow -= dt;
    if (world.biteWindow <= 0) { world.phase = 'ready'; world.bobber = null; world.message = 'It spat the hook. Read the rings, strike on the plunge.'; }
  }
  if (world.phase === 'fight' && world.fish) {
    const f = world.fish, fight = f.species.fight;
    world.pullDir = Math.sin(world.t * (1.1 + fight)) > 0 ? 1 : -1;
    const reeling = input.hold;
    world.tension += (reeling ? 0.34 + fight * 0.22 : -0.42) * dt;
    world.tension += Math.max(0, Math.sin(world.t * 2.3)) * fight * 0.16 * dt; // surges
    if (world.gear.rod) world.tension -= 0.05 * dt;
    world.tension = Math.max(0, Math.min(1.15, world.tension));
    if (reeling && world.tension < 0.86) { world.fishDist -= dt * (0.16 - fight * 0.05); world.stamina -= dt * 0.11; }
    if (!reeling) world.fishDist = Math.min(1.05, world.fishDist + dt * 0.045 * fight);
    f.x += ((330 + world.fishDist * 560) - f.x) * dt * 2.2 + world.pullDir * dt * 26 * fight;
    f.leap = Math.max(0, Math.sin(world.t * 1.7)) ** 3;
    f.y = 500 - f.leap * 150;
    if (world.tension >= 1.1) {
      world.phase = 'ready'; world.fish = null; world.bobber = null; world.escaped++;
      world.message = 'Line snapped in the red. Ease off during a surge.';
    } else if (world.fishDist <= 0.06 || world.stamina <= 0) landFish(world);
  }
}
export { SPECIES };
