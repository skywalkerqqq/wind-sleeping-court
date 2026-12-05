# 🌸 风眠花庭 · Wind-Sleeping Court

**简体中文** · [English](README.md)

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Engine: Three.js](https://img.shields.io/badge/Engine-Three.js-blue.svg)
![Build: Vite](https://img.shields.io/badge/Build-Vite-646cff.svg)
![Runtime: Browser only](https://img.shields.io/badge/Runtime-Browser%20only-orange.svg)
![Stars](https://img.shields.io/github/stars/skywalkerqqq/wind-sleeping-court?style=flat)
![Last commit](https://img.shields.io/github/last-commit/skywalkerqqq/wind-sleeping-court?style=flat)

> 🏮 一款横版剪纸绘本小游戏：提着灯穿过雾林，唤醒沉睡的花庭。

## ✨ 项目内容

- 🌫️ 从雾林走到花庭的横向关卡，包含视差远山、紫藤拱门、灯光小径、水池与亭子。
- 🏮 沿途收集散落的五枚信物，靠近后按 **E** 举灯收取；每收一枚，灯火更亮。
- 🌸 集齐五枚信物后回到花庭中央的亭子，触发终章动画与结局画面。
- 🎨 所有画面均由 `src/art.js` 在运行时用 Canvas 2D 配合固定种子随机绘制成贴图，无图片文件、无外部 3D 模型。
- 🔊 所有音效由 `src/audio.js` 通过 Web Audio API 合成，无音频文件，开始前不自动播放。
- 🧭 正交相机 + 视差层，程序化地形起伏，摇曳植被、萤火、花瓣与一阵风扫过场景。
- 🧪 `window.__windGame` 调试接口提供 `teleport`、`giveAll`、`lightCourt`、`advance`、`pause`、`resume` 供测试使用。

## 🎮 操作方式

| 按键 | 动作 |
| --- | --- |
| `Enter` / `Space` | 开始游戏 |
| `A` / `D` 或 `←` / `→` | 行走 |
| `Shift` | 小跑 |
| `Space` | 跳跃 |
| `E` | 举灯收取附近信物 |
| `M` | 静音 / 取消静音 |

## 📁 目录结构

| 路径 | 用途 |
| --- | --- |
| `index.html` | 页面外壳、HUD、标题与结局界面 |
| `src/main.js` | 游戏循环、输入、相机、收集与终章逻辑 |
| `src/world.js` | 场景装配、视差层、信物、粒子与风扫效果 |
| `src/player.js` | 角色移动、跳跃与灯火状态 |
| `src/art.js` | 所有视觉元素的程序化 Canvas 2D 绘制 |
| `src/audio.js` | 脚步、风铃、风声与终章音效的 Web Audio 合成 |
| `src/terrain.js` | 关卡布局常量与地面高度函数 |
| `src/util.js` | 种子随机数与数学 / 画布工具函数 |
| `src/style.css` | 界面与画面样式 |
| `package.json`、`package-lock.json` | Vite / Three.js 依赖与脚本 |

## ▶️ 本地运行

```bash
npm install
npm run dev
# 访问 http://127.0.0.1:5173/
```

生产构建：`npm run build`，随后 `npm run preview`。

## 🎨 复刻内容出处

本项目是基于以下公开笔记复刻实现的内容：

- **Tato 灵感发芽站｜AI 实战与项目笔记**，作者：土豆（Tato）— <https://pcnnazt82xpf.feishu.cn/wiki/Dms2w3aiViqqKgkD7uwco8Nbndf>
- 该文档作为本作品的灵感与参考来源予以署名，不代表原作者与本仓库存在关联或背书。

## 👤 作者

skywalkerqqq

## 📄 许可

MIT © skywalkerqqq，详见 [LICENSE](LICENSE)。
