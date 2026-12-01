<div align="center">

# 🦷 BrightSmile — Dental Booking Wizard

**A four-step appointment booking flow: choose a dentist, a service, a free slot on a real calendar, then confirm with validated contact details.**

![React 19](https://img.shields.io/badge/React%2019-61DAFB?style=flat-square&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white)

<sub>DevLab Internship · Task 1 · Hard</sub>

</div>

---

## ✨ Features

- **4-step wizard** with a progress stepper — completed steps are clickable, future steps stay locked
- **Real calendar** — month navigation, Monday-first grid, past days / Sundays / days beyond the 60-day window disabled
- **Smart time slots** — generated from opening hours, grouped into Morning / Afternoon / Evening; lunch break, past times, slots that would overrun closing time and (simulated) booked slots are disabled
- **Consistent state** — changing the doctor or service clears an incompatible time slot and re-locks later steps
- **Validated form** — first/last name, e-mail, phone, optional notes; errors on blur, focus moves to the first invalid field
- **Live summary** sidebar with total price, then a **confirmation ticket** with a booking reference
- **Fully responsive** — 3 columns on desktop → stacked layout on phones
- **Light / dark theme**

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
├── App.jsx                 # useReducer state machine for the wizard
├── data/clinic.js          # doctors, services, opening hours, step config
├── utils/
│   ├── date.js             # calendar grid, slot generation, formatting
│   └── validation.js       # patient form rules
└── components/
    ├── Stepper.jsx · StepLayout.jsx · Summary.jsx · SuccessScreen.jsx
    ├── StaffStep.jsx · ServiceStep.jsx · DateTimeStep.jsx · DetailsStep.jsx
    └── Icons.jsx · serviceIcons.js
```

## 🏗️ Engineering notes

- The whole wizard is a single **`useReducer`**; "which step can I open?" is *derived* from the data, not stored, so it can never get out of sync.
- Booked slots come from a tiny deterministic hash of `doctor + date + time` — realistic, but stable across renders and reloads.
- All clinic configuration (hours, closed weekdays, booking window, services) lives in `data/clinic.js`.

## ♿ Quality

- Responsive from 320 px phones to wide desktops
- Semantic HTML, ARIA where needed, visible focus states, full keyboard support
- Respects `prefers-reduced-motion`
- No console errors; ESLint passes with zero warnings

---

<div align="center"><sub>Part of the <a href="../README.md">DevLab</a> collection · MIT License</sub></div>
