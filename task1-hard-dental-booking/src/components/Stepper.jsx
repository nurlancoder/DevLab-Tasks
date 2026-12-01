import { STEPS } from '../data/clinic'
import { Check } from './Icons'

/** Vertical progress on desktop, compact horizontal bar on mobile. */
export default function Stepper({ current, maxReached, onNavigate }) {
  return (
    <nav className="stepper" aria-label="Booking progress">
      <ol>
        {STEPS.map((step, index) => {
          const done = index < current
          const active = index === current
          const reachable = index <= maxReached && !active
          return (
            <li key={step.id} className={`stepper__item${active ? ' is-active' : ''}${done ? ' is-done' : ''}`}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onNavigate(index)}
                aria-current={active ? 'step' : undefined}
              >
                <span className="stepper__dot">{done ? <Check width={14} height={14} /> : index + 1}</span>
                <span className="stepper__text">
                  <strong>{step.label}</strong>
                  <small>{step.hint}</small>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
