// Rendering: dawn-to-lantern lake, dock angler, bent rod, leaping fish, log and shop.
import { W, H, WATER_Y, SPOTS, GEAR } from './config.js';
import { spotOf, timeOf, dayWorth } from './world.js';

const SKIES = [
  ['#2b3a67', '#e88ca0', '#ffd9a0'], ['#7ec8e3', '#cdeffd', '#fff6d8'],
  ['#5db9e8', '#bfefff', '#ffffff'], ['#7fb2d9', '#f6d8a8', '#ffe9c4'],
  ['#3d348b', '#e76f51', '#f4a261'], ['#141b3d', '#3d348b', '#7678ed'],
];
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, a = 0.9) {
  c.fillStyle = `rgba(10,24,38,${a})`; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,214,150,0.55)'; c.lineWidth = 2; c.stroke();
}
function text(c, s, x, y, size = 20, color = '#fff8e7', weight = 700, align = 'left') {
  c.fillStyle = color; c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

export function drawFish(c, species, x, y, scale = 1, angle = -0.5, flip = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip * scale, scale);
  const L = species.pattern === 'long' ? 150 : 118, B = species.pattern === 'long' ? 24 : 44;
  // tail
  c.fillStyle = species.fin; c.beginPath();
  c.moveTo(-L / 2, 0); c.lineTo(-L / 2 - 42, -34); c.lineTo(-L / 2 - 30, 0); c.lineTo(-L / 2 - 42, 34); c.closePath(); c.fill();
  // dorsal + pectoral fins
  c.beginPath(); c.moveTo(-8, -B / 2 + 4); c.quadraticCurveTo(18, -B / 2 - 30, 38, -B / 2 + 8); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(8, 10); c.quadraticCurveTo(30, 38, 46, 30); c.quadraticCurveTo(30, 12, 16, 4); c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -B / 2, 0, B / 2);
  g.addColorStop(0, species.body); g.addColorStop(0.62, species.body); g.addColorStop(1, species.belly);
  c.fillStyle = g; c.beginPath();
  c.moveTo(-L / 2, 0); c.quadraticCurveTo(-L / 6, -B / 2 - 8, L / 3, -B / 3);
  c.quadraticCurveTo(L / 2 + 14, 0, L / 3, B / 3); c.quadraticCurveTo(-L / 6, B / 2 + 8, -L / 2, 0); c.fill();
  c.strokeStyle = 'rgba(20,30,40,0.35)'; c.lineWidth = 2; c.stroke();
  // patterns
  c.save(); c.clip();
  if (species.pattern === 'bars' || species.pattern === 'plates') {
    c.fillStyle = 'rgba(20,40,30,0.4)';
    for (let i = 0; i < 5; i++) c.fillRect(-L / 2 + 18 + i * 22, -B / 2 - 6, 10, B + 12);
  } else if (species.pattern === 'spots' || species.pattern === 'speckle') {
    c.fillStyle = species.fin;
    [[-30, -8, 15], [2, 8, 19], [30, -12, 12], [-4, -18, 10], [42, 10, 9]].forEach(([px, py, r]) => { c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); });
  } else if (species.pattern === 'stripe') {
    c.fillStyle = 'rgba(224,123,57,0.75)'; c.fillRect(-L / 2, -5, L + 16, 10);
  } else if (species.pattern === 'scales') {
    c.strokeStyle = 'rgba(255,232,214,0.65)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-L / 2 + 22 + i * 18, -14 + j * 14, 10, 0.2, 2.9); c.stroke(); }
  }
  c.restore();
  // gill + eye + mouth
  c.strokeStyle = 'rgba(20,30,40,0.45)'; c.lineWidth = 3;
  c.beginPath(); c.arc(L / 3 - 6, 0, 20, -1.1, 1.1); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L / 2 - 8, -9, 8, 0, 7); c.fill();
  c.fillStyle = '#14202c'; c.beginPath(); c.arc(L / 2 - 6, -9, 4.5, 0, 7); c.fill();
  c.strokeStyle = '#14202c'; c.lineWidth = 3; c.beginPath(); c.arc(L / 2 + 8, 5, 8, 0.4, 2.2); c.stroke();
  if (species.pattern === 'whiskers') {
    c.strokeStyle = species.belly; c.lineWidth = 3;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(L / 2 + 6, 6); c.quadraticCurveTo(L / 2 + 34, 6 + s * 16, L / 2 + 52, s * 26); c.stroke(); });
  }
  c.restore();
}

