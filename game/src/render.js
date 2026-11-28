// The renderer for Turkey Run 7: every frame is drawn from scratch on one
// canvas — autumn skies, the farm, the kitchen, the turkey, the farmer (and
// the Chef), Buster, Mittens, every hazard and pickup, and the screens.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, PX_PER_M, STAGES } from './config.js';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function screenX(S, m) {
  return TURKEY_X + (m - S.distance) * PX_PER_M;
}

function drawSky(ctx, S) {
  const st = STAGES[S.stage];
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, st.skyTop);
  g.addColorStop(0.55, st.skyMid);
  g.addColorStop(1, st.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // The sun (the kitchen's moon) with rays.
  const sun = st.sun;
  ctx.save();
  ctx.fillStyle = sun.color;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + S.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sun.x + Math.cos(a) * sun.r, sun.y + Math.sin(a) * sun.r);
    ctx.lineTo(sun.x + Math.cos(a) * (sun.r + 26), sun.y + Math.sin(a) * (sun.r + 26));
    ctx.lineWidth = 7;
    ctx.strokeStyle = sun.color;
    ctx.stroke();
  }
  ctx.restore();
  // Drifting clouds (stars, in the kitchen night).
  for (let i = 0; i < 6; i++) {
    const cx = (((i * 397 + 260 - S.distance * 9) % 1500) + 1500) % 1500 - 110;
    const cy = 70 + i * 34;
    if (st.kitchen) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, S) {
  const st = STAGES[S.stage];
  // Far hills.
  ctx.fillStyle = st.kitchen ? '#131a3d' : st.ground;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 80) {
    ctx.lineTo(x, GROUND_Y - 46 - hash(Math.floor((x + S.distance * 30) / 80)) * 42);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // The ground itself: soil outside, checkerboard tiles in the kitchen.
  if (st.kitchen) {
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW_W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x - ((S.distance * PX_PER_M) % 64), GROUND_Y); ctx.lineTo(x - ((S.distance * PX_PER_M) % 64), VIEW_H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y + 30); ctx.lineTo(VIEW_W, GROUND_Y + 30); ctx.stroke();
    }
  } else {
    ctx.fillStyle = st.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = st.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  }
  // Stage decor marching past: wheat, sunflowers, pumpkins, kitchen pans.
  for (let m = Math.floor(S.distance) - 2; m < S.distance + 32; m++) {
    const x = screenX(S, m);
    if (x < -40 || x > VIEW_W + 40) continue;
    const r = hash(m);
    if (st.kitchen) {
      if (r < 0.14) drawHangingPan(ctx, x, 84 + r * 60);
      else if (r < 0.22) drawWallTile(ctx, x, 120);
    } else if (S.stage === 5) {
      if (r < 0.2) drawWheat(ctx, x, GROUND_Y, 0.9 + r);
      else if (r < 0.27) drawSunflower(ctx, x, GROUND_Y);
    } else if (S.stage === 2) {
      if (r < 0.3) drawCornStalk(ctx, x, GROUND_Y);
    } else if (r < 0.1) {
      drawTuft(ctx, x, GROUND_Y);
    }
  }
  // The goal: the Thanksgiving table with its open window, at 2600 m.
  const goalX = screenX(S, 2600);
  if (goalX > -200 && goalX < VIEW_W + 200) {
    drawGoalTable(ctx, goalX);
  }
}

