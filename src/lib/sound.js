// Tiny Web Audio "pssht": filtered noise burst for opening a can. Created lazily on the first
// click (browsers block audio before a user gesture). Fails silently if audio is unavailable.
let ctx = null
let noise = null
let muted = false

export function setMuted(m) {
  muted = m
}
export function isMuted() {
  return muted
}

function ensure() {
  if (ctx) return ctx
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    const len = ctx.sampleRate * 0.6
    noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  } catch {
    ctx = null
  }
  return ctx
}

export function fizz(strength = 1) {
  if (muted) return
  const c = ensure()
  if (!c) return
  if (c.state === 'suspended') c.resume()
  const t = c.currentTime
  const src = c.createBufferSource()
  src.buffer = noise
  const bp = c.createBiquadFilter()
  bp.type = 'highpass'
  bp.frequency.setValueAtTime(2400, t)
  bp.frequency.exponentialRampToValueAtTime(5200, t + 0.35)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.32 * strength, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.08 * strength, t + 0.12)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
  src.connect(bp).connect(g).connect(c.destination)
  src.start(t)
  src.stop(t + 0.6)
  // the "tk" of the tab
  const o = c.createOscillator()
  const og = c.createGain()
  o.frequency.setValueAtTime(1800, t)
  o.frequency.exponentialRampToValueAtTime(600, t + 0.03)
  og.gain.setValueAtTime(0.18 * strength, t)
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
  o.connect(og).connect(c.destination)
  o.start(t)
  o.stop(t + 0.05)
}
