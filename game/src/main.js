// Lantern Tide entry point: canvas, game loop, screenshot scenes.
import { W, H } from './config.js';
import { createWorld, updateWorld } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let world = createWorld(seed);
const shot = params.get('shot');
if (shot) applyShot(world, shot);
let input = createInput(world, canvas, resetDay);
function resetDay() {
  world = createWorld(seed + world.casts);
  input = createInput(world, canvas, resetDay);
}
let last = performance.now(), lastPhase = world.phase, reelTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) updateWorld(world, dt, input);
  else world.t += dt * 0.25; // gentle water motion in posed scenes
  if (world.phase !== lastPhase) {
    if (world.phase === 'caught') sfx.catch();
    if (world.phase === 'ready' && lastPhase === 'fight') sfx.snap();
    lastPhase = world.phase;
  }
  if (world.phase === 'fight' && input.hold && now - reelTick > 130) { reelTick = now; sfx.reel(); }
  render(ctx, world);
  const status = document.getElementById('status');
  if (status && status.textContent !== world.message) status.textContent = world.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
