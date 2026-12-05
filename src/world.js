import * as THREE from 'three';
import { LEVEL, groundHeight } from './terrain.js';
import * as Art from './art.js';
import { noiseCanvas, clamp, lerp, damp, easeInOutCubic, rngf } from './util.js';

function tex(canvas, { repeat = false, mip = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (!mip) {
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  }
  return t;
}

function meshFromTexture(texture, w, h, opts = {}) {
  const { order = 0, pivot = 'center', additive = false, opacity = 1 } = opts;
  const g = new THREE.PlaneGeometry(w, h);
  if (pivot === 'top') g.translate(0, -h / 2, 0);
  if (pivot === 'bottom') g.translate(0, h / 2, 0);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    })
  );
  m.renderOrder = order;
  return m;
}

function mesh(canvas, w, h, opts = {}) {
  return meshFromTexture(tex(canvas), w, h, opts);
}

export class World {
  constructor(scene, camera, viewW, viewH) {
    this.scene = scene;
    this.camera = camera;
    this.viewW = viewW;
    this.viewH = viewH;
    this.time = 0;
    this.lit = 0;
    this.litTarget = 0;
    this.swayers = [];
    this.bursts = [];
    this.groups = [];
    this.rnd = rngf(2026);

    scene.add(camera);

    this.skyTex = tex(Art.skyCanvas());
    this.sky = meshFromTexture(this.skyTex, 1, 1, { order: -100 });
    this.sky.position.z = -80;
    camera.add(this.sky);

    this.vignette = mesh(Art.vignetteCanvas(), 1, 1, { order: 900, opacity: 0.9 });
    this.vignette.position.z = -2;
    camera.add(this.vignette);

    this.noiseTex = tex(noiseCanvas(256), { repeat: true });
    this.noiseTex.repeat.set(7, 5);
    this.noise = meshFromTexture(this.noiseTex, 1, 1, { order: 901, opacity: 0.22 });
    this.noise.position.z = -1.5;
    camera.add(this.noise);

    this.resize(viewW, viewH);

    this._buildTiles();
    this._buildTrees();
    this._buildGround();
    this._buildGarden();
    this._buildWisteria();
    this._buildForeground();
    this._buildTokens();
    this._buildFx();
    this._buildSweep();

    this.lanternLight = { x: 0, y: 0 };
  }

  resize(viewW, viewH) {
    this.viewW = viewW;
    this.viewH = viewH;
    if (this.sky) {
      this.sky.scale.set(viewW + 260, viewH + 260, 1);
      this.vignette.scale.set(viewW + 40, viewH + 40, 1);
      this.noise.scale.set(viewW + 40, viewH + 40, 1);
    }
  }

  _group(parallax) {
    const g = new THREE.Group();
    this.scene.add(g);
    this.groups.push({ g, parallax });
    return g;
  }

  _buildTiles() {
    const farTex = tex(Art.farForestCanvas(0));
    this.far = this._tileSet([farTex], 0.16, 10, 2600, 1300, -50, 4);
    const midTex = tex(Art.midForestCanvas(1));
    this.mid = this._tileSet([midTex], 0.4, 20, 2300, 1200, -70, 4);
  }

  _tileSet(textures, parallax, order, tileW, tileH, y, count) {
    const group = new THREE.Group();
    this.scene.add(group);
    this.groups.push({ g: group, parallax });
    const planes = [];
    for (let i = 0; i < count; i++) {
      const m = meshFromTexture(textures[i % textures.length], tileW, tileH, { order });
      m.position.set((i - (count - 1) / 2) * tileW, y, 0);
      group.add(m);
      planes.push(m);
    }
    return { group, planes, tileW, parallax };
  }

  _buildTrees() {
    const g = this._group(0.62);
    const canvases = [0, 1, 2, 3, 4].map((i) => Art.treeCanvas(i));
    const r = rngf(5150);
    for (let i = 0; i < 15; i++) {
      const scale = 0.82 + r() * 0.5;
      const canvas = canvases[i % canvases.length];
      const m = mesh(canvas, 600 * scale, 800 * scale, { order: 30, pivot: 'bottom' });
      m.position.set(-1100 + i * 880 + (r() - 0.5) * 300, -400, 0);
      if (i % 4 === 2) m.scale.x *= -1;
      g.add(m);
    }

    const bushes = this._group(0.95);
    const bushCv = [0, 1, 2, 3].map((i) => Art.bushCanvas(i));
    const rb = rngf(6262);
    for (let i = 0; i < 20; i++) {
      const scale = 0.62 + rb() * 0.4;
      const m = mesh(bushCv[i % 4], 380 * scale, 263 * scale, { order: 38, pivot: 'bottom' });
      m.position.set(-700 + i * 590 + (rb() - 0.5) * 200, -440, 0);
      bushes.add(m);
    }
  }

