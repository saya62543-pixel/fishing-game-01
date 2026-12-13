// Keyboard and mouse: charge, strike, reel, spots, shop.
import { startCharge, releaseCast, hookAttempt, buyGear } from './world.js';
import { ensureAudio, sfx } from './audio.js';

export function createInput(world, canvas, resetDay) {
  const input = { hold: false };
  const press = () => {
    ensureAudio(); input.hold = true;
    if (world.phase === 'ready') startCharge(world);
    else if (world.phase === 'waiting' || world.phase === 'bite') {
      const wasBite = world.phase === 'bite';
      hookAttempt(world); wasBite ? sfx.bite() : sfx.plip();
    } else if (world.phase === 'caught') { world.phase = 'ready'; world.message = 'Hold SPACE or mouse to charge your cast'; }
  };
  const release = () => {
    input.hold = false;
    if (world.phase === 'charging') { releaseCast(world); sfx.cast(); setTimeout(() => sfx.plip(), 260); }
  };
  canvas.addEventListener('pointerdown', e => { setAim(e); press(); });
  window.addEventListener('pointerup', release);
  canvas.addEventListener('pointermove', setAim);
  function setAim(e) {
    const r = canvas.getBoundingClientRect();
    world.aim = Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width * 1280 - 470) / 520));
  }
  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter' && world.phase === 'caught') { e.preventDefault(); press(); }
    else if (k === 'a' || k === 'arrowleft') world.aim = Math.max(0, world.aim - 0.08);
    else if (k === 'd' || k === 'arrowright') world.aim = Math.min(1, world.aim + 0.08);
    else if (k === 's') { ensureAudio(); world.phase = world.phase === 'shop' ? 'ready' : 'shop'; }
    else if (k === 'escape' && world.phase === 'shop') world.phase = 'ready';
    else if (k === 'enter') world.phase = 'summary';
    else if (k === 'r' && world.phase === 'summary') resetDay();
    else if (['1', '2', '3', '4'].includes(k)) {
      if (world.phase === 'shop') { if (buyGear(world, Number(k) - 1)) sfx.buy(); }
      else if (Number(k) <= 3 && (world.phase === 'ready' || world.phase === 'caught')) {
        world.spot = Number(k) - 1; world.phase = 'ready';
        world.message = `Moved to ${['Reed Shallows', 'Lantern Pool', 'Rocky Falls'][world.spot]}. Hold to charge.`;
      }
    }
  });
  window.addEventListener('keyup', e => { if (e.key === ' ') release(); });
  return input;
}
