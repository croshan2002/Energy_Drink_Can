import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { FLAVOURS, FLAVOUR_BY_ID } from '../lib/content'
import { scene, prefersReducedMotion } from '../lib/store'
import { fizz } from '../lib/sound'
import { loadLabels } from './labels'
import { R, HALF, wallGeo, seamGeo, lidGeo, baseGeo, tabGeo, rivetGeo, TAB_Y, canMaterials } from './can'

const mats = () => canMaterials()

/* ---------------- splash particles ---------------- */
const MAX_DROPS = 260
const splash = {
  pos: new Float32Array(MAX_DROPS * 3),
  vel: new Float32Array(MAX_DROPS * 3),
  life: new Float32Array(MAX_DROPS),
  size: new Float32Array(MAX_DROPS),
  col: Array.from({ length: MAX_DROPS }, () => new THREE.Color()),
  next: 0,
}
function emitSplash(p, colour, n = 42) {
  for (let i = 0; i < n; i++) {
    const k = splash.next
    splash.next = (k + 1) % MAX_DROPS
    const a = Math.random() * Math.PI * 2
    const up = 3.5 + Math.random() * 5
    const out = 0.6 + Math.random() * 2.6
    splash.pos.set([p.x, p.y + 0.4, p.z], k * 3)
    splash.vel.set([Math.cos(a) * out, up, Math.sin(a) * out * 0.4], k * 3)
    splash.life[k] = 0.7 + Math.random() * 0.6
    splash.size[k] = 0.03 + Math.random() * 0.07
    splash.col[k].set(colour)
  }
}

