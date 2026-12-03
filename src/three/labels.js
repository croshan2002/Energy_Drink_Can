import * as THREE from 'three'
import { FLAVOURS, PRODUCT } from '../lib/content'
import { PRINT_TOP } from './can'

// The printed artwork wrapped round the can wall, one per flavour.
// Canvas x = round the can (centre = front), canvas y = down the can, scaled to millimetres so
// the art lines up with the real can's shape (neck, straight wall, bottom taper).
// Each flavour gets two textures: colour, and a packed roughness (G) / metalness (B) map so the
// unprinted bits read as bare aluminium and the ink reads as varnished print.
const cache = {}
const W = 1536
const PX = W / (2 * Math.PI * 26.5) // px per mm round the can
const H = Math.round(PRINT_TOP * PX)
const y = (mm) => (1 - mm / PRINT_TOP) * H // canvas y for a height on the can (mm from the bottom)

const DISPLAY = '"Unbounded Variable", "Arial Black", sans-serif'
const BRAND = '"Racing Sans One", "Arial Black", sans-serif' // the wordmark face
const TEXT = '"Manrope Variable", Arial, sans-serif'

const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()

// The lightning bolt from the logo, centred on (cx, cy), r = half its height.
const BOLT = new Path2D('M36 3L11 37h17l-5 24 30-36H35z')
function bolt(g, cx, cy, r, fill) {
  g.save()
  g.translate(cx, cy)
  g.scale(r / 29, r / 29)
  g.translate(-32, -32)
  g.fillStyle = fill
  g.fill(BOLT)
  g.restore()
}

function spark(g, cx, cy, r, fill) {
  g.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2
    const k = i % 2 ? r * 0.38 : i % 4 ? r * 0.72 : r
    g.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k)
  }
  g.closePath()
  g.fillStyle = fill
  g.fill()
}

// Text that reads bottom-to-top along the can, fitted to a length.
function upText(g, text, cx, cy, font, maxLen, fill, spacing = 0) {
  g.save()
  g.translate(cx, cy)
  g.rotate(-Math.PI / 2)
  g.font = font
  g.letterSpacing = `${spacing}px`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const k = Math.min(1, maxLen / g.measureText(text).width)
  g.scale(k, 1)
  g.fillStyle = fill
  g.fillText(text, 0, 0)
  g.restore()
}

function barcode(g, x, top, w, h, ink) {
  g.fillStyle = '#ffffff'
  g.fillRect(x - 8, top - 8, w + 16, h + 34)
  g.fillStyle = ink
  let px = x
  let seed = 7
  while (px < x + w) {
    seed = (seed * 16807) % 2147483647
    const bw = 1.5 + (seed % 4) * 1.6
    if ((seed >> 3) % 3) g.fillRect(px, top, bw, h)
    px += bw + 1.6 + ((seed >> 5) % 3)
  }
  g.font = `600 15px ${TEXT}`
  g.textAlign = 'center'
  g.fillText('8 901234 567892', x + w / 2, top + h + 18)
}

