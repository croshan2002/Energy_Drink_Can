import * as THREE from 'three'

// A 250 ml slim can, modelled from real dimensions in millimetres (53 mm wide, 134.7 mm tall):
// domed base, necked-in bottom, straight printed wall, tapered shoulder, double-seamed lip,
// countersunk lid with a score line, a rivet and a pull tab. One mm = MM world units.
export const MM = 0.0105
const TOP = 134.7
const MID = TOP / 2 // models are centred on the can's middle

export const R = 26.5 * MM // wall radius
export const HALF = MID * MM // collider half height
const SEG = 72

const pts = (list) => list.map(([r, y]) => new THREE.Vector2(r * MM, (y - MID) * MM))

// Smooth a coarse profile with a centripetal Catmull-Rom spline, keeping its end points.
function smooth(list, n) {
  const curve = new THREE.CatmullRomCurve3(
    list.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    false,
    'centripetal'
  )
  return curve.getPoints(n).map((p) => [p.x, p.y])
}

// Printed aluminium wall: from the base's standing ring up to the seam. The texture's v runs by
// height (0 at the bottom, 1 where the seam starts), so the artwork is not stretched on the tapers.
export const PRINT_TOP = 132
const wallProfile = [
  ...smooth(
    [
      [20.5, 0],
      [21.7, 0.7],
      [23.4, 2.6],
      [25.2, 5.8],
      [26.2, 8.8],
      [26.5, 11.5],
    ],
    14
  ),
  ...smooth(
    [
      [26.5, 119.5],
      [26.3, 121.8],
      [25.4, 124.8],
      [24.0, 128.0],
      [23.0, 130.4],
      [22.5, PRINT_TOP],
    ],
    16
  ),
]

function lathe(profile, remapV) {
  const g = new THREE.LatheGeometry(pts(profile), SEG, Math.PI) // u = 0.5 faces the camera (+z)
  if (remapV) {
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) / MM + MID) / PRINT_TOP)
  }
  g.computeVertexNormals()
  return g
}

export const wallGeo = lathe(wallProfile, true)

// Double seam (the rolled lip) and the countersink wall down to the lid panel.
export const seamGeo = lathe(
  smooth(
    [
      [22.5, 132.0],
      [22.9, 132.8],
      [23.15, 133.7],
      [22.9, 134.45],
      [22.3, 134.7],
      [21.7, 134.4],
      [21.45, 133.5],
      [21.2, 131.6],
      [20.7, 130.5],
      [20.2, 130.3],
      [19.85, 130.7],
      [19.7, 131.2],
    ],
    40
  )
)

// Lid panel with a stiffening bead near its edge.
export const LID_Y = (131.2 - MID) * MM
export const lidGeo = lathe(
  smooth(
    [
      [19.7, 131.2],
      [18.9, 131.25],
      [18.4, 131.7],
      [17.9, 131.25],
      [17.0, 131.2],
      [0.0, 131.35],
    ],
    24
  )
)

// Domed base: the dome pushes up inside the standing ring.
export const baseGeo = lathe(
  smooth(
    [
      [0, 9.2],
      [8, 8.6],
      [14, 6.4],
      [17.8, 3.4],
      [19.6, 1.0],
      [20.5, 0],
    ],
    20
  )
)

// Pull tab: a rounded plate with a finger hole, pivoting on the rivet at the lid's centre.
export const tabGeo = (() => {
  const s = new THREE.Shape()
  const L0 = -5.5 // behind the rivet (pushes the score open)
  const L1 = 14 // finger end
  const w = 6.6
  s.moveTo(L0 + 3, -w / 2 + 1)
  s.quadraticCurveTo(L0, -w / 2 + 1, L0, 0)
  s.quadraticCurveTo(L0, w / 2 - 1, L0 + 3, w / 2 - 1)
  s.lineTo(L1 - 6, w / 2 + 0.6)
  s.quadraticCurveTo(L1, w / 2 + 0.8, L1, 0)
  s.quadraticCurveTo(L1, -w / 2 - 0.8, L1 - 6, -w / 2 - 0.6)
  s.closePath()
  const hole = new THREE.Path()
  hole.absellipse(L1 - 5, 0, 3.6, 2.5, 0, Math.PI * 2, true)
  s.holes.push(hole)
  const rivet = new THREE.Path()
  rivet.moveTo(-2.6, 1.6)
  rivet.lineTo(2.2, 1.6)
  rivet.quadraticCurveTo(3.4, 0, 2.2, -1.6)
  rivet.lineTo(-2.6, -1.6)
  rivet.quadraticCurveTo(-1.8, 0, -2.6, 1.6)
  s.holes.push(rivet)
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.35,
    bevelEnabled: true,
    bevelThickness: 0.25,
    bevelSize: 0.3,
    bevelSegments: 2,
    curveSegments: 18,
  })
  g.scale(MM, MM, MM)
  g.rotateX(-Math.PI / 2) // lie flat, extruded upwards
  return g
})()
export const rivetGeo = (() => {
  const g = new THREE.SphereGeometry(2.1 * MM, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)
  g.scale(1, 0.45, 1)
  return g
})()

