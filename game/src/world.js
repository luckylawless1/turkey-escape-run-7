// World generation for Turkey Run 7: chunks of obstacles and pickups are
// spawned ahead of the turkey as it runs, from a seeded RNG so a seed
// replays the same farm. Positions are in metres along the run; the screen
// position is derived from them (see render.js).
import { makeRng } from './random.js';
import { STAGES, TUNE } from './config.js';
import { sfx } from './audio.js';

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    obstacles: [],
    pickups: [],
    particles: [],
    floaters: [],
    spawnedUntil: 30,
    knifeTimer: 2.0,
    harvesterTimer: 0,
    cleaverTimer: 0,
    throwTimer: 0.8,
  };
}

function addObstacle(S, kind, m, extra) {
  S.world.obstacles.push({ kind, m, taken: false, ...extra });
}

function addPickup(S, kind, m, y) {
  S.world.pickups.push({ kind, m, y, taken: false, bob: S.world.rng.next() * 6 });
}

function pickupLine(S, fromM, kind, count, y) {
  for (let i = 0; i < count; i++) addPickup(S, kind, fromM + i * 1.6, y);
}

// One chunk of farm at position m: an obstacle pattern plus a pickup or two.
// The pattern table grows with the stage, so the run gets denser and meaner.
function spawnChunk(S, m) {
  const stage = S.stage;
  const rng = S.world.rng;
  const roll = rng.next();
  const place = (kind, extra) => addObstacle(S, kind, m, extra);

  if (stage === 0) {
    if (roll < 0.3) place('pumpkin', { w: 0.9, h: 52 });
    else if (roll < 0.45) place('haystack', { w: 1.5, h: 92 });
    else if (roll < 0.6) place('oven', { w: 1.1, h: 74 });
    else if (roll < 0.75) place('mud', { w: 2.4, h: 8 });
    else place('pumpkin', { w: 0.9, h: 52 });
    if (rng.chance(0.6)) pickupLine(S, m + 2, 'corn', 3, 46);
    else if (rng.chance(0.4)) addPickup(S, 'feather', m + 2.5, 90);
  } else if (stage === 1) {
    if (roll < 0.28) place('pumpkin', { w: 0.9, h: 52 });
    else if (roll < 0.48) place('scarecrow', { w: 0.8, h: 112 });
    else if (roll < 0.62) place('mud', { w: 2.4, h: 8 });
    else if (roll < 0.76) place('haystack', { w: 1.5, h: 92 });
    else place('oven', { w: 1.1, h: 74 });
    if (rng.chance(0.5)) pickupLine(S, m + 2, 'corn', 3, 46);
    else if (rng.chance(0.35)) addPickup(S, 'pie', m + 2.5, 60);
    else addPickup(S, 'feather', m + 2.5, 110);
  } else if (stage === 2) {
    if (roll < 0.3) place('rollbale', { w: 1.3, h: 66 });
    else if (roll < 0.5) place('stream', { w: 2.1, h: 10 });
    else if (roll < 0.66) place('scarecrow', { w: 0.8, h: 112 });
    else if (roll < 0.8) place('haystack', { w: 1.5, h: 92 });
    else place('pumpkin', { w: 0.9, h: 52 });
    if (rng.chance(0.45)) pickupLine(S, m + 2, 'corn', 4, 46);
    else if (rng.chance(0.4)) addPickup(S, 'wishbone', m + 2.5, 100);
    else addPickup(S, 'feather', m + 2.5, 110);
  } else if (stage === 3) {
    if (roll < 0.3) place('ditch', { w: 1.7, h: 0 });
    else if (roll < 0.52) place('oven', { w: 1.1, h: 74 });
    else if (roll < 0.68) place('scarecrow', { w: 0.8, h: 112 });
    else if (roll < 0.82) place('rollbale', { w: 1.3, h: 66 });
    else place('stream', { w: 2.1, h: 10 });
    if (rng.chance(0.4)) pickupLine(S, m + 2, 'corn', 3, 46);
    else if (rng.chance(0.4)) addPickup(S, 'cranberry', m + 2.5, 60);
    else addPickup(S, 'pie', m + 2.5, 60);
  } else if (stage === 4) {
    if (roll < 0.28) place('ditch', { w: 1.7, h: 0 });
    else if (roll < 0.5) place('scarecrow', { w: 0.8, h: 112 });
    else if (roll < 0.66) place('rollbale', { w: 1.3, h: 66 });
    else if (roll < 0.8) place('oven', { w: 1.1, h: 74 });
    else place('haystack', { w: 1.5, h: 92 });
    if (rng.chance(0.45)) pickupLine(S, m + 2, 'goldenCorn', 3, 46);
    else if (rng.chance(0.4)) addPickup(S, 'cranberry', m + 2.5, 60);
    else if (rng.chance(0.25)) addPickup(S, 'goldenFeather', m + 2.5, 70);
    else addPickup(S, 'feather', m + 2.5, 110);
  } else if (stage === 5) {
    if (roll < 0.3) place('pumpkin', { w: 0.9, h: 52 });
    else if (roll < 0.5) place('rollbale', { w: 1.3, h: 66 });
    else if (roll < 0.66) place('scarecrow', { w: 0.8, h: 112 });
    else if (roll < 0.8) place('ditch', { w: 1.7, h: 0 });
    else place('oven', { w: 1.1, h: 74 });
    if (rng.chance(0.3)) addPickup(S, 'cornucopia', m + 2.5, 70);
    else if (rng.chance(0.5)) pickupLine(S, m + 2, 'acorn', 3, 120);
    else pickupLine(S, m + 2, 'goldenCorn', 3, 46);
    if (rng.chance(0.12)) addPickup(S, 'goldenFeather', m + 5, 70);
  } else {
    // Stage 6 — the Midnight Kitchen: ovens, cleavers, gravy boats.
    if (roll < 0.3) place('oven', { w: 1.1, h: 74 });
    else if (roll < 0.52) place('cleaver', { w: 0.6, h: 200, phase: rng.next() * 6 });
    else if (roll < 0.68) place('pumpkin', { w: 0.9, h: 52 });
    else if (roll < 0.84) place('rollbale', { w: 1.3, h: 66 });
    else place('ditch', { w: 1.7, h: 0 });
    if (rng.chance(0.4)) addPickup(S, 'gravy', m + 2.5, 70);
    else if (rng.chance(0.4)) pickupLine(S, m + 2, 'acorn', 3, 120);
    else if (rng.chance(0.3)) addPickup(S, 'goldenFeather', m + 2.5, 70);
    else addPickup(S, 'feather', m + 2.5, 110);
  }
}