function drawScenery(c, world) {
  const sky = SKIES[Math.min(world.timeIdx, 5)];
  const g = c.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky[0]); g.addColorStop(0.65, sky[1]); g.addColorStop(1, sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, WATER_Y);
  // sun / moon low over the water
  const sunX = 880, sunY = world.timeIdx >= 5 ? 120 : 330;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,180,0.95)'); glow.addColorStop(1, 'rgba(255,236,180,0)');
  c.fillStyle = glow; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = world.timeIdx >= 5 ? '#f4f1de' : '#ffe9a8';
  c.beginPath(); c.arc(sunX, sunY, world.timeIdx >= 5 ? 34 : 46, 0, 7); c.fill();
  // clouds
  c.fillStyle = 'rgba(255,244,230,0.55)';
  [[210, 96, 90], [520, 64, 70], [1080, 110, 96], [720, 150, 58]].forEach(([x, y, r]) => {
    c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, 0, 7); c.ellipse(x + r * 0.5, y + 8, r * 0.7, r * 0.24, 0, 0, 7); c.fill();
  });
  // mountain ridges + pine shore
  c.fillStyle = 'rgba(43,58,103,0.75)'; c.beginPath(); c.moveTo(0, WATER_Y);
  [[0, 330], [180, 210], [340, 320], [520, 190], [700, 315], [900, 225], [1080, 330], [1280, 250], [1280, WATER_Y]].forEach(p => c.lineTo(p[0], p[1]));
  c.closePath(); c.fill();
  c.fillStyle = '#1e4636'; c.beginPath(); c.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 64) c.lineTo(x, WATER_Y - 34 - 26 * Math.abs(Math.sin(x * 0.011)));
  c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  c.fillStyle = '#143527';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, h = 34 + (i * 37) % 44, y = WATER_Y - 18 - (i * 23) % 30;
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - 13, y); c.lineTo(x + 13, y); c.closePath(); c.fill();
  }
  // water
  const wg = c.createLinearGradient(0, WATER_Y, 0, H);
  wg.addColorStop(0, spotOf(world).tint); wg.addColorStop(0.35, '#14586e'); wg.addColorStop(1, '#0a2e42');
  c.fillStyle = wg; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun path + ripples
  for (let i = 0; i < 60; i++) {
    const y = WATER_Y + 12 + (i * 53) % 250, spread = 30 + (y - WATER_Y) * 0.55;
    const x = sunX + Math.sin(i * 12.9898) * spread;
    c.strokeStyle = `rgba(255,217,150,${0.5 - (y - WATER_Y) / 700})`; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 18 - (i % 5) * 6, y); c.lineTo(x + 18 + (i % 5) * 6, y); c.stroke();
  }
  c.strokeStyle = 'rgba(220,245,255,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const x = (i * 211 + Math.sin(world.t + i) * 8) % W, y = WATER_Y + 18 + (i * 67) % 240;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y - 5, x + 44, y); c.stroke();
  }
  // reeds right + lily pads
  c.strokeStyle = '#2d6a4f'; c.lineWidth = 5;
  for (let i = 0; i < 16; i++) {
    const x = 1140 + i * 9, sway = Math.sin(world.t * 1.3 + i) * 7;
    c.beginPath(); c.moveTo(x, 560); c.quadraticCurveTo(x + sway, 470, x + sway * 1.8, 398 - (i % 4) * 22); c.stroke();
  }
  c.fillStyle = '#40916c';
  [[520, 640, 44], [660, 668, 34], [1010, 646, 48], [420, 676, 30]].forEach(([x, y, r]) => {
    c.beginPath(); c.ellipse(x, y, r, r * 0.32, 0, 0.3, 6.0); c.fill();
  });
  c.fillStyle = '#ffb7c5'; c.beginPath(); c.arc(1012, 634, 11, 0, 7); c.fill();
}

