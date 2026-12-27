/* global Sound */
;(() => {
  'use strict'

  // ===================================================================== config
  const W = 960 // logical field size — the canvas is scaled to fit the screen
  const H = 540
  const PADDLE = { w: 14, h: 104, margin: 28, speed: 640, accel: 14 }
  const BALL = { r: 9, startSpeed: 430, speedUp: 1.06, maxSpeed: 1150, maxBounce: (55 * Math.PI) / 180 }
  const AI = {
    easy: { speed: 0.55, reaction: 0.22, error: 70 },
    normal: { speed: 0.8, reaction: 0.12, error: 36 },
    hard: { speed: 1, reaction: 0.04, error: 12 },
  }
  const COLORS = { p1: '#22d3ee', p2: '#ff3ea5', ball: '#ffffff' }

  // ===================================================================== DOM
  const $ = (s) => document.getElementById(s)
  const canvas = $('canvas')
  const ctx = canvas.getContext('2d')
  const arena = $('arena')
  const overlay = $('overlay')
  const panelTitle = $('panel-title')
  const panelText = $('panel-text')
  const settingsForm = $('settings')
  const primaryBtn = $('primary-btn')
  const secondaryBtn = $('secondary-btn')
  const countdownEl = $('countdown')
  const fpsEl = $('fps')
  const ui = {
    p1Score: $('p1-score'),
    p2Score: $('p2-score'),
    p1Name: $('p1-name'),
    p2Name: $('p2-name'),
    p2Keys: $('p2-keys'),
  }

  // ===================================================================== state
  const settings = { mode: 'pvp', difficulty: 'normal', target: 7 }
  let phase = 'menu' // menu | countdown | playing | paused | over

  const makePaddle = (side) => ({
    side,
    x: side === 1 ? PADDLE.margin : W - PADDLE.margin - PADDLE.w,
    y: H / 2 - PADDLE.h / 2,
    vy: 0,
    targetY: null, // set by touch / AI
    score: 0,
    flash: 0,
  })

  const p1 = makePaddle(1)
  const p2 = makePaddle(2)
  const ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: BALL.startSpeed, trail: [] }
  const particles = []
  const shake = { power: 0 }
  const keys = new Set()
  const ai = { timer: 0, aimY: H / 2 }
  let rally = 0

  // ===================================================================== canvas sizing
  let scale = 1
  function resize() {
    const rect = arena.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    scale = (rect.width * dpr) / W
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
  }
  new ResizeObserver(resize).observe(arena)

  // ===================================================================== game flow
  function resetPositions() {
    for (const p of [p1, p2]) {
      p.y = H / 2 - PADDLE.h / 2
      p.vy = 0
      p.targetY = null
    }
  }

  function serve(direction) {
    ball.x = W / 2
    ball.y = H / 2
    ball.speed = BALL.startSpeed
    ball.trail.length = 0
    const angle = (Math.random() * 0.6 - 0.3) * Math.PI // ±54°… clamped below
    const a = Math.max(-0.35 * Math.PI, Math.min(0.35 * Math.PI, angle))
    ball.vx = Math.cos(a) * ball.speed * direction
    ball.vy = Math.sin(a) * ball.speed
    rally = 0
  }

  function startMatch() {
    Sound.unlock()
    p1.score = 0
    p2.score = 0
    updateScoreboard()
    resetPositions()
    particles.length = 0
    hideOverlay()
    countdown(Math.random() < 0.5 ? -1 : 1)
  }

  let countdownTimer = null
  function countdown(direction) {
    phase = 'countdown'
    ball.x = W / 2
    ball.y = H / 2
    ball.vx = 0
    ball.vy = 0
    let n = 3
    const step = () => {
      if (phase !== 'countdown') return
      if (n > 0) {
        countdownEl.textContent = n
        countdownEl.classList.remove('is-pop')
        void countdownEl.offsetWidth
        countdownEl.classList.add('is-pop')
        Sound.count(false)
        n--
        countdownTimer = setTimeout(step, 650)
      } else {
        countdownEl.textContent = ''
        Sound.count(true)
        serve(direction)
        phase = 'playing'
      }
    }
    clearTimeout(countdownTimer)
    step()
  }

  function pause() {
    if (phase !== 'playing' && phase !== 'countdown') return
    clearTimeout(countdownTimer)
    countdownEl.textContent = ''
    phase = 'paused'
    keys.clear()
    showOverlay({
      title: 'Paused',
      text: `${p1.score} : ${p2.score} — take a breath.`,
      primary: 'Resume',
      secondary: true,
      showSettings: false,
    })
  }

  function resume() {
    hideOverlay()
    if (ball.vx === 0 && ball.vy === 0) countdown(Math.random() < 0.5 ? -1 : 1)
    else phase = 'playing'
  }

  function scorePoint(winner) {
    winner.score++
    winner.flash = 1
    updateScoreboard(winner)
    Sound.score()
    burst(winner === p1 ? W : 0, ball.y, winner === p1 ? COLORS.p1 : COLORS.p2, 40)
    shake.power = 14

    if (winner.score >= settings.target) {
      phase = 'over'
      Sound.win()
      const name = winner === p1 ? ui.p1Name.textContent : ui.p2Name.textContent
      setTimeout(
        () =>
          showOverlay({
            title: `${name} wins!`,
            text: `Final score ${p1.score} : ${p2.score}`,
            primary: 'Play again',
            secondary: true,
            showSettings: false,
            winner: winner.side,
          }),
        600,
      )
      return
    }
    // Serve towards the player who just conceded.
    countdown(winner === p1 ? 1 : -1)
  }

  function updateScoreboard(bumped) {
    ui.p1Score.textContent = p1.score
    ui.p2Score.textContent = p2.score
    if (bumped) {
      const el = bumped === p1 ? ui.p1Score : ui.p2Score
      el.classList.remove('is-bump')
      void el.offsetWidth
      el.classList.add('is-bump')
    }
  }

  // ===================================================================== overlay
  function showOverlay({ title, text, primary, secondary, showSettings, winner }) {
    panelTitle.textContent = title
    panelText.textContent = text
    primaryBtn.textContent = primary
    secondaryBtn.hidden = !secondary
    settingsForm.hidden = !showSettings
    overlay.dataset.winner = winner ?? ''
    overlay.classList.add('is-visible')
    primaryBtn.focus({ preventScroll: true })
  }

  function hideOverlay() {
    overlay.classList.remove('is-visible')
    canvas.focus?.({ preventScroll: true })
  }

  function showMenu() {
    phase = 'menu'
    clearTimeout(countdownTimer)
    countdownEl.textContent = ''
    resetPositions()
    ball.vx = ball.vy = 0
    ball.x = W / 2
    ball.y = H / 2
    showOverlay({
      title: 'Ready to play?',
      text: 'First to reach the target score wins. The ball speeds up with every hit.',
      primary: 'Start game',
      secondary: false,
      showSettings: true,
    })
  }

  primaryBtn.addEventListener('click', () => {
    if (phase === 'paused') resume()
    else startMatch()
  })
  secondaryBtn.addEventListener('click', showMenu)

  settingsForm.addEventListener('change', () => {
    const data = new FormData(settingsForm)
    settings.mode = data.get('mode')
    settings.difficulty = data.get('difficulty') ?? 'normal'
    settings.target = Number(data.get('target'))
    $('difficulty-set').disabled = settings.mode !== 'ai'
    ui.p2Name.textContent = settings.mode === 'ai' ? 'Computer' : 'Player 2'
    ui.p2Keys.textContent = settings.mode === 'ai' ? `AI · ${settings.difficulty}` : '↑ / ↓'
  })

  // ===================================================================== input
  const CONTROL_KEYS = ['w', 's', 'arrowup', 'arrowdown']
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase()
    if (CONTROL_KEYS.includes(key)) {
      if (phase === 'playing' || phase === 'countdown') e.preventDefault()
      keys.add(key)
    } else if (key === ' ' || key === 'p' || key === 'escape') {
      if (phase === 'playing' || phase === 'countdown') {
        e.preventDefault()
        pause()
      } else if (phase === 'paused' && key !== 'escape') {
        e.preventDefault()
        resume()
      }
    } else if (key === 'm') toggleSound()
    else if (key === 'f') toggleFullscreen()
  })
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur', () => {
    keys.clear()
    pause()
  })
  document.addEventListener('visibilitychange', () => document.hidden && pause())

  // Touch / mouse drag: each half of the field controls its own paddle.
  const pointers = new Map()
  const toLogical = (e) => {
    const rect = canvas.getBoundingClientRect()
    return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H }
  }
  canvas.addEventListener('pointerdown', (e) => {
    const { x, y } = toLogical(e)
    const paddle = x < W / 2 ? p1 : settings.mode === 'pvp' ? p2 : p1
    // Keep the first pointer in control until it releases the paddle.
    if ([...pointers.values()].includes(paddle)) return
    pointers.set(e.pointerId, paddle)
    paddle.targetY = y - PADDLE.h / 2
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    const paddle = pointers.get(e.pointerId)
    if (paddle) paddle.targetY = toLogical(e).y - PADDLE.h / 2
  })
  const release = (e) => {
    const paddle = pointers.get(e.pointerId)
    if (paddle) paddle.targetY = null
    pointers.delete(e.pointerId)
  }
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)

  // Buttons
  $('pause-btn').addEventListener('click', () => (phase === 'paused' ? resume() : pause()))
  $('sound-btn').addEventListener('click', toggleSound)
  $('fullscreen-btn').addEventListener('click', toggleFullscreen)

  function toggleSound() {
    Sound.enabled = !Sound.enabled
    const btn = $('sound-btn')
    btn.setAttribute('aria-pressed', Sound.enabled)
    btn.classList.toggle('is-muted', !Sound.enabled)
    try {
      localStorage.setItem('devlab:pong:sound', Sound.enabled ? '1' : '0')
    } catch {
      /* ignore */
    }
  }

  function toggleFullscreen() {
    const el = document.querySelector('.game')
    if (!document.fullscreenElement) el.requestFullscreen?.().catch(() => {})
    else document.exitFullscreen?.()
  }

  try {
    if (localStorage.getItem('devlab:pong:sound') === '0') toggleSound()
  } catch {
    /* ignore */
  }

  // ===================================================================== update
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

  function movePaddle(p, dir, dt, speedFactor = 1) {
    // dir: -1 up, 0 none, 1 down — smoothed velocity for a weighty feel
    const target = dir * PADDLE.speed * speedFactor
    p.vy += (target - p.vy) * Math.min(1, PADDLE.accel * dt)
    p.y = clamp(p.y + p.vy * dt, 0, H - PADDLE.h)
  }

  function followTarget(p, dt, speedFactor = 1) {
    const diff = p.targetY - p.y
    const dir = Math.abs(diff) < 4 ? 0 : Math.sign(diff)
    // Slow down when close so the paddle doesn't overshoot.
    movePaddle(p, dir * Math.min(1, Math.abs(diff) / 40), dt, speedFactor)
  }

  /** Where will the ball cross x? Accounts for wall bounces. */
  function predictY(x) {
    if (ball.vx === 0) return H / 2
    const t = (x - ball.x) / ball.vx
    if (t < 0) return H / 2
    let y = ball.y + ball.vy * t
    const span = H - 2 * BALL.r
    y -= BALL.r
    y = ((y % (2 * span)) + 2 * span) % (2 * span)
    if (y > span) y = 2 * span - y
    return y + BALL.r
  }

  function updateAI(dt) {
    const cfg = AI[settings.difficulty]
    ai.timer -= dt
    if (ai.timer <= 0) {
      ai.timer = cfg.reaction
      const incoming = ball.vx > 0
      ai.aimY = incoming ? predictY(p2.x) + (Math.random() - 0.5) * cfg.error * 2 : H / 2
    }
    p2.targetY = clamp(ai.aimY - PADDLE.h / 2, 0, H - PADDLE.h)
    followTarget(p2, dt, cfg.speed)
  }

  function updatePaddles(dt) {
    if (p1.targetY != null) followTarget(p1, dt)
    else movePaddle(p1, (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0), dt)

    if (settings.mode === 'ai') updateAI(dt)
    else if (p2.targetY != null) followTarget(p2, dt)
    else movePaddle(p2, (keys.has('arrowdown') ? 1 : 0) - (keys.has('arrowup') ? 1 : 0), dt)

    p1.flash = Math.max(0, p1.flash - dt * 3)
    p2.flash = Math.max(0, p2.flash - dt * 3)
  }

  function hitPaddle(p) {
    const center = p.y + PADDLE.h / 2
    const rel = clamp((ball.y - center) / (PADDLE.h / 2), -1, 1)
    const angle = rel * BALL.maxBounce
    ball.speed = Math.min(BALL.maxSpeed, ball.speed * BALL.speedUp)
    const dir = p === p1 ? 1 : -1
    ball.vx = Math.cos(angle) * ball.speed * dir
    ball.vy = Math.sin(angle) * ball.speed + p.vy * 0.15
    ball.x = p === p1 ? p.x + PADDLE.w + BALL.r : p.x - BALL.r
    p.flash = 1
    rally++
    shake.power = Math.min(10, 3 + rally * 0.4)
    burst(ball.x, ball.y, p === p1 ? COLORS.p1 : COLORS.p2, 14)
    Sound.paddle(1 + Math.min(rally, 12) * 0.04)
  }

  function updateBall(dt) {
    // Sub-step so a fast ball can never tunnel through a paddle.
    const distance = Math.hypot(ball.vx, ball.vy) * dt
    const steps = Math.max(1, Math.ceil(distance / (BALL.r * 0.75)))
    const sdt = dt / steps

    for (let i = 0; i < steps; i++) {
      ball.x += ball.vx * sdt
      ball.y += ball.vy * sdt

      if (ball.y < BALL.r) {
        ball.y = BALL.r
        ball.vy = Math.abs(ball.vy)
        Sound.wall()
        burst(ball.x, ball.y, '#ffffff', 5)
      } else if (ball.y > H - BALL.r) {
        ball.y = H - BALL.r
        ball.vy = -Math.abs(ball.vy)
        Sound.wall()
        burst(ball.x, ball.y, '#ffffff', 5)
      }

      for (const p of [p1, p2]) {
        const movingTowards = p === p1 ? ball.vx < 0 : ball.vx > 0
        if (
          movingTowards &&
          ball.x + BALL.r > p.x &&
          ball.x - BALL.r < p.x + PADDLE.w &&
          ball.y + BALL.r > p.y &&
          ball.y - BALL.r < p.y + PADDLE.h
        ) {
          hitPaddle(p)
        }
      }

      if (ball.x < -BALL.r * 2) return scorePoint(p2)
      if (ball.x > W + BALL.r * 2) return scorePoint(p1)
    }

    ball.trail.push({ x: ball.x, y: ball.y })
    if (ball.trail.length > 14) ball.trail.shift()
  }

  function burst(x, y, color, count) {
    if (reducedMotion) return
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const s = 60 + Math.random() * 260
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, size: 1.5 + Math.random() * 2.5, color })
    }
    if (particles.length > 400) particles.splice(0, particles.length - 400)
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]
      pt.x += pt.vx * dt
      pt.y += pt.vy * dt
      pt.vx *= 0.96
      pt.vy *= 0.96
      pt.life -= dt * 1.6
      if (pt.life <= 0) particles.splice(i, 1)
    }
    shake.power = Math.max(0, shake.power - dt * 40)
  }

  // ===================================================================== render
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function drawBackground() {
    ctx.clearRect(-20, -20, W + 40, H + 40)
    const g = ctx.createLinearGradient(0, 0, W, 0)
    g.addColorStop(0, 'rgba(34, 211, 238, 0.07)')
    g.addColorStop(0.5, 'rgba(10, 0, 20, 0)')
    g.addColorStop(1, 'rgba(255, 62, 165, 0.07)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)

    // centre line
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'
    ctx.lineWidth = 3
    ctx.setLineDash([14, 16])
    ctx.beginPath()
    ctx.moveTo(W / 2, 12)
    ctx.lineTo(W / 2, H - 12)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.arc(W / 2, H / 2, 64, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  function drawPaddle(p, color) {
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 18 + p.flash * 30
    ctx.fillStyle = color
    roundRect(p.x, p.y, PADDLE.w, PADDLE.h, 7)
    ctx.fill()
    if (p.flash > 0) {
      ctx.globalAlpha = p.flash
      ctx.fillStyle = '#fff'
      roundRect(p.x + 3, p.y + 6, PADDLE.w - 6, PADDLE.h - 12, 4)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawBall() {
    // trail
    ball.trail.forEach((t, i) => {
      const k = i / ball.trail.length
      ctx.fillStyle = `rgba(255, ${Math.round(62 + 150 * (1 - k))}, 200, ${k * 0.35})`
      ctx.beginPath()
      ctx.arc(t.x, t.y, BALL.r * (0.3 + k * 0.7), 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.save()
    ctx.shadowColor = '#ff9ad5'
    ctx.shadowBlur = 24
    ctx.fillStyle = COLORS.ball
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, BALL.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function drawParticles() {
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life)
      ctx.fillStyle = pt.color
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size)
    }
    ctx.globalAlpha = 1
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    if (shake.power > 0 && !reducedMotion) {
      ctx.translate((Math.random() - 0.5) * shake.power, (Math.random() - 0.5) * shake.power)
    }
    drawBackground()
    drawParticles()
    drawPaddle(p1, COLORS.p1)
    drawPaddle(p2, COLORS.p2)
    if (phase !== 'menu') drawBall()
  }

  // ===================================================================== loop
  let last = performance.now()
  let fpsFrames = 0
  let fpsTime = 0

  function frame(now) {
    // Clamp delta so a background tab or a breakpoint doesn't teleport the ball.
    const dt = Math.min(0.033, (now - last) / 1000)
    last = now

    if (phase === 'playing' || phase === 'countdown') updatePaddles(dt)
    if (phase === 'playing') updateBall(dt)
    updateParticles(dt)
    draw()

    fpsFrames++
    fpsTime += dt
    if (fpsTime >= 0.5) {
      fpsEl.textContent = `${Math.round(fpsFrames / fpsTime)} FPS`
      fpsFrames = 0
      fpsTime = 0
    }
    requestAnimationFrame(frame)
  }

  resize()
  showMenu()
  requestAnimationFrame(frame)
})()
