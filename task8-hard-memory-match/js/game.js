;(() => {
  'use strict'

  // ===================================================================== config
  const DIFFICULTIES = {
    easy: { label: 'Easy', cols: 4, rows: 4 },
    medium: { label: 'Medium', cols: 6, rows: 4 },
    hard: { label: 'Hard', cols: 6, rows: 6 },
  }

  const DECKS = {
    emoji: { label: 'Emoji', cards: ['😀', '😎', '🥳', '😍', '🤩', '😴', '🤖', '👻', '🎃', '👽', '🦄', '🌈', '🔥', '⭐', '🎈', '🎁', '💎', '🚀'] },
    animals: { label: 'Animals', cards: ['🐶', '🐱', '🦊', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐧', '🦉', '🐙', '🦋', '🐢', '🐬', '🦒', '🦓', '🐘'] },
    food: { label: 'Food', cards: ['🍕', '🍔', '🍣', '🌮', '🍩', '🍪', '🍓', '🍉', '🍇', '🥑', '🍒', '🥐', '🧁', '🍦', '🥨', '🍿', '🍫', '🍋'] },
    numbers: { label: 'Numbers', cards: Array.from({ length: 18 }, (_, i) => String(i + 1)) },
  }

  const MAX_HINTS = 3
  const MISMATCH_DELAY = 850
  const PREFS_KEY = 'devlab:memory:prefs'
  const BEST_KEY = 'devlab:memory:best'

  // ===================================================================== helpers
  const $ = (id) => document.getElementById(id)
  const store = {
    get(key, fallback) {
      try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback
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

  function shuffle(arr) {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  // ===================================================================== audio
  const audio = (() => {
    let ctx
    return {
      play(type) {
        if (!prefs.sound) return
        try {
          ctx ??= new (window.AudioContext || window.webkitAudioContext)()
          if (ctx.state === 'suspended') ctx.resume()
        } catch {
          return
        }
        const notes = {
          flip: [[520, 0.05, 'sine', 0.06]],
          match: [
            [660, 0.1, 'triangle', 0.1],
            [880, 0.14, 'triangle', 0.1, 0.08],
          ],
          miss: [[200, 0.15, 'sawtooth', 0.04]],
          hint: [[740, 0.2, 'sine', 0.08]],
          win: [523, 659, 784, 1047].map((f, i) => [f, 0.22, 'triangle', 0.1, i * 0.12]),
        }[type]
        for (const [freq, dur, wave, vol, delay = 0] of notes) {
          const t = ctx.currentTime + delay
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = wave
          osc.frequency.value = freq
          gain.gain.setValueAtTime(vol, t)
          gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
          osc.connect(gain).connect(ctx.destination)
          osc.start(t)
          osc.stop(t + dur + 0.02)
        }
      },
    }
  })()

  // ===================================================================== state
  const prefs = { difficulty: 'easy', deck: 'emoji', sound: true, theme: 'dark', ...store.get(PREFS_KEY, {}) }
  if (!DIFFICULTIES[prefs.difficulty]) prefs.difficulty = 'easy'
  if (!DECKS[prefs.deck]) prefs.deck = 'emoji'

  let game = null
  let timerId = null

  function newGame() {
    clearInterval(timerId)
    const { cols, rows } = DIFFICULTIES[prefs.difficulty]
    const pairs = (cols * rows) / 2
    const symbols = shuffle(DECKS[prefs.deck].cards).slice(0, pairs)
    game = {
      cols,
      rows,
      pairs,
      cards: shuffle([...symbols, ...symbols]).map((symbol, id) => ({ id, symbol, flipped: false, matched: false })),
      open: [],
      locked: false,
      moves: 0,
      found: 0,
      seconds: 0,
      started: false,
      finished: false,
      hints: MAX_HINTS,
      focus: 0,
    }
    renderBoard()
    updateStats()
    updateBest()
  }

  // ===================================================================== rendering
  const board = $('board')

  function renderBoard() {
    board.style.setProperty('--cols', game.cols)
    board.style.setProperty('--rows', game.rows)
    board.dataset.size = prefs.difficulty
    board.replaceChildren(
      ...game.cards.map((card, i) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'card'
        btn.dataset.index = i
        btn.setAttribute('role', 'gridcell')
        btn.tabIndex = i === game.focus ? 0 : -1
        btn.style.animationDelay = `${i * 18}ms`
        btn.innerHTML = `
          <span class="card__inner">
            <span class="card__face card__back" aria-hidden="true"></span>
            <span class="card__face card__front" aria-hidden="true"></span>
          </span>`
        btn.querySelector('.card__front').textContent = card.symbol
        if (prefs.deck === 'numbers') btn.classList.add('card--number')
        updateCardLabel(btn, card, i)
        return btn
      }),
    )
  }

  function cardEl(i) {
    return board.children[i]
  }

  function updateCardLabel(btn, card, i) {
    const row = Math.floor(i / game.cols) + 1
    const col = (i % game.cols) + 1
    const state = card.matched ? `matched, ${card.symbol}` : card.flipped ? card.symbol : 'hidden'
    btn.setAttribute('aria-label', `Row ${row}, column ${col}: ${state}`)
  }

  function paintCard(i) {
    const card = game.cards[i]
    const btn = cardEl(i)
    btn.classList.toggle('is-flipped', card.flipped || card.matched)
    btn.classList.toggle('is-matched', card.matched)
    btn.setAttribute('aria-disabled', String(card.matched))
    updateCardLabel(btn, card, i)
  }

  function updateStats() {
    $('moves').textContent = game.moves
    $('pairs').textContent = game.found
    $('pairs-total').textContent = game.pairs
    $('time').textContent = formatTime(game.seconds)
    $('score').textContent = score()
    $('hints-left').textContent = game.hints
    $('hint-btn').disabled = game.hints === 0 || game.finished
    const pct = Math.round((game.found / game.pairs) * 100)
    $('progress-bar').style.width = `${pct}%`
    $('progress').setAttribute('aria-valuenow', pct)
  }

  /** Score rewards fewer moves, faster time and unused hints. */
  function score() {
    if (!game.found) return 0
    const base = game.found * 100
    const movePenalty = Math.max(0, game.moves - game.found) * 12
    const timePenalty = game.seconds * 2
    const hintBonus = game.hints * 50 * (game.found / game.pairs)
    return Math.max(0, Math.round(base - movePenalty - timePenalty + hintBonus))
  }

  function updateBest() {
    const best = store.get(BEST_KEY, {})[prefs.difficulty]
    $('best').textContent = best ? best.score : '—'
    $('best').title = best ? `${best.moves} moves · ${formatTime(best.seconds)}` : 'No record yet'
  }

  function announce(text) {
    $('announcer').textContent = text
  }

  // ===================================================================== game logic
  function startTimer() {
    game.started = true
    timerId = setInterval(() => {
      if (document.hidden) return // don't count time while the tab is in the background
      game.seconds++
      $('time').textContent = formatTime(game.seconds)
      $('score').textContent = score()
    }, 1000)
  }

  function flip(i) {
    const card = game.cards[i]
    if (!card || game.locked || game.finished || card.flipped || card.matched) return
    if (!game.started) startTimer()

    card.flipped = true
    game.open.push(i)
    paintCard(i)
    audio.play('flip')

    if (game.open.length === 2) {
      game.moves++
      check()
    }
    updateStats()
  }

  function check() {
    const [a, b] = game.open
    const ca = game.cards[a]
    const cb = game.cards[b]

    if (ca.symbol === cb.symbol) {
      ca.matched = cb.matched = true
      game.found++
      game.open = []
      setTimeout(() => {
        paintCard(a)
        paintCard(b)
        audio.play('match')
      }, 250)
      announce(`Match! ${ca.symbol}. ${game.pairs - game.found} pairs left.`)
      if (game.found === game.pairs) setTimeout(finish, 700)
    } else {
      game.locked = true
      announce('No match.')
      setTimeout(() => {
        cardEl(a).classList.add('is-wrong')
        cardEl(b).classList.add('is-wrong')
        audio.play('miss')
      }, 300)
      setTimeout(() => {
        ca.flipped = cb.flipped = false
        cardEl(a).classList.remove('is-wrong')
        cardEl(b).classList.remove('is-wrong')
        paintCard(a)
        paintCard(b)
        game.open = []
        game.locked = false
      }, MISMATCH_DELAY)
    }
  }

  function hint() {
    if (!game || game.hints === 0 || game.locked || game.finished) return
    // Prefer completing an already open card; otherwise pick a random hidden pair.
    let target
    if (game.open.length === 1) {
      const open = game.cards[game.open[0]]
      target = game.cards.filter((c) => c.symbol === open.symbol && c.id !== open.id)
    } else {
      const hidden = game.cards.filter((c) => !c.matched && !c.flipped)
      const pick = hidden[Math.floor(Math.random() * hidden.length)]
      target = hidden.filter((c) => c.symbol === pick.symbol)
    }
    if (!target.length) return
    game.hints--
    if (!game.started) startTimer()
    audio.play('hint')
    target.forEach((c) => cardEl(c.id).classList.add('is-hint'))
    setTimeout(() => target.forEach((c) => cardEl(c.id).classList.remove('is-hint')), 1200)
    updateStats()
  }

  function finish() {
    game.finished = true
    clearInterval(timerId)
    const final = score()
    updateStats()
    audio.play('win')

    const bests = store.get(BEST_KEY, {})
    const prev = bests[prefs.difficulty]
    const isRecord = !prev || final > prev.score
    if (isRecord) {
      bests[prefs.difficulty] = { score: final, moves: game.moves, seconds: game.seconds }
      store.set(BEST_KEY, bests)
      updateBest()
    }

    const efficiency = game.pairs / game.moves // 1.0 = perfect memory
    const stars = efficiency >= 0.75 ? 3 : efficiency >= 0.5 ? 2 : 1
    $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars)
    $('victory-title').textContent = stars === 3 ? 'Incredible memory!' : stars === 2 ? 'Great job!' : 'You did it!'
    $('victory-text').textContent = isRecord
      ? prev
        ? `New personal best on ${DIFFICULTIES[prefs.difficulty].label}! 🏆`
        : `First win on ${DIFFICULTIES[prefs.difficulty].label} — record set.`
      : `Matched all ${game.pairs} pairs.`

    const stats = [
      ['Score', final],
      ['Moves', game.moves],
      ['Time', formatTime(game.seconds)],
      ['Accuracy', `${Math.round(efficiency * 100)}%`],
    ]
    $('victory-stats').replaceChildren(
      ...stats.map(([k, v]) => {
        const div = document.createElement('div')
        const dt = document.createElement('dt')
        const dd = document.createElement('dd')
        dt.textContent = k
        dd.textContent = v
        div.append(dt, dd)
        return div
      }),
    )

    const badges = []
    if (game.moves === game.pairs) badges.push('🎯 Perfect memory')
    if (game.hints === MAX_HINTS) badges.push('🧠 No hints used')
    if (game.seconds <= game.pairs * 4) badges.push('⚡ Speed demon')
    if (prefs.difficulty === 'hard') badges.push('🏔️ Hard mode hero')
    $('badges').replaceChildren(
      ...badges.map((b) => {
        const span = document.createElement('span')
        span.className = 'badge-pill'
        span.textContent = b
        return span
      }),
    )

    const modal = $('victory')
    if (typeof modal.showModal === 'function') modal.showModal()
    announce(`You won with ${game.moves} moves in ${formatTime(game.seconds)}.`)
  }

  // ===================================================================== settings UI
  function renderSegment(containerId, options, current, onPick) {
    const el = $(containerId)
    el.replaceChildren(
      ...Object.entries(options).map(([key, opt]) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.setAttribute('role', 'radio')
        btn.setAttribute('aria-checked', String(key === current))
        btn.tabIndex = key === current ? 0 : -1
        btn.textContent = opt.cols ? `${opt.label} · ${opt.cols}×${opt.rows}` : opt.label
        btn.addEventListener('click', () => onPick(key))
        return btn
      }),
    )
    el.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
      const keys = Object.keys(options)
      const i = keys.indexOf(current)
      const next = keys[(i + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length]
      onPick(next)
      $(containerId).querySelector('[aria-checked="true"]').focus()
    }
  }

  function renderSettings() {
    renderSegment('difficulty', DIFFICULTIES, prefs.difficulty, (key) => {
      prefs.difficulty = key
      savePrefs()
      renderSettings()
      newGame()
    })
    renderSegment('deck', DECKS, prefs.deck, (key) => {
      prefs.deck = key
      savePrefs()
      renderSettings()
      newGame()
    })
  }

  function savePrefs() {
    store.set(PREFS_KEY, prefs)
  }

  function applyTheme() {
    document.documentElement.dataset.theme = prefs.theme
    const sound = $('sound-btn')
    sound.textContent = prefs.sound ? '🔊' : '🔇'
    sound.setAttribute('aria-pressed', String(prefs.sound))
  }

  // ===================================================================== events
  board.addEventListener('click', (e) => {
    const btn = e.target.closest('.card')
    if (!btn) return
    const i = Number(btn.dataset.index)
    moveFocus(i, false)
    flip(i)
  })

  function moveFocus(i, focus = true) {
    cardEl(game.focus).tabIndex = -1
    game.focus = i
    const el = cardEl(i)
    el.tabIndex = 0
    if (focus) el.focus()
  }

  board.addEventListener('keydown', (e) => {
    const { cols, cards } = game
    const i = game.focus
    const moves = {
      ArrowRight: i + 1 < cards.length ? i + 1 : i,
      ArrowLeft: i - 1 >= 0 ? i - 1 : i,
      ArrowDown: i + cols < cards.length ? i + cols : i,
      ArrowUp: i - cols >= 0 ? i - cols : i,
      Home: 0,
      End: cards.length - 1,
    }
    if (e.key in moves) {
      e.preventDefault()
      moveFocus(moves[e.key])
    }
  })

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || $('victory').open) return
    if (e.target.closest('input, textarea')) return
    const key = e.key.toLowerCase()
    if (key === 'h') hint()
    else if (key === 'n') newGame()
  })

  $('new-btn').addEventListener('click', newGame)
  $('hint-btn').addEventListener('click', hint)
  $('again-btn').addEventListener('click', () => {
    $('victory').close()
    newGame()
  })
  $('close-btn').addEventListener('click', () => $('victory').close())
  $('victory').addEventListener('click', (e) => e.target === $('victory') && $('victory').close())

  $('sound-btn').addEventListener('click', () => {
    prefs.sound = !prefs.sound
    savePrefs()
    applyTheme()
  })
  $('theme-btn').addEventListener('click', () => {
    prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'
    savePrefs()
    applyTheme()
  })

  // ===================================================================== init
  applyTheme()
  renderSettings()
  newGame()
})()
