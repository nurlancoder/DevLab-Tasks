import { useMemo, useState } from 'react'
import {
  WEEKDAYS,
  buildMonthGrid,
  fromKey,
  getSlots,
  isBookableDay,
  isSameDay,
  longDate,
  monthLabel,
  startOfDay,
  toKey,
} from '../utils/date'
import { SCHEDULE } from '../data/clinic'
import { ChevronLeft, ChevronRight } from './Icons'
import StepLayout from './StepLayout'

export default function DateTimeStep({ staffId, service, dateKey, time, onSelectDate, onSelectTime, onBack, onNext }) {
  const today = startOfDay(new Date())
  const selectedDate = dateKey ? fromKey(dateKey) : null
  const initial = selectedDate ?? today
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() })

  const cells = useMemo(() => buildMonthGrid(view.year, view.month), [view])
  // Cheap to compute (≤ 18 slots), so no memoisation needed.
  const slots = selectedDate ? getSlots(selectedDate, staffId, service.duration) : []

  const lastBookable = new Date(today)
  lastBookable.setDate(lastBookable.getDate() + SCHEDULE.bookingWindowDays)
  const canPrev = view.year > today.getFullYear() || view.month > today.getMonth()
  const canNext = new Date(view.year, view.month + 1, 1) <= lastBookable

  const shiftMonth = (delta) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const periods = ['Morning', 'Afternoon', 'Evening']
  const availableCount = slots.filter((s) => s.available).length

  return (
    <StepLayout
      title="Pick a date & time"
      subtitle={`Open Mon–Sat, ${SCHEDULE.openHour}:00 – ${SCHEDULE.closeHour}:00. Lunch break 13:00 – 14:00.`}
      onBack={onBack}
      onNext={onNext}
      nextDisabled={!dateKey || time == null}
    >
      <div className="datetime">
        <div className="calendar">
          <div className="calendar__header">
            <button type="button" className="icon-btn" onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month">
              <ChevronLeft width={18} height={18} />
            </button>
            <strong aria-live="polite">{monthLabel(view.year, view.month)}</strong>
            <button type="button" className="icon-btn" onClick={() => shiftMonth(1)} disabled={!canNext} aria-label="Next month">
              <ChevronRight width={18} height={18} />
            </button>
          </div>

          <div className="calendar__grid" role="grid">
            {WEEKDAYS.map((d) => (
              <span key={d} className="calendar__weekday" role="columnheader">
                {d}
              </span>
            ))}
            {cells.map((date, i) => {
              if (!date) return <span key={`blank-${i}`} />
              const bookable = isBookableDay(date, today)
              const isSelected = selectedDate && isSameDay(date, selectedDate)
              const isToday = isSameDay(date, today)
              return (
                <button
                  key={toKey(date)}
                  type="button"
                  role="gridcell"
                  disabled={!bookable}
                  aria-selected={Boolean(isSelected)}
                  aria-label={longDate(date)}
                  className={`calendar__day${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`}
                  onClick={() => onSelectDate(toKey(date))}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
        </div>

        <div className="slots">
          {!selectedDate ? (
            <div className="slots__empty">Select a day to see available times.</div>
          ) : (
            <>
              <div className="slots__header">
                <strong>{longDate(selectedDate)}</strong>
                <span className="muted">
                  {availableCount} {availableCount === 1 ? 'slot' : 'slots'} available
                </span>
              </div>
              {availableCount === 0 ? (
                <div className="slots__empty">Fully booked — please choose another day.</div>
              ) : (
                periods.map((period) => {
                  const group = slots.filter((s) => s.period === period)
                  if (!group.some((s) => s.available)) return null
                  return (
                    <div key={period} className="slots__group">
                      <span className="slots__label">{period}</span>
                      <div className="slots__grid">
                        {group.map((slot) => (
                          <button
                            key={slot.start}
                            type="button"
                            disabled={!slot.available}
                            className={`slot${time === slot.start ? ' is-selected' : ''}`}
                            aria-pressed={time === slot.start}
                            onClick={() => onSelectTime(slot.start)}
                          >
                            {slot.label.split(' – ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })
              )}
            </>
          )}
        </div>
      </div>
    </StepLayout>
  )
}
