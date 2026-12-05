import * as THREE from 'three';
import { World } from './world.js';
import { Player } from './player.js';
import { AudioCtl } from './audio.js';
import { LEVEL, groundHeight } from './terrain.js';
import { clamp, damp } from './util.js';

const VIEW_H = 1080;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0xe9e2d2, 1);
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 260);
camera.position.set(0, -26, 10);

let viewW = VIEW_H * (window.innerWidth / window.innerHeight);
const world = new World(scene, camera, viewW, VIEW_H);
const player = new Player(scene);
const audio = new AudioCtl();

const ui = {
  title: document.getElementById('titleScreen'),
  ending: document.getElementById('ending'),
  hud: document.getElementById('hud'),
  hint: document.getElementById('hint'),
  tokens: [...document.querySelectorAll('.token')],
  warmth: document.getElementById('warmth'),
  start: document.getElementById('startBtn'),
  replay: document.getElementById('replayBtn'),
};

const state = {
  started: false,
  count: 0,
  finale: false,
  finaleT: 0,
  ended: false,
  lock: false,
  sweepDone: false,
  elapsed: 0,
};

const keys = new Set();
let jumpQueued = false;
let interactQueued = false;
let camX = LEVEL.start + 190;
let camY = -26;
let hintText = '';

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  viewW = VIEW_H * (w / h);
  camera.left = -viewW / 2;
  camera.right = viewW / 2;
  camera.top = VIEW_H / 2;
  camera.bottom = -VIEW_H / 2;
  camera.updateProjectionMatrix();
  world.resize(viewW, VIEW_H);
}
window.addEventListener('resize', resize);
resize();

function refreshTokens() {
  ui.tokens.forEach((el, i) => el.classList.toggle('on', i < state.count));
}

function setHint(text) {
  if (text === hintText) return;
  hintText = text;
  if (!text) {
    ui.hint.classList.remove('show');
    return;
  }
  ui.hint.textContent = text;
  ui.hint.classList.add('show');
}

function startGame() {
  if (state.started) return;
  state.started = true;
  state.elapsed = 0;
  audio.init();
  ui.title.classList.add('gone');
  ui.hud.classList.remove('hidden');
  refreshTokens();
}

ui.start.addEventListener('click', startGame);
ui.replay.addEventListener('click', () => window.location.reload());

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyM' && state.started) audio.toggleMute();
  if (e.code === 'Enter' && !state.started) {
    startGame();
    return;
  }
  keys.add(e.code);
  if (e.code === 'Space') {
    if (!state.started) startGame();
    jumpQueued = true;
  }
  if (e.code === 'KeyE') interactQueued = true;
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

player.onStep = () => {
  if (state.started && !state.lock) audio.step();
};
player.onJump = () => {
  if (state.started && !state.lock) audio.jump();
};
player.onLand = () => {
  if (state.started && !state.lock) audio.land();
};

function nearestToken() {
  let best = null;
  let bd = 1e9;
  for (const tk of world.tokens) {
    if (tk.collected || tk.hidden || tk.flying) continue;
    const d = Math.abs(tk.group.position.x - player.x);
    if (d < 118 && d < bd) {
      bd = d;
      best = tk;
    }
  }
  return best;
}

function startCollect(tk) {
  tk.flying = true;
  tk.flight = {
    t: 0,
    sx: tk.group.position.x,
    sy: tk.group.position.y,
  };
  player.raise();
  audio.raise();
}

function updateFlights(dt) {
  for (const tk of world.tokens) {
    if (!tk.flying) continue;
    const f = tk.flight;
    f.t += dt / 0.78;
    const t = Math.min(1, f.t);
    const target = player.lanternWorld();
    const mx = (f.sx + target.x) / 2;
    const my = Math.max(f.sy, target.y) + 170;
    const u = 1 - t;
    const x = u * u * f.sx + 2 * u * t * mx + t * t * target.x;
    const y = u * u * f.sy + 2 * u * t * my + t * t * target.y;
    tk.group.position.set(x, y, 0);
    const s = 1 - 0.5 * t;
    tk.group.scale.set(s, s, 1);
    tk.body.rotation.z += dt * 7;
    if (t >= 1) {
      tk.flying = false;
      tk.hidden = true;
      tk.collected = true;
      tk.group.visible = false;
      state.count++;
      player.pulse();
      player.light = 0.25 + state.count * 0.15;
      world.spawnBurst(target.x, target.y);
      audio.chime(state.count - 1);
      refreshTokens();
    }
  }
}