function Splash() {
  const ref = useRef()
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const s = useMemo(() => new THREE.Vector3(), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const mesh = ref.current
    if (!mesh) return
    dt = Math.min(dt, 1 / 30)
    let colourDirty = false
    for (let i = 0; i < MAX_DROPS; i++) {
      const L = splash.life[i]
      if (L > 0) {
        splash.life[i] = L - dt
        splash.vel[i * 3 + 1] -= 16 * dt
        splash.pos[i * 3] += splash.vel[i * 3] * dt
        splash.pos[i * 3 + 1] += splash.vel[i * 3 + 1] * dt
        splash.pos[i * 3 + 2] += splash.vel[i * 3 + 2] * dt
        const k = Math.min(1, L * 2.5) * splash.size[i]
        v.set(splash.pos[i * 3], splash.pos[i * 3 + 1], splash.pos[i * 3 + 2])
        s.setScalar(k)
        mesh.setColorAt(i, splash.col[i])
        colourDirty = true
      } else {
        s.setScalar(0)
        v.set(0, -100, 0)
      }
      m.compose(v, q, s)
      mesh.setMatrixAt(i, m)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (colourDirty && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[null, null, MAX_DROPS]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial roughness={0.15} metalness={0} emissiveIntensity={0.25} />
    </instancedMesh>
  )
}

/* ---------------- one can ---------------- */
function Can({ can, labels, onGone }) {
  const body = useRef()
  const group = useRef()
  const state = useRef({ shake: 0, burst: false, kicked: 0, leaving: 0 })
  const f = FLAVOUR_BY_ID[can.flavour]
  const labelMat = useMemo(() => {
    const { map, orm } = labels[can.flavour]
    return new THREE.MeshPhysicalMaterial({
      map,
      roughnessMap: orm,
      metalnessMap: orm,
      roughness: 1,
      metalness: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    })
  }, [labels, can.flavour])
  const { metal, lid, tab } = mats()
  const tabTurn = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((_, dt) => {
    const s = state.current
    const rb = body.current
    if (!rb) return
    // Shelf shake: one kick per shake id.
    if (s.kicked !== scene.shakeId) {
      s.kicked = scene.shakeId
      rb.wakeUp()
      rb.applyImpulse({ x: (Math.random() - 0.5) * 1.4, y: 2.2 + Math.random() * 2.2, z: 0 }, true)
      rb.applyTorqueImpulse({ x: 0, y: 0, z: (Math.random() - 0.5) * 0.25 }, true)
    }
    // Shaking before the burst: quick alternating torques, the can rattles in place.
    if (s.shake > 0) {
      s.shake -= dt
      const dir = Math.sin(s.shake * 70) > 0 ? 1 : -1
      rb.applyTorqueImpulse({ x: 0, y: 0, z: dir * 0.028 }, true)
      rb.applyImpulse({ x: dir * 0.05, y: 0.06, z: 0 }, true)
      if (s.shake <= 0 && !s.burst) {
        s.burst = true
        const p = rb.translation()
        emitSplash(p, scene.theme === 'dark' ? f.glow : f.can)
        fizz(1)
        rb.applyImpulse({ x: (Math.random() - 0.5) * 2, y: 6.5 + Math.random() * 2, z: 0 }, true)
        rb.applyTorqueImpulse({ x: 0, y: 0, z: (Math.random() - 0.5) * 0.6 }, true)
        setTimeout(() => (state.current.burst = false), 400)
      }
    }
    // Leaving (oldest cans when there are too many): shrink out, then unmount.
    if (can.leaving && group.current) {
      s.leaving = Math.min(1, s.leaving + dt * 5)
      group.current.scale.setScalar(1 - s.leaving * 0.98)
      if (s.leaving >= 1) onGone(can.id)
    }
  })

  const hit = (e) => {
    e.stopPropagation()
    if (state.current.shake > 0 || state.current.burst) return
    state.current.shake = prefersReducedMotion ? 0.001 : 0.32
  }

  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={can.pos}
      rotation={can.rot}
      restitution={0.25}
      friction={0.7}
      linearDamping={0.15}
      angularDamping={0.4}
      enabledTranslations={[true, true, false]}
      enabledRotations={[false, false, true]}
    >
      <CylinderCollider args={[HALF, R]} />
      <group
        ref={group}
        onClick={hit}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <mesh geometry={wallGeo} material={labelMat} castShadow />
        <mesh geometry={seamGeo} material={metal} />
        <mesh geometry={lidGeo} material={lid} rotation={[0, tabTurn, 0]} />
        <mesh geometry={baseGeo} material={metal} />
        <group position={[0, TAB_Y, 0]} rotation={[0, tabTurn, 0]}>
          <mesh geometry={tabGeo} material={tab} />
          <mesh geometry={rivetGeo} material={tab} position={[0, 0.004, 0]} />
        </group>
      </group>
    </RigidBody>
  )
}

/* ---------------- the box the cans live in ---------------- */
function Walls() {
  const { viewport } = useThree()
  const w = viewport.width
  const h = viewport.height
  const t = 1
  return (
    <RigidBody type="fixed" colliders={false} key={`${w.toFixed(2)}x${h.toFixed(2)}`}>
      <CuboidCollider args={[w, t, 2]} position={[0, -h / 2 - t + 0.06, 0]} friction={0.9} />
      <CuboidCollider args={[t, h * 3, 2]} position={[-w / 2 - t, h, 0]} />
      <CuboidCollider args={[t, h * 3, 2]} position={[w / 2 + t, h, 0]} />
    </RigidBody>
  )
}

let uid = 0
function makeWave(flavour, n, w, h, spread = 1) {
  return Array.from({ length: n }, (_, i) => ({
    id: ++uid,
    flavour: typeof flavour === 'function' ? flavour(i) : flavour,
    // Spawn above the top edge at different heights, so they land one after another.
    pos: [(Math.random() - 0.5) * (w - 1), h / 2 + 1 + i * 0.9 * spread + Math.random() * 0.8, 0],
    rot: [0, (Math.random() - 0.5) * 1.6, Math.random() * Math.PI * 2],
    leaving: false,
  }))
}

function Cans({ labels, flavour }) {
  const { viewport } = useThree()
  const w = viewport.width
  const h = viewport.height
  const max = Math.round(Math.min(30, Math.max(9, w * 2.1)))
  const [cans, setCans] = useState(() => {
    // First fall: mostly the current flavour, with the others mixed in.
    const others = FLAVOURS.map((f) => f.id)
    return makeWave((i) => (i % 3 === 2 ? others[i % 4] : flavour), Math.round(max * 0.7), w, h, prefersReducedMotion ? 0.1 : 1)
  })
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    // New flavour picked: a fresh wave of it drops in; the oldest cans shrink out to make room.
    setCans((list) => {
      const wave = makeWave(flavour, Math.max(4, Math.round(max * 0.35)), w, h)
      const alive = list.filter((c) => !c.leaving)
      const over = alive.length + wave.length - max
      let n = 0
      const next = list.map((c) => {
        if (!c.leaving && n < over) {
          n++
          return { ...c, leaving: true }
        }
        return c
      })
      return [...next, ...wave]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flavour])

  const gone = (id) => setCans((l) => l.filter((c) => c.id !== id))
  return cans.map((c) => <Can key={c.id} can={c} labels={labels} onGone={gone} />)
}

function Lights({ theme, flavour }) {
  const key = useRef()
  const f = FLAVOUR_BY_ID[flavour]
  useFrame(() => {
    if (key.current) key.current.color.lerp(new THREE.Color(theme === 'dark' ? f.glow : '#ffffff'), 0.06)
  })
  return (
    <>
      <ambientLight intensity={theme === 'dark' ? 0.35 : 0.9} />
      <directionalLight ref={key} position={[4, 6, 8]} intensity={theme === 'dark' ? 2.2 : 2.6} />
      <directionalLight position={[-6, 2, 4]} intensity={theme === 'dark' ? 0.6 : 0.9} color="#ffffff" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={theme === 'dark' ? 1.2 : 2.4} position={[0, 4, 6]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={theme === 'dark' ? 2 : 1.5} color={f.glow} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[6, -2, 2]} rotation-y={-Math.PI / 2} scale={[8, 1, 1]} />
        {/* Tall softbox strips: the long specular lines that make a can read as a can. */}
        <Lightformer form="rect" intensity={theme === 'dark' ? 1.4 : 2.2} position={[-3, 0, 5]} scale={[0.6, 14, 1]} />
        <Lightformer form="rect" intensity={theme === 'dark' ? 0.8 : 1.4} position={[3.5, 0, 5]} scale={[0.35, 14, 1]} />
        <Lightformer form="ring" intensity={theme === 'dark' ? 1 : 1.6} position={[0, 7, 2]} rotation-x={Math.PI / 2} scale={4} />
      </Environment>
    </>
  )
}

export default function Scene({ theme, flavour, active }) {
  const [labels, setLabels] = useState(null)
  useEffect(() => {
    let live = true
    loadLabels().then((l) => live && setLabels(l))
    return () => {
      live = false
    }
  }, [])
  return (
    <Canvas
      className="stage__canvas"
      camera={{ position: [0, 0, typeof window !== 'undefined' && window.innerWidth < 700 ? 21 : 16], fov: 22 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
      frameloop={active ? 'always' : 'never'}
      onPointerMissed={() => (document.body.style.cursor = '')}
    >
      <Lights theme={theme} flavour={flavour} />
      {labels && (
        <Physics gravity={[0, -22, 0]} paused={!active} timeStep="vary">
          <Walls />
          <Cans labels={labels} flavour={flavour} />
        </Physics>
      )}
      <Splash />
    </Canvas>
  )
}
