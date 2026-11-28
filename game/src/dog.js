// Buster the farm dog. He joins the chase past 120 m: trailing behind the
// turkey, winding up, then lunging. A lunge that connects slams the farmer's
// gap shut; when the turkey hides, Buster sniffs around the haystack.
import { TUNE } from './config.js';
import { sfx } from './audio.js';

export function createDog() {
  return { active: false, state: 'idle', stateT: 0, x: 0, y: 0, lunges: 0 };
}

export function updateDog(S, dt) {
  const dog = S.dog;
  if (!dog.active && S.distance > TUNE.dogActivateM && S.mode === 'playing') {
    dog.active = true;
    dog.state = 'trail';
    dog.stateT = 0;
  }
  if (!dog.active) return;
  dog.stateT += dt;

  if (S.turkey.hidden) {
    if (dog.state !== 'trail') {
      dog.state = 'trail';
      dog.stateT = 0;
    }
    return;
  }

  if (dog.state === 'trail') {
    // Trail just behind the turkey; every few seconds he winds up a lunge.
    if (dog.stateT > 3.2 + (S.stage % 3)) {
      dog.state = 'windup';
      dog.stateT = 0;
      sfx.bark();
    }
  } else if (dog.state === 'windup') {
    if (dog.stateT > 0.9) {
      dog.state = 'lunge';
      dog.stateT = 0;
      dog.lunges += 1;
      sfx.bark();
    }
  } else if (dog.state === 'lunge') {
    // The lunge closes the farmer's gap hard if the turkey is still there.
    if (dog.stateT > 0.25 && dog.stateT < 0.7) {
      S.farmer.gap = Math.max(1.5, S.farmer.gap - 9 * dt);
    }
    if (dog.stateT > 0.8) {
      dog.state = 'trail';
      dog.stateT = 0;
    }
  }
}