// Falling carving knives: the sky rains steel on a stage timer.
function rainKnives(S, dt) {
  const stage = STAGES[S.stage];
  S.world.knifeTimer -= dt;
  if (S.world.knifeTimer > 0) return;
  S.world.knifeTimer = stage.knifeEvery * (0.8 + S.world.rng.next() * 0.5);
  const count = S.stage >= 5 ? 2 : 1;
  for (let i = 0; i < count; i++) {
    addObstacle(S, 'knife', S.distance + 8 + S.world.rng.next() * 22, {
      w: 0.35, h: 60, y: 460 + S.world.rng.next() * 120, vy: 420, stuck: 0,
    });
  }
}

// The combine harvester rolls in from ahead, only in the Golden Field. The
// field always keeps one harvester in the 45 m ahead, so the player always
// sees the next machine coming — and the playtest can rely on it.
function maybeHarvester(S, dt) {
  if (S.stage !== 5) return;
  for (const o of S.world.obstacles) {
    if (o.kind === 'harvester' && o.m > S.distance && o.m < S.distance + 45) return;
  }
  addObstacle(S, 'harvester', S.distance + 30, {
    w: 3.6, h: 150, approach: 3.5, reel: 0,
  });
}

// A cleaver swings down from the kitchen ceiling, only at night. The
// kitchen always keeps one cleaver in the 45 m ahead, so the player always
// sees the next blade coming — and the playtest can rely on it.
function maybeCleaver(S, dt) {
  if (S.stage !== 6) return;
  for (const o of S.world.obstacles) {
    if (o.kind === 'cleaver' && o.m > S.distance && o.m < S.distance + 45) return;
  }
  addObstacle(S, 'cleaver', S.distance + 28, {
    w: 0.6, h: 200, phase: S.world.rng.next() * 6,
  });
}