function draw(f) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const o = document.createElement('canvas') // roughness (G) + metalness (B)
  o.width = W
  o.height = H
  const m = o.getContext('2d')
  const INK = 'rgb(0,92,30)' // varnished ink: rough 0.36, metal 0.12
  const BARE = 'rgb(0,40,255)' // aluminium: rough 0.16, metal 1
  const FOIL = 'rgb(0,52,230)' // metallic ink accents

  const dark = f.band
  const light = mix(f.can, '#ffffff', 0.08)
  const deep = mix(f.can, '#000000', 0.32)

  // Ground: a soft vertical gradient with a hot spot at the front.
  const bg = g.createLinearGradient(0, y(PRINT_TOP), 0, y(0))
  bg.addColorStop(0, deep)
  bg.addColorStop(0.18, f.can)
  bg.addColorStop(0.55, light)
  bg.addColorStop(1, deep)
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const hot = g.createRadialGradient(W * 0.5, y(70), 10, W * 0.5, y(70), W * 0.32)
  hot.addColorStop(0, 'rgba(255,255,255,0.12)')
  hot.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = hot
  g.fillRect(0, 0, W, H)
  m.fillStyle = INK
  m.fillRect(0, 0, W, H)

  // A big diagonal swoosh wrapping from the front round to the back.
  g.save()
  g.beginPath()
  g.moveTo(W * 0.62, y(119))
  g.bezierCurveTo(W * 0.78, y(90), W * 0.86, y(40), W * 1.0, y(12))
  g.lineTo(W * 1.0, y(54))
  g.bezierCurveTo(W * 0.9, y(80), W * 0.8, y(108), W * 0.72, y(119))
  g.closePath()
  g.fillStyle = dark
  g.globalAlpha = 0.9
  g.fill()
  g.restore()
  // and a thin foil line along its edge
  g.beginPath()
  g.moveTo(W * 0.6, y(119))
  g.bezierCurveTo(W * 0.76, y(90), W * 0.84, y(40), W * 0.98, y(12))
  g.lineWidth = 5
  g.strokeStyle = '#e8e8ea'
  g.stroke()
  m.beginPath()
  m.moveTo(W * 0.6, y(119))
  m.bezierCurveTo(W * 0.76, y(90), W * 0.84, y(40), W * 0.98, y(12))
  m.lineWidth = 6
  m.strokeStyle = FOIL
  m.stroke()

  // Front: the wordmark up the can, the flavour beside it.
  // Wordmark: racing italic, with a foil drop shadow offset behind it.
  upText(g, 'BIJLI', W * 0.455 + 9, y(64) + 9, `290px ${BRAND}`, y(17) - y(104), '#e9e9ec', 6)
  upText(m, 'BIJLI', W * 0.455 + 9, y(64) + 9, `290px ${BRAND}`, y(17) - y(104), FOIL, 6)
  upText(g, 'BIJLI', W * 0.455, y(64), `290px ${BRAND}`, y(17) - y(104), dark, 6)
  upText(g, f.name.toUpperCase(), W * 0.575, y(64), `700 40px ${DISPLAY}`, y(26) - y(102), dark, 2)
  // "ENERGY" capsule
  g.save()
  g.translate(W * 0.36, y(86))
  g.rotate(-Math.PI / 2)
  g.fillStyle = dark
  g.beginPath()
  g.roundRect(-92, -21, 184, 42, 21)
  g.fill()
  g.fillStyle = f.can
  g.font = `800 24px ${TEXT}`
  g.letterSpacing = '6px'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('ENERGY', 3, 1)
  g.restore()
  // Foil spark at the top of the front.
  bolt(g, W * 0.5, y(110), 40, '#ececee')
  bolt(m, W * 0.5, y(110), 40, FOIL)
  // Caffeine callout low on the front.
  g.save()
  g.fillStyle = dark
  g.font = `800 22px ${TEXT}`
  g.textAlign = 'center'
  g.letterSpacing = '3px'
  g.fillText(`${PRODUCT.caffeineMg} MG CAFFEINE`, W * 0.5, y(19))
  g.restore()

  // Back panel: small horizontal print, like a real can.
  const bx = W * 0.04
  g.fillStyle = dark
  g.font = `34px ${BRAND}`
  g.textAlign = 'left'
  g.fillText('BIJLI', bx, y(102))
  g.font = `600 16px ${TEXT}`
  const lines = [
    'Carbonated energy drink',
    `${f.name} flavour`,
    `Energy ${f.kcal} kcal per can`,
    `Sugars ${f.sugarG} g per can`,
    `Caffeine ${PRODUCT.caffeineMg} mg per can`,
    'Not for children or pregnant',
    'or lactating women. Max 2 a day.',
    'Made in India · Coimbatore',
  ]
  lines.forEach((l, i) => g.fillText(l, bx, y(95) + i * 22))
  // veg mark
  g.strokeStyle = '#138a36'
  g.lineWidth = 3
  g.fillStyle = '#ffffff'
  g.fillRect(bx, y(54), 26, 26)
  g.strokeRect(bx, y(54), 26, 26)
  g.fillStyle = '#138a36'
  g.beginPath()
  g.arc(bx + 13, y(54) + 13, 7, 0, Math.PI * 2)
  g.fill()
  barcode(g, bx + 44, y(56), 150, 64, '#111111')

  // Volume on the band side, readable when the can lies down.
  g.fillStyle = dark
  g.font = `900 30px ${DISPLAY}`
  g.textAlign = 'left'
  g.fillText(`${PRODUCT.volumeMl} ML`, bx, y(22))

  // Neck: a solid band of the dark colour, with a foil ring under it.
  g.fillStyle = dark
  g.fillRect(0, 0, W, y(120.5))
  g.fillStyle = '#e6e6e8'
  g.fillRect(0, y(120.5), W, y(119.6) - y(120.5))
  m.fillStyle = FOIL
  m.fillRect(0, y(120.5), W, y(119.6) - y(120.5))
  g.fillStyle = f.can
  g.font = `700 15px ${TEXT}`
  g.textAlign = 'center'
  g.letterSpacing = '8px'
  for (let i = 0; i < 4; i++) g.fillText('BIJLI ENERGY', W * (0.125 + i * 0.25), y(124))
  g.letterSpacing = '0px'

  // Bare aluminium: the top edge of the neck and the bottom taper.
  g.fillStyle = '#d4d6da'
  g.fillRect(0, 0, W, y(131.2))
  g.fillRect(0, y(11), W, H - y(11))
  m.fillStyle = BARE
  m.fillRect(0, 0, W, y(131.2))
  m.fillRect(0, y(11), W, H - y(11))
  // and a foil ring where the print ends at the bottom
  g.fillStyle = dark
  g.fillRect(0, y(12.6), W, y(11) - y(12.6))

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const orm = new THREE.CanvasTexture(o)
  return { map, orm }
}

export async function loadLabels() {
  try {
    await Promise.all([
      document.fonts.load(`900 150px ${DISPLAY}`),
      document.fonts.load(`190px ${BRAND}`),
      document.fonts.load(`700 30px ${TEXT}`),
    ])
  } catch {
    /* fall back to system fonts */
  }
  FLAVOURS.forEach((f) => {
    if (!cache[f.id]) cache[f.id] = draw(f)
  })
  return cache
}
