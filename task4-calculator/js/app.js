/* global CalcEngine */
;(() => {
  'use strict'

  const { evaluate, format, isOperator, normalize } = CalcEngine
  const MAX_DIGITS = 15
  const HISTORY_KEY = 'devlab:calculator:history'
  const THEME_KEY = 'devlab:theme'

  const $ = (s) => document.querySelector(s)
  const display = $('#display')
  const expression = $('#expression')
  const keys = $('#keys')
  const historyList = $('#history-list')
  const historyPanel = $('#history')
  const clearKey = $('[data-action="clear"]')

  // ---------------------------------------------------------------- persistence
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key)
        return v === null ? fallback : JSON.parse(v)
      } catch {
        return fallback
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        /* ignore */
      }
    },
  }

  // ---------------------------------------------------------------- state
  const state = {
    tokens: [], // committed tokens, e.g. ['12', '+', '3']
    current: '0', // number being typed, or null right after an operator
    justEvaluated: false,
    error: null,
    history: store.get(HISTORY_KEY, []),
  }

  const lastToken = () => state.tokens[state.tokens.length - 1]

  // ---------------------------------------------------------------- actions
  const actions = {
    digit(d) {
      if (state.error) actions.clear()
      if (state.justEvaluated) {
        state.tokens = []
        state.current = '0'
        state.justEvaluated = false
      }
      if (state.current === null) state.current = '0'
      if (state.current.replace(/[-.]/g, '').length >= MAX_DIGITS) return bump()
      state.current = state.current === '0' ? d : state.current === '-0' ? `-${d}` : state.current + d
    },

    decimal() {
      if (state.error) actions.clear()
      if (state.justEvaluated) {
        state.tokens = []
        state.current = '0'
        state.justEvaluated = false
      }
      if (state.current === null) state.current = '0'
      if (!state.current.includes('.')) state.current += '.'
    },

    operator(op) {
      if (state.error) return bump()
      state.justEvaluated = false
      if (state.current !== null) {
        state.tokens.push(trimNumber(state.current))
        state.current = null
      } else if (isOperator(lastToken())) {
        state.tokens[state.tokens.length - 1] = op // replace "5 +" with "5 ×"
        return
      }
      state.tokens.push(op)
    },

    equals() {
      if (state.error) return
      const tokens = state.current !== null ? [...state.tokens, trimNumber(state.current)] : [...state.tokens]
      while (tokens.length && isOperator(tokens[tokens.length - 1])) tokens.pop()
      if (tokens.length < 3) return // nothing to calculate
      try {
        const result = evaluate(tokens)
        addHistory(tokens, result)
        state.tokens = tokens
        state.current = String(result)
        state.justEvaluated = true
      } catch (err) {
        state.error = err.message
      }
    },

    clear() {
      // First press clears the current entry ("C"), second clears everything ("AC").
      if (!state.error && !state.justEvaluated && state.current !== null && state.current !== '0') {
        state.current = '0'
        return
      }
      state.tokens = []
      state.current = '0'
      state.justEvaluated = false
      state.error = null
    },

    backspace() {
      if (state.error) return actions.clear()
      if (state.justEvaluated) {
        state.tokens = []
        state.justEvaluated = false
        return
      }
      if (state.current === null) {
        state.tokens.pop() // remove the operator
        state.current = state.tokens.pop() ?? '0'
        return
      }
      const next = state.current.slice(0, -1)
      state.current = next === '' || next === '-' ? '0' : next
    },

    negate() {
      if (state.error) return
      if (state.current === null) state.current = '0'
      if (state.justEvaluated) {
        state.tokens = []
        state.justEvaluated = false
      }
      state.current = state.current.startsWith('-') ? state.current.slice(1) : `-${state.current}`
    },

    percent() {
      if (state.error || state.current === null) return
      const value = Number(state.current)
      const op = lastToken()
      // iOS-style: "200 + 10%" means 10% of 200; otherwise just divide by 100.
      if ((op === '+' || op === '-') && state.tokens.length >= 2) {
        const base = evaluate(state.tokens.slice(0, -1))
        state.current = String(normalize((base * value) / 100))
      } else {
        state.current = String(normalize(value / 100))
      }
      state.justEvaluated = false
    },
  }

  function trimNumber(n) {
    return n.endsWith('.') ? n.slice(0, -1) : n
  }

  // ---------------------------------------------------------------- history
  function addHistory(tokens, result) {
    state.history.unshift({ expr: tokens.map(prettyToken).join(' '), result, at: Date.now() })
    state.history = state.history.slice(0, 30)
    store.set(HISTORY_KEY, state.history)
    renderHistory()
  }

  function renderHistory() {
    historyList.replaceChildren()
    if (!state.history.length) {
      const li = document.createElement('li')
      li.className = 'history__empty'
      li.textContent = 'No calculations yet'
      historyList.append(li)
      return
    }
    for (const item of state.history) {
      const li = document.createElement('li')
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.title = 'Use this result'
      const expr = document.createElement('span')
      expr.textContent = `${item.expr} =`
      const res = document.createElement('strong')
      res.textContent = format(item.result)
      btn.append(expr, res)
      btn.addEventListener('click', () => {
        state.tokens = []
        state.current = String(item.result)
        state.justEvaluated = true
        state.error = null
        render()
        if (window.innerWidth < 900) historyPanel.classList.remove('is-open')
      })
      li.append(btn)
      historyList.append(li)
    }
  }

  // ---------------------------------------------------------------- render
  const prettyToken = (t) => (isOperator(t) ? (t === '-' ? '−' : t) : format(Number(t)))

  function render() {
    if (state.error) {
      display.textContent = state.error
      display.classList.add('is-error')
      expression.textContent = ''
    } else {
      display.classList.remove('is-error')
      const shown =
        state.current !== null ? state.current : (state.tokens.filter((t) => !isOperator(t)).pop() ?? '0')
      display.textContent = state.justEvaluated ? format(Number(shown)) : format(shown)

      let line = state.tokens.map(prettyToken).join(' ')
      if (state.justEvaluated) line += ' ='
      else if (state.tokens.length >= 2 && state.current !== null) {
        // Live preview of the result while typing.
        try {
          const preview = evaluate([...state.tokens, trimNumber(state.current)])
          line += ` ${format(Number(state.current))}  ·  ${format(preview)}`
        } catch {
          /* ignore preview errors (e.g. ÷ 0 while typing) */
        }
      }
      expression.textContent = line
    }

    // Auto-shrink long numbers so they always fit.
    const len = display.textContent.length
    display.style.setProperty('--size', len > 16 ? '1.6rem' : len > 12 ? '2.1rem' : len > 9 ? '2.7rem' : '3.4rem')

    const clearsEntry = !state.error && !state.justEvaluated && state.current !== null && state.current !== '0'
    clearKey.textContent = clearsEntry ? 'C' : 'AC'
    clearKey.setAttribute('aria-label', clearsEntry ? 'Clear entry' : 'All clear')

    document.querySelectorAll('[data-op]').forEach((k) => {
      k.classList.toggle('is-active', state.current === null && lastToken() === k.dataset.op)
    })
  }

  function bump() {
    display.classList.remove('is-bump')
    void display.offsetWidth // restart animation
    display.classList.add('is-bump')
  }

  function press(button) {
    if (!button) return
    const { action, op, digit } = button.dataset
    if (digit !== undefined) actions.digit(digit)
    else if (op) actions.operator(op)
    else if (action && actions[action]) actions[action]()
    render()
  }

  // ---------------------------------------------------------------- events
  keys.addEventListener('click', (e) => press(e.target.closest('button')))

  const KEYMAP = {
    '+': '[data-op="+"]',
    '-': '[data-op="-"]',
    '*': '[data-op="×"]',
    x: '[data-op="×"]',
    '/': '[data-op="÷"]',
    Enter: '[data-action="equals"]',
    '=': '[data-action="equals"]',
    Backspace: '[data-action="backspace"]',
    Escape: '[data-action="clear"]',
    Delete: '[data-action="clear"]',
    '%': '[data-action="percent"]',
    '.': '[data-action="decimal"]',
    ',': '[data-action="decimal"]',
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target.closest('input, textarea')) return
    const selector = /^\d$/.test(e.key) ? `[data-digit="${e.key}"]` : KEYMAP[e.key]
    if (!selector) return
    e.preventDefault()
    const button = keys.querySelector(selector)
    button.classList.add('is-pressed')
    setTimeout(() => button.classList.remove('is-pressed'), 120)
    press(button)
  })

  // Copy result to clipboard
  display.addEventListener('click', async () => {
    if (state.error) return
    try {
      await navigator.clipboard.writeText(display.textContent.replace(/,/g, ''))
      showToast('Copied to clipboard')
    } catch {
      showToast('Clipboard is not available')
    }
  })

  $('#history-toggle').addEventListener('click', () => {
    const open = historyPanel.classList.toggle('is-open')
    $('#history-toggle').setAttribute('aria-expanded', open)
  })
  $('#history-close').addEventListener('click', () => {
    historyPanel.classList.remove('is-open')
    $('#history-toggle').setAttribute('aria-expanded', 'false')
  })
  $('#history-clear').addEventListener('click', () => {
    state.history = []
    store.set(HISTORY_KEY, [])
    renderHistory()
  })

  // Theme
  const root = document.documentElement
  const applyTheme = (t) => {
    root.dataset.theme = t
    store.set(THEME_KEY, t)
    $('#theme-toggle').setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} theme`)
  }
  applyTheme(store.get(THEME_KEY, matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))
  $('#theme-toggle').addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'))

  let toastTimer
  function showToast(text) {
    const toast = $('#toast')
    toast.textContent = text
    toast.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 1600)
  }

  renderHistory()
  render()
})()
