import { useState } from 'react'
import { FeatureCard, PassCard, ProfileCard, PureCSSCard } from './components/Cards'

export default function App() {
  const [maxTilt, setMaxTilt] = useState(15)
  const [glare, setGlare] = useState(true)

  return (
    <div className="page">
      <div className="bg" aria-hidden="true">
        <span className="bg__blob bg__blob--1" />
        <span className="bg__blob bg__blob--2" />
        <span className="bg__blob bg__blob--3" />
        <span className="bg__grid" />
      </div>

      <header className="hero">
        <span className="pill">DevLab · Task 5</span>
        <h1>
          Interactive <span className="gradient">3D Cards</span>
        </h1>
        <p>
          Move your cursor (or finger) over a card. Rotation, light glare and layered parallax are driven by a tiny
          custom hook running on <code>requestAnimationFrame</code>.
        </p>
      </header>

      <section className="controls" aria-label="Effect settings">
        <label className="control">
          <span>
            Tilt intensity <output>{maxTilt}°</output>
          </span>
          <input
            type="range"
            min="0"
            max="30"
            value={maxTilt}
            onChange={(e) => setMaxTilt(Number(e.target.value))}
          />
        </label>
        <label className="switch">
          <input type="checkbox" checked={glare} onChange={(e) => setGlare(e.target.checked)} />
          <span className="switch__track" aria-hidden="true" />
          <span>Light glare</span>
        </label>
      </section>

      <main className="gallery">
        <FeatureCard maxTilt={maxTilt} glare={glare} />
        <ProfileCard maxTilt={maxTilt} glare={glare} />
        <PassCard maxTilt={maxTilt} glare={glare} />
      </main>

      <section className="extra">
        <div className="extra__text">
          <span className="pill">Extra credit</span>
          <h2>Same idea, zero JavaScript</h2>
          <p>
            A 3×3 grid of invisible hover zones sits on top of the card. CSS <code>:has()</code> detects which zone is
            hovered and applies the matching rotation — no event listeners at all.
          </p>
        </div>
        <PureCSSCard />
      </section>

      <footer className="footer">Built with React 19 + Vite · Respects “reduce motion” system setting</footer>
    </div>
  )
}
