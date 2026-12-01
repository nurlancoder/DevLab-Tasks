<div align="center">

# ❓ SAYN — Front-end Quiz

**A fast, accessible quiz on HTML, CSS and JavaScript with a timer, explanations, personal bests and an answer review.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white)

<sub>DevLab Internship · Task 2</sub>

</div>

---

## ✨ Features

- **30 questions** in 3 categories (+ "All topics"), choose 5 / 10 / all
- **Shuffled** questions *and* answer options every round
- **15-second timer** with an animated ring; it pauses while the tab is hidden
- **Instant feedback** with a short explanation after every answer
- **Results screen** — animated score ring, accuracy, average answer time, personal best per category (`localStorage`)
- **Answer review** — see every question, your choice and the correct answer
- **Share** via the Web Share API (falls back to clipboard)
- **Confetti** for scores ≥ 80 % — a 60-line canvas implementation, no CDN
- **Keyboard play** — <kbd>1</kbd>–<kbd>4</kbd> to answer, <kbd>Enter</kbd> for next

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
task2-quiz-app/
├── index.html
├── css/styles.css
└── js/
    ├── questions.js   # question bank (edit / extend here)
    ├── confetti.js    # tiny canvas confetti
    └── app.js         # quiz engine & UI
```

## 🏗️ Engineering notes

- Answer options are rendered with `textContent`, so questions like *"Which element creates a link: `<a>`?"* display safely (no HTML injection).
- Add a question by appending an object to `QUESTIONS` — `answer` is the index of the correct option.

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; no dependencies, no build step — works offline from `file://`

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
