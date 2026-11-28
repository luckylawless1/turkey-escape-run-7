// Turkey Run 7 — entry point. Owns the game state, the frame loop, the
// staged screenshot scenes (?seed=&shot=), and the debug hooks the playtest
// drives (window.__gameDebug, window.__turkey, window.__shotReady).
import { VIEW_W, VIEW_H, GROUND_Y, STAGES, stageAt, KEYS } from './config.js';
import { createInput } from './input.js';
import { createWorld, updateWorld, kindsNear } from './world.js';
import { createTurkey, updateTurkey, fireGobble, raiseShield, takeHit, debugView } from './physics.js';
import { createDog, updateDog } from './dog.js';
import { createCat, updateCat } from './cat.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { draw, drawTitle, drawEnd } from './render.js';
import { drawHud, drawStageCard } from './hud.js';
import { initAudio, sfx, startMusic, setMusicTempo, playJingle } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261128');
const shot = params.get('shot') || '';

export function createState(seedValue) {
  return {
    seed: seedValue,
    time: 0,
    mode: 'title',
    distance: 0,
    score: 0,
    hearts: 3,
    combo: 0,
    comboT: 0,
    bestCombo: 0,
    gobble: 0,
    feastT: 0,
    stage: 0,
    stageT: 0,
    shake: 0,
    endReason: '',
    nearKinds: [],
    turkey: createTurkey(),
    farmer: createFarmer(),
    dog: createDog(),
    cat: createCat(),
    world: createWorld(seedValue),
    stats: {
      corn: 0, goldenCorn: 0, feathers: 0, goldenFeathers: 0, pies: 0, wishbones: 0,
      cranberries: 0, cornucopias: 0, acorns: 0, gravy: 0,
      dashes: 0, rolls: 0, gobbles: 0, shields: 0, shieldsBlocked: 0, hits: 0,
      nearMisses: 0,
    },
  };
}

let S = createState(seed);
const input = createInput();

function resetRun() {
  const fresh = createState((Date.now() % 90000) + 1000);
  fresh.time = S.time;
  S = fresh;
  S.mode = 'playing';
  initAudio();
  startMusic(STAGES[0]);
  sfx.click();
}

function placeAhead(S, kind, m, extra) {
  S.world.obstacles.push({ kind, m, taken: false, ...extra });
}

function placePickup(S, kind, m, y) {
  S.world.pickups.push({ kind, m, y, taken: false, bob: 0 });
}

// Stage a screenshot scene: a fixed, readable moment of the game, built
// from the same live state the player runs in — never a fake render.
// Chunks spawn 30 m ahead of the staged spot, so no random chunk lands on
// the turkey the moment the scene opens.
function stageShot(name) {
  const st = S;
  st.world.spawnedUntil = st.distance + 30;
  if (name === 'title') {
    st.mode = 'title';
  } else if (name === 'chase') {
    st.mode = 'playing';
    st.distance = 300;
    st.stage = stageAt(300);
    st.gobble = 5;
    st.feastT = 8;
    st.dog.active = true;
    st.dog.state = 'windup';
    st.dog.stateT = 0.35;
    st.cat.active = true;
    st.cat.state = 'crouch';
    st.cat.stateT = 0.6;
    st.farmer.gap = 18;
    st.world.spawnedUntil = 330;
    placeAhead(st, 'pumpkin', 312, { w: 0.9, h: 52 });
    placePickup(st, 'corn', 308, 46);
    placePickup(st, 'feather', 310, 90);
  } else if (name === 'dawn') {
    st.mode = 'playing';
    st.distance = 1500;
    st.stage = stageAt(1500);
    st.world.spawnedUntil = 1530;
    placeAhead(st, 'ditch', 1508, { w: 1.7, h: 0 });
    placeAhead(st, 'scarecrow', 1515, { w: 0.8, h: 112 });
    placeAhead(st, 'rollbale', 1522, { w: 1.3, h: 66 });
    placePickup(st, 'goldenCorn', 1510, 46);
    st.cat.active = true;
    st.cat.state = 'stalk';
    st.cat.stateT = 0;
    st.farmer.gap = 16;
  } else if (name === 'golden') {
    st.mode = 'playing';
    st.distance = 1900;
    st.stage = stageAt(1900);
    st.world.spawnedUntil = 1930;
    st.turkey.rolling = true;
    st.turkey.rollT = 0.9;
    placeAhead(st, 'harvester', 1908, { w: 3.6, h: 150, approach: 3.5, reel: 0 });
    placeAhead(st, 'pumpkin', 1918, { w: 0.9, h: 52 });
    placePickup(st, 'cornucopia', 1912, 70);
    placePickup(st, 'acorn', 1915, 120);
    st.cat.active = true;
    st.cat.state = 'stalk';
    st.cat.stateT = 0;
    st.farmer.gap = 14;
  } else if (name === 'kitchen') {
    st.mode = 'playing';
    st.distance = 2300;
    st.stage = stageAt(2300);
    st.world.spawnedUntil = 2330;
    st.turkey.shield = true;
    st.turkey.shieldT = 6;
    st.gobble = 2;
    // The blade starts swung high, so the shield survives the opening beat.
    placeAhead(st, 'cleaver', 2312, { w: 0.6, h: 200, phase: 1.57 });
    placeAhead(st, 'oven', 2320, { w: 1.1, h: 74 });
    placeAhead(st, 'pumpkin', 2324, { w: 0.9, h: 52 });
    // A knife the Chef has just hurled, whistling past ahead of the turkey,
    // and a golden feather waiting on the run's line.
    placeAhead(st, 'throwknife', 2304, { w: 0.7, h: 12 });
    placePickup(st, 'goldenFeather', 2306, 70);
    placePickup(st, 'gravy', 2314, 70);
    placePickup(st, 'feather', 2316, 110);
    st.farmer.gap = 10;
    st.farmer.isChef = true;
    st.dog.active = true;
    st.dog.state = 'trail';
    st.dog.stateT = 0;
  } else if (name === 'close') {
    // A near-miss, staged: a falling knife hangs 26 px above the turkey's
    // head as the run passes under it — close enough to count, never a hit.
    st.mode = 'playing';
    st.distance = 300;
    st.stage = stageAt(300);
    st.world.spawnedUntil = 330;
    placeAhead(st, 'knife', 300.6, { w: 0.35, h: 60, y: 90, vy: 0, stuck: 0 });
    st.farmer.gap = 20;
  } else if (name === 'hide') {
    st.mode = 'playing';
    st.distance = 300;
    st.stage = stageAt(300);
    st.world.spawnedUntil = 330;
    placeAhead(st, 'haystack', 300.5, { w: 1.5, h: 92 });
    st.turkey.hidden = true;
    st.farmer.state = 'suspicious';
    st.farmer.stateT = 0;
    st.farmer.gap = 14;
    st.dog.active = true;
    st.dog.state = 'trail';
    st.dog.stateT = 0;
  } else if (name === 'escaped') {
    st.mode = 'escaped';
    st.endReason = 'escaped';
    st.distance = 2600;
    st.stage = 6;
    st.score = 31200;
    st.stats.corn = 41;
    st.stats.goldenCorn = 12;
    st.stats.pies = 5;
    st.stats.wishbones = 3;
    st.stats.cornucopias = 2;
    st.stats.acorns = 9;
    st.stats.gravy = 4;
    st.stats.goldenFeathers = 3;
    st.stats.nearMisses = 7;
    st.stats.rolls = 6;
    st.stats.dashes = 11;
    st.stats.gobbles = 3;
    st.stats.shields = 2;
    st.bestCombo = 14;
  }
  window.__shotReady = true;
}

