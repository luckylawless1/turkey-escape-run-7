// The heads-up display: score, distance, stage, hearts, stamina, the gobble
// meter, combo, shield, feast rush, close calls, and the hazard warnings.
import { VIEW_W, VIEW_H, GROUND_Y, STAGES, TUNE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -5);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawFeatherIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = filled ? '#ffd76e' : 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(0, 11);
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, S) {
  const stage = STAGES[S.stage];
  // Top bar.
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,24,0.55)';
  roundRect(ctx, 12, 12, VIEW_W - 24, 64, 12);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.round(S.score)}`, 28, 32);
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText(`${Math.round(S.distance)} m / 2600 m  •  ${stage.name}`, 28, 60);

  // Hearts.
  for (let i = 0; i < TUNE.hearts; i++) {
    drawHeart(ctx, VIEW_W - 260 + i * 30, 32, 22, i < S.hearts);
  }
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, VIEW_W - 260, 50, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7ee081';
  roundRect(ctx, VIEW_W - 260, 50, 150 * (S.turkey.stamina / TUNE.staminaMax), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('DASH', VIEW_W - 104, 55);

  // Gobble meter: five feathers, then the blast is ready.
  for (let i = 0; i < TUNE.gobbleMax; i++) {
    drawFeatherIcon(ctx, 560 + i * 26, 32, i < S.gobble);
  }
  ctx.fillStyle = S.gobble >= TUNE.gobbleMax ? '#ffd76e' : '#cfd6e4';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(S.gobble >= TUNE.gobbleMax ? 'GOBBLE BLAST READY [G]' : `GOBBLE ${S.gobble}/5`, 625, 60);
  ctx.textAlign = 'left';

  // Feather shield: what it costs, and the bubble timer while it holds.
  if (S.turkey.shield) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`SHIELD ${S.turkey.shieldT.toFixed(1)}s`, 760, 32);
  } else if (S.gobble >= TUNE.shieldCost) {
    ctx.fillStyle = '#ffe27a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('SHIELD READY [F] — 3 feathers', 760, 32);
  }

  // Combo.
  if (S.combo >= 2) {
    ctx.fillStyle = '#ff9d5c';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`COMBO x${Math.min(TUNE.comboMax, 1 + Math.floor(S.combo / 3))}  (${S.combo})`, 28, 100);
  }

  // Close calls: every hair's-breadth dodge is worth +50.
  if (S.stats.nearMisses > 0) {
    ctx.fillStyle = '#7ee081';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`CLOSE x${S.stats.nearMisses}  (+50 each)`, 28, 126);
  }

  // FEAST RUSH banner.
  if (S.feastT > 0) {
    ctx.fillStyle = '#ff5c8a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FEAST RUSH!  x2 POINTS  ${S.feastT.toFixed(1)}s`, VIEW_W / 2, 100);
    ctx.textAlign = 'left';
  }

  // Warnings for the big hazards ahead.
  const near = S.nearKinds || [];
  let warnY = 132;
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px system-ui, sans-serif';
  if (near.includes('harvester')) {
    ctx.fillStyle = '#ff5c5c';
    ctx.fillText('⚠ HARVESTER!  JUMP + GLIDE OVER — OR ROLL UNDER ↓', VIEW_W / 2, warnY);
    warnY += 30;
  }
  if (near.includes('cleaver')) {
    ctx.fillStyle = '#ffcf5c';
    ctx.fillText('⚠ CLEAVER!  TIME IT — PASS WHEN THE BLADE SWINGS HIGH', VIEW_W / 2, warnY);
    warnY += 30;
  }
  if (near.includes('throwknife')) {
    ctx.fillStyle = '#ff5c5c';
    ctx.fillText('⚠ THROWN KNIFE!  JUMP OVER IT — OR ROLL UNDER ↓', VIEW_W / 2, warnY);
    warnY += 30;
  }
  if (S.turkey.rolling) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('ROLLING...', VIEW_W / 2, warnY);
  }
  ctx.textAlign = 'left';

  // Farmer proximity: the closer he gets, the redder the edge.
  const danger = Math.max(0, 1 - S.farmer.gap / 14);
  if (danger > 0.25 && S.mode === 'playing') {
    ctx.fillStyle = `rgba(255,40,40,${(danger * 0.28).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, 10);
    ctx.fillRect(0, VIEW_H - 10, VIEW_W, 10);
  }

  // "Spotted" flash when the farmer switches to chase.
  if (S.farmer.state === 'chase' && S.mode === 'playing') {
    ctx.fillStyle = '#ff5c5c';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('HE SEES YOU — RUN!', VIEW_W - 28, 100);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// The stage card shown briefly on every stage change.
export function drawStageCard(ctx, S) {
  if (S.stageT > 2.4 || S.mode !== 'playing') return;
  const stage = STAGES[S.stage];
  const alpha = S.stageT < 0.3 ? S.stageT / 0.3 : (S.stageT > 1.9 ? (2.4 - S.stageT) / 0.5 : 1);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = 'rgba(10,10,24,0.6)';
  roundRect(ctx, VIEW_W / 2 - 300, 200, 600, 84, 14);
  ctx.fill();
  ctx.fillStyle = stage.accent;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, VIEW_W / 2, 232);
  ctx.fillStyle = '#fff';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(stage.kitchen ? 'The Chef is faster here. Mind the cleavers — and his knives!' : `${Math.round(S.distance)} m — keep running!`, VIEW_W / 2, 264);
  ctx.restore();
}
