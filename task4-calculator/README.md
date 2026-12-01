<div align="center">

# 🧮 Calculator

**A precise, keyboard-friendly calculator with correct operator precedence, history and light/dark themes.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 4</sub>

</div>

---

## ✨ Features

- **Correct maths** — shunting-yard evaluation (`2 + 3 × 4 = 14`), **no `eval()`**
- **No floating-point noise** — `0.1 + 0.2` shows `0.3`
- **Live preview** of the result while typing
- **C / AC**, ±, smart % (`200 + 10 %` → `220`), backspace, operator replacement
- **Errors handled** — division by zero, overflow
- **History panel** (last 30, persisted) — click an entry to reuse the result; bottom sheet on mobile
- **Full keyboard support** with on-screen key feedback
- **Click the result to copy**, auto-shrinking display, light / dark theme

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
task4-calculator/
├── index.html
├── css/styles.css
└── js/
    ├── engine.js   # pure calculation engine (no DOM) – evaluate, format
    └── app.js      # state, rendering, keyboard, history, theme
```

## ⌨️ Keyboard

| Key | Action |
|---|---|
| <kbd>0</kbd>–<kbd>9</kbd>, <kbd>.</kbd> | Digits / decimal |
| <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> | Operators |
| <kbd>Enter</kbd> / <kbd>=</kbd> | Equals |
| <kbd>Backspace</kbd> | Delete last digit |
| <kbd>Esc</kbd> | Clear |
| <kbd>%</kbd> | Percent |

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
