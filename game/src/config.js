// Tuning and stage table for Turkey Run 7: The Great Thanksgiving Breakout —
// Midnight Kitchen. Seven stages, 2600 m from the farmyard to the kitchen
// window. Distances are metres; speeds are m/s; sizes are canvas pixels.
//
// New in v7: a double flap (two mid-air flaps), CLOSE near-miss bonuses
// (+50 for threading past a live hazard), the Chef's thrown knives in the
// kitchen, and rare golden feathers that charge the gobble meter by two.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const PX_PER_M = 42;
export const RUN_LENGTH_M = 2600;
export const GOAL_NAME = 'THE THANKSGIVING TABLE';

export const TUNE = {
  hearts: 3,
  baseSpeed: 11,
  topSpeed: 20,
  accel: 0.55,
  gravity: 2600,
  jumpVel: 980,
  flapVel: 760,
  maxFlaps: 2,
  glideFall: 95,
  dashCost: 30,
  dashTime: 0.45,
  dashBoost: 1.75,
  staminaMax: 100,
  staminaRegen: 16,
  rollTime: 0.8,
  rollCooldown: 1.2,
  rollSpeed: 1.1,
  invulnTime: 1.4,
  gobbleMax: 5,
  shieldCost: 3,
  shieldTime: 6,
  feastTime: 8,
  comboWindow: 3,
  comboMax: 5,
  farmerStartGap: 22,
  farmerCatchGap: 0,
  dogActivateM: 120,
  catActivateM: 500,
  nearMissPx: 30,
  nearMissPts: 50,
  throwEvery: 2.0,
  throwSpeed: 26,
};

export const STAGES = [
  {
    name: 'THE FARMYARD', short: 'Farmyard', from: 0, to: 400,
    speed: 11, density: 1.0, knifeEvery: 3.2,
    skyTop: '#7ec8f7', skyMid: '#bfe6fb', skyBot: '#ffe9b8',
    ground: '#7a5230', groundTop: '#8fce5a', accent: '#e2703a',
    sun: { x: 1050, y: 110, r: 46, color: '#fff3b0' },
    musicStep: 0.24, jingle: [523, 659, 784],
  },
  {
    name: 'THE PUMPKIN PATCH', short: 'Pumpkin Patch', from: 400, to: 800,
    speed: 12.5, density: 1.15, knifeEvery: 2.9,
    skyTop: '#f7a55c', skyMid: '#fbc98a', skyBot: '#ffe3ae',
    ground: '#6e4526', groundTop: '#c98a3d', accent: '#e8641b',
    sun: { x: 1080, y: 150, r: 54, color: '#ffd76e' },
    musicStep: 0.22, jingle: [587, 740, 880],
  },
  {
    name: 'THE CORNFIELD', short: 'Cornfield', from: 800, to: 1200,
    speed: 13.5, density: 1.3, knifeEvery: 2.6,
    skyTop: '#f2b04e', skyMid: '#f8d98a', skyBot: '#fff0bd',
    ground: '#5f3d22', groundTop: '#d9a83f', accent: '#b8860b',
    sun: { x: 180, y: 130, r: 50, color: '#ffdf80' },
    musicStep: 0.2, jingle: [659, 784, 988],
  },
  {
    name: 'THE BARNYARD', short: 'Barnyard', from: 1200, to: 1400,
    speed: 14.5, density: 1.45, knifeEvery: 2.3,
    skyTop: '#8a5a9e', skyMid: '#d98a7a', skyBot: '#ffb37a',
    ground: '#4e3421', groundTop: '#9c6b3f', accent: '#c94f6d',
    sun: { x: 1020, y: 190, r: 58, color: '#ff9d5c' },
    musicStep: 0.19, jingle: [698, 880, 1047],
  },
  {
    name: 'DAWN MEADOW', short: 'Dawn Meadow', from: 1400, to: 1800,
    speed: 16, density: 1.6, knifeEvery: 2.0,
    skyTop: '#5a6fc0', skyMid: '#e08bb0', skyBot: '#ffd9a0',
    ground: '#46301f', groundTop: '#7fae4e', accent: '#e08bb0',
    sun: { x: 640, y: 210, r: 64, color: '#ffe9a8' },
    musicStep: 0.17, jingle: [784, 988, 1175],
    pickupBonus: 2,
  },
  {
    name: 'THE GOLDEN FIELD', short: 'Golden Field', from: 1800, to: 2200,
    speed: 18, density: 2.1, knifeEvery: 1.6,
    skyTop: '#3d2a6e', skyMid: '#e2703a', skyBot: '#ffc93c',
    ground: '#3a2a18', groundTop: '#d9a83f', accent: '#ffc93c',
    sun: { x: 300, y: 240, r: 78, color: '#ffe27a' },
    musicStep: 0.15, jingle: [880, 1109, 1319],
    pickupBonus: 2,
  },
  {
    name: 'THE MIDNIGHT KITCHEN', short: 'Midnight Kitchen', from: 2200, to: 2600,
    speed: 20, density: 2.3, knifeEvery: 1.3,
    skyTop: '#0d1233', skyMid: '#1d2a5e', skyBot: '#3a2a5e',
    ground: '#241a12', groundTop: '#5a4632', accent: '#ffcf5c',
    sun: { x: 1100, y: 90, r: 40, color: '#e8ecff' },
    musicStep: 0.12, jingle: [988, 1175, 1568],
    pickupBonus: 2, kitchen: true,
  },
];

export function stageAt(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}

export const PICKUP_POINTS = {
  corn: 100, feather: 0, pie: 250, wishbone: 400, cranberry: 150,
  goldenCorn: 200, cornucopia: 800, acorn: 150, gravy: 500, goldenFeather: 300,
};

export const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  dash: ['ShiftLeft', 'ShiftRight'],
  down: ['ArrowDown', 'KeyS'],
  gobble: ['KeyG'],
  shield: ['KeyF'],
  pause: ['KeyP'],
  restart: ['KeyR'],
  start: ['Enter'],
};