  _buildGround() {
    const g = this._group(1);
    const start = -720;
    const step = 516;
    const over = 1;
    const count = Math.ceil((10600 - start) / step);
    for (let i = 0; i < count; i++) {
      const x0 = start + i * step;
      const m = meshFromTexture(
        tex(Art.groundCanvas(i, x0 - over, step + over * 2), { mip: false }),
        step + over * 2,
        768,
        { order: 50 }
      );
      m.position.set(x0 + 258, -332, 0);
      g.add(m);
    }
  }

  _buildGarden() {
    const g = this._group(1);
    const arch = mesh(Art.archCanvas(), 2300, 860, { order: 42, pivot: 'bottom' });
    arch.position.set(8000, groundHeight(8000) - 8, 0);
    g.add(arch);

    const py = groundHeight(LEVEL.pavilion) + 2;
    this.pavilionGlow = mesh(Art.haloCanvas('250,216,162'), 1500, 1300, {
      order: 44,
      additive: true,
      opacity: 0,
    });
    this.pavilionGlow.position.set(LEVEL.pavilion, py + 210, 0);

    this.pavilion = mesh(Art.pavilionCanvas(false), 980, 804, { order: 46, pivot: 'bottom' });
    this.pavilion.position.set(LEVEL.pavilion, py, 0);

    this.pavilionLit = mesh(Art.pavilionCanvas(true), 980, 804, {
      order: 47,
      pivot: 'bottom',
      opacity: 0,
    });
    this.pavilionLit.position.set(LEVEL.pavilion, py, 0);

    const pool = mesh(Art.poolCanvas(), 840, 246, { order: 44 });
    pool.position.set(8080, groundHeight(8080) + 58, 0);

    g.add(this.pavilionGlow, this.pavilion, this.pavilionLit, pool);
    this.groundGroup = g;
  }

  _cluster(parent, x, y, scale, order, swayAmp, rnd) {
    const flowerTex = this.flowerTextures || (this.flowerTextures = [0, 1, 2].map((i) => tex(Art.wisteriaFlowerCanvas(i))));
    const vineTex = this.vineTextures || (this.vineTextures = [0, 1, 2].map((i) => tex(Art.wisteriaVineCanvas(i))));
    const idx = Math.floor(rnd() * 3);
    const wrapper = new THREE.Group();
    wrapper.position.set(x, y, 0);
    parent.add(wrapper);

    const vine = meshFromTexture(vineTex[idx], 240 * scale, 620 * scale, {
      order: order - 1,
      pivot: 'top',
      opacity: 0.95,
    });
    const flower = meshFromTexture(flowerTex[idx], 200 * scale, 620 * scale, {
      order,
      pivot: 'top',
    });
    wrapper.add(vine, flower);
    this.swayers.push({
      flower,
      vine,
      phase: rnd() * Math.PI * 2,
      speed: 0.55 + rnd() * 0.5,
      amp: swayAmp,
    });
    return wrapper;
  }

  _buildWisteria() {
    const mid = this._group(0.84);
    const r = rngf(8181);
    for (let i = 0; i < 9; i++) {
      const x = 4200 + i * 480 + (r() - 0.5) * 240;
      const y = 290 + r() * 170;
      const scale = 0.8 + r() * 0.35;
      this._cluster(mid, x, y, scale, 36, 0.055, r);
    }

    this.fg = this._group(1.09);
    const r2 = rngf(9292);
    const spots = [4520, 5180, 5760, 6340, 6980, 7540, 8180, 8860, 9450];
    for (const t of spots) {
      this._cluster(
        this.fg,
        t * 1.09 + (r2() - 0.5) * 420,
        505 + (r2() - 0.5) * 60,
        1.05 + r2() * 0.4,
        80,
        0.085,
        r2
      );
    }
  }