// Debug hooks: the playtest drives the game through these, and only these.
window.__turkey = {
  warp(m) {
    S.distance = m;
    S.stage = stageAt(m);
    S.world.spawnedUntil = Math.max(S.world.spawnedUntil, m);
  },
  grantGobble() { S.gobble = 5; },
  grantFeathers() { S.gobble = 5; },
  forceCaught() {
    S.mode = 'caught';
    S.endReason = 'caught';
    sfx.caught();
  },
  forceEscaped() {
    S.mode = 'escaped';
    S.endReason = 'escaped';
    S.distance = 2600;
    sfx.escaped();
  },
  forceHit() { takeHit(S, 'TEST'); },
};
window.__shotReady = false;


// --- The frame loop.
let last = performance.now();
let prevStage = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.time += dt;
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 1.4);

  if (S.mode === 'title') {
    if (input.anyPressed(KEYS.start)) {
      resetRun();
    }
  } else if (S.mode === 'playing') {
    if (input.anyPressed(KEYS.pause)) {
      S.mode = 'paused';
      sfx.click();
    } else if (input.anyPressed(KEYS.restart)) {
      resetRun();
    } else {
      if (input.anyPressed(KEYS.gobble)) fireGobble(S);
      if (input.anyPressed(KEYS.shield)) raiseShield(S);
      const stageBefore = S.stage;
      updateWorld(S, dt);
      updateTurkey(S, input, dt);
      updateDog(S, dt);
      updateCat(S, dt);
      updateFarmer(S, dt);
      S.nearKinds = kindsNear(S);
      if (S.stage !== stageBefore) {
        const st = STAGES[S.stage];
        playJingle(st.jingle);
        sfx.stage();
        setMusicTempo(st);
      }
      if (S.mode === 'caught') sfx.caught();
      if (S.mode === 'escaped') sfx.escaped();
    }
  } else if (S.mode === 'paused') {
    if (input.anyPressed(KEYS.pause)) {
      S.mode = 'playing';
      sfx.click();
    } else if (input.anyPressed(KEYS.restart)) {
      resetRun();
    }
  } else if (S.mode === 'caught' || S.mode === 'escaped') {
    if (input.anyPressed(KEYS.restart)) resetRun();
  }

  // Draw.
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  draw(ctx, S);
  if (S.mode === 'title') {
    drawTitle(ctx, S);
  } else if (S.mode === 'caught' || S.mode === 'escaped') {
    drawEnd(ctx, S);
  } else {
    drawHud(ctx, S);
    drawStageCard(ctx, S);
    if (S.mode === 'paused') {
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,24,0.6)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 54px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText('P to resume  •  R to restart', VIEW_W / 2, VIEW_H / 2 + 40);
      ctx.restore();
    }
  }

  window.__gameDebug = debugView(S);
  input.endFrame();
  requestAnimationFrame(frame);
}

// Boot: stage the requested screenshot scene (or the title screen), then run.
if (shot) stageShot(shot);
window.__shotReady = true;
requestAnimationFrame(frame);
