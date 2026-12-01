const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Accepts international formats: +994 50 123 45 67, (050) 123-45-67, 0501234567 …
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/

export const EMPTY_PATIENT = { firstName: '', lastName: '', email: '', phone: '', notes: '' }

export function validatePatient(values) {
  const errors = {}
  if (values.firstName.trim().length < 2) errors.firstName = 'Please enter your first name.'
  if (values.lastName.trim().length < 2) errors.lastName = 'Please enter your last name.'
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid e-mail address.'
  if (!PHONE_RE.test(values.phone.trim()) || values.phone.replace(/\D/g, '').length < 7)
    errors.phone = 'Enter a valid phone number.'
  if (values.notes.length > 300) errors.notes = 'Notes must be 300 characters or fewer.'
  return errors
}