function drawDockAndAngler(c, world) {
  // dock planks
  c.fillStyle = '#6f4e37'; c.fillRect(0, 486, 360, 20);
  c.fillStyle = '#8a6548';
  for (let x = 6; x < 356; x += 44) c.fillRect(x, 486, 38, 20);
  c.fillStyle = '#54382a'; [40, 180, 322].forEach(x => c.fillRect(x, 506, 18, 120));
  // lantern post + glowing lantern
  c.fillStyle = '#3d2b1f'; c.fillRect(58, 330, 10, 158); c.fillRect(58, 330, 64, 9);
  const lg = c.createRadialGradient(116, 366, 4, 116, 366, 86);
  lg.addColorStop(0, 'rgba(255,196,86,0.95)'); lg.addColorStop(1, 'rgba(255,196,86,0)');
  c.fillStyle = lg; c.fillRect(24, 274, 184, 184);
  c.fillStyle = '#ffd166'; rr(c, 100, 342, 32, 46, 9); c.fill();
  c.strokeStyle = '#7a4a21'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(100, 357); c.lineTo(132, 357); c.moveTo(100, 373); c.lineTo(132, 373); c.stroke();
  // creel basket with fish tails
  c.fillStyle = '#b08968'; rr(c, 268, 438, 74, 52, 8); c.fill();
  c.strokeStyle = '#7f5539'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(268, 438 + i * 13); c.lineTo(342, 438 + i * 13); c.stroke(); }
  text(c, `${world.caught.length} caught`, 305, 424, 19, '#ffe9c4', 800, 'center');
  // angler (hat, coat, boots) sitting at dock edge
  const ax = 238, ay = 486;
  c.strokeStyle = '#263238'; c.lineWidth = 17; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax, ay - 58); c.lineTo(ax + 42, ay - 16); c.lineTo(ax + 46, ay + 44); c.stroke(); // leg
  c.beginPath(); c.moveTo(ax - 8, ay - 58); c.lineTo(ax + 26, ay - 8); c.lineTo(ax + 24, ay + 48); c.stroke();
  c.fillStyle = '#e07a5f'; rr(c, ax - 30, ay - 138, 58, 88, 20); c.fill(); // coat
  c.fillStyle = '#f2cc8f'; c.beginPath(); c.arc(ax + 2, ay - 156, 24, 0, 7); c.fill(); // head
  c.fillStyle = '#386641'; c.beginPath(); c.ellipse(ax + 2, ay - 172, 42, 11, -0.08, 0, 7); c.fill(); // hat brim
  rr(c, ax - 22, ay - 198, 48, 30, 12); c.fill();
  c.fillStyle = '#14202c'; c.beginPath(); c.arc(ax + 14, ay - 158, 3.5, 0, 7); c.fill();
  c.strokeStyle = '#c96f4a'; c.lineWidth = 4; c.beginPath(); c.arc(ax + 12, ay - 146, 8, 0.2, 1.6); c.stroke();
  // arms to rod grip
  const grip = { x: ax + 58, y: ay - 104 };
  c.strokeStyle = '#e07a5f'; c.lineWidth = 15;
  c.beginPath(); c.moveTo(ax + 18, ay - 118); c.quadraticCurveTo(ax + 44, ay - 96, grip.x, grip.y); c.stroke();
  c.fillStyle = '#f2cc8f'; c.beginPath(); c.arc(grip.x, grip.y, 10, 0, 7); c.fill();
  return grip;
}

function rodTip(world, grip) {
  const bend = world.phase === 'fight' ? world.tension * 120 : world.phase === 'charging' ? world.charge * 60 : 26;
  const lift = world.phase === 'fight' ? 46 : 0;
  return { x: grip.x + 268 - bend * 0.55, y: grip.y - 168 + bend - lift };
}

