// Plain mutable state shared between React and the R3F/physics loop (no re-renders per frame).
export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const scene = {
  flavour: 'mango',
  theme: 'dark',
  // Incremented by the "Shake the shelf" button; the physics loop compares and kicks every can.
  shakeId: 0,
  // Incremented when a flavour is picked so a fresh wave of that flavour drops in.
  dropId: 0,
  // Pointer in world units for the can under the cursor (set by the scene).
  hovering: false,
}

export const listeners = new Set()
export function emit(type, detail) {
  listeners.forEach((fn) => fn(type, detail))
}