  _buildForeground() {
    const g = this._group(1.14);
    const r = rngf(7474);
    for (let i = 0; i < 34; i++) {
      const x = i * 330 + (r() - 0.5) * 180;
      const scale = 0.46 + r() * 0.4;
      const m = mesh(Art.grassTuftCanvas(i % 4), 360 * scale, 240 * scale, {
        order: 86,
        pivot: 'bottom',
      });
      m.position.set(x, -552, 0);
      g.add(m);
    }
  }

  _buildTokens() {
    this.tokenGroup = this._group(1);
    this.tokens = [];
    const halo = Art.haloCanvas('247,220,170');
    for (let i = 0; i < LEVEL.tokenXs.length; i++) {
      const x = LEVEL.tokenXs[i];
      const baseY = groundHeight(x) + 104;
      const g = new THREE.Group();
      g.position.set(x, baseY, 0);
      const h = mesh(halo, 96, 96, { order: 88, additive: true, opacity: 0.55 });
      h.position.y = 6;
      const body = mesh(Art.tokenCanvas(), 62, 78, { order: 89 });
      g.add(h, body);
      this.tokenGroup.add(g);
      this.tokens.push({
        x,
        baseY,
        group: g,
        body,
        halo: h,
        phase: i * 1.7,
        collected: false,
        flying: false,
        hidden: false,
      });
    }
  }

