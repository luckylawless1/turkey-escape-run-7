// The turkey's body: running, jumping, flapping twice, gliding, dashing,
// rolling, hiding — plus every collision, pickup, near-miss, hit and point
// of score.
import { GROUND_Y, TURKEY_X, PX_PER_M, TUNE, STAGES, PICKUP_POINTS, stageAt } from './config.js';
import { nearestHaystack, kindsNear, burst, floater } from './world.js';
import { sfx } from './audio.js';

export function createTurkey() {
  return {
    y: 0, vy: 0, onGround: true, jumps: 0, flaps: 0,
    gliding: false, rolling: false, rollT: 0, rollCd: 0,
    hidden: false, dashT: 0, stamina: TUNE.staminaMax,
    invulnT: 0, shield: false, shieldT: 0, speedMul: 1,
  };
}

export function turkeyHeight(t) {
  return t.rolling ? 26 : 64;
}

// Screen box of the turkey, in canvas pixels.
export function turkeyBox(S) {
  const t = S.turkey;
  const h = turkeyHeight(t);
  return {
    x0: TURKEY_X - 26, x1: TURKEY_X + 26,
    y0: GROUND_Y - t.y - h, y1: GROUND_Y - t.y,
  };
}

function obstacleBox(S, o) {
  const x = TURKEY_X + (o.m - S.distance) * PX_PER_M;
  const wPx = (o.w || 1) * PX_PER_M;
  if (o.kind === 'knife') {
    // A falling knife: its tip is at y above the ground.
    return { x0: x - 8, x1: x + 8, y0: GROUND_Y - o.y - o.h, y1: GROUND_Y - o.y, live: o.stuck <= 0 };
  }
  if (o.kind === 'ditch' || o.kind === 'stream') {
    return { x0: x - wPx / 2, x1: x + wPx / 2, y0: GROUND_Y - 2, y1: GROUND_Y + 4, pit: true };
  }
  if (o.kind === 'harvester') {
    return { x0: x - wPx / 2, x1: x + wPx / 2, y0: GROUND_Y - o.h, y1: GROUND_Y, blade: 40 };
  }
  if (o.kind === 'cleaver') {
    // The pendulum blade: dangerous only while it swings low through the
    // turkey's lane. The tip is what matters, not the pivot.
    const ang = Math.sin(o.phase) * 0.85;
    const tipX = x + Math.sin(ang) * 520;
    const tipY = 20 + Math.cos(ang) * 520;
    const low = Math.abs(ang) < 0.35;
    return { x0: tipX - 16, x1: tipX + 16, y0: tipY - 70, y1: tipY + 20, live: low };
  }
  if (o.kind === 'throwknife') {
    // The Chef's hurled blade, spinning through the air at chest height:
    // jump clean over it (feet above the blade) or roll under it.
    return { x0: x - 14, x1: x + 14, y0: GROUND_Y - 62, y1: GROUND_Y - 28, live: true };
  }
  if (o.kind === 'mud') {
    return { x0: x - wPx / 2, x1: x + wPx / 2, y0: GROUND_Y - 4, y1: GROUND_Y, mud: true };
  }
  return { x0: x - wPx / 2, x1: x + wPx / 2, y0: GROUND_Y - (o.h || 50), y1: GROUND_Y };
}

function boxesOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

// The gap between two boxes that do not overlap: 0 where they touch, the
// edge-to-edge distance where they stand apart.
function boxesGap(a, b) {
  if (boxesOverlap(a, b)) return 0;
  const dx = Math.max(b.x0 - a.x1, a.x0 - b.x1, 0);
  const dy = Math.max(b.y0 - a.y1, a.y0 - b.y1, 0);
  return Math.hypot(dx, dy);
}

export function currentSpeed(S) {
  const stage = STAGES[S.stage];
  let speed = stage.speed;
  if (S.turkey.dashT > 0) speed *= TUNE.dashBoost;
  if (S.turkey.rolling) speed *= TUNE.rollSpeed;
  if (S.feastT > 0) speed *= 1.12;
  if (S.turkey.hidden) speed = 0;
  return speed;
}

function stageBonus(S) {
  const stage = STAGES[S.stage];
  let bonus = stage.pickupBonus || 1;
  if (S.feastT > 0) bonus *= 2;
  return bonus;
}

