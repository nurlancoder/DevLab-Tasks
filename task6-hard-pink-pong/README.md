<div align="center">

# 🏓 Pink Pong

**A neon take on classic Pong — two players on one keyboard or against an AI — with particles, screen shake and synthesized sound.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 6 · Hard</sub>

</div>

---

## ✨ Features

- **2 Players** (W/S vs ↑/↓) or **vs Computer** with Easy / Normal / Hard AI that predicts wall bounces
- **Play to 5, 7 or 11**
- **Frame-rate independent physics** (delta time) with **sub-stepping**, so a fast ball never tunnels through a paddle
- **Angle control** — where the ball hits the paddle decides the bounce angle; speed grows every hit
- **Juice** — ball trail, particles, screen shake, paddle flash, 3-2-1 countdown
- **Web Audio sound effects** — generated in code, no audio files; mute is remembered
- **Touch controls** — drag on your half of the field
- **Responsive & crisp** — fixed 16:9 logical field scaled to any screen with High-DPI rendering; fullscreen mode
- Auto-pause when the window loses focus

## 🚀 Getting started

No build step, no dependencies — open the file and play:

```bash
# Option 1 – just open it
open index.html            # macOS  (Windows: start index.html, Linux: xdg-open index.html)

# Option 2 – serve locally (recommended)
npx serve .                # or: python3 -m http.server 8080
```

## 📁 Project structure

```
task6-hard-pink-pong/
├── index.html
├── css/styles.css
└── js/
    ├── audio.js   # Web Audio synth (paddle, wall, score, win)
    └── game.js    # state machine, physics, AI, rendering, input
```

## ⌨️ Keyboard

| Key | Action |
|---|---|
| <kbd>W</kbd> / <kbd>S</kbd> | Player 1 up / down |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Player 2 up / down |
| <kbd>Space</kbd> / <kbd>P</kbd> | Pause / resume |
| <kbd>M</kbd> | Mute |
| <kbd>F</kbd> | Fullscreen |

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