// The Chef hurls a carving knife at the turkey, only in the kitchen. It
// leaves his hand just behind the turkey and outruns the run, so it must be
// jumped over (feet above the blade) or rolled under. It spawns 6 m behind
// the turkey — inside the cull margin, so it is never swept away at birth.
function maybeThrowKnife(S, dt) {
  if (S.stage !== 6) return;
  S.world.throwTimer -= dt;
  if (S.world.throwTimer > 0) return;
  S.world.throwTimer = TUNE.throwEvery * (0.9 + S.world.rng.next() * 0.3);
  addObstacle(S, 'throwknife', S.distance - 6, { w: 0.7, h: 12 });
  sfx.throwKnife();
}

export function updateWorld(S, dt) {
  const w = S.world;
  // Spawn chunks ahead until the horizon is full.
  while (w.spawnedUntil < S.distance + 70) {
    const gap = 8 + w.rng.next() * 6;
    spawnChunk(S, w.spawnedUntil);
    w.spawnedUntil += gap;
  }
  rainKnives(S, dt);
  maybeHarvester(S, dt);
  maybeCleaver(S, dt);
  maybeThrowKnife(S, dt);

  // Move the moving hazards.
  for (const o of w.obstacles) {
    if (o.kind === 'harvester') {
      o.m -= o.approach * dt;
      o.reel += dt * 9;
    } else if (o.kind === 'rollbale') {
      o.m -= 1.1 * dt;
    } else if (o.kind === 'knife') {
      if (o.stuck > 0) {
        o.stuck -= dt;
      } else {
        o.y -= o.vy * dt;
        if (o.y <= 0) { o.y = 0; o.stuck = 1.6; }
      }
    } else if (o.kind === 'cleaver') {
      o.phase += dt * 1.7;
    } else if (o.kind === 'throwknife') {
      o.m += TUNE.throwSpeed * dt;
    }
  }
  // Cull whatever is far behind — and a thrown knife once it has flown
  // 45 m ahead, so the kitchen never fills with spent blades.
  const behind = S.distance - 8;
  w.obstacles = w.obstacles.filter((o) => o.m > behind
    && !(o.kind === 'knife' && o.stuck <= 0 && o.y <= 0)
    && !(o.kind === 'throwknife' && o.m > S.distance + 45));
  w.pickups = w.pickups.filter((p) => !p.taken && p.m > behind);

  // Particles and floating score labels age out.
  for (const p of w.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    p.life -= dt;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
  for (const f of w.floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  w.floaters = w.floaters.filter((f) => f.life > 0);
}

// Kinds of obstacles and pickups within 30 m ahead — the debug view and
// the HUD use it for warnings ("HARVESTER!", "CLEAVER!").
export function kindsNear(S, ahead = 30) {
  const kinds = [];
  for (const o of S.world.obstacles) {
    if (o.m >= S.distance - 1 && o.m <= S.distance + ahead && !kinds.includes(o.kind)) {
      kinds.push(o.kind);
    }
  }
  for (const p of S.world.pickups) {
    if (!p.taken && p.m >= S.distance - 1 && p.m <= S.distance + ahead && !kinds.includes(p.kind)) {
      kinds.push(p.kind);
    }
  }
  return kinds;
}

export function nearestHaystack(S) {
  let best = null;
  for (const o of S.world.obstacles) {
    if (o.kind !== 'haystack') continue;
    const d = Math.abs(o.m - S.distance);
    if (d < 3 && (!best || d < Math.abs(best.m - S.distance))) best = o;
  }
  return best;
}

export function burst(S, x, y, color, n) {
  for (let i = 0; i < (n || 10); i++) {
    S.world.particles.push({
      x, y,
      vx: (S.world.rng.next() - 0.5) * 320,
      vy: -S.world.rng.next() * 260,
      life: 0.5 + S.world.rng.next() * 0.4,
      color,
    });
  }
}

export function floater(S, x, y, text, color) {
  S.world.floaters.push({ x, y, text, color: color || '#fff', life: 1.1 });
}
