<div align="center">

# 💬 Comment Thread

**A nested discussion thread with unlimited reply depth, voting, inline editing and local persistence.**

![React 19](https://img.shields.io/badge/React%2019-61DAFB?style=flat-square&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white)

<sub>DevLab Internship · Task 1</sub>

</div>

---

## ✨ Features

- **Unlimited nesting** — replies of replies, rendered recursively with thread lines; indentation caps on deep levels so mobile stays readable
- **Like / dislike voting** — one vote per user, click again to undo, switch freely
- **Inline edit & delete** — owner-only actions, `(edited)` marker, accessible `<dialog>` confirmation that also counts nested replies
- **Sorting** — Newest / Top / Oldest
- **Smart composer** — auto-growing textarea, 500-char counter, <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> to send, <kbd>Esc</kbd> to cancel
- **Live relative time** ("just now", "5 minutes ago") via `Intl.RelativeTimeFormat`
- **Persistence** in `localStorage` + "reset demo" button
- **Light / dark theme** without a flash on load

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
├── App.jsx                  # page layout, sorting, delete dialog
├── components/
│   ├── Comment.jsx          # recursive comment (memoised)
│   ├── CommentForm.jsx      # composer used for post / reply / edit
│   ├── ConfirmDialog.jsx    # native <dialog> modal
│   ├── ThreadContext.js     # actions shared without prop-drilling
│   ├── Avatar.jsx · Icons.jsx
├── hooks/
│   ├── useComments.js       # all thread state & actions
│   ├── useLocalStorage.js   # safe persisted state
│   └── useTheme.js
└── utils/
    ├── commentTree.js       # pure, immutable tree helpers (update/remove/addReply/sort)
    ├── format.js            # relative time, initials, avatar colour
    └── seed.js              # demo conversation
```

## 🏗️ Engineering notes

- State lives in one hook (`useComments`); every tree change goes through **pure, immutable helpers** in `utils/commentTree.js`, which makes deep updates trivial and testable.
- Actions are passed through **React Context**, so a reply 10 levels deep needs no prop-drilling.
- Votes are stored as `{ [userId]: 'like' | 'dislike' }` — this naturally prevents double voting.

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; ESLint passes with zero warnings

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
