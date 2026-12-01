<div align="center">

# 🌗 Theme Toggle

**A production-grade light / dark / system theme switcher, showcased on a responsive landing page for a fictional company.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 7</sub>

</div>

---

## ✨ Features

- **Three modes** — Light, Dark and **System** (follows the OS and reacts live when it changes)
- **Zero flash** — a tiny inline script applies the saved theme before the first paint
- **Animated day/night switch** (sun → moon, clouds → stars)
- **Circular reveal** transition from the clicked control using the **View Transitions API**, with a graceful fallback
- **Persisted** in `localStorage` and **synced across open tabs**
- **Accessible** — `role="switch"`, ARIA radiogroup with roving tabindex and arrow keys, skip link, focus styles
- Global shortcut <kbd>Shift</kbd> + <kbd>D</kbd>
- Every colour comes from CSS custom properties — theming is one attribute change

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
task7-theme-toggle/
├── index.html       # landing page + inline anti-flash script
├── css/styles.css   # design tokens for both themes
└── js/theme.js      # preference logic, transitions, a11y
```

## 🎨 How theming works

```css
:root                    { --bg: #fff;    --text: #0b1220; }
:root[data-theme='dark'] { --bg: #0b0f19; --text: #eef2fb; }
```
Switching theme = `document.documentElement.dataset.theme = 'dark'`.

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
