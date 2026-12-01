<div align="center">

# 🃏 Interactive 3D Cards

**Cards that tilt towards your pointer with real depth, moving light glare and layered parallax — plus a zero-JavaScript variant.**

![React 19](https://img.shields.io/badge/React%2019-61DAFB?style=flat-square&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white)

<sub>DevLab Internship · Task 5</sub>

</div>

---

## ✨ Features

- **Smooth 3D tilt** driven by a custom `useTilt` hook — spring-smoothed with `requestAnimationFrame`
- **60 fps without re-renders** — the hook writes CSS variables directly instead of React state
- **Parallax layers** — any child with `--depth` floats above the card surface
- **Dynamic glare** that follows the pointer
- **Pointer Events** — mouse, touch and pen
- **Live controls** — tilt intensity slider and glare toggle
- **Three showcase cards** (feature, profile, membership pass)
- **Pure-CSS bonus** — 9 invisible hover zones + `:has()` rotate a card with no JS
- Respects **`prefers-reduced-motion`**

## 🚀 Getting started

Requires **Node.js 20.19+**.

```bash
npm install
npm run dev        # start the dev server → http://localhost:5173
npm run build      # production build into dist/
npm run preview    # preview the production build
npm run lint       # ESLint (flat config, React Hooks rules)
```

The build uses a relative `base`, so `dist/` can be deployed to any static host or sub-folder (GitHub Pages, Netlify, Vercel).

## 📁 Project structure

```
src/
├── App.jsx                # page, controls
├── hooks/useTilt.js       # the tilt engine (rAF + lerp + CSS variables)
└── components/
    ├── TiltCard.jsx       # reusable wrapper
    └── Cards.jsx          # showcase cards + PureCSSCard
```

## 🧩 Usage

```jsx
<TiltCard maxTilt={15} glare>
  <div className="layer" style={{ '--depth': 60 }}>Floats 60px above</div>
</TiltCard>
```

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; ESLint passes with zero warnings

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
