// Mittens the barn cat. She joins the hunt past 500 m: stalking ahead of
// the turkey, crouching low, then pouncing across its path. A pounce that
// lands while the turkey is on the ground trips it — a heart and a stumble.
import { TUNE } from './config.js';
import { takeHit } from './physics.js';
import { sfx } from './audio.js';

export function createCat() {
  return { active: false, state: 'idle', stateT: 0, x: 0, y: 0, pounces: 0 };
}

export function updateCat(S, dt) {
  const cat = S.cat;
  if (!cat.active && S.distance > TUNE.catActivateM && S.mode === 'playing') {
    cat.active = true;
    cat.state = 'stalk';
    cat.stateT = 0;
  }
  if (!cat.active) return;
  cat.stateT += dt;

  if (cat.state === 'stalk') {
    if (cat.stateT > 4.5) {
      cat.state = 'crouch';
      cat.stateT = 0;
      sfx.meow();
    }
  } else if (cat.state === 'crouch') {
    if (cat.stateT > 1.1) {
      cat.state = 'pounce';
      cat.stateT = 0;
      cat.pounces += 1;
    }
  } else if (cat.state === 'pounce') {
    // The pounce crosses the turkey's spot half a second in.
    if (cat.stateT > 0.45 && cat.stateT < 0.75 && S.turkey.onGround && !S.turkey.hidden) {
      takeHit(S, 'MITTENS!');
    }
    if (cat.stateT > 0.9) {
      cat.state = 'retreat';
      cat.stateT = 0;
    }
  } else if (cat.state === 'retreat') {
    if (cat.stateT > 2.5) {
      cat.state = 'stalk';
      cat.stateT = 0;
    }
  }
}
