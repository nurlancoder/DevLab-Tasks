<div align="center">

# 🧪 DevLab

**Nine front-end projects from the DevLab internship — rebuilt to production quality.**

![React](https://img.shields.io/badge/React%2019-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript%20ES2022-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)

</div>

---

## 📦 Projects

| # | Project | Task | Stack | Highlights |
|---|---|---|---|---|
| 1 | [💬 Comment Thread](./task1-comment-thread) | Task 1 | React + Vite | Unlimited nested replies, voting, edit/delete, sorting, persistence |
| 2 | [🦷 Dental Booking Wizard](./task1-hard-dental-booking) | Task 1 · Hard | React + Vite | 4-step wizard, real calendar, smart time slots, validated form |
| 3 | [❓ SAYN Quiz](./task2-quiz-app) | Task 2 | Vanilla JS | Timer ring, explanations, best scores, answer review, confetti |
| 4 | [🧮 Calculator](./task4-calculator) | Task 4 | Vanilla JS | Operator precedence without `eval`, history, keyboard, themes |
| 5 | [🃏 Interactive 3D Cards](./task5-3d-card) | Task 5 | React + Vite | rAF-smoothed tilt, glare, parallax, pure-CSS bonus |
| 6 | [🏓 Pink Pong](./task6-hard-pink-pong) | Task 6 · Hard | Canvas + Web Audio | AI opponent, sub-stepped physics, particles, touch controls |
| 7 | [🌗 Theme Toggle](./task7-theme-toggle) | Task 7 | Vanilla JS | Light/Dark/System, zero flash, View Transitions reveal |
| 8 | [🎨 ShadowForge](./task8-shadow-forge) | Task 8 | Vanilla JS | Multi-layer box-shadows, presets, Tailwind export, share links |
| 9 | [🧠 Memory Match Pro](./task8-hard-memory-match) | Task 8 · Hard | Vanilla JS | 3 difficulties, 4 decks, hints, scoring, keyboard play |

Open **[`index.html`](./index.html)** in the root for a visual launcher of all projects.

## 🚀 Quick start

```bash
git clone <your-repo-url> DevLab
cd DevLab
```

**Vanilla projects** (3, 4, 6, 7, 8, 9) have no dependencies — open their `index.html`, or serve the whole repo:

```bash
npx serve .          # or: python3 -m http.server 8080
```

**React projects** (1, 2, 5) — Node.js 20.19+:

```bash
cd task1-comment-thread
npm install
npm run dev
```

## 🗂️ Repository structure

```
DevLab/
├── index.html                    # project launcher
├── task1-comment-thread/         # React
├── task1-hard-dental-booking/    # React
├── task2-quiz-app/               # HTML · CSS · JS
├── task4-calculator/             # HTML · CSS · JS
├── task5-3d-card/                # React
├── task6-hard-pink-pong/         # Canvas · Web Audio
├── task7-theme-toggle/           # HTML · CSS · JS
├── task8-shadow-forge/           # HTML · CSS · JS
└── task8-hard-memory-match/      # HTML · CSS · JS
```

Every project has its own README with features, structure and implementation notes.

## 🧭 Engineering standards

All projects follow the same rules:

- **Responsive** — tested from 320 px phones to wide desktops, no horizontal overflow
- **Accessible** — semantic HTML, ARIA roles where needed, visible focus, full keyboard control, `prefers-reduced-motion`
- **Robust** — no `eval`, no `innerHTML` with user data, `localStorage` access wrapped in `try/catch`, input validation
- **Zero runtime errors** — every project was checked in a real browser with automated flows (post/reply/delete, full booking, full quiz, calculations, a full memory game, …)
- **Clean code** — small modules, pure helpers, comments explaining *why*; React projects lint clean with ESLint (React Hooks rules)
- **No heavy dependencies** — React projects only depend on React; everything else is hand-written (confetti, sound, icons)

## 📄 License

[MIT](./LICENSE)