function drawWheat(ctx, x, y, s) {
  ctx.strokeStyle = '#d9a83f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 64 * s); ctx.stroke();
  ctx.fillStyle = '#e8c25a';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(x + (i - 2) * 4, y - (66 + i * 5) * s, 3.5, 9, (i - 2) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSunflower(ctx, x, y) {
  ctx.strokeStyle = '#3f7a2a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 74); ctx.stroke();
  ctx.fillStyle = '#ffc93c';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 13, y - 84 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.arc(x, y - 84, 10, 0, Math.PI * 2); ctx.fill();
}

function drawCornStalk(ctx, x, y) {
  ctx.strokeStyle = '#4a7a2e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 96); ctx.stroke();
  ctx.fillStyle = '#8fce5a';
  ctx.beginPath(); ctx.ellipse(x - 12, y - 60, 16, 6, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 12, y - 74, 16, 6, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.ellipse(x + 4, y - 88, 7, 13, 0.2, 0, Math.PI * 2); ctx.fill();
}

function drawTuft(ctx, x, y) {
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 6, y); ctx.lineTo(x + i * 9, y - 18); ctx.stroke();
  }
}

function drawHangingPan(ctx, x, y) {
  ctx.strokeStyle = '#8a8f9e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.fillStyle = '#3a3f4d';
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#22242e';
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
}

function drawWallTile(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(x - 18, y, 36, 36);
}

function drawGoalTable(ctx, x) {
  // A long Thanksgiving table under an open moonlit window: freedom.
  ctx.fillStyle = '#1d2a5e';
  ctx.fillRect(x - 130, 90, 260, 190);
  ctx.fillStyle = '#dfe8ff';
  ctx.fillRect(x - 110, 108, 220, 154);
  ctx.fillStyle = '#0d1233';
  ctx.fillRect(x - 110, 108, 104, 154);
  ctx.fillStyle = '#e8ecff';
  ctx.beginPath(); ctx.arc(x + 58, 150, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 150, GROUND_Y - 92, 300, 16);
  ctx.fillRect(x - 140, GROUND_Y - 76, 14, 76);
  ctx.fillRect(x + 126, GROUND_Y - 76, 14, 76);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 150, GROUND_Y - 98, 300, 8);
  ctx.fillStyle = '#e2703a';
  ctx.beginPath(); ctx.ellipse(x - 60, GROUND_Y - 104, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE THANKSGIVING TABLE', x, GROUND_Y - 120);
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('OUT THE WINDOW — FREEDOM!', x, GROUND_Y - 146);
  ctx.textAlign = 'left';
}

// --- The turkey. A plump brown bird with a fanned tail, drawn mid-stride;
// tucked into a spinning ball while rolling, wings spread while gliding.
function drawTurkey(ctx, S) {
  const t = S.turkey;
  if (t.hidden) return; // tucked inside the haystack, only feathers show
  const x = TURKEY_X;
  const y = GROUND_Y - t.y;
  const runCycle = S.time * 14;
  const bob = t.onGround && !t.rolling ? Math.abs(Math.sin(runCycle)) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  if (t.invulnT > 0 && Math.floor(S.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  if (t.rolling) {
    // A spinning ball of feathers.
    ctx.rotate(S.time * 14);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(0, -13, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a06a35';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 18, -13 + Math.sin(a) * 18, 8, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Tail fan.
  ctx.fillStyle = '#a06a35';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -46, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -52, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, -30, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(4, -24, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
  // Wing: spread wide while gliding, beating hard on a flap, tucked while running.
  ctx.fillStyle = '#6b4423';
  ctx.save();
  ctx.translate(-2, -34);
  ctx.rotate(t.gliding ? -0.9 : (t.flaps > 0 && !t.onGround ? -0.55 : 0.25 + Math.sin(runCycle) * 0.12));
  ctx.beginPath(); ctx.ellipse(-12, -6, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Head, beak, wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(26, -58, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath(); ctx.moveTo(36, -60); ctx.lineTo(48, -55); ctx.lineTo(36, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.ellipse(32, -46, 4, 8, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(29, -61, 2.5, 0, Math.PI * 2); ctx.fill();
  // Legs, pumping while running.
  ctx.strokeStyle = '#ff9d2e';
  ctx.lineWidth = 4;
  const legSwing = t.onGround ? Math.sin(runCycle) * 8 : 4;
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(8 - legSwing, 0); ctx.stroke();

  // The feather shield bubble.
  if (t.shield) {
    ctx.strokeStyle = 'rgba(255,226,122,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -32, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,226,122,0.18)';
    ctx.beginPath(); ctx.arc(0, -32, 52, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// --- The farmer, or the Chef in the kitchen. He runs behind the turkey at
// the gap in metres; his pose says which state he is in.
function drawFarmer(ctx, S) {
  const f = S.farmer;
  const gapPx = f.gap * PX_PER_M;
  const x = TURKEY_X - gapPx - 40;
  if (x < -90) return;
  const y = GROUND_Y;
  const runCycle = S.time * 12;
  const bob = Math.abs(Math.sin(runCycle)) * 3;
  ctx.save();
  ctx.translate(x, y - bob);
  if (f.isChef) {
    // Toque, white coat, apron, cleaver in hand.
    ctx.fillStyle = '#f5f5f0';
    ctx.beginPath(); ctx.arc(0, -118, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-16, -128, 32, 12);
    ctx.fillStyle = '#e8e8e0';
    ctx.fillRect(-16, -102, 32, 54);
    ctx.fillStyle = '#d64545';
    ctx.fillRect(-12, -100, 24, 44);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(-14, -48, 28, 48);
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(16, -84); ctx.lineTo(34, -58); ctx.stroke();
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(28, -66, 16, 24);
  } else {
    // Straw hat, red shirt, blue overalls, carving knife.
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath(); ctx.ellipse(0, -116, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9a83f';
    ctx.fillRect(-9, -132, 18, 16);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(0, -104, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(-15, -92, 30, 40);
    ctx.fillStyle = '#3a5a8c';
    ctx.fillRect(-14, -66, 28, 66);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(-14, -10, 28, 10);
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, -78); ctx.lineTo(30, -54); ctx.stroke();
    ctx.fillStyle = '#c8ccd4';
    ctx.fillRect(24, -60, 14, 22);
  }
  // Eyes: narrow when chasing, wide when searching.
  ctx.fillStyle = '#1d1d1d';
  const eyeGap = f.state === 'chase' ? 2 : 5;
  ctx.beginPath(); ctx.arc(-4, -106, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-4 + eyeGap, -106, 2, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = f.isChef ? '#2b2b2b' : '#3a5a8c';
  ctx.lineWidth = 6;
  const swing = Math.sin(runCycle) * 9;
  ctx.beginPath(); ctx.moveTo(-7, -48); ctx.lineTo(-7 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -48); ctx.lineTo(7 - swing, 0); ctx.stroke();
  if (f.state === 'suspicious' || f.state === 'search') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, -150);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// --- Buster the dog: trails, winds up low, then lunges forward.
function drawDog(ctx, S) {
  const dog = S.dog;
  if (!dog.active) return;
  let x = TURKEY_X - 110;
  let crouch = 0;
  if (dog.state === 'windup') { x = TURKEY_X - 130; crouch = 8; }
  if (dog.state === 'lunge') x = TURKEY_X - 30 - dog.stateT * 60;
  if (dog.state === 'trail' && S.turkey.hidden) x = TURKEY_X - 40;
  const y = GROUND_Y + crouch;
  const runCycle = S.time * 16;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(0, -24, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(28, -34, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(22, -44); ctx.lineTo(26, -54); ctx.lineTo(30, -44); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(30, -44); ctx.lineTo(34, -54); ctx.lineTo(38, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.ellipse(26, -30, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(32, -36, 2.5, 0, Math.PI * 2); ctx.fill();
  // Tail, wagging hard in a lunge.
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5;
  const wag = dog.state === 'lunge' ? Math.sin(S.time * 30) * 10 : Math.sin(S.time * 8) * 4;
  ctx.beginPath(); ctx.moveTo(-28, -30); ctx.quadraticCurveTo(-42, -44 + wag, -38, -52 + wag); ctx.stroke();
  // Legs.
  ctx.lineWidth = 4;
  const swing = Math.sin(runCycle) * 7;
  ctx.beginPath(); ctx.moveTo(-16, -12); ctx.lineTo(-16 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(16 - swing, 0); ctx.stroke();
  ctx.restore();
}

// --- Mittens the cat: stalks ahead, crouches, pounces across the path.
function drawCat(ctx, S) {
  const cat = S.cat;
  if (!cat.active) return;
  let x = TURKEY_X + 280;
  let y = GROUND_Y;
  let stretch = 0;
  if (cat.state === 'crouch') { x = TURKEY_X + 200; stretch = -8; }
  if (cat.state === 'pounce') { x = TURKEY_X + 200 - cat.stateT * 260; y = GROUND_Y - Math.sin(Math.min(1, cat.stateT / 0.9) * Math.PI) * 90; stretch = 14; }
  if (cat.state === 'retreat') x = TURKEY_X + 320 + cat.stateT * 60;
  ctx.save();
  ctx.translate(x, y + stretch * 0.4);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(0, -16 - stretch * 0.4, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-24, -26 - stretch * 0.4, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, -34); ctx.lineTo(-27, -44); ctx.lineTo(-23, -34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(-19, -44); ctx.lineTo(-15, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(-27, -28, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-21, -28, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(24, -18); ctx.quadraticCurveTo(38, -30, 34, -42); ctx.stroke();
  ctx.restore();
}

// --- Obstacles and pickups, drawn from the world's metre positions.
function drawObstacle(ctx, S, o) {
  const x = TURKEY_X + (o.m - S.distance) * PX_PER_M;
  const wPx = (o.w || 1) * PX_PER_M;
  const y = GROUND_Y;
  ctx.save();
  if (o.kind === 'pumpkin') {
    ctx.fillStyle = '#e8641b';
    ctx.beginPath(); ctx.ellipse(x, y - 26, 30, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b34a12';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(x + i * 12, y - 26, 8, 24, i * 0.2, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#3f7a2a';
    ctx.fillRect(x - 3, y - 56, 6, 10);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(x - wPx / 2, y - 74, wPx, 74);
    ctx.fillStyle = '#ff7a2e';
    ctx.fillRect(x - wPx / 2 + 7, y - 58, wPx - 14, 34);
    ctx.fillStyle = '#ffd76e';
    ctx.fillRect(x - wPx / 2 + 12, y - 52, wPx - 24, 22);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(x - wPx / 2 + 4, y - 74, wPx - 8, 8);
    ctx.fillStyle = '#ff9d5c';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN!', x, y - 82);
    ctx.textAlign = 'left';
  } else if (o.kind === 'mud') {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath(); ctx.ellipse(x, y - 2, wPx / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath(); ctx.ellipse(x - 10, y - 4, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'stream') {
    ctx.fillStyle = '#3a9bd4';
    ctx.fillRect(x - wPx / 2, y - 8, wPx, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - wPx / 2 + 6, y - 6, wPx - 12, 2);
  } else if (o.kind === 'ditch') {
    ctx.fillStyle = '#1d1208';
    ctx.beginPath(); ctx.ellipse(x, y - 2, wPx / 2, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y - 2, wPx / 2, 7, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (o.kind === 'scarecrow') {
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 26, y - 84); ctx.lineTo(x + 26, y - 84); ctx.stroke();
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(x - 24, y - 102, 48, 30);
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath(); ctx.arc(x, y - 116, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9a83f';
    ctx.beginPath(); ctx.ellipse(x, y - 124, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (o.kind === 'rollbale') {
    const spin = S.time * 2 + o.m;
    ctx.fillStyle = '#d9a83f';
    ctx.beginPath(); ctx.arc(x, y - 33, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 33, 22, spin, spin + Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - 33, 12, spin + 1, spin + Math.PI * 1.2); ctx.stroke();
  } else if (o.kind === 'haystack') {
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.moveTo(x - 34, y);
    ctx.quadraticCurveTo(x - 30, y - 92, x, y - 92);
    ctx.quadraticCurveTo(x + 30, y - 92, x + 34, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a13b';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 12, y - 88); ctx.lineTo(x + i * 14, y - 20); ctx.stroke();
    }
    if (S.turkey.hidden) {
      // Two tail feathers poke out of the haystack.
      ctx.fillStyle = '#a06a35';
      ctx.beginPath(); ctx.ellipse(x - 6, y - 96, 5, 12, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 6, y - 96, 5, 12, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (o.kind === 'knife') {
    const ky = y - o.y;
    ctx.save();
    ctx.translate(x, ky - 30);
    ctx.rotate(0.5);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(7, 8); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-5, 8, 10, 16);
    ctx.restore();
  } else if (o.kind === 'throwknife') {
    // The Chef's hurled blade, spinning end over end at chest height.
    ctx.save();
    ctx.translate(x, y - 45);
    ctx.rotate(S.time * 12 + o.m);
    ctx.fillStyle = '#dfe3ea';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(7, 6); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-5, 6, 10, 14);
    ctx.restore();
    ctx.fillStyle = '#ff5c5c';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THROWN KNIFE!', x, y - 96);
    ctx.textAlign = 'left';
  } else if (o.kind === 'harvester') {
    // A big red combine rolling toward the turkey, reel spinning.
    ctx.fillStyle = '#b03030';
    ctx.fillRect(x - wPx / 2, y - 150, wPx, 96);
    ctx.fillStyle = '#7a1f1f';
    ctx.fillRect(x - wPx / 2, y - 150, wPx, 18);
    ctx.fillStyle = '#cfe8ff';
    ctx.fillRect(x + wPx / 2 - 52, y - 138, 40, 30);
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(x - wPx / 2 + 34, y - 26, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + wPx / 2 - 34, y - 26, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(x - wPx / 2 + 34, y - 26, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + wPx / 2 - 34, y - 26, 12, 0, Math.PI * 2); ctx.fill();
    // The spinning reel of blades at the front.
    const reelX = x - wPx / 2 - 6;
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const a = (o.reel || 0) + (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(reelX, y - 40);
      ctx.lineTo(reelX + Math.cos(a) * 34, y - 40 + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#ff5c5c';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HARVESTER!', x, y - 168);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('ROLL UNDER — ↓', x, y - 148);
    ctx.textAlign = 'left';
  } else if (o.kind === 'cleaver') {
    // A pendulum blade from the kitchen ceiling: a long chain, a heavy
    // blade sweeping through the turkey's lane. Dangerous while it swings
    // low (near the bottom of its arc); pass when it swings high.
    const ang = Math.sin(o.phase) * 0.85;
    const tipX = x + Math.sin(ang) * 520;
    const tipY = 20 + Math.cos(ang) * 520;
    ctx.strokeStyle = '#8a8f9e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(tipX, tipY); ctx.stroke();
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(ang + 0.6);
    ctx.fillStyle = '#dfe3ea';
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(26, 10); ctx.lineTo(-26, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(-6, -62, 12, 20);
    ctx.restore();
    if (Math.abs(ang) < 0.35) {
      ctx.fillStyle = '#ffcf5c';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CLEAVER!', x, y - 230);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}

function drawPickup(ctx, S, p) {
  const x = TURKEY_X + (p.m - S.distance) * PX_PER_M;
  const y = GROUND_Y - p.y + Math.sin(S.time * 3 + p.bob) * 4;
  ctx.save();
  if (p.kind === 'corn' || p.kind === 'goldenCorn') {
    if (p.kind === 'goldenCorn') {
      ctx.globalAlpha = 0.75 + Math.sin(S.time * 5) * 0.25;
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = p.kind === 'goldenCorn' ? '#ffc93c' : '#ffd76e';
    ctx.beginPath(); ctx.ellipse(x, y, 9, 16, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fce5a';
    ctx.beginPath(); ctx.ellipse(x - 8, y - 12, 6, 10, -0.5, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.ellipse(x, y, 6, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); ctx.stroke();
  } else if (p.kind === 'goldenFeather') {
    // A rare feather of solid gold: twice the meter, three hundred points.
    ctx.globalAlpha = 0.7 + Math.sin(S.time * 6) * 0.3;
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
    ctx.restore();
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#b5651d';
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b06a';
    ctx.beginPath(); ctx.arc(x, y - 2, 11, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === 'wishbone') {
    ctx.strokeStyle = '#f5f0e6';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, y - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x - 9, y - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 9, y - 14); ctx.stroke();
  } else if (p.kind === 'cranberry') {
    ctx.fillStyle = '#d7263d';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(x + i * 11, y + (i % 2) * 6, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (p.kind === 'cornucopia') {
    ctx.globalAlpha = 0.8 + Math.sin(S.time * 5) * 0.2;
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(x - 18, y);
    ctx.quadraticCurveTo(x - 4, y - 26, x + 18, y - 12);
    ctx.quadraticCurveTo(x + 6, y - 2, x - 18, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d7263d';
    ctx.beginPath(); ctx.arc(x + 12, y - 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fce5a';
    ctx.beginPath(); ctx.arc(x + 18, y - 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (p.kind === 'acorn') {
    ctx.fillStyle = '#a06a35';
    ctx.beginPath(); ctx.ellipse(x, y, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.ellipse(x, y - 9, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === 'gravy') {
    ctx.globalAlpha = 0.8 + Math.sin(S.time * 5) * 0.2;
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath(); ctx.ellipse(x, y, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.beginPath(); ctx.ellipse(x, y - 3, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf5c';
    ctx.fillRect(x + 12, y - 8, 8, 4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// --- Screens.
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,10,24,0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
}

export function drawTitle(ctx, S) {
  ctx.save();
  panel(ctx, 240, 90, 800, 420);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('TURKEY RUN 7', VIEW_W / 2, 170);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('The Great Thanksgiving Breakout', VIEW_W / 2, 212);
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('— Midnight Kitchen —', VIEW_W / 2, 244);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Escape the farm, cross the Golden Field, and slip out of', VIEW_W / 2, 292);
  ctx.fillText('the Midnight Kitchen before the Chef serves dinner. 2600 m to freedom!', VIEW_W / 2, 318);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SPACE jump / flap twice / hold to glide   •   SHIFT dash   •   ↓ roll or hide in haystacks', VIEW_W / 2, 366);
  ctx.fillText('G Gobble Blast (5 feathers)   •   F Feather Shield (3 feathers)   •   P pause   •   R restart', VIEW_W / 2, 392);
  ctx.fillStyle = '#7ee081';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Thread past a hazard for a CLOSE! +50  •  Golden feathers charge the meter +2', VIEW_W / 2, 418);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(S.time % 1.4 < 0.9 ? 'PRESS ENTER TO RUN!' : '', VIEW_W / 2, 452);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Dodge ovens, knives, the harvester, the cleavers — and the knives the Chef throws.', VIEW_W / 2, 486);
  ctx.restore();
}

function statLine(ctx, x, y, label, value) {
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(value), x + 430, y);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, S) {
  const escaped = S.mode === 'escaped';
  ctx.save();
  panel(ctx, 290, 70, 700, 500);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7ee081' : '#ff5c5c';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 140);
  ctx.fillStyle = '#fff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'Out the kitchen window and into the night — dinner is cancelled!'
      : 'The farmer got you... but a turkey never stops running. Try again!',
    VIEW_W / 2, 178,
  );
  const st = S.stats;
  statLine(ctx, 360, 222, 'Distance', `${Math.round(S.distance)} m`);
  statLine(ctx, 360, 246, 'Score', Math.round(S.score));
  statLine(ctx, 360, 270, 'Corn / Golden corn', `${st.corn} / ${st.goldenCorn}`);
  statLine(ctx, 360, 294, 'Pies / Wishbones', `${st.pies} / ${st.wishbones}`);
  statLine(ctx, 360, 318, 'Cornucopias / Acorns', `${st.cornucopias} / ${st.acorns}`);
  statLine(ctx, 360, 342, 'Gravy boats / Golden feathers', `${st.gravy} / ${st.goldenFeathers}`);
  statLine(ctx, 360, 366, 'Rolls / Dashes / Gobbles', `${st.rolls} / ${st.dashes} / ${st.gobbles}`);
  statLine(ctx, 360, 390, 'Feather shields raised', st.shields);
  statLine(ctx, 360, 414, 'Close calls (+50 each)', st.nearMisses);
  statLine(ctx, 360, 438, 'Best combo', `x${Math.min(5, 1 + Math.floor(S.bestCombo / 3))} (${S.bestCombo})`);
  ctx.fillStyle = '#ffd76e';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS R TO RUN AGAIN', VIEW_W / 2, 506);
  ctx.restore();
}

// --- The frame.
export function draw(ctx, S) {
  ctx.save();
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake * 22, (Math.random() - 0.5) * S.shake * 22);
  }
  drawSky(ctx, S);
  drawGround(ctx, S);
  for (const o of S.world.obstacles) {
    const x = TURKEY_X + (o.m - S.distance) * PX_PER_M;
    if (x < -220 || x > VIEW_W + 220) continue;
    drawObstacle(ctx, S, o);
  }
  for (const p of S.world.pickups) {
    if (p.taken) continue;
    const x = TURKEY_X + (p.m - S.distance) * PX_PER_M;
    if (x < -40 || x > VIEW_W + 40) continue;
    drawPickup(ctx, S, p);
  }
  drawDog(ctx, S);
  drawCat(ctx, S);
  drawFarmer(ctx, S);
  drawTurkey(ctx, S);
  // Particles.
  for (const p of S.world.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  // Floating score labels.
  ctx.textAlign = 'center';
  for (const f of S.world.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.restore();
}
