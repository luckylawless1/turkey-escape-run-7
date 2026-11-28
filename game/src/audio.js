// All sound in Turkey Run 7 is synthesised live with WebAudio — no audio
// files, so the game loads nothing over the network. A tiny step sequencer
// plays a different music variation per stage; one-shots cover every action.
let ctx = null;
let musicTimer = null;
let musicStep = 0;
let musicTempo = 0.24;
let musicScale = [262, 294, 330, 392, 440, 523, 587, 659];
let muted = false;

export function initAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, low) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low || 1200;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.15, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  jump() { tone(420, 0.16, 'square', 0.07, 0, 760); },
  flap() { noiseBurst(0.12, 0.1, 2400); tone(520, 0.1, 'sine', 0.05, 0, 700); },
  dash() { noiseBurst(0.22, 0.16, 1800); },
  roll() { noiseBurst(0.18, 0.12, 900); },
  land() { tone(140, 0.1, 'sine', 0.1, 0, 70); },
  pickup() { tone(880, 0.09, 'sine', 0.1); tone(1319, 0.12, 'sine', 0.08, 0.07); },
  feather() { tone(1047, 0.1, 'triangle', 0.1); tone(1568, 0.14, 'triangle', 0.08, 0.08); },
  goldenFeather() { [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.06)); },
  nearMiss() { noiseBurst(0.14, 0.12, 3600); tone(700, 0.12, 'sine', 0.07, 0, 1400); },
  throwKnife() { tone(1800, 0.22, 'sine', 0.06, 0, 500); },
  cornucopia() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, i * 0.07)); },
  gravy() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.18, 'sine', 0.1, i * 0.08)); },
  feast() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.14, 'square', 0.06, i * 0.06)); },
  gobble() {
    tone(180, 0.12, 'square', 0.14, 0, 90);
    tone(180, 0.12, 'square', 0.14, 0.16, 90);
    tone(140, 0.2, 'square', 0.14, 0.32, 70);
    noiseBurst(0.35, 0.14, 900);
  },
  shield() { tone(1175, 0.12, 'sine', 0.1); tone(1568, 0.2, 'sine', 0.1, 0.1); tone(2093, 0.24, 'sine', 0.07, 0.2); },
  shieldBreak() { tone(900, 0.15, 'triangle', 0.12, 0, 220); noiseBurst(0.2, 0.12, 2400); },
  hit() { tone(160, 0.25, 'sawtooth', 0.16, 0, 60); noiseBurst(0.2, 0.16, 700); },
  bark() { tone(300, 0.09, 'square', 0.1, 0, 180); tone(300, 0.09, 'square', 0.1, 0.12, 180); },
  meow() { tone(700, 0.22, 'sine', 0.08, 0, 1100); },
  harvester() { tone(90, 0.5, 'sawtooth', 0.08, 0, 60); noiseBurst(0.4, 0.08, 500); },
  cleaver() { tone(1200, 0.18, 'sine', 0.07, 0, 300); noiseBurst(0.15, 0.1, 3000); },
  caught() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.1, i * 0.22)); },
  escaped() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.13)); },
  stage() { tone(784, 0.15, 'triangle', 0.1); tone(1047, 0.25, 'triangle', 0.1, 0.12); },
  click() { tone(660, 0.06, 'square', 0.06); },
};

export function startMusic(stage) {
  if (!ctx) return;
  musicTempo = stage.musicStep || 0.22;
  musicScale = stage.kitchen
    ? [220, 262, 294, 330, 370, 415, 440, 523]
    : [262, 294, 330, 392, 440, 523, 587, 659];
  if (musicTimer) return;
  const bass = [131, 131, 165, 196];
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const step = musicStep++;
    const melody = musicScale[(step * 3 + Math.floor(step / 4)) % musicScale.length];
    tone(melody, 0.16, 'triangle', 0.045);
    if (step % 4 === 0) tone(bass[(step / 4) % bass.length | 0], 0.3, 'sine', 0.07);
    if (step % 8 === 6) tone(melody * 2, 0.1, 'sine', 0.03);
  }, musicTempo * 1000);
}

export function setMusicTempo(stage) {
  musicTempo = stage.musicStep || 0.22;
  musicScale = stage.kitchen
    ? [220, 262, 294, 330, 370, 415, 440, 523]
    : [262, 294, 330, 392, 440, 523, 587, 659];
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
    // Restart the loop at the new tempo; the step counter carries on so the
    // melody continues where it left off.
    startMusic(stage);
  }
}

export function playJingle(notes) {
  if (!ctx || muted) return;
  notes.forEach((f, i) => tone(f, 0.2, 'triangle', 0.09, i * 0.09));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
