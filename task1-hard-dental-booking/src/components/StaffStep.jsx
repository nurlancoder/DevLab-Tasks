import { STAFF } from '../data/clinic'
import { Star } from './Icons'
import StepLayout from './StepLayout'

export function DoctorAvatar({ doctor, size = 56 }) {
  const initials = doctor.name
    .replace('Dr. ', '')
    .split(' ')
    .map((p) => p[0])
    .join('')
  return (
    <span className="doctor-avatar" style={{ '--hue': doctor.hue, '--size': `${size}px` }} aria-hidden="true">
      {initials}
    </span>
  )
}

export default function StaffStep({ selected, onSelect, onNext }) {
  return (
    <StepLayout
      title="Choose a specialist"
      subtitle="All of our dentists are certified and highly rated by patients."
      onNext={onNext}
      nextDisabled={!selected}
    >
      <div className="option-grid" role="radiogroup" aria-label="Specialists">
        {STAFF.map((doctor) => {
          const isSelected = selected === doctor.id
          return (
            <button
              key={doctor.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`option-card${isSelected ? ' is-selected' : ''}`}
              onClick={() => onSelect(doctor.id)}
              onDoubleClick={onNext}
            >
              <DoctorAvatar doctor={doctor} />
              <span className="option-card__body">
                <strong>{doctor.name}</strong>
                <span className="muted">{doctor.role}</span>
                <span className="meta">
                  <span className="rating">
                    <Star width={14} height={14} /> {doctor.rating.toFixed(1)}
                  </span>
                  <span>{doctor.experience} yrs experience</span>
                </span>
              </span>
              <span className="radio" aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </StepLayout>
  )
}