  _buildFx() {
    const r = rngf(1212);
    const N = 70;
    const pos = new Float32Array(N * 3);
    this.fireflyBase = [];
    for (let i = 0; i < N; i++) {
      const x = -300 + r() * 11600;
      const y = -310 + r() * 430;
      this.fireflyBase.push({ x, y, phase: r() * Math.PI * 2, amp: 10 + r() * 22 });
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.sparkTex = tex(Art.sparkCanvas());
    const mat = new THREE.PointsMaterial({
      map: this.sparkTex,
      color: 0xffe1b0,
      size: 11,
      transparent: true,
      opacity: 0.75,
      depthTest: false,
      depthWrite: false,
      sizeAttenuation: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    this.fireflies = new THREE.Points(geo, mat);
    this.fireflies.renderOrder = 78;
    this.fireflies.frustumCulled = false;
    this.scene.add(this.fireflies);

    const PN = 130;
    const pPos = new Float32Array(PN * 3);
    this.petalData = [];
    for (let i = 0; i < PN; i++) {
      const x = 7000 + r() * 3200;
      const y = 520 - r() * 900;
      this.petalData.push({ x, y, vy: 18 + r() * 26, phase: r() * 6.28, amp: 14 + r() * 26 });
      pPos[i * 3] = x;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = 0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      map: tex(Art.petalCanvas()),
      size: 22,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      sizeAttenuation: false,
      toneMapped: false,
    });
    this.petals = new THREE.Points(pGeo, pMat);
    this.petals.renderOrder = 90;
    this.petals.frustumCulled = false;
    this.scene.add(this.petals);
  }

  _buildSweep() {
    const group = new THREE.Group();
    group.visible = false;
    this.scene.add(group);
    const r = rngf(6161);
    for (let i = 0; i < 3; i++) {
      const c = this._cluster(group, (i - 1) * 300, i === 1 ? -60 : 0, 1.7 + i * 0.12, 96, 0.07, r);
      c.scale.set(1.5, 1.5, 1);
    }
    this.sweep = { group, active: false, t: 0 };
  }

  triggerSweep() {
    if (this.sweep.active || this.sweep.done) return;
    this.sweep.done = true;
    this.sweep.active = true;
    this.sweep.t = 0;
    this.sweep.group.visible = true;
  }

  lightPavilion() {
    this.litTarget = 1;
  }

  spawnBurst(x, y) {
    const group = new THREE.Group();
    group.position.set(x, y, 0);
    this.scene.add(group);
    const parts = [];
    for (let i = 0; i < 9; i++) {
      const m = meshFromTexture(this.sparkTex, 30, 30, {
        order: 92,
        additive: true,
        opacity: 0.9,
      });
      const a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
      const sp = 70 + Math.random() * 90;
      m.userData.vx = Math.cos(a) * sp;
      m.userData.vy = Math.sin(a) * sp * 0.7 + 40;
      group.add(m);
      parts.push(m);
    }
    this.bursts.push({ group, parts, t: 0, life: 0.9 });
  }

  setLantern(x, y) {
    this.lanternLight.x = x;
    this.lanternLight.y = y;
  }

  update(dt, time, camX) {
    this.time = time;
    const half = this.viewW / 2;

    for (const { g, parallax } of this.groups) {
      g.position.x = camX * (1 - parallax);
    }

    for (const set of [this.far, this.mid]) {
      const s = camX * set.parallax;
      const span = set.planes.length * set.tileW;
      for (const m of set.planes) {
        let guard = 0;
        while (m.position.x - s < -half - set.tileW * 0.7 && guard++ < 4) m.position.x += span;
        while (m.position.x - s > half + set.tileW * 0.7 && guard++ < 4) m.position.x -= span;
      }
    }

    for (const w of this.swayers) {
      const s =
        Math.sin(time * w.speed + w.phase) * w.amp +
        Math.sin(time * 0.31 + w.phase * 1.7) * w.amp * 0.5;
      w.flower.rotation.z = s;
      w.vine.rotation.z = s * 0.32;
    }

    for (const tk of this.tokens) {
      if (tk.hidden || tk.flying) continue;
      const bob = Math.sin(time * 1.55 + tk.phase) * 8;
      tk.group.position.y = tk.baseY + bob;
      tk.body.rotation.z = Math.sin(time * 1.1 + tk.phase) * 0.05;
      tk.halo.material.opacity = 0.42 + Math.sin(time * 2.2 + tk.phase) * 0.12;
    }

    const fp = this.fireflies.geometry.attributes.position;
    for (let i = 0; i < this.fireflyBase.length; i++) {
      const f = this.fireflyBase[i];
      fp.setX(i, f.x + Math.sin(time * 0.26 + f.phase) * f.amp);
      fp.setY(i, f.y + Math.sin(time * 0.52 + f.phase * 1.3) * f.amp * 0.6);
      fp.setZ(i, 2);
    }
    fp.needsUpdate = true;

    this.lit = damp(this.lit, this.litTarget, 1.5, dt);
    if (this.pavilionLit) {
      this.pavilionLit.material.opacity = this.lit;
      this.pavilionGlow.material.opacity = this.lit * 0.8;
      this.petals.material.opacity = this.lit * 0.95;
      const pulse = 1 + Math.sin(time * 1.8) * 0.03 * this.lit;
      this.pavilionGlow.scale.set(pulse, pulse, 1);
    }

    if (this.lit > 0.01) {
      const pp = this.petals.geometry.attributes.position;
      for (let i = 0; i < this.petalData.length; i++) {
        const p = this.petalData[i];
        p.y -= p.vy * dt;
        p.x += Math.sin(time * 0.9 + p.phase) * p.amp * dt;
        if (p.y < -420) {
          p.y = 540;
          p.x = 7000 + Math.random() * 3200;
        }
        pp.setX(i, p.x);
        pp.setY(i, p.y);
        pp.setZ(i, 5);
      }
      pp.needsUpdate = true;
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.t += dt;
      const k = b.t / b.life;
      for (const p of b.parts) {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.userData.vy -= 220 * dt;
        const s = 1 + k * 0.7;
        p.scale.set(s, s, 1);
        p.material.opacity = Math.max(0, 1 - k) * 0.9;
      }
      if (b.t >= b.life) {
        this.scene.remove(b.group);
        this.bursts.splice(i, 1);
      }
    }

    if (this.sweep.active) {
      this.sweep.t += dt / 2.15;
      const t = this.sweep.t;
      if (t >= 1) {
        this.sweep.active = false;
        this.sweep.group.visible = false;
      } else {
        const k = easeInOutCubic(t);
        this.sweep.group.position.x = camX + lerp(1750, -1850, k);
        this.sweep.group.position.y = 320 + Math.sin(k * Math.PI) * 70;
        this.sweep.group.rotation.z = lerp(-0.12, 0.14, k);
        const op = t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
        for (const c of this.sweep.group.children) {
          c.traverse((o) => {
            if (o.material) o.material.opacity = op;
          });
        }
      }
    }
  }
}