function drawRodAndLine(c, world, grip) {
  const tip = rodTip(world, grip);
  c.strokeStyle = '#5b3a29'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(grip.x - 34, grip.y + 22);
  c.quadraticCurveTo(grip.x + 150, grip.y - 128, tip.x, tip.y); c.stroke();
  c.strokeStyle = '#d9c7a7'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(grip.x + 40, grip.y - 52); c.quadraticCurveTo(grip.x + 168, grip.y - 138, tip.x, tip.y); c.stroke();
  // reel
  c.fillStyle = '#3d405b'; c.beginPath(); c.arc(grip.x + 16, grip.y + 18, 17, 0, 7); c.fill();
  c.fillStyle = '#f2cc8f'; c.beginPath(); c.arc(grip.x + 16, grip.y + 18, 7, 0, 7); c.fill();
  // line to bobber / fish / aim point
  let target = null;
  if (world.phase === 'fight' && world.fish) target = { x: world.fish.x + 52, y: world.fish.y - 8 };
  else if (world.bobber) target = { x: world.bobber.x, y: world.bobber.y - 6 };
  else if (world.phase === 'ready' || world.phase === 'charging') target = { x: 470 + world.aim * 520, y: 462 + world.spot * 26 };
  if (target) {
    const sag = world.phase === 'fight' ? 6 : 54;
    c.strokeStyle = 'rgba(255,250,230,0.92)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y); c.stroke();
    if (world.phase === 'ready' || world.phase === 'charging') {
      c.strokeStyle = 'rgba(255,209,102,0.9)'; c.setLineDash([7, 8]); c.lineWidth = 3;
      c.beginPath(); c.ellipse(target.x, target.y + 8, 58, 15, 0, 0, 7); c.stroke(); c.setLineDash([]);
      text(c, 'aim: mouse / A D', target.x, target.y + 40, 18, '#ffe9c4', 700, 'center');
    }
  }
  return tip;
}

function drawBobberAndFish(c, world) {
  world.splash.forEach(s => {
    c.strokeStyle = `rgba(230,250,255,${Math.max(0, s.a)})`; c.lineWidth = 3;
    c.beginPath(); c.ellipse(s.x, s.y + 6, s.r * 1.7, s.r * 0.5, 0, 0, 7); c.stroke();
  });
  if (world.bobber && world.phase !== 'fight') {
    const b = world.bobber, dip = world.phase === 'bite' ? 14 : Math.sin(world.t * 2.4) * 4;
    c.strokeStyle = 'rgba(230,250,255,0.75)'; c.lineWidth = 3;
    [26, 48].forEach((r, i) => { c.beginPath(); c.ellipse(b.x, b.y + 8, r + Math.sin(world.t * 2 + i) * 5, r * 0.3, 0, 0, 7); c.stroke(); });
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(b.x, b.y + dip, 15, Math.PI, 0); c.fill();
    c.fillStyle = '#fff8e7'; c.beginPath(); c.arc(b.x, b.y + dip, 15, 0, Math.PI); c.fill();
    c.strokeStyle = '#7a4a21'; c.lineWidth = 4; c.beginPath(); c.moveTo(b.x, b.y + dip - 14); c.lineTo(b.x, b.y + dip - 34); c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(b.x, b.y + dip - 38, 7, 0, 7); c.fill();
    if (world.phase === 'bite') {
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(b.x + 44, b.y - 74, 30, 0, 7); c.fill();
      c.strokeStyle = '#9d3b26'; c.lineWidth = 4; c.stroke();
      text(c, '!', b.x + 44, b.y - 72, 44, '#9d3b26', 900, 'center');
      text(c, 'BITE - strike now!', b.x, b.y - 128, 30, '#ffd166', 900, 'center');
    }
  }
  if (world.phase === 'fight' && world.fish) {
    const f = world.fish;
    // wake + spray
    c.strokeStyle = 'rgba(240,252,255,0.85)'; c.lineWidth = 4;
    for (let i = 0; i < 7; i++) {
      const x = f.x - 70 + i * 24, y = 512 + Math.sin(world.t * 6 + i) * 5;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 16 - (i % 3) * 8, x + 20, y); c.stroke();
    }
    drawFish(c, f.species, f.x, f.y, 1.15 + f.kg * 0.05, -0.55 + f.leap * 0.35);
    text(c, 'FISH ON!', f.x - 30, f.y - 108, 32, '#ffd166', 900, 'center');
  }
  // shadow fish cruising under surface (life in the water)
  c.fillStyle = 'rgba(8,40,56,0.4)';
  [[620, 586, 1], [860, 622, -1], [470, 632, 1]].forEach(([x, y, dir], i) => {
    const px = x + Math.sin(world.t * 0.5 + i * 2) * 46;
    c.beginPath(); c.ellipse(px, y, 42, 13, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(px - dir * 40, y); c.lineTo(px - dir * 62, y - 14); c.lineTo(px - dir * 62, y + 14); c.closePath(); c.fill();
  });
}

