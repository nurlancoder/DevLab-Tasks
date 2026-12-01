import { useEffect, useReducer, useState } from 'react'
import Stepper from './components/Stepper'
import StaffStep from './components/StaffStep'
import ServiceStep from './components/ServiceStep'
import DateTimeStep from './components/DateTimeStep'
import DetailsStep from './components/DetailsStep'
import Summary from './components/Summary'
import SuccessScreen from './components/SuccessScreen'
import { Moon, Sun, Tooth } from './components/Icons'
import { SERVICES, STAFF } from './data/clinic'
import { EMPTY_PATIENT } from './utils/validation'

const initialState = {
  step: 0,
  maxReached: 0,
  staffId: null,
  serviceId: null,
  dateKey: null,
  time: null,
  patient: EMPTY_PATIENT,
  booking: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'go': {
      const step = action.step
      return { ...state, step, maxReached: Math.max(state.maxReached, step) }
    }
    case 'staff':
      // A different doctor has a different schedule, so clear the chosen slot.
      return state.staffId === action.id ? state : { ...state, staffId: action.id, time: null }
    case 'service':
      return state.serviceId === action.id ? state : { ...state, serviceId: action.id, time: null }
    case 'date':
      return { ...state, dateKey: action.key, time: state.dateKey === action.key ? state.time : null }
    case 'time':
      return { ...state, time: action.time }
    case 'patient':
      return { ...state, patient: action.patient }
    case 'confirm':
      return { ...state, booking: action.booking }
    case 'reset':
      return initialState
    default:
      return state
  }
}

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('devlab:theme', JSON.stringify(theme))
    } catch {
      /* storage unavailable */
    }
  }, [theme])
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))]
}

const makeReference = () => `BS-${Date.now().toString(36).toUpperCase().slice(-6)}`

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [theme, toggleTheme] = useTheme()

  const doctor = STAFF.find((d) => d.id === state.staffId) ?? null
  const service = SERVICES.find((s) => s.id === state.serviceId) ?? null
  // A step is reachable only if every previous step is still complete
  // (e.g. changing the doctor clears the time slot, locking step 4 again).
  const completed = [Boolean(state.staffId), Boolean(state.serviceId), Boolean(state.dateKey) && state.time != null]
  const firstIncomplete = completed.indexOf(false)
  const maxReachable = Math.min(state.maxReached, firstIncomplete === -1 ? 3 : firstIncomplete)

  const go = (step) => {
    dispatch({ type: 'go', step })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const confirm = () =>
    dispatch({
      type: 'confirm',
      booking: {
        reference: makeReference(),
        doctor,
        service,
        dateKey: state.dateKey,
        time: state.time,
        patient: state.patient,
      },
    })

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__logo">
            <Tooth width={22} height={22} />
          </span>
          <div>
            <strong>BrightSmile</strong>
            <small>Dental Clinic · Online booking</small>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun width={18} height={18} /> : <Moon width={18} height={18} />}
        </button>
      </header>

      <main className="shell">
        {state.booking ? (
          <SuccessScreen booking={state.booking} onRestart={() => dispatch({ type: 'reset' })} />
        ) : (
          <>
            <Stepper current={state.step} maxReached={maxReachable} onNavigate={go} />

            <div className="panel">
              {state.step === 0 && (
                <StaffStep
                  selected={state.staffId}
                  onSelect={(id) => dispatch({ type: 'staff', id })}
                  onNext={() => state.staffId && go(1)}
                />
              )}
              {state.step === 1 && (
                <ServiceStep
                  selected={state.serviceId}
                  onSelect={(id) => dispatch({ type: 'service', id })}
                  onBack={() => go(0)}
                  onNext={() => state.serviceId && go(2)}
                />
              )}
              {state.step === 2 && service && (
                <DateTimeStep
                  staffId={state.staffId}
                  service={service}
                  dateKey={state.dateKey}
                  time={state.time}
                  onSelectDate={(key) => dispatch({ type: 'date', key })}
                  onSelectTime={(time) => dispatch({ type: 'time', time })}
                  onBack={() => go(1)}
                  onNext={() => go(3)}
                />
              )}
              {state.step === 3 && (
                <DetailsStep
                  values={state.patient}
                  onChange={(patient) => dispatch({ type: 'patient', patient })}
                  onBack={() => go(2)}
                  onSubmit={confirm}
                />
              )}
            </div>

            <Summary doctor={doctor} service={service} dateKey={state.dateKey} time={state.time} />
          </>
        )}
      </main>

      <footer className="footer">DevLab · Task 1 (Hard) — Dental Booking Wizard</footer>
    </div>
  )
}