function awardPickup(S, p) {
  const mult = Math.min(TUNE.comboMax, 1 + Math.floor(S.combo / 3));
  const base = PICKUP_POINTS[p.kind] || 0;
  const pts = base * mult * stageBonus(S);
  S.score += pts;
  const x = TURKEY_X + (p.m - S.distance) * PX_PER_M;
  const y = GROUND_Y - p.y;
  if (p.kind === 'feather') {
    S.gobble = Math.min(TUNE.gobbleMax, S.gobble + 1);
    S.stats.feathers += 1;
    sfx.feather();
    floater(S, x, y, 'FEATHER +1', '#ffd76e');
  } else if (p.kind === 'goldenFeather') {
    S.gobble = Math.min(TUNE.gobbleMax, S.gobble + 2);
    S.stats.goldenFeathers += 1;
    sfx.goldenFeather();
    burst(S, x, y, '#ffd76e', 16);
    floater(S, x, y, 'GOLDEN FEATHER! +2', '#ffd76e');
  } else if (p.kind === 'cranberry') {
    S.feastT = TUNE.feastTime;
    S.stats.cranberries += 1;
    sfx.feast();
    floater(S, x, y, 'FEAST RUSH!', '#ff5c8a');
  } else if (p.kind === 'cornucopia') {
    S.stats.cornucopias += 1;
    sfx.cornucopia();
    burst(S, x, y, '#ffc93c', 18);
    floater(S, x, y, 'CORNUCOPIA! +800', '#ffc93c');
  } else if (p.kind === 'gravy') {
    S.stats.gravy += 1;
    sfx.gravy();
    burst(S, x, y, '#ffcf5c', 14);
    floater(S, x, y, 'GRAVY BOAT! +500', '#ffcf5c');
  } else {
    if (p.kind === 'corn') S.stats.corn += 1;
    if (p.kind === 'pie') S.stats.pies += 1;
    if (p.kind === 'wishbone') S.stats.wishbones += 1;
    if (p.kind === 'goldenCorn') S.stats.goldenCorn += 1;
    if (p.kind === 'acorn') S.stats.acorns += 1;
    sfx.pickup();
    floater(S, x, y, `+${pts}`, '#fff');
  }
  S.combo += 1;
  S.comboT = TUNE.comboWindow;
  S.bestCombo = Math.max(S.bestCombo, S.combo);
}

// A hit lands: the shield eats it, or a heart goes and the farmer closes in.
export function takeHit(S, source) {
  const t = S.turkey;
  if (t.invulnT > 0 || S.mode !== 'playing' || t.hidden) return false;
  if (t.shield) {
    t.shield = false;
    t.shieldT = 0;
    t.invulnT = 0.8;
    S.stats.shieldsBlocked = (S.stats.shieldsBlocked || 0) + 1;
    sfx.shieldBreak();
    burst(S, TURKEY_X, GROUND_Y - 40, '#ffe27a', 16);
    floater(S, TURKEY_X, GROUND_Y - 110, 'SHIELD BLOCKED!', '#ffe27a');
    return true;
  }
  S.hearts -= 1;
  S.stats.hits += 1;
  t.invulnT = TUNE.invulnTime;
  S.farmer.gap = Math.max(2, S.farmer.gap - 6);
  S.shake = 0.35;
  sfx.hit();
  burst(S, TURKEY_X, GROUND_Y - 40, '#ff5c5c', 14);
  floater(S, TURKEY_X, GROUND_Y - 110, `OUCH! ${source}`, '#ff8a8a');
  if (S.hearts <= 0) {
    S.mode = 'caught';
    S.endReason = 'caught';
  }
  return true;
}

// A CLOSE call: a live hazard threads past within a hair of the turkey
// without touching it. Once per hazard, +50 and a cheer — the reward for
// jumping late, gliding low, or rolling at the last heartbeat.
export function maybeNearMiss(S, o, ob) {
  const t = S.turkey;
  if (o.nearMissed || t.hidden || S.mode !== 'playing') return;
  if (ob.live === false) return;
  const gap = boxesGap(turkeyBox(S), ob);
  if (gap > 0 && gap <= TUNE.nearMissPx) {
    o.nearMissed = true;
    S.stats.nearMisses += 1;
    S.score += TUNE.nearMissPts;
    sfx.nearMiss();
    floater(S, TURKEY_X, GROUND_Y - 130, 'CLOSE! +50', '#7ee081');
  }
}

export function fireGobble(S) {
  if (S.gobble < TUNE.gobbleMax || S.mode !== 'playing') return false;
  S.gobble = 0;
  S.stats.gobbles += 1;
  S.farmer.gap = Math.min(40, S.farmer.gap + 12);
  // The blast scatters every falling knife nearby.
  for (const o of S.world.obstacles) {
    if (o.kind === 'knife' && Math.abs(o.m - S.distance) < 12) {
      o.stuck = 0;
      o.y = 520;
    }
  }
  sfx.gobble();
  burst(S, TURKEY_X, GROUND_Y - 50, '#ffd76e', 22);
  floater(S, TURKEY_X, GROUND_Y - 130, 'GOBBLE BLAST!', '#ffd76e');
  return true;
}

