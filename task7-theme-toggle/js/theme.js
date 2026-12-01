;(() => {
  'use strict'

  const STORAGE_KEY = 'devlab:theme-pref' // 'light' | 'dark' | 'system'
  const root = document.documentElement
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  const switchBtn = document.getElementById('theme-switch')
  const status = document.getElementById('theme-status')
  const pickerButtons = [...document.querySelectorAll('.theme-picker [data-pref]')]

  // ------------------------------------------------------------ storage
  const readPref = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'system'
    } catch {
      return 'system'
    }
  }
  const writePref = (pref) => {
    try {
      localStorage.setItem(STORAGE_KEY, pref)
    } catch {
      /* private mode — preference lasts for this page view */
    }
  }

  let preference = readPref()
  const resolve = (pref) => (pref === 'system' ? (media.matches ? 'dark' : 'light') : pref)

  // ------------------------------------------------------------ apply
  function paint(theme) {
    root.dataset.theme = theme
    const dark = theme === 'dark'
    switchBtn.setAttribute('aria-checked', String(dark))
    pickerButtons.forEach((b) => {
      const checked = b.dataset.pref === preference
      b.setAttribute('aria-checked', String(checked))
      b.tabIndex = checked ? 0 : -1 // roving tabindex: one tab stop for the whole group
    })
    status.textContent =
      preference === 'system' ? `Following your system · ${dark ? 'Dark' : 'Light'}` : `${dark ? 'Dark' : 'Light'} mode`
  }

  /**
   * Switch theme with a circular reveal that grows from the clicked control
   * (View Transitions API). Falls back to an instant swap where unsupported.
   */
  function setPreference(pref, origin) {
    preference = pref
    writePref(pref)
    const next = resolve(pref)
    if (next === root.dataset.theme) return paint(next)

    if (!document.startViewTransition || reducedMotion.matches) {
      root.classList.add('is-switching')
      paint(next)
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-switching')))
      return
    }

    const rect = origin?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : innerWidth / 2
    const y = rect ? rect.top + rect.height / 2 : 0
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

    const transition = document.startViewTransition(() => paint(next))
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => {})
  }

  // ------------------------------------------------------------ events
  switchBtn.addEventListener('click', () => {
    setPreference(root.dataset.theme === 'dark' ? 'light' : 'dark', switchBtn)
  })

  pickerButtons.forEach((btn) => btn.addEventListener('click', () => setPreference(btn.dataset.pref, btn)))

  // Arrow-key navigation inside the radiogroup (WAI-ARIA pattern).
  document.querySelector('.theme-picker').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const i = pickerButtons.findIndex((b) => b.dataset.pref === preference)
    const delta = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
    const next = pickerButtons[(i + delta + pickerButtons.length) % pickerButtons.length]
    next.focus()
    setPreference(next.dataset.pref, next)
  })

  // Global shortcut: Shift + D
  document.addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key.toLowerCase() === 'd' && !e.target.closest('input, textarea')) {
      setPreference(root.dataset.theme === 'dark' ? 'light' : 'dark', switchBtn)
    }
  })

  // React live to OS theme changes while in "system" mode.
  media.addEventListener('change', () => preference === 'system' && setPreference('system'))

  // Sync between open tabs.
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      preference = e.newValue
      paint(resolve(preference))
    }
  })

  // ------------------------------------------------------------ demo form
  const form = document.getElementById('cta-form')
  const msg = document.getElementById('cta-msg')
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const input = form.querySelector('input')
    const ok = input.checkValidity() && input.value.trim() !== ''
    msg.textContent = ok ? 'Thanks! This is a demo, so nothing was sent. 🙂' : 'Please enter a valid e-mail address.'
    msg.dataset.state = ok ? 'ok' : 'error'
    input.setAttribute('aria-invalid', String(!ok))
    if (ok) form.reset()
  })

  document.getElementById('year').textContent = new Date().getFullYear()
  paint(resolve(preference))
})()
