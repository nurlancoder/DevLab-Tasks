import TiltCard from './TiltCard'

/** Three showcase cards that demonstrate different depth compositions. */

export function FeatureCard({ maxTilt, glare }) {
  return (
    <TiltCard className="card card--feature" maxTilt={maxTilt} glare={glare} label="Feature card">
      <div className="layer" style={{ '--depth': 60 }}>
        <span className="card__icon">⚡</span>
      </div>
      <div className="layer" style={{ '--depth': 40 }}>
        <p className="eyebrow">DevLab · Week 5</p>
        <h3 className="card__title">Interactive Design</h3>
        <p className="card__text">A card that reacts to your cursor with real 3D depth and light.</p>
      </div>
      <ul className="card__list layer" style={{ '--depth': 25 }}>
        <li>
          <span>🎯</span> Real-time pointer tracking
        </li>
        <li>
          <span>🔄</span> Spring-smoothed rotation
        </li>
        <li>
          <span>📱</span> Touch &amp; pen support
        </li>
      </ul>
      <div className="layer" style={{ '--depth': 15 }}>
        <div className="progress">
          <span style={{ width: '100%' }} />
        </div>
        <p className="card__status">Project complete</p>
      </div>
    </TiltCard>
  )
}

export function ProfileCard({ maxTilt, glare }) {
  return (
    <TiltCard className="card card--profile" maxTilt={maxTilt} glare={glare} label="Profile card">
      <div className="profile__cover layer" style={{ '--depth': 10 }} />
      <div className="profile__avatar layer" style={{ '--depth': 70 }}>
        HA
      </div>
      <div className="layer profile__body" style={{ '--depth': 40 }}>
        <h3 className="card__title">Frontend Developer</h3>
        <p className="card__text">React · Tailwind · Motion</p>
      </div>
      <div className="profile__stats layer" style={{ '--depth': 30 }}>
        <div>
          <strong>9</strong>
          <span>Projects</span>
        </div>
        <div>
          <strong>60</strong>
          <span>FPS</span>
        </div>
        <div>
          <strong>0</strong>
          <span>Deps</span>
        </div>
      </div>
      <button type="button" className="profile__cta layer" style={{ '--depth': 50 }}>
        Follow
      </button>
    </TiltCard>
  )
}

export function PassCard({ maxTilt, glare }) {
  return (
    <TiltCard className="card card--pass" maxTilt={maxTilt} glare={glare} label="Membership pass">
      <div className="pass__row layer" style={{ '--depth': 30 }}>
        <span className="pass__brand">DEVLAB</span>
        <span className="pass__chip" aria-hidden="true" />
      </div>
      <p className="pass__number layer" style={{ '--depth': 50 }}>
        4242 &nbsp;0526 &nbsp;2026 &nbsp;1977
      </p>
      <div className="pass__row layer" style={{ '--depth': 35 }}>
        <div>
          <small>Member</small>
          <span>INTERN · FRONTEND</span>
        </div>
        <div>
          <small>Valid</small>
          <span>12/27</span>
        </div>
      </div>
      <span className="pass__orb pass__orb--a" aria-hidden="true" />
      <span className="pass__orb pass__orb--b" aria-hidden="true" />
    </TiltCard>
  )
}

/** Zero-JavaScript alternative: hover tilt achieved with a 3×3 grid of hover zones. */
export function PureCSSCard() {
  return (
    <div className="css-tilt">
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`css-tilt__zone css-tilt__zone--${i + 1}`} aria-hidden="true" />
      ))}
      <div className="css-tilt__card">
        <span className="card__icon">🎨</span>
        <h3 className="card__title">Pure CSS</h3>
        <p className="card__text">No JavaScript — nine invisible hover zones drive the rotation with :has().</p>
      </div>
    </div>
  )
}