// Lid artwork as a bump map: the score line of the opening, a recessed panel and embossed text.
function lidBump() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, S, S)
  const k = S / (19.7 * 2) // px per mm
  const cx = S / 2
  // Opening: a rounded teardrop in front of the rivet (towards -x in tab space).
  g.save()
  g.translate(cx, cx)
  g.beginPath()
  g.moveTo(-3.2 * k, -5.2 * k)
  g.bezierCurveTo(-9 * k, -6.4 * k, -15.4 * k, -5 * k, -15.6 * k, 0)
  g.bezierCurveTo(-15.4 * k, 5 * k, -9 * k, 6.4 * k, -3.2 * k, 5.2 * k)
  g.bezierCurveTo(-4.6 * k, 2 * k, -4.6 * k, -2 * k, -3.2 * k, -5.2 * k)
  g.closePath()
  g.fillStyle = '#8c8c8c' // the panel sits slightly raised
  g.fill()
  g.lineWidth = 0.45 * k
  g.strokeStyle = '#3a3a3a' // the score is cut in
  g.stroke()
  // A deboss ring round the rivet.
  g.beginPath()
  g.arc(0, 0, 3.4 * k, 0, Math.PI * 2)
  g.lineWidth = 0.5 * k
  g.strokeStyle = '#5a5a5a'
  g.stroke()
  // Embossed text on the far side.
  g.fillStyle = '#a8a8a8'
  g.font = `700 ${2.3 * k}px "Manrope Variable", Arial, sans-serif`
  g.textAlign = 'center'
  g.rotate(Math.PI / 2)
  g.fillText('RECYCLE ME', 0, -10.6 * k)
  g.font = `600 ${1.6 * k}px "Manrope Variable", Arial, sans-serif`
  g.fillText('PATAKA · INDIA', 0, 13.2 * k)
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  return t
}

// Fine circular brushing on the lid and base, as a roughness map.
function brushed(S = 256) {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = 'rgb(0,70,0)'
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 260; i++) {
    const r = Math.random() * S * 0.5
    const v = 40 + Math.random() * 70
    g.strokeStyle = `rgba(0,${v | 0},0,0.35)`
    g.lineWidth = 0.6 + Math.random()
    g.beginPath()
    g.arc(S / 2, S / 2, r, 0, Math.PI * 2)
    g.stroke()
  }
  return new THREE.CanvasTexture(c)
}

let shared
export function canMaterials() {
  if (shared) return shared
  const rough = brushed()
  const metal = new THREE.MeshPhysicalMaterial({
    color: '#e1e3e8',
    metalness: 1,
    roughness: 1,
    roughnessMap: rough,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
    side: THREE.DoubleSide,
  })
  const lid = metal.clone()
  lid.bumpMap = lidBump()
  lid.bumpScale = 1.6
  // Lathe faces: the lid's u runs round the can, so map the bump with planar UVs instead.
  const tab = new THREE.MeshPhysicalMaterial({
    color: '#cfd2d8',
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.4,
    side: THREE.DoubleSide,
  })
  shared = { metal, lid, tab }
  return shared
}

// Planar (top-down) UVs for the lid, so its bump artwork lands where it should.
{
  const pos = lidGeo.attributes.position
  const uv = lidGeo.attributes.uv
  const r = 19.7 * MM
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / (2 * r), 0.5 - pos.getZ(i) / (2 * r))
}

export const TAB_Y = LID_Y + 0.55 * MM
