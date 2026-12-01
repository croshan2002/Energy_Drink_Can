import { forwardRef, useImperativeHandle, useRef } from 'react'
import { FLAVOUR_BY_ID } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

// Flavour change = the new colour fills the page from the bottom like liquid in a glass.
// A fixed SVG sits behind all content (z-index 0); its path is a sloshing wave whose level
// rises from below the viewport to above it. When it is full, the page switches flavour
// (body colour = wipe colour, so the hand-off is invisible) and the SVG is cleared.
const DURATION = 1000
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const LiquidWipe = forwardRef(function LiquidWipe({ onFilled }, ref) {
  const svg = useRef()
  const fill = useRef()
  const crest = useRef()
  const run = useRef(null)

  const finish = () => {
    const r = run.current
    if (!r) return
    cancelAnimationFrame(r.raf)
    run.current = null
    onFilled(r.to)
    if (fill.current) fill.current.setAttribute('d', '')
    if (crest.current) crest.current.setAttribute('d', '')
  }

  useImperativeHandle(ref, () => ({
    pour(to, theme) {
      // Interrupted mid-pour: land the one in flight first, then pour the new one.
      if (run.current) finish()
      if (prefersReducedMotion) {
        onFilled(to)
        return
      }
      const f = FLAVOUR_BY_ID[to]
      fill.current.setAttribute('fill', theme === 'dark' ? f.deep : f.bg)
      crest.current.setAttribute('stroke', theme === 'dark' ? f.glow : f.ink)
      const start = performance.now()
      const step = (now) => {
        const W = window.innerWidth
        const H = window.innerHeight
        svg.current.setAttribute('viewBox', `0 0 ${W} ${H}`)
        const p = Math.min(1, (now - start) / DURATION)
        const e = easeInOut(p)
        const level = H + 60 - e * (H + 160)
        const amp = 10 + 34 * Math.sin(Math.PI * p) // sloshes most mid-pour
        const ph = now / 160
        let d = `M0 ${H + 80} L`
        let c = 'M'
        const n = 32
        for (let i = 0; i <= n; i++) {
          const x = (i / n) * W
          const y = level + amp * Math.sin(x / 140 + ph) + amp * 0.45 * Math.sin(x / 61 - ph * 1.4)
          d += `${i ? 'L' : ''}${x.toFixed(1)} ${y.toFixed(1)} `
          c += `${i ? 'L' : ''}${x.toFixed(1)} ${y.toFixed(1)} `
        }
        d += `L${W} ${H + 80} Z`
        fill.current.setAttribute('d', d)
        crest.current.setAttribute('d', c)
        if (p < 1) run.current.raf = requestAnimationFrame(step)
        else finish()
      }
      run.current = { to, raf: requestAnimationFrame(step) }
    },
  }))

  return (
    <svg ref={svg} className="wipe" aria-hidden="true" preserveAspectRatio="none">
      <path ref={fill} />
      <path ref={crest} fill="none" strokeWidth="3" />
    </svg>
  )
})

export default LiquidWipe
