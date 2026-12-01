<div align="center">

# 🧠 Memory Match Pro

**A polished card-matching game with three difficulties, four decks, hints, scoring and personal bests.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 8 · Hard</sub>

</div>

---

## ✨ Features

- **3 difficulties** — Easy 4×4, Medium 6×4, Hard 6×6
- **4 decks** — Emoji, Animals, Food, Numbers
- **Stats** — moves, pairs, timer (starts on first flip, pauses in background tabs), live score, progress bar
- **Scoring & stars** — fewer moves, less time and unused hints score higher
- **Hints** — 3 per game; highlights the partner of an open card or a random pair
- **Best score per difficulty** saved locally
- **Victory modal** with stars and achievement badges
- **3D flip animations**, matched / mismatch feedback, synthesized sounds
- **Light / dark theme**, preferences remembered
- **Keyboard & screen-reader friendly** — arrow-key grid navigation, live announcements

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
task8-hard-memory-match/
├── index.html
├── css/styles.css
└── js/game.js       # game state, logic, rendering, audio, persistence
```

## ⌨️ Keyboard

| Key | Action |
|---|---|
| <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> | Move between cards |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Flip card |
| <kbd>H</kbd> | Hint |
| <kbd>N</kbd> | New game |

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
