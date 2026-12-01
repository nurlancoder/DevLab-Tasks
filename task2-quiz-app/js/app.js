/* global QUESTIONS, CATEGORIES, Confetti */
;(() => {
  'use strict'

  // ------------------------------------------------------------------ config
  const TIME_PER_QUESTION = 15
  const COUNTS = [5, 10, 'All']
  const STORAGE_KEY = 'devlab:sayn:best'
  const LETTERS = ['A', 'B', 'C', 'D']

  // ------------------------------------------------------------------ helpers
  const $ = (sel) => document.querySelector(sel)
  const shuffle = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  const storage = {
    read() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
      } catch {
        return {}
      }
    },
    write(value) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage unavailable — best scores live for this session only */
      }
    },
  }

  // ------------------------------------------------------------------ DOM
  const screens = {
    start: $('#screen-start'),
    quiz: $('#screen-quiz'),
    result: $('#screen-result'),
  }
  const el = {
    setupForm: $('#setup-form'),
    categoryList: $('#category-list'),
    countList: $('#count-list'),
    best: $('#best-score'),
    category: $('#question-category'),
    index: $('#question-index'),
    total: $('#question-total'),
    timer: $('#timer'),
    timerBar: $('#timer-bar'),
    timerValue: $('#timer-value'),
    progress: $('#progress'),
    progressBar: $('#progress-bar'),
    question: $('#question-text'),
    options: $('#options'),
    feedback: $('#feedback'),
    liveScore: $('#live-score'),
    next: $('#next-btn'),
    ring: $('#result-ring'),
    percent: $('#result-percent'),
    fraction: $('#result-fraction'),
    message: $('#result-message'),
    statCorrect: $('#stat-correct'),
    statWrong: $('#stat-wrong'),
    statTime: $('#stat-time'),
    statBest: $('#stat-best'),
    review: $('#review-list'),
    toast: $('#toast'),
  }

  // ------------------------------------------------------------------ state
  const state = {
    category: 'all',
    count: 10,
    questions: [],
    index: 0,
    score: 0,
    answered: false,
    timeLeft: TIME_PER_QUESTION,
    timerId: null,
    startedAt: 0,
    history: [],
  }

  // ------------------------------------------------------------------ setup screen
  function renderSetup() {
    const categories = [['all', { label: 'All topics', color: '#a78bfa' }], ...Object.entries(CATEGORIES)]
    el.categoryList.innerHTML = categories
      .map(([key, { label, color }]) => {
        const count = key === 'all' ? QUESTIONS.length : QUESTIONS.filter((q) => q.category === key).length
        return `
          <label class="choice" style="--accent:${color}">
            <input type="radio" name="category" value="${key}" ${key === state.category ? 'checked' : ''} />
            <span class="choice__body">
              <strong>${label}</strong>
              <small>${count} questions</small>
            </span>
          </label>`
      })
      .join('')

    el.countList.innerHTML = COUNTS.map(
      (c) => `
        <label>
          <input type="radio" name="count" value="${c}" ${c === state.count ? 'checked' : ''} />
          <span>${c}</span>
        </label>`,
    ).join('')

    updateBest()
  }

  function updateBest() {
    const best = storage.read()[state.category]
    el.best.textContent = best != null ? `Your best in this category: ${best}%` : ''
  }

  el.setupForm.addEventListener('change', (e) => {
    if (e.target.name === 'category') {
      state.category = e.target.value
      updateBest()
    }
    if (e.target.name === 'count') state.count = e.target.value === 'All' ? 'All' : Number(e.target.value)
  })

  el.setupForm.addEventListener('submit', (e) => {
    e.preventDefault()
    startQuiz()
  })

  // ------------------------------------------------------------------ flow
  function showScreen(name) {
    Object.entries(screens).forEach(([key, node]) => node.classList.toggle('is-active', key === name))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function startQuiz() {
    const pool = state.category === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.category === state.category)
    const limit = state.count === 'All' ? pool.length : Math.min(state.count, pool.length)

    state.questions = shuffle(pool)
      .slice(0, limit)
      .map((q) => {
        // Shuffle options while keeping track of the correct one.
        const options = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })))
        return { ...q, options }
      })
    state.index = 0
    state.score = 0
    state.history = []
    el.total.textContent = state.questions.length
    el.liveScore.textContent = '0'
    showScreen('quiz')
    renderQuestion()
  }

  function renderQuestion() {
    const q = state.questions[state.index]
    state.answered = false
    state.startedAt = performance.now()

    const cat = CATEGORIES[q.category]
    el.category.textContent = cat.label
    el.category.style.setProperty('--accent', cat.color)
    el.index.textContent = state.index + 1
    el.question.textContent = q.question
    el.feedback.textContent = ''
    el.feedback.className = 'feedback'
    el.next.disabled = true
    el.next.firstChild.textContent = state.index === state.questions.length - 1 ? 'See results ' : 'Next question '

    const pct = (state.index / state.questions.length) * 100
    el.progressBar.style.width = `${pct}%`
    el.progress.setAttribute('aria-valuenow', Math.round(pct))

    el.options.replaceChildren(
      ...q.options.map((opt, i) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.className = 'option'
        btn.style.animationDelay = `${i * 60}ms`
        btn.dataset.index = i
        const letter = document.createElement('span')
        letter.className = 'option__letter'
        letter.textContent = LETTERS[i]
        const text = document.createElement('span')
        text.className = 'option__text'
        text.textContent = opt.text // textContent → safe for strings like "<a>"
        btn.append(letter, text)
        btn.addEventListener('click', () => answer(i))
        return btn
      }),
    )

    startTimer()
    el.question.focus({ preventScroll: true })
  }

  function startTimer() {
    clearInterval(state.timerId)
    state.timeLeft = TIME_PER_QUESTION
    paintTimer()
    state.timerId = setInterval(() => {
      state.timeLeft -= 1
      paintTimer()
      if (state.timeLeft <= 0) {
        clearInterval(state.timerId)
        answer(null)
      }
    }, 1000)
  }

  function paintTimer() {
    const circumference = 2 * Math.PI * 19
    const ratio = state.timeLeft / TIME_PER_QUESTION
    el.timerBar.style.strokeDasharray = circumference
    el.timerBar.style.strokeDashoffset = circumference * (1 - ratio)
    el.timerValue.textContent = state.timeLeft
    el.timer.classList.toggle('is-warning', state.timeLeft <= 5)
  }

  function answer(choice) {
    if (state.answered) return
    state.answered = true
    clearInterval(state.timerId)

    const q = state.questions[state.index]
    const correctIndex = q.options.findIndex((o) => o.correct)
    const isCorrect = choice === correctIndex
    const seconds = Math.min(TIME_PER_QUESTION, (performance.now() - state.startedAt) / 1000)
    if (isCorrect) state.score++

    state.history.push({
      question: q.question,
      chosen: choice == null ? null : q.options[choice].text,
      correct: q.options[correctIndex].text,
      isCorrect,
      seconds,
    })

    ;[...el.options.children].forEach((btn, i) => {
      btn.disabled = true
      if (i === correctIndex) btn.classList.add('is-correct')
      else if (i === choice) btn.classList.add('is-wrong')
      else btn.classList.add('is-dim')
    })

    el.liveScore.textContent = state.score
    el.feedback.className = `feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`
    el.feedback.innerHTML = ''
    const title = document.createElement('strong')
    title.textContent = isCorrect ? 'Correct! ' : choice == null ? 'Time’s up! ' : 'Not quite. '
    const body = document.createElement('span')
    body.textContent = q.explanation
    el.feedback.append(title, body)

    el.next.disabled = false
    el.next.focus({ preventScroll: true })
  }

  function next() {
    if (!state.answered) return
    if (state.index < state.questions.length - 1) {
      state.index++
      renderQuestion()
    } else {
      finish()
    }
  }

  function finish() {
    clearInterval(state.timerId)
    el.progressBar.style.width = '100%'

    const total = state.questions.length
    const pct = Math.round((state.score / total) * 100)
    const avg = state.history.reduce((s, h) => s + h.seconds, 0) / total

    const bests = storage.read()
    const prev = bests[state.category] ?? 0
    const isRecord = pct > prev
    if (isRecord) {
      bests[state.category] = pct
      storage.write(bests)
    }

    el.percent.textContent = `${pct}%`
    el.fraction.textContent = `${state.score} / ${total}`
    el.ring.style.setProperty('--pct', 0)
    requestAnimationFrame(() => requestAnimationFrame(() => el.ring.style.setProperty('--pct', pct)))
    el.statCorrect.textContent = state.score
    el.statWrong.textContent = total - state.score
    el.statTime.textContent = `${avg.toFixed(1)}s`
    el.statBest.textContent = `${Math.max(prev, pct)}%`

    el.message.textContent =
      (pct === 100
        ? 'Flawless! You really know your stuff. 🏆'
        : pct >= 80
          ? 'Excellent work — almost perfect! 🎉'
          : pct >= 50
            ? 'Good job! A little more practice and you’ll ace it. 💪'
            : 'Keep learning — every expert was once a beginner. 📚') + (isRecord && prev > 0 ? ' New personal best!' : '')

    el.review.replaceChildren(
      ...state.history.map((h) => {
        const li = document.createElement('li')
        li.className = h.isCorrect ? 'is-correct' : 'is-wrong'
        const q = document.createElement('p')
        q.textContent = h.question
        const a = document.createElement('small')
        a.textContent = h.isCorrect
          ? `✓ ${h.correct}`
          : `✗ ${h.chosen ?? 'No answer'} → correct: ${h.correct}`
        li.append(q, a)
        return li
      }),
    )

    showScreen('result')
    if (pct >= 80) setTimeout(() => Confetti.burst(), 300)
  }

  // ------------------------------------------------------------------ share
  async function share() {
    const total = state.questions.length
    const text = `I scored ${state.score}/${total} (${Math.round((state.score / total) * 100)}%) on the SAYN front-end quiz! Can you beat me?`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'SAYN Quiz', text })
        return
      }
      await navigator.clipboard.writeText(text)
      toast('Result copied to clipboard')
    } catch (err) {
      if (err?.name !== 'AbortError') toast('Sharing is not available in this browser')
    }
  }

  let toastTimer
  function toast(message) {
    el.toast.textContent = message
    el.toast.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.toast.classList.remove('is-visible'), 2200)
  }

  // ------------------------------------------------------------------ events
  el.next.addEventListener('click', next)
  $('#restart-btn').addEventListener('click', startQuiz)
  $('#home-btn').addEventListener('click', () => {
    updateBest()
    showScreen('start')
  })
  $('#share-btn').addEventListener('click', share)

  document.addEventListener('keydown', (e) => {
    if (!screens.quiz.classList.contains('is-active')) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const n = Number(e.key)
    if (n >= 1 && n <= 4 && !state.answered && state.questions[state.index].options[n - 1]) {
      answer(n - 1)
    } else if (e.key === 'Enter' && state.answered && document.activeElement !== el.next) {
      e.preventDefault()
      next()
    }
  })

  document.addEventListener('visibilitychange', () => {
    // Pause-friendly: don't let the timer run out while the tab is hidden.
    if (!screens.quiz.classList.contains('is-active') || state.answered) return
    if (document.hidden) clearInterval(state.timerId)
    else {
      const remaining = state.timeLeft
      startTimer()
      state.timeLeft = remaining
      paintTimer()
    }
  })

  renderSetup()
})()
