import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FLAVOURS, PRODUCT } from '../lib/content'
import { scene } from '../lib/store'
import { isMuted, setMuted } from '../lib/sound'
import SceneBoundary from './SceneBoundary'

const Scene = lazy(() => import('../three/Scene'))

export default function Hero({ theme, mounted, flavour, onPick }) {
  const ref = useRef()
  const [active, setActive] = useState(true)
  const [muted, setMutedState] = useState(false)

  // Pause physics and rendering when the hero is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '80px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <section id="top" ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__canvas">
        {mounted && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <Scene theme={theme} flavour={flavour} active={active} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <div className="hero__copy">
        <p className="eyebrow glass">
          New · Made in India · {PRODUCT.caffeineMg} mg caffeine
        </p>
        <h1 id="hero-title" className="hero__title">
          PATAKA <span>Energy</span>
        </h1>
        <p className="hero__summary">{PRODUCT.summary}</p>
        <div className="hero__controls">
          <div className="picker glass" role="group" aria-label="Flavour">
            {FLAVOURS.map((f) => (
              <button
                key={f.id}
                className={`pick fl-${f.id}`}
                aria-pressed={flavour === f.id}
                onClick={() => onPick(f.id)}
              >
                <span className="pick__dot" aria-hidden="true" />
                {f.short}
              </button>
            ))}
          </div>
          <button className="btn btn--line" onClick={() => (scene.shakeId += 1)}>
            Shake the shelf
          </button>
        </div>
        <p className="hero__hint">
          Tap a can to crack it open.{' '}
          <button
            className="link"
            onClick={() => {
              setMuted(!isMuted())
              setMutedState(isMuted())
            }}
            aria-pressed={muted}
          >
            {muted ? 'Sound off' : 'Sound on'}
          </button>
        </p>
      </div>
    </section>
  )
}