function startFinale() {
  if (state.finale) return;
  state.finale = true;
  state.finaleT = 0;
  player.light = 1;
  player.raise();
  world.lightPavilion();
  world.triggerSweep();
  audio.finale();
  audio.windGust();
  ui.warmth.classList.add('on');
  setHint('');
}

const clock = new THREE.Clock();
let time = 0;

function updateGame(dt) {
  time += dt;

  const interact = interactQueued;
  interactQueued = false;

  const canControl = state.started && !state.lock;
  const input = {
    left: canControl && (keys.has('KeyA') || keys.has('ArrowLeft')),
    right: canControl && (keys.has('KeyD') || keys.has('ArrowRight')),
    run: canControl && (keys.has('ShiftLeft') || keys.has('ShiftRight')),
    jumpPressed: canControl && jumpQueued,
  };
  jumpQueued = false;

  player.update(dt, input, time);

  if (state.started) {
    state.elapsed += dt;
    if (!state.sweepDone && player.x > LEVEL.wisteriaGate) {
      state.sweepDone = true;
      world.triggerSweep();
      audio.windGust();
    }
  }

  let targetX = player.x + 172 + player.facing * 18 + clamp(player.vx * 0.1, -50, 80);
  if (!state.started) targetX = player.x + 205 + Math.sin(time * 0.23) * 32;
  if (state.finale) targetX = LEVEL.pavilion + 10;
  targetX = clamp(targetX, 320, 9430);
  camX = damp(camX, targetX, state.finale ? 1.1 : 2.6, dt);
  camY = damp(camY, state.finale ? -64 : -26, 1.3, dt);
  camera.position.set(camX, camY, 10);
  camera.zoom = damp(camera.zoom, state.finale ? 1.13 : 1, 1.5, dt);
  camera.updateProjectionMatrix();

  world.update(dt, time, camX);
  updateFlights(dt);
  world.setLantern(player.lanternWorld().x, player.lanternWorld().y);

  if (state.started && !state.lock) {
    const near = nearestToken();
    if (interact && near) startCollect(near);

    const distPavilion = Math.abs(player.x - LEVEL.pavilion);
    if (state.count >= 5 && !state.finale && distPavilion < 190 && player.grounded) {
      startFinale();
    }

    if (state.count >= 5) {
      if (distPavilion < 240) setHint(state.finale ? '' : '在亭心站一会儿');
      else setHint('去花庭中央的亭子');
    } else if (near) {
      setHint('E 举灯');
    } else if (distPavilion < 260 && state.count < 5) {
      setHint(`还差 ${5 - state.count} 枚信物`);
    } else if (state.elapsed < 8) {
      setHint('沿着小路向右走，灯会照亮信物');
    } else {
      setHint('');
    }
  } else if (!state.started) {
    setHint('');
  }

  if (state.finale && !state.ended) {
    state.finaleT += dt;
    if (state.finaleT > 3.1) {
      state.ended = true;
      state.lock = true;
      ui.ending.classList.remove('hidden');
      ui.hud.classList.add('faded');
    }
  }
}

let paused = false;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 1 / 24);
  if (!paused) updateGame(dt);
  renderer.render(scene, camera);
}

window.__windGame = {
  state,
  player,
  world,
  camera,
  start: startGame,
  teleport(x) {
    player.x = x;
    player.y = groundHeight(x);
    player.vx = 0;
    camX = x + 170;
  },
  giveAll() {
    for (const tk of world.tokens) {
      tk.collected = true;
      tk.hidden = true;
      tk.group.visible = false;
    }
    state.count = 5;
    player.light = 1;
    refreshTokens();
  },
  lightCourt() {
    startFinale();
  },
  advance(seconds, step = 1 / 60) {
    let left = seconds;
    while (left > 0) {
      const d = Math.min(step, left);
      updateGame(d);
      left -= d;
    }
    renderer.render(scene, camera);
  },
  pause() {
    paused = true;
  },
  resume() {
    paused = false;
  },
  render() {
    renderer.render(scene, camera);
  },
};

frame();
