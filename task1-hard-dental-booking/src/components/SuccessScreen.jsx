import { useEffect, useRef } from 'react'
import { formatTime, fromKey, longDate } from '../utils/date'
import { Check } from './Icons'

export default function SuccessScreen({ booking, onRestart }) {
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus(), [])

  const { reference, doctor, service, dateKey, time, patient } = booking
  return (
    <section className="success">
      <div className="success__badge">
        <Check width={36} height={36} />
      </div>
      <h2 ref={headingRef} tabIndex={-1}>
        You’re all set, {patient.firstName}!
      </h2>
      <p className="muted">
        A confirmation has been sent to <strong>{patient.email}</strong>.
      </p>

      <dl className="ticket">
        <div>
          <dt>Reference</dt>
          <dd className="mono">{reference}</dd>
        </div>
        <div>
          <dt>Specialist</dt>
          <dd>{doctor.name}</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{service.name}</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>
            {longDate(fromKey(dateKey))}, {formatTime(time)}
          </dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>${service.price.toFixed(2)}</dd>
        </div>
      </dl>

      <button type="button" className="btn btn--primary" onClick={onRestart}>
        Book another appointment
      </button>
    </section>
  )
}
