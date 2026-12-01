import * as THREE from 'three'
import { FLAVOURS } from '../lib/content'

// One CanvasTexture per flavour, wrapped around the can body.
// Canvas x = around the can (u), canvas y = down the can (v flipped).
const cache = {}

function starburst(g, cx, cy, r1, r2, n, fill) {
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? r2 : r1
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  g.closePath()
  g.fillStyle = fill
  g.fill()
}

function draw(f) {
  const W = 1024
  const H = 620
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.fillStyle = f.can
  g.fillRect(0, 0, W, H)

  // Two-tone label so a can reads on any page colour: flavour colour on the front,
  // a dark (or light, for Kala Khatta) band round the back with the flavour name.
  g.fillStyle = f.band
  g.fillRect(W * 0.66, 0, W * 0.34, H)
  g.fillRect(W * 0.6, 0, W * 0.025, H)

  // Wordmark runs up the front of the can (centre of the texture = front).
  g.save()
  g.translate(W * 0.33, H * 0.5)
  g.rotate(-Math.PI / 2)
  g.fillStyle = f.band
  g.font = '118px "Dela Gothic One", Impact, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('PATAKA', 0, 4)
  g.restore()

  starburst(g, W * 0.12, H * 0.16, 46, 22, 9, f.band)

  // Flavour name and volume on the band.
  g.save()
  g.translate(W * 0.83, H * 0.5)
  g.rotate(-Math.PI / 2)
  g.fillStyle = f.can
  g.font = '52px "Dela Gothic One", Impact, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const name = f.name.toUpperCase()
  const fit = Math.min(1, (H * 0.9) / g.measureText(name).width)
  g.save()
  g.scale(fit, 1)
  g.fillText(name, 0, -18)
  g.restore()
  g.font = '600 26px "Familjen Grotesk Variable", Arial, sans-serif'
  g.fillText('ENERGY DRINK  250 ML  72 MG CAFFEINE', 0, 42)
  g.restore()

  // Top and bottom rims of the printed label.
  g.fillStyle = f.band
  g.fillRect(0, 0, W, 10)
  g.fillRect(0, H - 10, W, 10)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export async function loadLabels() {
  try {
    await Promise.all([
      document.fonts.load('170px "Dela Gothic One"'),
      document.fonts.load('600 30px "Familjen Grotesk Variable"'),
    ])
  } catch {
    /* fall back to system fonts */
  }
  FLAVOURS.forEach((f) => {
    if (!cache[f.id]) cache[f.id] = draw(f)
  })
  return cache
}