function drawHud(c, world) {
  panel(c, 18, 16, 700, 76, 0.72);
  text(c, 'LANTERN TIDE', 38, 42, 34, '#ffd166', 900);
  text(c, `a dawn-to-dusk fishing day  ·  ${timeOf(world)}  ·  ${spotOf(world).name}`, 38, 72, 19, '#eaf6ff', 600);
  panel(c, 742, 16, 520, 76, 0.72);
  text(c, `Coins ${world.coins}`, 766, 42, 27, '#ffd166', 900);
  text(c, `Caught ${world.caught.length}   Day worth ${dayWorth(world)} coins   Casts ${world.casts}`, 766, 72, 19, '#eaf6ff', 700);
  // spot tabs
  SPOTS.forEach((s, i) => {
    const x = 18 + i * 236;
    c.fillStyle = i === world.spot ? 'rgba(255,209,102,0.92)' : 'rgba(10,24,38,0.72)';
    rr(c, x, 104, 224, 52, 12); c.fill();
    text(c, `${i + 1}  ${s.name}`, x + 14, 124, 20, i === world.spot ? '#263238' : '#fff8e7', 900);
    text(c, `${s.depth} - ${s.hint}`, x + 14, 145, 14.5, i === world.spot ? '#4a3a20' : '#cfe8f5', 600);
  });
  // catch log panel (always visible: what the day was worth)
  panel(c, 972, 104, 290, 300, 0.8);
  text(c, "TODAY'S LOG", 992, 130, 23, '#ffd166', 900);
  text(c, 'species            kg    coins', 992, 156, 16, '#9fd8e8', 700);
  const rows = world.caught.slice(-6);
  if (!rows.length) text(c, 'No fish yet - first cast!', 992, 190, 19, '#eaf6ff', 600);
  rows.forEach((r, i) => {
    text(c, r.name, 992, 186 + i * 30, 19, '#fff8e7', 700);
    text(c, `${r.kg}`, 1156, 186 + i * 30, 19, '#eaf6ff', 700, 'right');
    text(c, `${r.value}`, 1242, 186 + i * 30, 19, '#ffd166', 800, 'right');
  });
  c.strokeStyle = 'rgba(255,214,150,0.6)'; c.beginPath(); c.moveTo(992, 372); c.lineTo(1242, 372); c.stroke();
  text(c, `Day worth: ${dayWorth(world)} coins`, 992, 390, 21, '#ffd166', 900);
  // bottom message + controls
  panel(c, 18, 636, 900, 68, 0.78);
  text(c, world.message, 38, 660, 23, '#fff8e7', 800);
  text(c, 'SPACE/click: charge-cast, strike, hold to reel   1/2/3: spot   S: shop   Enter: end day', 38, 688, 17, '#9fd8e8', 600);
  panel(c, 934, 636, 328, 68, 0.78);
  text(c, world.gear.lure ? 'Firefly lure lit' : 'Cork bobber', 954, 660, 20, '#ffe9c4', 800);
  text(c, world.gear.rod ? 'Cedar rod' : 'Bamboo rod', 954, 688, 17, '#cfe8f5', 600);
}

function drawMeters(c, world) {
  if (world.phase === 'charging') {
    panel(c, 420, 560, 440, 56, 0.85);
    text(c, 'CAST POWER', 640, 578, 19, '#ffd166', 900, 'center');
    c.fillStyle = '#22384a'; rr(c, 444, 592, 392, 16, 8); c.fill();
    const g = c.createLinearGradient(444, 0, 836, 0); g.addColorStop(0, '#7fb069'); g.addColorStop(0.7, '#ffd166'); g.addColorStop(1, '#e63946');
    c.fillStyle = g; rr(c, 444, 592, 392 * world.charge, 16, 8); c.fill();
  }
  if (world.phase === 'fight' && world.fish) {
    panel(c, 360, 540, 560, 84, 0.88);
    text(c, `LINE TENSION - ${world.fish.species.name} ${world.fish.kg.toFixed(1)} kg`, 640, 562, 21, '#ffd166', 900, 'center');
    c.fillStyle = '#22384a'; rr(c, 392, 580, 496, 20, 10); c.fill();
    c.fillStyle = '#7fb069'; rr(c, 392, 580, 496 * 0.55, 20, 10); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(392 + 496 * 0.55, 580, 496 * 0.25, 20);
    c.fillStyle = '#e63946'; c.fillRect(392 + 496 * (world.gear.line ? 0.88 : 0.8), 580, 496 * (world.gear.line ? 0.12 : 0.2), 20);
    const nx = 392 + 496 * Math.min(1, world.tension);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(nx, 574); c.lineTo(nx - 9, 558); c.lineTo(nx + 9, 558); c.closePath(); c.fill();
    c.fillRect(nx - 3, 574, 6, 32);
    text(c, 'hold to reel - release in the red', 640, 614, 17, '#eaf6ff', 700, 'center');
  }
}

