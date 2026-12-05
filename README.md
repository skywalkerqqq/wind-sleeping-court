# 🌸 Wind-Sleeping Court · 风眠花庭

[简体中文](README.zh-CN.md) · **English**

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Engine: Three.js](https://img.shields.io/badge/Engine-Three.js-blue.svg)
![Build: Vite](https://img.shields.io/badge/Build-Vite-646cff.svg)
![Runtime: Browser only](https://img.shields.io/badge/Runtime-Browser%20only-orange.svg)
![Stars](https://img.shields.io/github/stars/skywalkerqqq/wind-sleeping-court?style=flat)
![Last commit](https://img.shields.io/github/last-commit/skywalkerqqq/wind-sleeping-court?style=flat)

> 🏮 A side-scrolling paper-cut picture-book mini game: carry a lantern through a misty forest and wake a sleeping flower court.

## ✨ What it does

- 🌫️ Walk a horizontal level from the misty forest to the garden: parallax hills, wisteria arch, lantern-lit paths, a pool and a pavilion.
- 🏮 Collect five scattered tokens (信物) along the route with **E** when the lantern gets close; each one brightens the lantern.
- 🌸 Return to the pavilion at the centre of the court with all five tokens to trigger the finale and the ending screen.
- 🎨 Every visual is drawn at runtime with Canvas 2D into textures by `src/art.js` using seeded randomness — no image files and no external 3D models.
- 🔊 All sound is synthesized with the Web Audio API in `src/audio.js` — no audio files, no autoplay before the game starts.
- 🧭 Orthographic camera with parallax layers, procedurally shaped terrain, swaying foliage, fireflies, petals and a wind sweep effect.
- 🧪 A `window.__windGame` debug hook exposes `teleport`, `giveAll`, `lightCourt`, `advance`, `pause` and `resume` for testing.

## 🎮 Controls

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Start the game |
| `A` / `D` or `←` / `→` | Walk |
| `Shift` | Run |
| `Space` | Jump |
| `E` | Raise the lantern to collect a nearby token |
| `M` | Mute / unmute |

## 📁 Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell, HUD, title and ending screens |
| `src/main.js` | Game loop, input, camera, collection and finale logic |
| `src/world.js` | Scene assembly, parallax layers, tokens, particles and wind sweep |
| `src/player.js` | Player movement, jumping and lantern state |
| `src/art.js` | Procedural Canvas 2D artwork for every visual element |
| `src/audio.js` | Web Audio synthesis for footsteps, chimes, wind and finale |
| `src/terrain.js` | Level layout constants and ground height function |
| `src/util.js` | Seeded RNG and math/canvas helpers |
| `src/style.css` | UI and screen styles |
| `package.json`, `package-lock.json` | Vite / Three.js dependencies and scripts |

## ▶️ Run locally

```bash
npm install
npm run dev
# open http://127.0.0.1:5173/
```

Production build: `npm run build`, then `npm run preview`.

## 🎨 Source of the reproduced content

This project is a recreation / implementation based on the public notes below:

- **Tato 灵感发芽站｜AI 实战与项目笔记** (Tato Inspiration Station · AI practice and project notes), by 土豆 (Tato) — <https://pcnnazt82xpf.feishu.cn/wiki/Dms2w3aiViqqKgkD7uwco8Nbndf>
- The source document is credited as the inspiration and reference for this work. No affiliation or endorsement by the author is implied.

## 👤 Author

skywalkerqqq

## 📄 License

MIT © skywalkerqqq. See [LICENSE](LICENSE).