export function raiseShield(S) {
  const t = S.turkey;
  if (S.gobble < TUNE.shieldCost || t.shield || S.mode !== 'playing') return false;
  S.gobble -= TUNE.shieldCost;
  t.shield = true;
  t.shieldT = TUNE.shieldTime;
  S.stats.shields += 1;
  sfx.shield();
  burst(S, TURKEY_X, GROUND_Y - 40, '#ffe27a', 14);
  floater(S, TURKEY_X, GROUND_Y - 130, 'FEATHER SHIELD!', '#ffe27a');
  return true;
}

export function updateTurkey(S, input, dt) {
  const t = S.turkey;
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.rollCd > 0) t.rollCd -= dt;
  if (t.shieldT > 0) {
    t.shieldT -= dt;
    if (t.shieldT <= 0) t.shield = false;
  }
  if (S.comboT > 0) {
    S.comboT -= dt;
    if (S.comboT <= 0) S.combo = 0;
  }
  if (S.feastT > 0) S.feastT -= dt;

  // --- Input: jump / flap / glide. Two mid-air flaps now: the second one
  // lifts the turkey again, so a mistimed jump can still be saved.
  if (input.anyPressed(['Space', 'ArrowUp', 'KeyW'])) {
    if (t.hidden) {
      t.hidden = false;
      S.farmer.state = 'chase';
      S.farmer.stateT = 0;
    } else if (t.onGround) {
      t.vy = TUNE.jumpVel;
      t.onGround = false;
      t.jumps = 1;
      t.rolling = false;
      sfx.jump();
    } else if (t.flaps < TUNE.maxFlaps) {
      t.vy = TUNE.flapVel;
      t.flaps += 1;
      sfx.flap();
    }
  }
  t.gliding = false;
  if (!t.onGround && t.vy < 200 && input.anyHeld(['Space', 'ArrowUp', 'KeyW'])) {
    t.gliding = true;
  }

  // --- Dash.
  if (input.anyPressed(['ShiftLeft', 'ShiftRight']) && t.stamina >= TUNE.dashCost && t.dashT <= 0 && !t.hidden) {
    t.stamina -= TUNE.dashCost;
    t.dashT = TUNE.dashTime;
    S.stats.dashes += 1;
    sfx.dash();
  }
  if (t.dashT > 0) t.dashT -= dt;
  t.stamina = Math.min(TUNE.staminaMax, t.stamina + TUNE.staminaRegen * dt);

  // --- Down: hide in a haystack, or tuck into a roll.
  if (input.anyPressed(['ArrowDown', 'KeyS'])) {
    const hay = nearestHaystack(S);
    if (hay && t.onGround && !t.hidden) {
      t.hidden = true;
      S.farmer.state = 'suspicious';
      S.farmer.stateT = 0;
      sfx.land();
    } else if (t.onGround && !t.hidden && t.rollCd <= 0 && !t.rolling) {
      t.rolling = true;
      t.rollT = TUNE.rollTime;
      S.stats.rolls += 1;
      sfx.roll();
    }
  }
  if (t.rolling) {
    t.rollT -= dt;
    if (t.rollT <= 0) {
      t.rolling = false;
      t.rollCd = TUNE.rollCooldown;
    }
  }

  // --- Vertical physics.
  if (!t.onGround) {
    if (t.gliding) t.vy = Math.max(t.vy - 500 * dt, -TUNE.glideFall);
    else t.vy -= TUNE.gravity * dt;
    t.y += t.vy * dt;
    if (t.y <= 0) {
      t.y = 0;
      t.vy = 0;
      t.onGround = true;
      t.flaps = 0;
      sfx.land();
    }
  }

  // --- Move forward and bank distance points.
  const speed = currentSpeed(S);
  S.distance += speed * dt;
  S.score += speed * dt * 10;

  // --- Stage transitions.
  const stage = stageAt(S.distance);
  if (stage !== S.stage) {
    S.stage = stage;
    S.stageT = 0;
    const st = STAGES[stage];
    floater(S, TURKEY_X + 120, 180, st.name, st.accent);
  }
  S.stageT += dt;

  // --- Mud slows the run.
  let inMud = false;
  const box = turkeyBox(S);
  for (const o of S.world.obstacles) {
    if (o.kind !== 'mud') continue;
    const ob = obstacleBox(S, o);
    if (box.x0 < ob.x1 && box.x1 > ob.x0 && t.onGround) inMud = true;
  }
  if (inMud) S.distance -= speed * dt * 0.35;

  // --- Pickups.
  for (const p of S.world.pickups) {
    if (p.taken) continue;
    const px = TURKEY_X + (p.m - S.distance) * PX_PER_M;
    const py = GROUND_Y - p.y + Math.sin(S.time * 3 + p.bob) * 4;
    if (Math.abs(px - TURKEY_X) < 44 && Math.abs(py - (GROUND_Y - t.y - 34)) < 56) {
      p.taken = true;
      awardPickup(S, p);
    }
  }

  // --- Hazard collisions.
  for (const o of S.world.obstacles) {
    if (o.kind === 'haystack' || o.kind === 'mud') continue;
    const ob = obstacleBox(S, o);
    if (ob.live === false) continue;
    if (ob.pit) {
      // A pit only bites a turkey that is on the ground over it.
      if (t.onGround && box.x0 < ob.x1 && box.x1 > ob.x0) {
        takeHit(S, o.kind === 'ditch' ? 'DITCH!' : 'STREAM!');
        // Pop the turkey out of the pit so one pit cannot eat all hearts.
        t.vy = TUNE.jumpVel * 0.7;
        t.onGround = false;
      }
      continue;
    }
    if (o.kind === 'harvester') {
      // The blade bar is low: roll under it, or clear the whole machine.
      const blade = { x0: ob.x0, x1: ob.x1, y0: GROUND_Y - ob.blade, y1: GROUND_Y };
      const body = { x0: ob.x0, x1: ob.x1, y0: ob.y0, y1: GROUND_Y - ob.blade };
      if (boxesOverlap(box, blade) && !t.rolling) { takeHit(S, 'HARVESTER!'); continue; }
      if (boxesOverlap(box, body)) { takeHit(S, 'HARVESTER!'); continue; }
      maybeNearMiss(S, o, ob);
      continue;
    }
    if (boxesOverlap(box, ob)) takeHit(S, o.kind.toUpperCase() + '!');
    else maybeNearMiss(S, o, ob);
    if (S.mode !== 'playing') return;
  }

  // --- The farmer closes in; caught when the gap is gone. The gap is a
  // race: it grows while the turkey outruns the farmer's pace, shrinks on
  // hits, lunges and dawdling, and grows while the farmer searches a
  // haystack the turkey is hiding in.
  const farmerPace = STAGES[S.stage].speed * 0.98 + (S.farmer.state === 'chase' ? 1.2 : 0);
  if (t.hidden) {
    S.farmer.gap += 0.9 * dt;
  } else {
    const effSpeed = currentSpeed(S) * (inMud ? 0.65 : 1);
    S.farmer.gap += (effSpeed - farmerPace) * dt;
  }
  S.farmer.gap = Math.max(0, Math.min(40, S.farmer.gap));
  if (S.farmer.gap <= TUNE.farmerCatchGap) {
    S.farmer.gap = 0;
    S.mode = 'caught';
    S.endReason = 'caught';
  }

  // --- The goal: the Thanksgiving table at 2600 m.
  if (S.distance >= 2600) {
    S.distance = 2600;
    S.mode = 'escaped';
    S.endReason = 'escaped';
    sfx.escaped();
  }
}

