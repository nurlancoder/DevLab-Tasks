import { useState } from 'react'
import { validatePatient } from '../utils/validation'
import StepLayout from './StepLayout'

const FIELDS = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name', half: true },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name', half: true },
  { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', placeholder: '+994 50 123 45 67', half: true },
]

export default function DetailsStep({ values, onChange, onBack, onSubmit }) {
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const errors = validatePatient(values)
  const showError = (name) => (touched[name] || submitted) && errors[name]

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length === 0) {
      onSubmit()
      return
    }
    // Move focus to the first invalid field for keyboard & screen-reader users.
    const first = [...FIELDS.map((f) => f.name), 'notes'].find((n) => errors[n])
    document.getElementById(`field-${first}`)?.focus()
  }

  return (
    <StepLayout
      title="Your details"
      subtitle="We’ll send the confirmation and a reminder to your e-mail."
      onBack={onBack}
      onNext="form"
      nextLabel="Confirm booking"
    >
      <form id="details-form" className="form" noValidate onSubmit={handleSubmit}>
        {FIELDS.map((field) => (
          <div key={field.name} className={`field${field.half ? ' field--half' : ''}${showError(field.name) ? ' has-error' : ''}`}>
            <label htmlFor={`field-${field.name}`}>
              {field.label} <span aria-hidden="true">*</span>
            </label>
            <input
              id={`field-${field.name}`}
              name={field.name}
              type={field.type ?? 'text'}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              value={values[field.name]}
              aria-invalid={Boolean(showError(field.name))}
              aria-describedby={showError(field.name) ? `error-${field.name}` : undefined}
              onChange={(e) => onChange({ ...values, [field.name]: e.target.value })}
              onBlur={() => setTouched((t) => ({ ...t, [field.name]: true }))}
            />
            {showError(field.name) && (
              <span id={`error-${field.name}`} className="field__error" role="alert">
                {errors[field.name]}
              </span>
            )}
          </div>
        ))}

        <div className={`field${showError('notes') ? ' has-error' : ''}`}>
          <label htmlFor="field-notes">
            Notes for the dentist <span className="muted">(optional)</span>
          </label>
          <textarea
            id="field-notes"
            rows={3}
            value={values.notes}
            placeholder="Allergies, sensitivity, anything we should know…"
            onChange={(e) => onChange({ ...values, notes: e.target.value })}
          />
          <span className="field__hint">{values.notes.length}/300</span>
          {showError('notes') && <span className="field__error">{errors.notes}</span>}
        </div>
      </form>
    </StepLayout>
  )
}
