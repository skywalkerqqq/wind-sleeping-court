import { GROUND_BASE, groundHeight } from './terrain.js';
import {
  mkCanvas,
  rngf,
  blobPath,
  grain,
  paperShadow,
  clearShadow,
  rr,
  radialCanvas,
} from './util.js';

export const C = {
  skyTop: '#7d9ea6',
  skyMid: '#b1c6c5',
  skyLow: '#e9e2d2',
  mist: '#dbe4dc',
  cream: '#f2e9d8',
  sand: '#e4d8bf',
  soil: '#52716b',
  soilDeep: '#2c4547',
  far: '#7f9b9e',
  farLite: '#93adae',
  mid: '#4f7377',
  midDeep: '#3d5e63',
  dark: '#33545a',
  mint: '#a9c8b5',
  mintLite: '#c8dccb',
  purple: '#9b89b8',
  purpleLite: '#c3b4d7',
  purplePale: '#ded5e9',
  lilac: '#b3a3cb',
  warm: '#f2d7a5',
  amber: '#e6b273',
  white: '#f8f2e5',
};

function pick(r, arr) {
  return arr[Math.floor(r() * arr.length) % arr.length];
}

function ridge(ctx, w, h, y, amp, color, r, phase = 0) {
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= w; x += 10) {
    const yy =
      y +
      Math.sin(x * 0.0032 + phase) * amp +
      Math.sin(x * 0.0011 + phase * 2.3) * amp * 0.65;
    ctx.lineTo(x, yy);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawTreeSil(ctx, x, baseY, h, spread, color, alpha, r) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const lean = (r() - 0.5) * spread * 0.4;
  const topX = x + lean;
  const topY = baseY - h;

  ctx.lineWidth = Math.max(2.5, spread * 0.055);
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.bezierCurveTo(
    x + spread * 0.05,
    baseY - h * 0.35,
    topX - spread * 0.06,
    baseY - h * 0.6,
    topX,
    topY + h * 0.18
  );
  ctx.stroke();

  ctx.lineWidth = Math.max(1.6, spread * 0.03);
  for (let i = 0; i < 3; i++) {
    const by = baseY - h * (0.45 + r() * 0.35);
    const dir = r() > 0.5 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x + lean * 0.4, by);
    ctx.quadraticCurveTo(
      x + dir * spread * 0.22,
      by - h * 0.08,
      x + dir * spread * (0.28 + r() * 0.18),
      by - h * (0.12 + r() * 0.1)
    );
    ctx.stroke();
  }

  const blobs = 4 + Math.floor(r() * 4);
  for (let i = 0; i < blobs; i++) {
    const bx = topX + (r() - 0.5) * spread * 0.85;
    const by = topY + h * (0.08 + r() * 0.3);
    const br = spread * (0.13 + r() * 0.14);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function mistBands(ctx, w, h, baseY, r, alpha = 0.35) {
  ctx.save();
  ctx.filter = 'blur(16px)';
  for (let i = 0; i < 4; i++) {
    const y = baseY - 30 - i * 34;
    ctx.fillStyle = `rgba(236,240,231,${alpha * (0.5 + r() * 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(w * (0.2 + r() * 0.6), y, w * (0.3 + r() * 0.25), 16 + r() * 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function skyCanvas(w = 1600, h = 900) {
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(11);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, C.skyTop);
  g.addColorStop(0.42, '#a9c1c0');
  g.addColorStop(0.7, '#d6dfd6');
  g.addColorStop(1, '#efe6d4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const sun = ctx.createRadialGradient(w * 0.64, h * 0.5, 8, w * 0.64, h * 0.5, w * 0.38);
  sun.addColorStop(0, 'rgba(251,242,221,0.8)');
  sun.addColorStop(0.45, 'rgba(247,236,215,0.26)');
  sun.addColorStop(1, 'rgba(247,236,215,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.filter = 'blur(22px)';
  for (let i = 0; i < 6; i++) {
    const y = h * (0.45 + r() * 0.35);
    ctx.fillStyle = `rgba(240,242,232,${0.12 + r() * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(w * (0.1 + r() * 0.8), y, w * (0.18 + r() * 0.22), 20 + r() * 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function farForestCanvas(variant) {
  const w = 2048;
  const h = 1024;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(200 + variant * 137);
  const baseY = 792;

  ridge(ctx, w, h, baseY - 48, 26, 'rgba(156,177,176,0.42)', r, 0.6);
  ridge(ctx, w, h, baseY - 12, 16, 'rgba(143,166,166,0.55)', r, 2.1);

  const n = 15 + variant;
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const hh = 110 + r() * 195;
    const sp = 55 + r() * 80;
    const alpha = 0.26 + r() * 0.3;
    ctx.save();
    const draw = (xx) => drawTreeSil(ctx, xx, baseY + 16, hh, sp, C.far, alpha, r);
    draw(x);
    if (x < 320) draw(x + w);
    if (x > w - 320) draw(x - w);
    ctx.restore();
  }

  if (variant === 1) {
    const px = w * 0.72;
    const py = baseY - 4;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#7c999b';
    for (let i = 0; i < 3; i++) {
      const yy = py - 60 - i * 62;
      const ww = 92 - i * 20;
      ctx.beginPath();
      ctx.moveTo(px - ww, yy);
      ctx.quadraticCurveTo(px, yy - 30, px + ww, yy);
      ctx.quadraticCurveTo(px, yy - 4, px - ww, yy);
      ctx.fill();
      ctx.fillRect(px - ww * 0.6, yy, ww * 1.2, 58);
    }
    ctx.fillRect(px - 3, py - 230, 6, 240);
    ctx.restore();
  }

  mistBands(ctx, w, h, baseY + 40, r, 0.42);
  grain(ctx, w, h, 0.055, r);
  return c;
}

export function midForestCanvas(variant) {
  const w = 2048;
  const h = 1024;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(600 + variant * 211);
  const baseY = 828;

  ridge(ctx, w, h, baseY - 40, 30, 'rgba(110,141,143,0.5)', r, 1.4);
  ctx.fillStyle = 'rgba(88,119,121,0.72)';
  ctx.fillRect(0, baseY - 6, w, h - baseY + 6);

  const n = 9 + (variant % 3);
  for (let i = 0; i < n; i++) {
    const x = 90 + r() * (w - 180);
    const hh = 280 + r() * 290;
    const sp = 125 + r() * 120;
    const color = pick(r, [C.mid, '#587c7e', '#456568']);
    ctx.save();
    ctx.shadowColor = 'rgba(35,58,60,0.16)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 8;
    const draw = (xx) => drawTreeSil(ctx, xx, baseY + 10, hh, sp, color, 0.92, r);
    draw(x);
    if (x < 350) draw(x + w);
    if (x > w - 350) draw(x - w);
    ctx.restore();

    if (r() > 0.45) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = C.lilac;
      ctx.lineWidth = 2;
      const vx = x + (r() - 0.5) * 80;
      ctx.beginPath();
      ctx.moveTo(vx, baseY - hh * (0.55 + r() * 0.2));
      ctx.quadraticCurveTo(vx + 12, baseY - hh * 0.4, vx - 8, baseY - hh * 0.3);
      ctx.stroke();
      ctx.fillStyle = C.purpleLite;
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(vx - 8 + (r() - 0.5) * 12, baseY - hh * 0.3 + k * 12, 5 + r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  for (let i = 0; i < 14; i++) {
    const x = r() * w;
    const y = baseY + 14 + r() * 40;
    ctx.strokeStyle = 'rgba(47,76,78,0.55)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (k - 2) * 8, y - 22 - r() * 25, x + (k - 2) * 18, y - 40 - r() * 30);
      ctx.stroke();
    }
  }

  mistBands(ctx, w, h, baseY + 20, r, 0.28);
  grain(ctx, w, h, 0.06, r);
  return c;
}

export function treeCanvas(variant) {
  const w = 760;
  const h = 980;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(1300 + variant * 97);
  const baseY = 958;
  const cx = w * 0.5 + (r() - 0.5) * 70;
  const topY = 300 + r() * 80;

  ctx.save();
  ctx.shadowColor = 'rgba(32,54,56,0.22)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.strokeStyle = '#3f5d62';
  ctx.lineCap = 'round';

  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY);
  ctx.bezierCurveTo(cx - 30, baseY - 200, cx + 34, baseY - 360, cx - 6, topY + 90);
  ctx.stroke();

  ctx.lineWidth = 11;
  const branches = [
    [-0.82, 0.46, 0.17],
    [-0.42, 0.6, 0.15],
    [0.36, 0.64, 0.16],
    [0.74, 0.5, 0.15],
  ];
  for (const [dir, up, len] of branches) {
    const bx = cx + dir * 26;
    const by = baseY - h * up;
    const tx = bx + dir * w * (0.1 + len * 0.18);
    const ty = Math.max(by - h * len * 0.7, 352);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + dir * w * 0.07, by - 56, tx, ty);
    ctx.stroke();
  }
  ctx.restore();

  const canopy = [
    { x: cx - 112, y: 360, rx: 120, ry: 92, color: '#5f8381' },
    { x: cx + 108, y: 330, rx: 128, ry: 100, color: '#507472' },
    { x: cx, y: 250, rx: 150, ry: 108, color: '#6c8f8a' },
    { x: cx - 36, y: 410, rx: 158, ry: 92, color: '#587c7b' },
    { x: cx + 176, y: 430, rx: 92, ry: 68, color: '#4d7070' },
  ];
  for (const b of canopy) {
    ctx.save();
    paperShadow(ctx, 16, 8, 0.17);
    ctx.fillStyle = b.color;
    blobPath(ctx, b.x, b.y, b.rx, b.ry, r, 0.24, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,214,197,0.28)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = '#7b9a94';
  blobPath(ctx, cx - 144, 290, 95, 70, r, 0.26, 14);
  ctx.fill();
  blobPath(ctx, cx + 156, 300, 84, 66, r, 0.24, 14);
  ctx.fill();
  ctx.restore();

  if (variant % 2 === 0) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    const clusters = [
      [cx - 170, 470],
      [cx + 205, 455],
      [cx + 40, 500],
    ];
    for (const [bx, by] of clusters) {
      ctx.strokeStyle = 'rgba(111,97,136,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by - 70);
      ctx.lineTo(bx, by);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = pick(r, [C.purpleLite, C.lilac, C.purple]);
        ctx.beginPath();
        ctx.arc(bx + (r() - 0.5) * 20, by + i * 11, 6 - i * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = 'rgba(68,96,94,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const vx = cx + (r() - 0.5) * 260;
    const vy = 420 + r() * 160;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.quadraticCurveTo(vx + 16, vy + 80, vx - 10, vy + 150 + r() * 80);
    ctx.stroke();
  }
  ctx.restore();

  grain(ctx, w, h, 0.06, r);
  return c;
}

export function groundCanvas(idx, x0, w = 516, h = 768) {
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(900 + idx * 131);
  const surf = (lx) => h / 2 - (groundHeight(x0 + lx) - GROUND_BASE);

  const trace = () => {
    const over = 20;
    ctx.beginPath();
    ctx.moveTo(-over, surf(-over));
    for (let lx = -over + 2; lx <= w + over; lx += 2) ctx.lineTo(lx, surf(lx));
  };

  trace();
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  const sg = ctx.createLinearGradient(0, h / 2 - 120, 0, h);
  sg.addColorStop(0, '#587669');
  sg.addColorStop(0.4, '#45635e');
  sg.addColorStop(1, '#2a4345');
  ctx.fillStyle = sg;
  ctx.fill();

  ctx.save();
  trace();
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.clip();

  for (const [off, amt] of [
    [126, 0.16],
    [228, 0.11],
    [352, 0.14],
    [492, 0.11],
    [622, 0.09],
  ]) {
    ctx.beginPath();
    for (let lx = 0; lx <= w; lx += 6) {
      const y =
        surf(lx) +
        off +
        Math.sin((x0 + lx) * 0.004 + off) * 14 +
        Math.sin((x0 + lx) * 0.011 + off * 0.3) * 5;
      if (lx === 0) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = `rgba(28,46,46,${amt})`;
    ctx.fill();

    ctx.beginPath();
    for (let lx = 0; lx <= w; lx += 6) {
      const y =
        surf(lx) +
        off +
        Math.sin((x0 + lx) * 0.004 + off) * 14 +
        Math.sin((x0 + lx) * 0.011 + off * 0.3) * 5;
      if (lx === 0) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.strokeStyle = 'rgba(150,178,158,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (let i = 0; i < 7; i++) {
    const lx = 18 + r() * (w - 36);
    const y = surf(lx) + 46 + r() * 150;
    const rad = 10 + r() * 26;
    ctx.fillStyle = pick(r, ['rgba(114,148,122,0.16)', 'rgba(96,136,118,0.2)', 'rgba(132,160,132,0.13)']);
    ctx.beginPath();
    ctx.ellipse(lx, y, rad, rad * (0.32 + r() * 0.2), (r() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 18; i++) {
    const lx = 8 + r() * (w - 16);
    const y = surf(lx) + 70 + r() * 420;
    const rad = 1.6 + r() * 3.6;
    ctx.fillStyle = pick(r, ['rgba(165,178,154,0.2)', 'rgba(52,74,70,0.4)', 'rgba(179,190,168,0.16)']);
    ctx.beginPath();
    ctx.ellipse(lx, y, rad, rad * (0.5 + r() * 0.35), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(27,46,46,0.22)';
  for (let i = 0; i < 5; i++) {
    ctx.lineWidth = 1 + r();
    ctx.beginPath();
    for (let lx = 0; lx <= w; lx += 10) {
      const y = surf(lx) + 190 + i * 80 + Math.sin((x0 + lx) * 0.006 + i) * 10;
      if (lx === 0) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.stroke();
  }

  const depth = ctx.createLinearGradient(0, h * 0.62, 0, h);
  depth.addColorStop(0, 'rgba(16,32,34,0)');
  depth.addColorStop(1, 'rgba(16,32,34,0.26)');
  ctx.fillStyle = depth;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  ctx.save();
  ctx.filter = 'blur(6px)';
  ctx.translate(0, 40);
  trace();
  ctx.lineWidth = 58;
  ctx.strokeStyle = 'rgba(24,42,42,0.22)';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0, 26);
  trace();
  ctx.lineWidth = 44;
  ctx.strokeStyle = '#e7dcc4';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0, 12);
  trace();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(52,74,68,0.45)';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0, 48);
  trace();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = 'rgba(250,244,228,0.32)';
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < 26; i++) {
    const lx = r() * w;
    const y = surf(lx) + 12 + r() * 30;
    ctx.fillStyle = pick(r, ['#cfc2a8', '#d9cdb4', '#b9ab93']);
    ctx.beginPath();
    ctx.ellipse(lx, y, 1.4 + r() * 2.6, 1 + r() * 1.6, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 9; i++) {
    const lx = 8 + r() * (w - 16);
    const y = surf(lx) + 6 + r() * 16;
    ctx.fillStyle = pick(r, ['rgba(140,174,144,0.28)', 'rgba(108,148,128,0.24)']);
    ctx.beginPath();
    ctx.ellipse(lx, y, 4 + r() * 11, 2 + r() * 3, (r() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(0, 4);
  trace();
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#a9c9b5';
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  for (let lx = 4; lx < w; lx += 6 + r() * 12) {
    const y = surf(lx) + 1;
    const len = 7 + r() * 24;
    ctx.strokeStyle = pick(r, ['#8fb8a2', '#6f9b8c', '#b3cdb8']);
    ctx.lineWidth = 1.4 + r() * 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, y);
    ctx.quadraticCurveTo(lx + (r() - 0.5) * 10, y - len * 0.55, lx + (r() - 0.5) * 18, y - len);
    ctx.stroke();
  }

  for (let lx = 20; lx < w; lx += 90 + r() * 150) {
    const y = surf(lx) - 3;
    const col = pick(r, ['#efe7f2', '#d9cde6', '#f6efe0']);
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(
        lx + Math.cos(a) * 3,
        y - 5 + Math.sin(a) * 3,
        2.6 + r() * 1.4,
        1.8 + r() * 1.2,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = C.amber;
    ctx.beginPath();
    ctx.arc(lx, y - 5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 2; i++) {
    if (r() > 0.55) {
      const lx = 40 + r() * (w - 80);
      const y = surf(lx) + 34;
      ctx.fillStyle = 'rgba(243,236,220,0.85)';
      ctx.beginPath();
      ctx.ellipse(lx, y, 5 + r() * 3, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9b8a70';
      ctx.beginPath();
      ctx.ellipse(lx, y + 1, 2.4, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (let i = 0; i < 3; i++) {
    const lx = 30 + r() * (w - 60);
    const y = surf(lx) + 2;
    const blades = 5 + Math.floor(r() * 3);
    for (let k = 0; k < blades; k++) {
      const dir = (r() - 0.5) * 1.4;
      const len = 14 + r() * 24;
      ctx.strokeStyle = pick(r, ['#7fa78f', '#95b59c', '#6b9688']);
      ctx.lineWidth = 1.4 + r() * 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.quadraticCurveTo(lx + dir * 8, y - len * 0.5, lx + dir * 16, y - len);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 8; i++) {
    const lx = 10 + r() * (w - 20);
    const y = surf(lx) + 12 + r() * 28;
    ctx.fillStyle = pick(r, ['rgba(201,186,219,0.75)', 'rgba(226,214,232,0.7)', 'rgba(243,237,224,0.75)']);
    ctx.beginPath();
    ctx.ellipse(lx, y, 2.4 + r() * 2.2, 1.3 + r(), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(40,62,60,0.35)';
  for (let i = 0; i < 2; i++) {
    const lx = 30 + r() * (w - 60);
    ctx.lineWidth = 1.4 + r();
    ctx.beginPath();
    ctx.moveTo(lx, surf(lx) + 68);
    ctx.bezierCurveTo(lx + 10, surf(lx) + 120, lx - 14, surf(lx) + 160, lx + 4, surf(lx) + 210);
    ctx.stroke();
  }

  grain(ctx, w, h, 0.06, r);
  return c;
}

function blossomRow(ctx, x, y, spread, t, r) {
  const col = pick(r, ['#d4c9e3', '#c2b3d6', '#b0a0c8', '#e7dfef']);
  const n = 3;
  for (let k = 0; k < n; k++) {
    const px = x + (k - 1) * spread * 0.55 + (r() - 0.5) * 5;
    const py = y + (r() - 0.5) * 5;
    const rad = 4.6 * (1 - t * 0.4) + r() * 1.4;
    ctx.fillStyle = col;
    for (let p = 0; p < 3; p++) {
      const a = (p / 3) * Math.PI * 2 + r();
      ctx.beginPath();
      ctx.arc(px + Math.cos(a) * rad * 0.55, py + Math.sin(a) * rad * 0.42, rad * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    if (r() > 0.76) {
      ctx.fillStyle = 'rgba(250,246,235,0.9)';
      ctx.beginPath();
      ctx.arc(px, py, rad * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function wisteriaFlowerCanvas(variant) {
  const w = 200;
  const h = 620;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(500 + variant * 73);
  const branches = [
    { x: 88, y0: 100, len: 490, lean: -8, phase: 0 },
    { x: 104, y0: 66, len: 425, lean: 7, phase: 1.6 },
    { x: 76, y0: 138, len: 360, lean: -18, phase: 3.1 },
  ];

  for (const b of branches) {
    ctx.strokeStyle = 'rgba(108,93,133,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.quadraticCurveTo(b.x + 6, b.y0 * 0.55, b.x, b.y0);
    ctx.stroke();

    for (let k = 0; k < 5; k++) {
      const px = b.x + (r() - 0.5) * 30;
      const py = b.y0 - 10 + (r() - 0.5) * 14;
      blossomRow(ctx, px, py, 13, 0, r);
    }

    const rows = Math.floor(b.len / 12);
    for (let i = 0; i < rows; i++) {
      const t = i / rows;
      const px = b.x + b.lean * t + Math.sin(t * 6 + b.phase) * 4;
      const py = b.y0 + i * 12 + (r() - 0.5) * 2.5;
      const spread = 30 * (1 - t * 0.68);
      blossomRow(ctx, px, py, spread, t, r);
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.7;
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = 'rgba(250,246,238,0.9)';
    ctx.beginPath();
    ctx.arc(40 + r() * 120, 180 + r() * 360, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  grain(ctx, w, h, 0.07, r);
  return c;
}

export function wisteriaVineCanvas(variant) {
  const w = 240;
  const h = 620;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(760 + variant * 43);
  ctx.strokeStyle = '#6e6088';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.bezierCurveTo(w / 2 - 10, 90, w / 2 + 12, 150, w / 2 - 2, 230);
  ctx.stroke();

  for (let i = 0; i < 7; i++) {
    const side = r() > 0.5 ? 1 : -1;
    const y = 40 + i * 62 + r() * 20;
    const x = w / 2 + side * (18 + r() * 40);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(w / 2, y - 24);
    ctx.quadraticCurveTo(w / 2 + side * 16, y, x, y + 6);
    ctx.stroke();

    ctx.fillStyle = pick(r, ['#92b39f', '#7fa893', '#aac6ae']);
    const lx = x;
    const ly = y + 10;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(lx + (k - 1) * 11, ly + (r() - 0.5) * 8, 8, 4.2, (r() - 0.5) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = 'rgba(120,150,132,0.75)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(50 + r() * 140, 70 + r() * 90, 12 + r() * 6, 6 + r() * 3, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  grain(ctx, w, h, 0.06, r);
  return c;
}

export function archCanvas() {
  const w = 2300;
  const h = 860;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(4321);
  const baseY = 828;
  const archTop = 388;

  ctx.save();
  ctx.shadowColor = 'rgba(44,68,68,0.18)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#c6d4c8';
  ctx.fillRect(0, archTop - 8, w, 46);

  const cols = [70, 440, 810, 1180, 1550, 1920, 2290];
  for (let i = 0; i < cols.length; i++) {
    const x = cols[i];
    ctx.fillStyle = '#d3ded2';
    ctx.fillRect(x - 32, archTop, 64, baseY - archTop);
    ctx.fillStyle = '#b6c8bd';
    ctx.fillRect(x + 18, archTop, 14, baseY - archTop);
    ctx.fillStyle = '#e7e4d5';
    ctx.fillRect(x - 32, archTop, 8, baseY - archTop);
    ctx.fillStyle = '#b3c5ba';
    ctx.fillRect(x - 44, baseY - 26, 88, 26);
    ctx.fillStyle = '#dfe7da';
    ctx.fillRect(x - 48, archTop - 20, 96, 12);
  }

  for (let i = 0; i < cols.length - 1; i++) {
    const x0 = cols[i] + 30;
    const x1 = cols[i + 1] - 30;
    const mid = (x0 + x1) / 2;
    const rad = (x1 - x0) / 2;
    ctx.beginPath();
    ctx.moveTo(x0, baseY);
    ctx.lineTo(x0, 470);
    ctx.quadraticCurveTo(x0, archTop + 16, mid, archTop + 16);
    ctx.quadraticCurveTo(x1, archTop + 16, x1, 470);
    ctx.lineTo(x1, baseY);
    ctx.lineTo(x0, baseY);
    ctx.fillStyle = 'rgba(84,118,118,0.24)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(73,102,102,0.22)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x0, 470);
    ctx.quadraticCurveTo(x0, archTop + 16, mid, archTop + 16);
    ctx.quadraticCurveTo(x1, archTop + 16, x1, 470);
    ctx.strokeStyle = '#c7d5c9';
    ctx.lineWidth = 18;
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#b8cabe';
  for (let i = 0; i < cols.length - 1; i++) {
    const x0 = cols[i] + 32;
    const x1 = cols[i + 1] - 32;
    ctx.fillRect(x0, 640, x1 - x0, 8);
    for (let x = x0 + 20; x < x1 - 10; x += 34) {
      ctx.fillRect(x, 648, 5, 74);
    }
  }

  ctx.save();
  ctx.strokeStyle = 'rgba(90,120,100,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = 40 + r() * (w - 80);
    const y = 60 + r() * 250;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14, y + 70, x - 6, y + 120 + r() * 90);
    ctx.stroke();
    ctx.fillStyle = 'rgba(140,170,146,0.65)';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(x - 4 + (r() - 0.5) * 18, y + 90 + k * 22, 6, 3.4, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  for (const lx of [440, 1180, 1920]) {
    ctx.strokeStyle = 'rgba(70,90,80,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, 400);
    ctx.lineTo(lx, 450);
    ctx.stroke();
    const g = ctx.createRadialGradient(lx, 468, 2, lx, 468, 26);
    g.addColorStop(0, 'rgba(246,220,170,0.9)');
    g.addColorStop(0.5, 'rgba(240,206,152,0.45)');
    g.addColorStop(1, 'rgba(240,206,152,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, 468, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3e3c2';
    ctx.beginPath();
    ctx.ellipse(lx, 468, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,95,66,0.5)';
    ctx.stroke();
  }

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function pavilionCanvas(lit) {
  const w = 1000;
  const h = 820;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(9876);
  const baseY = 770;
  const roof = lit ? '#426068' : '#527078';
  const roofLite = lit ? '#5c7b7e' : '#67868a';
  const roofDark = lit ? '#33505a' : '#3f5c64';
  const trim = lit ? '#f4e0b4' : '#dbe4d6';
  const wall = lit ? '#e9d6b0' : '#c5d0c6';
  const column = lit ? '#efe2c8' : '#d8e0d4';

  ctx.save();
  ctx.shadowColor = 'rgba(40,62,62,0.22)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;

  ctx.fillStyle = '#c8d3c6';
  ctx.beginPath();
  ctx.moveTo(170, baseY);
  ctx.lineTo(830, baseY);
  ctx.lineTo(790, 722);
  ctx.lineTo(210, 722);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#dfe6d8';
  ctx.fillRect(190, 694, 620, 18);

  const inner = lit
    ? (() => {
        const g = ctx.createLinearGradient(0, 480, 0, 700);
        g.addColorStop(0, '#f0cf96');
        g.addColorStop(1, '#cfa56c');
        return g;
      })()
    : '#435f63';
  ctx.fillStyle = inner;
  ctx.fillRect(280, 500, 440, 200);

  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = 'rgba(110,78,44,0.45)';
    ctx.lineWidth = 3;
    for (let x = 300; x <= 700; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x, 700);
      ctx.stroke();
    }
    for (let y = 520; y <= 700; y += 34) {
      ctx.beginPath();
      ctx.moveTo(280, y);
      ctx.lineTo(720, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const x of [300, 400, 600, 700]) {
    ctx.fillStyle = column;
    ctx.fillRect(x - 14, 500, 28, 200);
    ctx.fillStyle = 'rgba(80,104,96,0.18)';
    ctx.fillRect(x + 6, 500, 8, 200);
  }

  ctx.fillStyle = lit ? '#d8b276' : '#aebfb4';
  ctx.fillRect(280, 655, 440, 10);
  for (let x = 300; x <= 700; x += 40) {
    ctx.fillRect(x, 665, 6, 35);
  }

  const eavePath = () => {
    ctx.beginPath();
    ctx.moveTo(96, 446);
    ctx.quadraticCurveTo(128, 428, 214, 425);
    ctx.lineTo(786, 425);
    ctx.quadraticCurveTo(872, 428, 904, 446);
    ctx.quadraticCurveTo(836, 489, 758, 501);
    ctx.lineTo(242, 501);
    ctx.quadraticCurveTo(164, 489, 96, 446);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(32,52,52,0.2)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;
  eavePath();
  const eaveGrad = ctx.createLinearGradient(0, 425, 0, 503);
  eaveGrad.addColorStop(0, roof);
  eaveGrad.addColorStop(1, roofDark);
  ctx.fillStyle = eaveGrad;
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.save();
  eavePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(216,232,218,0.26)';
  ctx.lineWidth = 2;
  for (let x = 148; x <= 860; x += 34) {
    const t = (x - 500) / 404;
    const yb = 499 - Math.pow(Math.abs(t), 1.8) * 58;
    ctx.beginPath();
    ctx.moveTo(x, 427);
    ctx.quadraticCurveTo(x + t * 10, 466, x + t * 16, yb);
    ctx.stroke();
  }
  ctx.strokeStyle = roofDark;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(102, 452);
  ctx.quadraticCurveTo(180, 500, 262, 508);
  ctx.lineTo(738, 508);
  ctx.quadraticCurveTo(820, 500, 898, 452);
  ctx.stroke();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(102, 448);
  ctx.quadraticCurveTo(180, 494, 262, 502);
  ctx.lineTo(738, 502);
  ctx.quadraticCurveTo(820, 494, 898, 448);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = trim;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(108, 452);
  ctx.quadraticCurveTo(92, 438, 104, 426);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(892, 452);
  ctx.quadraticCurveTo(908, 438, 896, 426);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = wall;
  ctx.fillRect(352, 382, 296, 62);
  ctx.fillStyle = roofDark;
  ctx.fillRect(348, 424, 304, 9);
  ctx.fillStyle = column;
  ctx.fillRect(374, 386, 14, 46);
  ctx.fillRect(612, 386, 14, 46);

  const upperPath = () => {
    ctx.beginPath();
    ctx.moveTo(224, 352);
    ctx.quadraticCurveTo(260, 330, 336, 327);
    ctx.lineTo(664, 327);
    ctx.quadraticCurveTo(740, 330, 776, 352);
    ctx.quadraticCurveTo(712, 384, 648, 396);
    ctx.lineTo(352, 396);
    ctx.quadraticCurveTo(288, 384, 224, 352);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(32,52,52,0.22)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  upperPath();
  const upperGrad = ctx.createLinearGradient(0, 327, 0, 400);
  upperGrad.addColorStop(0, roofLite);
  upperGrad.addColorStop(0.55, roof);
  upperGrad.addColorStop(1, roofDark);
  ctx.fillStyle = upperGrad;
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.save();
  upperPath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(216,232,218,0.26)';
  ctx.lineWidth = 2;
  for (let x = 258; x <= 742; x += 30) {
    const t = (x - 500) / 276;
    const yb = 394 - Math.pow(Math.abs(t), 1.8) * 32;
    ctx.beginPath();
    ctx.moveTo(x, 329);
    ctx.quadraticCurveTo(x + t * 8, 362, x + t * 14, yb);
    ctx.stroke();
  }
  ctx.strokeStyle = roofDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(232, 358);
  ctx.quadraticCurveTo(300, 394, 360, 402);
  ctx.lineTo(640, 402);
  ctx.quadraticCurveTo(700, 394, 768, 358);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = roofLite;
  ctx.beginPath();
  ctx.moveTo(342, 326);
  ctx.quadraticCurveTo(500, 310, 658, 326);
  ctx.lineTo(658, 338);
  ctx.quadraticCurveTo(500, 324, 342, 338);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = trim;
  for (const kx of [342, 658]) {
    ctx.beginPath();
    ctx.ellipse(kx, 327, 7, 11, kx < 500 ? -0.4 : 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = trim;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(500, 318);
  ctx.lineTo(500, 272);
  ctx.stroke();
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.arc(500, 258, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = roofDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(500, 258, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  ctx.beginPath();
  ctx.arc(496, 254, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.ellipse(500, 284, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();

  for (const lx of [340, 660]) {
    ctx.strokeStyle = 'rgba(70,90,80,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx, 470);
    ctx.lineTo(lx, 512);
    ctx.stroke();
    if (lit) {
      const g = ctx.createRadialGradient(lx, 530, 2, lx, 530, 45);
      g.addColorStop(0, 'rgba(255,226,168,0.95)');
      g.addColorStop(0.45, 'rgba(246,201,133,0.45)');
      g.addColorStop(1, 'rgba(246,201,133,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 530, 45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lit ? '#fbe9c5' : '#e2ddc8';
    ctx.beginPath();
    ctx.ellipse(lx, 530, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,92,60,0.45)';
    ctx.stroke();
  }

  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = lit ? '#b9a6d0' : '#a99cbe';
  for (let i = 0; i < 3; i++) {
    const bx = 180 + i * 18;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(bx, 500 + k * 12, 5 - k * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function poolCanvas() {
  const w = 1000;
  const h = 280;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(31415);
  const cx = 500;
  const cy = 148;

  ctx.save();
  ctx.shadowColor = 'rgba(38,60,60,0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#aebfb2';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 462, 112, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const g = ctx.createLinearGradient(0, 40, 0, 250);
  g.addColorStop(0, '#8badaa');
  g.addColorStop(0.55, '#6f979a');
  g.addColorStop(1, '#537d82');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 428, 92, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = '#d3e3d8';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) {
    const rx = 70 + r() * 220;
    const a0 = r() * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      cx + (r() - 0.5) * 120,
      cy + (r() - 0.5) * 30,
      rx,
      rx * 0.18,
      0.04,
      a0,
      a0 + 0.8 + r() * 1.2
    );
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#3f666a';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(cx - 220 + i * 210, cy + 34, 90 + r() * 40, 16, 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.filter = 'blur(8px)';
  for (const [x, col] of [
    [350, 'rgba(246,222,168,0.35)'],
    [490, 'rgba(246,222,168,0.28)'],
    [640, 'rgba(246,222,168,0.3)'],
  ]) {
    ctx.fillStyle = col;
    ctx.fillRect(x, 70, 14, 150);
  }
  ctx.restore();

  for (const [x, y, rx] of [
    [330, 120, 22],
    [420, 190, 16],
    [600, 105, 19],
  ]) {
    ctx.fillStyle = '#90b39c';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, rx * 0.55, r(), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(230,240,224,0.6)';
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.3, y - rx * 0.2, rx * 0.4, rx * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function tokenCanvas() {
  const w = 160;
  const h = 200;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(888);
  const cx = 80;
  const cy = 84;

  ctx.save();
  ctx.shadowColor = 'rgba(70,58,52,0.25)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.strokeStyle = 'rgba(106,88,64,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 34);
  ctx.lineTo(cx, cy + 74);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 25, cy + Math.sin(a) * 25);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 === 0 ? '#f2e8d4' : '#e2d6ed';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,132,168,0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
  g.addColorStop(0, '#f7dfaa');
  g.addColorStop(0.6, '#e9b877');
  g.addColorStop(1, '#c98f55');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#d8c7e6';
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 64);
  ctx.quadraticCurveTo(cx - 26, cy + 96, cx - 12, cy + 128);
  ctx.lineTo(cx + 2, cy + 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c4b0d8';
  ctx.beginPath();
  ctx.moveTo(cx + 6, cy + 64);
  ctx.quadraticCurveTo(cx + 28, cy + 92, cx + 16, cy + 124);
  ctx.lineTo(cx + 2, cy + 98);
  ctx.closePath();
  ctx.fill();

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function grassTuftCanvas(variant) {
  const w = 360;
  const h = 240;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(222 + variant * 31);
  const baseX = 180;
  const baseY = 238;
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const spread = (i / 9 - 0.5) * 1.9 + (r() - 0.5) * 0.3;
    const len = 58 + r() * 132;
    const x = baseX + (r() - 0.5) * 130;
    ctx.strokeStyle = pick(r, ['#3c5b59', '#476a63', '#567b70']);
    ctx.lineWidth = 1.6 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + spread * 20, baseY - len * 0.55, x + spread * 56, baseY - len);
    ctx.stroke();
    if (r() > 0.72) {
      ctx.fillStyle = pick(r, ['#91b09b', '#d6cdb6']);
      ctx.beginPath();
      ctx.ellipse(x + spread * 56, baseY - len, 3.2, 7.5, spread * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(120,155,133,0.55)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(baseX + (r() - 0.5) * 150, baseY - 16 - r() * 30, 10 + r() * 8, 4 + r() * 2, r(), 0, Math.PI * 2);
    ctx.fill();
  }
  grain(ctx, w, h, 0.05, r);
  return c;
}

export function bushCanvas(variant) {
  const w = 520;
  const h = 360;
  const [c, ctx] = mkCanvas(w, h);
  const r = rngf(1414 + variant * 53);
  const baseY = 352;

  ctx.save();
  ctx.shadowColor = 'rgba(30,52,54,0.16)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  for (let i = 0; i < 4; i++) {
    const bx = 140 + i * 80 + (r() - 0.5) * 60;
    const by = 290 - r() * 60;
    ctx.fillStyle = pick(r, ['#43655f', '#3c5e5c', '#516f66']);
    blobPath(ctx, bx, by, 80 + r() * 50, 50 + r() * 30, r, 0.24, 14);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(139,168,146,0.42)';
  for (let i = 0; i < 5; i++) {
    blobPath(ctx, 130 + r() * 260, 288 - r() * 40, 30 + r() * 30, 16 + r() * 14, r, 0.3, 12);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(56,84,78,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const fx = 90 + r() * 340;
    const fy = 330;
    const dir = (r() - 0.5) * 1.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + dir * 24, fy - 50, fx + dir * 60, fy - 74 - r() * 30);
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(
        fx + dir * (28 + k * 12),
        fy - 36 - k * 18,
        7,
        3.4,
        dir * 0.7,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(86,118,104,0.55)';
      ctx.fill();
    }
  }

  ctx.fillStyle = 'rgba(214,203,228,0.8)';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(120 + r() * 280, 260 + r() * 60, 2 + r() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  grain(ctx, w, h, 0.05, r);
  return c;
}

export function vignetteCanvas() {
  const size = 1024;
  const [c, ctx] = mkCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.26, size / 2, size / 2, size * 0.72);
  g.addColorStop(0, 'rgba(32,50,52,0)');
  g.addColorStop(0.7, 'rgba(32,50,52,0.08)');
  g.addColorStop(1, 'rgba(28,44,46,0.4)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const top = ctx.createLinearGradient(0, 0, 0, size * 0.25);
  top.addColorStop(0, 'rgba(32,50,52,0.22)');
  top.addColorStop(1, 'rgba(32,50,52,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, size, size * 0.25);
  return c;
}

export function haloCanvas(color = '255,224,168') {
  return radialCanvas(256, [
    [0, `rgba(${color},0.85)`],
    [0.32, `rgba(${color},0.36)`],
    [1, `rgba(${color},0)`],
  ]);
}

export function sparkCanvas() {
  return radialCanvas(64, [
    [0, 'rgba(255,246,220,1)'],
    [0.28, 'rgba(255,232,184,0.75)'],
    [1, 'rgba(255,232,184,0)'],
  ]);
}

export function dustCanvas() {
  return radialCanvas(64, [
    [0, 'rgba(238,232,214,0.65)'],
    [0.5, 'rgba(226,220,200,0.22)'],
    [1, 'rgba(226,220,200,0)'],
  ]);
}

export function petalCanvas() {
  const [c, ctx] = mkCanvas(64, 64);
  ctx.translate(32, 32);
  ctx.rotate(0.4);
  const g = ctx.createLinearGradient(-20, -20, 20, 20);
  g.addColorStop(0, '#efe6f2');
  g.addColorStop(1, '#c7b6dc');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

export function noiseTileCanvas() {
  return radialCanvas(256, [
    [0, 'rgba(255,255,255,0)'],
    [1, 'rgba(255,255,255,0)'],
  ]);
}
