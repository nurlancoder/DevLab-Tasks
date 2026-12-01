import { useEffect, useRef } from 'react'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const lerp = (a, b, t) => a + (b - a) * t

/**
 * Physically-smoothed 3D tilt.
 *
 * Writes CSS custom properties straight to the element on every animation frame
 * instead of going through React state, so the effect stays at 60fps without
 * re-rendering the component tree.
 *
 *  --rx / --ry  rotation in degrees
 *  --mx / --my  pointer position inside the card (0–100%)
 *  --active     0 → 1 while hovered (used for glare & lift)
 */
export function useTilt({ maxTilt = 15, smoothing = 0.12, disabled = false } = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const target = { rx: 0, ry: 0, mx: 50, my: 50, active: 0 }
    const current = { ...target }
    let frame = 0
    let rect = null

    const write = () => {
      el.style.setProperty('--rx', `${current.rx.toFixed(2)}deg`)
      el.style.setProperty('--ry', `${current.ry.toFixed(2)}deg`)
      el.style.setProperty('--mx', `${current.mx.toFixed(2)}%`)
      el.style.setProperty('--my', `${current.my.toFixed(2)}%`)
      el.style.setProperty('--active', current.active.toFixed(3))
    }

    const tick = () => {
      let moving = false
      for (const key of Object.keys(target)) {
        current[key] = lerp(current[key], target[key], smoothing)
        if (Math.abs(current[key] - target[key]) > 0.01) moving = true
        else current[key] = target[key]
      }
      write()
      frame = moving ? requestAnimationFrame(tick) : 0
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const onEnter = () => {
      rect = el.getBoundingClientRect()
      target.active = 1
      start()
    }

    const onMove = (event) => {
      if (disabled || reduceMotion) return
      rect ??= el.getBoundingClientRect()
      const px = clamp((event.clientX - rect.left) / rect.width, 0, 1)
      const py = clamp((event.clientY - rect.top) / rect.height, 0, 1)
      target.ry = (px - 0.5) * 2 * maxTilt
      target.rx = -(py - 0.5) * 2 * maxTilt
      target.mx = px * 100
      target.my = py * 100
      start()
    }

    const onLeave = () => {
      rect = null
      Object.assign(target, { rx: 0, ry: 0, mx: 50, my: 50, active: 0 })
      start()
    }

    const onResize = () => {
      rect = null
    }

    write()
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointercancel', onLeave)
    window.addEventListener('scroll', onResize, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointercancel', onLeave)
      window.removeEventListener('scroll', onResize)
      window.removeEventListener('resize', onResize)
    }
  }, [maxTilt, smoothing, disabled])

  return ref
}
