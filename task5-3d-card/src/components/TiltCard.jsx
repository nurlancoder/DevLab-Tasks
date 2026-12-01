import { useTilt } from '../hooks/useTilt'

/**
 * Generic 3D tilt wrapper. Children can use the `.layer` class with a
 * `--depth` custom property to float above the card surface (parallax).
 */
export default function TiltCard({ children, className = '', maxTilt, glare = true, label }) {
  const ref = useTilt({ maxTilt })
  return (
    <div className="tilt-scene">
      <div ref={ref} className={`tilt ${className}`} aria-label={label} role={label ? 'group' : undefined}>
        {children}
        {glare && <span className="tilt__glare" aria-hidden="true" />}
      </div>
    </div>
  )
}
