/**
 * Tiny dependency-free confetti burst (~60 lines) — replaces the external CDN library.
 * Usage: Confetti.burst()
 */
const Confetti = (() => {
  const canvas = document.getElementById('confetti')
  const ctx = canvas.getContext('2d')
  const COLORS = ['#a78bfa', '#f472b6', '#38bdf8', '#facc15', '#34d399', '#fb923c']
  let particles = []
  let frame = 0

  function resize() {
    const dpr = window.devicePixelRatio || 1
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function spawn(count) {
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0
      particles.push({
        x: fromLeft ? 0 : innerWidth,
        y: innerHeight * 0.7,
        vx: (fromLeft ? 1 : -1) * (6 + Math.random() * 10),
        vy: -(10 + Math.random() * 12),
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.3,
        color: COLORS[i % COLORS.length],
        life: 0,
      })
    }
  }

  function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    particles = particles.filter((p) => p.y < innerHeight + 40 && p.life < 400)
    for (const p of particles) {
      p.vy += 0.35
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.rotation += p.spin
      p.life++
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.restore()
    }
    frame = particles.length ? requestAnimationFrame(tick) : 0
  }

  window.addEventListener('resize', resize)
  resize()

  return {
    burst(count = 160) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      spawn(count)
      if (!frame) frame = requestAnimationFrame(tick)
    },
  }
})()