function drawCatchCard(c, world) {
  if (world.phase !== 'caught' || !world.lastCatch) return;
  const lc = world.lastCatch;
  panel(c, 330, 150, 620, 330, 0.92);
  text(c, 'CAUGHT!', 640, 192, 44, '#ffd166', 900, 'center');
  drawFish(c, lc.species, 640, 282, 1.7, -0.12);
  text(c, `${lc.name} - ${lc.kg} kg`, 640, 372, 34, '#fff8e7', 900, 'center');
  text(c, `${lc.spot} · ${lc.time} · sold for ${lc.value} coins`, 640, 408, 22, '#9fd8e8', 700, 'center');
  text(c, `Catch #${world.caught.length} counted in today's log.  SPACE: cast again   S: shop`, 640, 448, 19, '#ffe9c4', 700, 'center');
}

function drawShop(c, world) {
  if (world.phase !== 'shop') return;
  panel(c, 290, 120, 700, 440, 0.94);
  text(c, 'DOCK SHOP', 640, 162, 40, '#ffd166', 900, 'center');
  text(c, `You have ${world.coins} coins - gear changes the cast, the bite and the fight`, 640, 198, 20, '#eaf6ff', 700, 'center');
  GEAR.forEach((item, i) => {
    const y = 252 + i * 66, owned = world.gear[item.id];
    c.fillStyle = owned ? 'rgba(127,176,105,0.35)' : 'rgba(255,248,231,0.1)';
    rr(c, 330, y - 26, 620, 56, 12); c.fill();
    text(c, `${i + 1}. ${item.name}`, 352, y - 8, 22, '#fff8e7', 900);
    text(c, item.desc, 352, y + 16, 17, '#9fd8e8', 600);
    text(c, owned ? 'OWNED' : `${item.cost} coins`, 928, y, 22, owned ? '#a7d98d' : '#ffd166', 900, 'right');
  });
  text(c, 'Press 1-4 to buy · S or Esc to return to the dock', 640, 532, 19, '#ffe9c4', 700, 'center');
}

function drawSummary(c, world) {
  if (world.phase !== 'summary') return;
  panel(c, 300, 110, 680, 480, 0.94);
  text(c, 'THE DAY WAS WORTH', 640, 158, 38, '#ffd166', 900, 'center');
  text(c, `${dayWorth(world)} coins · ${world.caught.length} fish · ${world.casts} casts · ${world.escaped} escaped`, 640, 200, 24, '#fff8e7', 800, 'center');
  world.caught.slice(-8).forEach((r, i) => {
    text(c, `${r.name} (${r.spot})`, 360, 248 + i * 34, 21, '#eaf6ff', 700);
    text(c, `${r.kg} kg`, 800, 248 + i * 34, 21, '#eaf6ff', 700, 'right');
    text(c, `${r.value} coins`, 930, 248 + i * 34, 21, '#ffd166', 800, 'right');
  });
  text(c, 'R: fish another day', 640, 552, 22, '#ffe9c4', 800, 'center');
}

export function render(c, world) {
  c.clearRect(0, 0, W, H);
  drawScenery(c, world);
  drawBobberAndFish(c, world);
  const grip = drawDockAndAngler(c, world);
  drawRodAndLine(c, world, grip);
  drawHud(c, world);
  drawMeters(c, world);
  drawCatchCard(c, world);
  drawShop(c, world);
  drawSummary(c, world);
}
