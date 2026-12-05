import * as THREE from 'three';
import { groundHeight, LEVEL } from './terrain.js';
import { mkCanvas, rngf, grain, paperShadow, clearShadow, rr, clamp, lerp, damp } from './util.js';
import { haloCanvas } from './art.js';

const WALK_SPEED = 298;
const RUN_SPEED = 452;
const ACCEL = 2200;
const DECEL = 2600;
const GRAVITY = 2350;
const JUMP_V = 845;
const CHAR_SCALE = 1.12;

function makeMat(canvas, { additive = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return new THREE.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

function makePlane(canvas, w, h, { order = 0, pivot = 'center', additive = false } = {}) {
  const g = new THREE.PlaneGeometry(w, h);
  if (pivot === 'top') g.translate(0, -h / 2, 0);
  if (pivot === 'bottom') g.translate(0, h / 2, 0);
  const m = new THREE.Mesh(g, makeMat(canvas, { additive }));
  m.renderOrder = order;
  return m;
}

function torsoArt() {
  const [c, ctx] = mkCanvas(240, 330);
  const r = rngf(21);
  paperShadow(ctx, 12, 6, 0.22);
  const g = ctx.createLinearGradient(0, 20, 200, 330);
  g.addColorStop(0, '#51777d');
  g.addColorStop(0.55, '#436a70');
  g.addColorStop(1, '#34555d');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(76, 60);
  ctx.quadraticCurveTo(76, 36, 120, 32);
  ctx.quadraticCurveTo(164, 36, 164, 60);
  ctx.quadraticCurveTo(182, 160, 194, 292);
  ctx.quadraticCurveTo(120, 314, 46, 292);
  ctx.quadraticCurveTo(58, 160, 76, 60);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);

  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#a9c6b3';
  ctx.fillRect(0, 276, 240, 54);
  ctx.fillStyle = 'rgba(46,72,70,0.2)';
  ctx.fillRect(0, 276, 240, 5);
  const lg = ctx.createLinearGradient(0, 300, 0, 330);
  lg.addColorStop(0, 'rgba(255,255,255,0.16)');
  lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 298, 240, 32);
  ctx.restore();

  ctx.fillStyle = '#31505a';
  ctx.fillRect(58, 208, 124, 15);
  ctx.fillStyle = '#e2be7f';
  ctx.beginPath();
  ctx.arc(120, 215, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(118, 213, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(238,232,214,0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(88, 72);
  ctx.quadraticCurveTo(80, 180, 68, 288);
  ctx.stroke();

  ctx.strokeStyle = '#a3bba9';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(94, 54);
  ctx.quadraticCurveTo(120, 78, 146, 54);
  ctx.stroke();

  ctx.fillStyle = 'rgba(30,52,56,0.16)';
  ctx.beginPath();
  ctx.moveTo(160, 64);
  ctx.quadraticCurveTo(176, 170, 188, 288);
  ctx.lineTo(196, 292);
  ctx.quadraticCurveTo(182, 160, 166, 62);
  ctx.closePath();
  ctx.fill();

  grain(ctx, 240, 330, 0.05, r);
  return c;
}

function legArt() {
  const [c, ctx] = mkCanvas(120, 300);
  const r = rngf(33);
  paperShadow(ctx, 7, 4, 0.24);
  const g = ctx.createLinearGradient(36, 0, 96, 300);
  g.addColorStop(0, '#43646b');
  g.addColorStop(1, '#31525a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(38, 4);
  ctx.quadraticCurveTo(34, 130, 32, 238);
  ctx.lineTo(96, 238);
  ctx.quadraticCurveTo(96, 130, 88, 4);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);

  ctx.strokeStyle = 'rgba(240,233,214,0.2)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(44, 14);
  ctx.quadraticCurveTo(42, 120, 40, 232);
  ctx.stroke();

  ctx.fillStyle = '#ded0b8';
  ctx.beginPath();
  ctx.moveTo(36, 220);
  ctx.quadraticCurveTo(34, 240, 40, 250);
  ctx.lineTo(96, 250);
  ctx.quadraticCurveTo(100, 238, 98, 220);
  ctx.closePath();
  ctx.fill();

  const bg = ctx.createLinearGradient(30, 240, 100, 296);
  bg.addColorStop(0, '#605c50');
  bg.addColorStop(1, '#413f3b');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(30, 246);
  ctx.quadraticCurveTo(26, 272, 42, 286);
  ctx.quadraticCurveTo(64, 297, 94, 290);
  ctx.quadraticCurveTo(106, 284, 102, 266);
  ctx.quadraticCurveTo(100, 252, 98, 244);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#2d3838';
  ctx.beginPath();
  ctx.moveTo(31, 280);
  ctx.quadraticCurveTo(60, 299, 101, 281);
  ctx.lineTo(100, 292);
  ctx.quadraticCurveTo(60, 306, 30, 290);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(232,222,200,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(38, 251);
  ctx.quadraticCurveTo(64, 261, 96, 249);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28,40,40,0.4)';
  ctx.lineWidth = 1.4;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    ctx.moveTo(60 + k * 13, 246);
    ctx.lineTo(56 + k * 13, 256);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(238,230,210,0.55)';
  ctx.fillRect(36, 216, 60, 5);

  grain(ctx, 120, 300, 0.05, r);
  return c;
}

function armArt() {
  const [c, ctx] = mkCanvas(120, 270);
  const r = rngf(44);
  paperShadow(ctx, 6, 3, 0.22);
  const g = ctx.createLinearGradient(30, 0, 90, 250);
  g.addColorStop(0, '#4f7379');
  g.addColorStop(1, '#37575f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(38, 2);
  ctx.quadraticCurveTo(30, 110, 40, 192);
  ctx.quadraticCurveTo(50, 212, 80, 210);
  ctx.quadraticCurveTo(92, 206, 88, 186);
  ctx.quadraticCurveTo(82, 100, 82, 2);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.fillStyle = '#9db9a8';
  ctx.beginPath();
  ctx.ellipse(63, 200, 23, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0e3d2';
  ctx.beginPath();
  ctx.arc(62, 238, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,96,78,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(62, 238, 22, 0, Math.PI * 2);
  ctx.stroke();
  grain(ctx, 120, 270, 0.05, r);
  return c;
}

function capeArt() {
  const [c, ctx] = mkCanvas(340, 440);
  const r = rngf(55);
  paperShadow(ctx, 12, 7, 0.22);
  const g = ctx.createLinearGradient(0, 0, 240, 440);
  g.addColorStop(0, '#3f6068');
  g.addColorStop(1, '#2c4a53');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(74, 8);
  ctx.quadraticCurveTo(160, -10, 266, 8);
  ctx.quadraticCurveTo(300, 140, 322, 396);
  ctx.quadraticCurveTo(250, 432, 168, 420);
  ctx.quadraticCurveTo(80, 432, 20, 396);
  ctx.quadraticCurveTo(44, 140, 74, 8);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = 'rgba(158,185,166,0.5)';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(28,48,52,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 60);
  ctx.quadraticCurveTo(110, 220, 96, 408);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(226, 60);
  ctx.quadraticCurveTo(240, 220, 258, 408);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.moveTo(160, 20);
  ctx.quadraticCurveTo(150, 200, 144, 412);
  ctx.lineTo(176, 410);
  ctx.quadraticCurveTo(180, 200, 190, 20);
  ctx.closePath();
  ctx.fill();
  grain(ctx, 340, 440, 0.06, r);
  return c;
}

function scarfArt() {
  const [c, ctx] = mkCanvas(64, 512);
  const r = rngf(66);
  const g = ctx.createLinearGradient(0, 0, 64, 512);
  g.addColorStop(0, '#e6ddf0');
  g.addColorStop(0.45, '#cfc0e1');
  g.addColorStop(1, '#a995c2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);

  ctx.fillStyle = 'rgba(250,246,240,0.5)';
  ctx.fillRect(0, 0, 4, 512);
  ctx.fillStyle = 'rgba(96,76,124,0.2)';
  ctx.fillRect(60, 0, 4, 512);

  ctx.strokeStyle = 'rgba(244,238,248,0.42)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 11]);
  ctx.beginPath();
  ctx.moveTo(32, 4);
  ctx.lineTo(32, 508);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(118,96,146,0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const y = 30 + i * 68 + r() * 20;
    ctx.beginPath();
    ctx.moveTo(6 + r() * 8, y);
    ctx.quadraticCurveTo(32, y + 6 + r() * 8, 58 - r() * 8, y + 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(246,240,250,0.3)';
  ctx.fillRect(0, 466, 64, 8);
  grain(ctx, 64, 512, 0.06, r);
  return c;
}

function scarfKnotArt() {
  const [c, ctx] = mkCanvas(120, 120);
  const r = rngf(67);
  paperShadow(ctx, 5, 3, 0.2);
  const g = ctx.createLinearGradient(20, 10, 100, 110);
  g.addColorStop(0, '#e7ddf1');
  g.addColorStop(1, '#b4a1cc');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(60, 62, 39, 45, 0.3, 0, Math.PI * 2);
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = 'rgba(250,246,240,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(54, 58, 28, Math.PI * 0.7, Math.PI * 1.7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110,88,138,0.3)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(40, 40);
  ctx.quadraticCurveTo(66, 62, 82, 88);
  ctx.stroke();
  grain(ctx, 120, 120, 0.06, r);
  return c;
}

function headArt() {
  const [c, ctx] = mkCanvas(260, 260);
  const r = rngf(77);
  paperShadow(ctx, 8, 4, 0.22);
  const g = ctx.createRadialGradient(105, 110, 10, 130, 140, 100);
  g.addColorStop(0, '#f8eee0');
  g.addColorStop(1, '#e8d9c4');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(130, 140, 96, 0, Math.PI * 2);
  ctx.fill();
  clearShadow(ctx);

  ctx.fillStyle = '#3d5b62';
  ctx.beginPath();
  ctx.ellipse(130, 66, 92, 52, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(126, 84, 78, 34, -0.08, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  ctx.fillStyle = 'rgba(206,142,136,0.3)';
  ctx.beginPath();
  ctx.ellipse(182, 176, 21, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2d464d';
  ctx.beginPath();
  ctx.ellipse(178, 146, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(175, 142, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(120,86,74,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(174, 182);
  ctx.quadraticCurveTo(182, 186, 188, 181);
  ctx.stroke();

  grain(ctx, 260, 260, 0.05, r);
  return c;
}

function hatBrimArt() {
  const [c, ctx] = mkCanvas(400, 260);
  const r = rngf(88);
  paperShadow(ctx, 10, 5, 0.24);
  const g = ctx.createLinearGradient(0, 40, 0, 220);
  g.addColorStop(0, '#4c6e75');
  g.addColorStop(1, '#34555e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(96, 192);
  ctx.quadraticCurveTo(108, 74, 130, 58);
  ctx.quadraticCurveTo(200, 34, 270, 58);
  ctx.quadraticCurveTo(296, 74, 308, 192);
  ctx.quadraticCurveTo(200, 214, 96, 192);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);

  ctx.fillStyle = '#3a5c64';
  ctx.beginPath();
  ctx.ellipse(200, 194, 186, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,215,195,0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(200, 194, 186, 44, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(28,48,54,0.28)';
  ctx.beginPath();
  ctx.ellipse(200, 202, 150, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e7dcc4';
  ctx.beginPath();
  ctx.moveTo(112, 150);
  ctx.quadraticCurveTo(200, 132, 289, 150);
  ctx.lineTo(292, 172);
  ctx.quadraticCurveTo(200, 154, 108, 172);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(240,234,216,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(140, 70);
  ctx.quadraticCurveTo(200, 46, 262, 70);
  ctx.stroke();

  ctx.fillStyle = '#e2be7f';
  ctx.beginPath();
  ctx.arc(308, 200, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,50,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(308, 204);
  ctx.lineTo(312, 226);
  ctx.stroke();

  grain(ctx, 400, 260, 0.05, r);
  return c;
}

function hatTipArt() {
  const [c, ctx] = mkCanvas(180, 380);
  const r = rngf(99);
  paperShadow(ctx, 8, 4, 0.22);
  const g = ctx.createLinearGradient(60, 380, 120, 60);
  g.addColorStop(0, '#3d5f67');
  g.addColorStop(1, '#52757a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(54, 372);
  ctx.quadraticCurveTo(48, 240, 84, 150);
  ctx.quadraticCurveTo(104, 90, 62, 30);
  ctx.quadraticCurveTo(110, 44, 130, 120);
  ctx.quadraticCurveTo(142, 250, 128, 372);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);
  ctx.fillStyle = '#e7dcc4';
  ctx.beginPath();
  ctx.moveTo(56, 348);
  ctx.quadraticCurveTo(92, 336, 128, 348);
  ctx.lineTo(128, 372);
  ctx.lineTo(54, 372);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,236,220,0.32)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(96, 330);
  ctx.quadraticCurveTo(86, 220, 104, 120);
  ctx.stroke();
  ctx.fillStyle = '#e2be7f';
  ctx.beginPath();
  ctx.arc(62, 30, 7, 0, Math.PI * 2);
  ctx.fill();
  grain(ctx, 180, 380, 0.05, r);
  return c;
}

function lanternArt() {
  const [c, ctx] = mkCanvas(190, 280);
  const r = rngf(123);
  ctx.strokeStyle = '#6b5a46';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(95, 30, 22, Math.PI, Math.PI * 2);
  ctx.stroke();

  paperShadow(ctx, 8, 4, 0.25);
  ctx.fillStyle = '#5d4f3e';
  ctx.fillRect(64, 48, 62, 10);
  const g = ctx.createRadialGradient(95, 130, 6, 95, 130, 62);
  g.addColorStop(0, '#fff2cf');
  g.addColorStop(0.55, '#f6dfb0');
  g.addColorStop(1, '#dcb87e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(58, 58);
  ctx.quadraticCurveTo(34, 92, 36, 138);
  ctx.quadraticCurveTo(38, 186, 58, 212);
  ctx.lineTo(132, 212);
  ctx.quadraticCurveTo(152, 186, 154, 138);
  ctx.quadraticCurveTo(156, 92, 132, 58);
  ctx.closePath();
  ctx.fill();
  clearShadow(ctx);

  ctx.strokeStyle = 'rgba(140,104,64,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = 88 + i * 42;
    ctx.beginPath();
    ctx.moveTo(38, y);
    ctx.quadraticCurveTo(95, y + 12, 152, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4f3e';
  ctx.fillRect(58, 210, 74, 9);
  ctx.fillStyle = 'rgba(255,250,232,0.5)';
  ctx.beginPath();
  ctx.ellipse(74, 96, 8, 22, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#8b7659';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(95, 220);
  ctx.lineTo(95, 250);
  ctx.stroke();
  ctx.fillStyle = '#c9b28a';
  ctx.beginPath();
  ctx.moveTo(84, 250);
  ctx.lineTo(106, 250);
  ctx.lineTo(99, 268);
  ctx.lineTo(91, 268);
  ctx.closePath();
  ctx.fill();

  grain(ctx, 190, 280, 0.045, r);
  return c;
}

function shadowArt() {
  const [c, ctx] = mkCanvas(200, 100);
  const g = ctx.createRadialGradient(100, 50, 4, 100, 50, 92);
  g.addColorStop(0, 'rgba(30,50,50,0.34)');
  g.addColorStop(0.55, 'rgba(30,50,50,0.16)');
  g.addColorStop(1, 'rgba(30,50,50,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(100, 50, 96, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

export class Player {
  constructor(scene) {
    this.scene = scene;
    this.x = LEVEL.start;
    this.y = groundHeight(this.x);
    this.vx = 0;
    this.vy = 0;
    this.prevVx = 0;
    this.facing = 1;
    this.grounded = true;
    this.coyote = 0;
    this.walkPhase = 0;
    this.animSpeed = 0;
    this.squash = 0;
    this.landTimer = 0;
    this.raiseT = 0;
    this.raiseTimer = 0;
    this.light = 0;
    this.glowPulse = 0;
    this.swing = 0;
    this.swingVel = 0;
    this.stepClock = 0.3;
    this.time = 0;
    this.moving = false;

    this.root = new THREE.Group();
    this.root.position.set(this.x, this.y, 0);
    scene.add(this.root);

    this.shadow = makePlane(shadowArt(), 168, 84, { order: 51 });
    this.shadow.position.set(this.x, this.y + 3, 0);
    scene.add(this.shadow);

    this.body = new THREE.Group();
    this.root.add(this.body);

    this.cape = makePlane(capeArt(), 78, 96, { order: 60, pivot: 'top' });
    this.cape.position.set(0, 138, 0);
    this.body.add(this.cape);

    this.scarfN = 10;
    const scarfVerts = new Float32Array((this.scarfN + 1) * 2 * 3);
    const scarfUV = new Float32Array((this.scarfN + 1) * 2 * 2);
    const scarfIdx = [];
    for (let i = 0; i <= this.scarfN; i++) {
      scarfUV[i * 4] = 0;
      scarfUV[i * 4 + 1] = i / this.scarfN;
      scarfUV[i * 4 + 2] = 1;
      scarfUV[i * 4 + 3] = i / this.scarfN;
      if (i < this.scarfN) {
        const b = i * 2;
        scarfIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    this.scarfGeo = new THREE.BufferGeometry();
    this.scarfGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(scarfVerts, 3).setUsage(THREE.DynamicDrawUsage)
    );
    this.scarfGeo.setAttribute('uv', new THREE.BufferAttribute(scarfUV, 2));
    this.scarfGeo.setIndex(scarfIdx);
    this.scarf = new THREE.Mesh(this.scarfGeo, makeMat(scarfArt()));
    this.scarf.renderOrder = 64;
    this.scarf.frustumCulled = false;
    this.body.add(this.scarf);

    this.scarfKnot = makePlane(scarfKnotArt(), 23, 23, { order: 68.5 });
    this.scarfKnot.position.set(-1, 143, 0);
    this.body.add(this.scarfKnot);

    this.backArm = makePlane(armArt(), 23, 52, { order: 65, pivot: 'top' });
    this.backArm.position.set(-13, 125, 0);
    this.body.add(this.backArm);

    this.torso = makePlane(torsoArt(), 56, 77, { order: 66 });
    this.torso.position.set(0, 101, 0);
    this.body.add(this.torso);

    this.legL = makePlane(legArt(), 25, 63, { order: 67, pivot: 'top' });
    this.legL.position.set(6, 70, 0);
    this.root.add(this.legL);
    this.legR = makePlane(legArt(), 25, 63, { order: 68, pivot: 'top' });
    this.legR.position.set(-6, 70, 0);
    this.root.add(this.legR);

    this.frontArm = makePlane(armArt(), 23, 54, { order: 69, pivot: 'top' });
    this.frontArm.position.set(15, 126, 0);
    this.body.add(this.frontArm);

    this.head = makePlane(headArt(), 50, 50, { order: 70 });
    this.head.position.set(0, 160, 0);
    this.body.add(this.head);

    this.hatBrim = makePlane(hatBrimArt(), 82, 53, { order: 71 });
    this.hatBrim.position.set(0, 181, 0);
    this.body.add(this.hatBrim);

    this.hatTip = makePlane(hatTipArt(), 33, 68, { order: 72, pivot: 'bottom' });
    this.hatTip.position.set(0, 194, 0);
    this.body.add(this.hatTip);

    this.lantern = new THREE.Group();
    this.root.add(this.lantern);
    this.lanternBody = makePlane(lanternArt(), 40, 58, { order: 74, pivot: 'top' });
    this.lantern.add(this.lanternBody);
    this.lanternGlow = makePlane(haloCanvas('255,224,168'), 150, 150, {
      order: 73,
      additive: true,
    });
    this.lanternGlow.position.set(0, -24, 0);
    this.lantern.add(this.lanternGlow);

    this.lanternGlow.material.opacity = 0.3;
    this.lanternGlow.material.depthTest = false;

    this.onStep = null;
    this.onJump = null;
    this.onLand = null;
  }

  raise() {
    this.raiseTimer = 1.45;
    this.glowPulse = 0.6;
  }

  pulse() {
    this.glowPulse = 1;
  }

  lanternWorld() {
    const p = this.lantern.position;
    return {
      x: this.x + this.facing * p.x * CHAR_SCALE,
      y: this.y + (p.y - 24) * CHAR_SCALE,
    };
  }

  update(dt, input, time) {
    this.time = time;
    this.prevVx = this.vx;

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed = input.run ? RUN_SPEED : WALK_SPEED;
    if (dir !== 0) {
      this.facing = dir;
      const accel = this.grounded ? ACCEL : ACCEL * 0.55;
      this.vx += dir * accel * dt;
      if (Math.abs(this.vx) > maxSpeed) {
        this.vx = damp(this.vx, dir * maxSpeed, 8, dt);
      }
    } else {
      const dec = this.grounded ? DECEL : 300;
      if (Math.abs(this.vx) <= dec * dt) this.vx = 0;
      else this.vx -= Math.sign(this.vx) * dec * dt;
    }
    this.vx = clamp(this.vx, -RUN_SPEED, RUN_SPEED);
    this.x += this.vx * dt;
    this.x = clamp(this.x, 120, LEVEL.end);

    const gy = groundHeight(this.x);
    if (this.grounded) {
      this.y = gy;
      this.coyote = 0.1;
      if (input.jumpPressed) {
        this.vy = JUMP_V;
        this.grounded = false;
        this.coyote = 0;
        this.squash = -0.6;
        if (this.onJump) this.onJump();
      }
    } else {
      this.coyote = Math.max(0, this.coyote - dt);
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.coyote > 0 && input.jumpPressed) {
        this.vy = JUMP_V;
        this.coyote = 0;
        this.squash = -0.6;
        if (this.onJump) this.onJump();
      }
      if (this.y <= gy) {
        this.y = gy;
        const impact = Math.min(1, Math.abs(this.vy) / 900);
        this.grounded = true;
        this.vy = 0;
        this.squash = impact;
        this.landTimer = 0.18;
        if (this.onLand) this.onLand(this.x, this.y);
      }
    }

    this.squash = damp(this.squash, 0, 9, dt);
    this.raiseTimer = Math.max(0, this.raiseTimer - dt);
    this.raiseT = damp(this.raiseT, this.raiseTimer > 0 ? 1 : 0, 10, dt);
    this.glowPulse = damp(this.glowPulse, 0, 2.4, dt);

    this.animSpeed = damp(this.animSpeed, Math.min(1.35, Math.abs(this.vx) / 300), 8, dt);
    this.moving = this.animSpeed > 0.06;
    if (this.grounded && this.moving) {
      this.walkPhase += dt * (3.2 + Math.abs(this.vx) * 0.012);
      this.stepClock -= dt * (0.55 + this.animSpeed * 1.15);
      if (this.stepClock <= 0) {
        this.stepClock = 0.36;
        if (this.onStep) this.onStep();
      }
    } else {
      this.stepClock = Math.min(this.stepClock, 0.2);
      this.walkPhase = damp(this.walkPhase % (Math.PI * 2), 0, 5, dt);
    }

    this.root.position.set(this.x, this.y, 0);
    this.root.scale.set(this.facing * CHAR_SCALE, CHAR_SCALE, 1);

    const sp = Math.abs(this.vx);
    const dtc = Math.min(dt, 1 / 30);
    const ax = clamp((this.vx - this.prevVx) / Math.max(dtc, 1e-4), -3200, 3200);
    this.swingVel += (-this.swing * 30 - this.swingVel * 5.5 + ax * 0.0006 - this.vy * 0.0004) * dt;
    this.swingVel = clamp(this.swingVel, -8, 8);
    this.swing += this.swingVel * dt;
    this.swing = clamp(this.swing, -0.6, 0.6);

    const walkSwing = Math.sin(this.walkPhase) * 0.58 * this.animSpeed;
    let legLTarget = walkSwing;
    let legRTarget = -walkSwing;
    if (!this.grounded) {
      if (this.vy > 0) {
        legLTarget = 0.62;
        legRTarget = -0.3;
      } else {
        legLTarget = 0.22;
        legRTarget = -0.12;
      }
    }
    this.legL.rotation.z = damp(this.legL.rotation.z, legLTarget, 12, dt);
    this.legR.rotation.z = damp(this.legR.rotation.z, legRTarget, 12, dt);
    const legTuck = this.grounded ? 1 : 0.86;
    this.legL.scale.y = damp(this.legL.scale.y, legTuck, 10, dt);
    this.legR.scale.y = damp(this.legR.scale.y, legTuck, 10, dt);

    const air = this.grounded ? 0 : 1;
    this.backArm.rotation.z = -walkSwing * 0.85 + 0.04 - air * 0.25;

    const bob =
      Math.abs(Math.sin(this.walkPhase)) * 3.1 * this.animSpeed +
      Math.sin(this.time * 1.7) * 0.7 -
      this.squash * 4.5;
    this.body.position.y = bob;
    this.body.scale.y = 1 - this.squash * 0.09;
    this.body.scale.x = 1 + this.squash * 0.05;
    this.body.rotation.z = -this.animSpeed * 0.025;

    this.cape.rotation.z =
      -0.1 - this.animSpeed * 0.3 - air * 0.16 + Math.sin(this.time * 4.2) * 0.02 * this.animSpeed;

    const localSpeed = Math.abs(this.vx);
    const scarfLift = clamp(localSpeed * 0.0018 + air * 0.35, 0, 0.78);
    const baseAngle = Math.PI + 0.92 - scarfLift;
    const N = this.scarfN;
    let sx = -5;
    let sy = 144;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const wave =
        Math.sin(this.time * 2.7 - i * 0.52) * (0.025 + i * 0.02) * (0.55 + this.animSpeed * 0.8);
      const a = baseAngle + i * 0.045 + wave;
      pts.push({ x: sx, y: sy, a });
      if (i < N) {
        sx += Math.cos(a) * 13;
        sy += Math.sin(a) * 13;
      }
    }
    const pos = this.scarfGeo.attributes.position.array;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = pts[i];
      const a = i < N ? pts[i].a : pts[i - 1].a;
      const halfW = lerp(7.6, 3.1, Math.pow(t, 0.75));
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      const o = i * 6;
      pos[o] = p.x + nx * halfW;
      pos[o + 1] = p.y + ny * halfW;
      pos[o + 2] = 0;
      pos[o + 3] = p.x - nx * halfW;
      pos[o + 4] = p.y - ny * halfW;
      pos[o + 5] = 0;
    }
    this.scarfGeo.attributes.position.needsUpdate = true;
    this.scarfKnot.rotation.z = -0.1 + Math.sin(this.time * 2.4) * 0.06 + this.animSpeed * 0.08;

    const raise = this.raiseT * this.raiseT * (3 - 2 * this.raiseT);
    const idleArm = 0.42 + walkSwing * 0.1 + Math.sin(this.time * 2.2) * 0.03;
    const armAngle = lerp(idleArm, 2.45, raise);
    this.frontArm.rotation.z = armAngle;

    const handX = 15 + Math.sin(armAngle) * 48;
    const handY = 126 - Math.cos(armAngle) * 48;
    this.lantern.position.set(handX, handY + bob, 0);
    this.lantern.rotation.z = this.swing * (1 - raise * 0.6) + Math.sin(this.time * 1.4) * 0.04;

    this.hatTip.rotation.z =
      0.16 +
      Math.sin(this.time * 2.2) * 0.045 +
      this.animSpeed * 0.17 +
      air * 0.14 +
      clamp(-ax * 0.00003, -0.08, 0.08);
    this.head.rotation.z = Math.sin(this.walkPhase * 2) * 0.02 * this.animSpeed;
    this.hatBrim.rotation.z = this.head.rotation.z * 0.6;

    const glow = 0.26 + this.light * 0.46 + this.glowPulse * 0.7;
    this.lanternGlow.material.opacity = clamp(glow, 0, 1);
    const s = 1 + this.glowPulse * 0.35;
    this.lanternGlow.scale.set(s, s, 1);

    const sh = clamp(1 - (this.y - gy) / 240, 0.35, 1);
    this.shadow.position.set(this.x, gy + 3, 0);
    this.shadow.material.opacity = 0.58 * sh;
    this.shadow.scale.set(sh, sh, 1);
  }
}
