import { formatTime, formatDuration, fromKey, longDate } from '../utils/date'
import { Calendar, Clock, User } from './Icons'
import { SERVICE_ICONS } from './serviceIcons'

/** Live booking summary shown beside the wizard. */
export default function Summary({ doctor, service, dateKey, time }) {
  const ServiceIcon = service ? SERVICE_ICONS[service.icon] : null
  const rows = [
    { icon: <User width={18} height={18} />, label: 'Specialist', value: doctor?.name },
    {
      icon: ServiceIcon ? <ServiceIcon width={18} height={18} /> : <Clock width={18} height={18} />,
      label: 'Service',
      value: service && `${service.name} · ${formatDuration(service.duration)}`,
    },
    { icon: <Calendar width={18} height={18} />, label: 'Date', value: dateKey && longDate(fromKey(dateKey)) },
    {
      icon: <Clock width={18} height={18} />,
      label: 'Time',
      value: time != null && service && `${formatTime(time)} – ${formatTime(time + service.duration)}`,
    },
  ]

  return (
    <aside className="summary" aria-label="Booking summary">
      <h3>Booking summary</h3>
      <ul>
        {rows.map((row) => (
          <li key={row.label} className={row.value ? 'is-filled' : ''}>
            <span className="summary__icon">{row.icon}</span>
            <span>
              <small>{row.label}</small>
              <span>{row.value || 'Not selected'}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="summary__total">
        <span>Total</span>
        <strong>{service ? `$${service.price.toFixed(2)}` : '—'}</strong>
      </div>
    </aside>
  )
}
