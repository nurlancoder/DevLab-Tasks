/**
 * Tiny synthesizer built on the Web Audio API — no audio files needed.
 * The AudioContext is created lazily on the first user gesture (browser autoplay policy).
 */
const Sound = (() => {
  let ctx = null
  let enabled = true

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }

  function tone(freq, duration = 0.08, type = 'sine', volume = 0.12, slideTo = null) {
    if (!enabled) return
    const ac = ensure()
    if (!ac) return
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    const t = ac.currentTime
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(gain).connect(ac.destination)
    osc.start(t)
    osc.stop(t + duration + 0.02)
  }

  return {
    unlock: ensure,
    get enabled() {
      return enabled
    },
    set enabled(v) {
      enabled = v
    },
    paddle: (pitch = 1) => tone(520 * pitch, 0.09, 'square', 0.08, 780 * pitch),
    wall: () => tone(330, 0.06, 'triangle', 0.1),
    score: () => {
      tone(392, 0.12, 'sawtooth', 0.06)
      setTimeout(() => tone(262, 0.25, 'sawtooth', 0.06), 110)
    },
    count: (last = false) => tone(last ? 880 : 440, last ? 0.25 : 0.1, 'sine', 0.12),
    win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 130)),
  }
})()