// What the playtest and the HUD read every frame.
export function debugView(S) {
  const t = S.turkey;
  return {
    mode: S.mode,
    distance: Math.round(S.distance * 10) / 10,
    score: Math.round(S.score),
    turkeyY: Math.round(t.y),
    flaps: t.flaps,
    gliding: t.gliding,
    stamina: Math.round(t.stamina),
    dashes: S.stats.dashes,
    feathers: S.gobble,
    gobbles: S.stats.gobbles,
    gap: Math.round(S.farmer.gap * 10) / 10,
    feastT: Math.round(S.feastT * 10) / 10,
    stage: S.stage,
    nearKinds: kindsNear(S),
    harvesterGap: harvesterGap(S),
    rolling: t.rolling,
    rolls: S.stats.rolls,
    hidden: t.hidden,
    farmerState: S.farmer.state,
    dogActive: S.dog.active,
    dogState: S.dog.state,
    catActive: S.cat.active,
    catState: S.cat.state,
    shield: t.shield,
    shields: S.stats.shields,
    hearts: S.hearts,
    combo: S.combo,
    nearMisses: S.stats.nearMisses,
    goldenFeathers: S.stats.goldenFeathers,
  };
}

function harvesterGap(S) {
  let best = null;
  for (const o of S.world.obstacles) {
    if (o.kind !== 'harvester') continue;
    const gap = o.m - S.distance;
    if (gap > -4 && (best === null || gap < best)) best = gap;
  }
  return best === null ? null : Math.round(best * 10) / 10;
}
