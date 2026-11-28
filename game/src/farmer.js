// The farmer — and, once the run reaches the kitchen, the Chef. He trails
// the turkey at the gap in metres: trail when far, suspicious when the
// turkey vanishes into a haystack, searching while he looks, chase when he
// is close enough to smell dinner. In the kitchen he wears the toque, moves
// faster, and hurls carving knives instead of only waving one.
import { sfx } from './audio.js';

export function createFarmer() {
  return { gap: 22, state: 'trail', stateT: 0, isChef: false };
}

export function updateFarmer(S, dt) {
  const f = S.farmer;
  f.stateT += dt;
  f.isChef = S.stage >= 6;

  if (S.turkey.hidden) {
    if (f.state !== 'suspicious' && f.state !== 'search') {
      f.state = 'suspicious';
      f.stateT = 0;
    }
    if (f.state === 'suspicious' && f.stateT > 2.2) {
      f.state = 'search';
      f.stateT = 0;
    }
    return;
  }

  if (f.gap > 16) {
    if (f.state !== 'trail') { f.state = 'trail'; f.stateT = 0; }
  } else if (f.gap > 8) {
    if (f.state !== 'search') { f.state = 'search'; f.stateT = 0; }
  } else {
    if (f.state !== 'chase') {
      f.state = 'chase';
      f.stateT = 0;
      sfx.bark();
    }
  }
}
