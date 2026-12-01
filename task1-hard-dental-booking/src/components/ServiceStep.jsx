import { SERVICES } from '../data/clinic'
import { formatDuration } from '../utils/date'
import { Clock } from './Icons'
import { SERVICE_ICONS } from './serviceIcons'
import StepLayout from './StepLayout'

export default function ServiceStep({ selected, onSelect, onBack, onNext }) {
  return (
    <StepLayout
      title="Select a service"
      subtitle="Prices include consultation. You pay at the clinic after your visit."
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!selected}
    >
      <div className="option-grid" role="radiogroup" aria-label="Services">
        {SERVICES.map((service) => {
          const Icon = SERVICE_ICONS[service.icon]
          const isSelected = selected === service.id
          return (
            <button
              key={service.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`option-card${isSelected ? ' is-selected' : ''}`}
              onClick={() => onSelect(service.id)}
              onDoubleClick={onNext}
            >
              <span className="service-icon">
                <Icon width={24} height={24} />
              </span>
              <span className="option-card__body">
                <strong>{service.name}</strong>
                <span className="muted">{service.description}</span>
                <span className="meta">
                  <span>
                    <Clock width={14} height={14} /> {formatDuration(service.duration)}
                  </span>
                </span>
              </span>
              <span className="price">${service.price}</span>
            </button>
          )
        })}
      </div>
    </StepLayout>
  )
}
