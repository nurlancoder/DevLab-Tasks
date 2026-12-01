<div align="center">

# 🎨 ShadowForge

**A visual CSS `box-shadow` generator with multiple layers, presets, Tailwind export and shareable links.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 8</sub>

</div>

---

## ✨ Features

- **Multi-layer shadows** (up to 6) — add, select, remove
- **Precise controls** — offset X/Y, blur, spread, opacity, colour (picker + hex), inset; sliders *and* number inputs
- **Live preview** with configurable background, box colour and border radius
- **Export** as plain CSS or a **Tailwind** arbitrary class
- **9 built-in presets** incl. layered *Smooth*, *Neumorph*, *Glow*, *Retro*
- **Save your own presets** (stored locally) and delete them
- **Shareable links** — the full design is encoded in the URL hash
- One-click copy with a fallback for older browsers / `file://`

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
task8-shadow-forge/
├── index.html
├── css/styles.css
└── js/app.js        # state, rendering, presets, export, URL sync
```

## 🏗️ Engineering notes

Data from shared links is validated and clamped before use, so a malformed URL can never break the app.

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
