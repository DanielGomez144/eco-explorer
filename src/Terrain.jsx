// Fondo marino: baldosas del modelo terreno.glb en espejo (los bordes encajan sin saltos)
import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { Raycaster, Vector3, RepeatWrapping } from 'three'

const URL = `${import.meta.env.BASE_URL}models/terreno.glb`
useGLTF.preload(URL)

const S = 62 // profundidad de cada baldosa en unidades (el ancho es ≈ 0,71 × S)
const W = S * 0.7143
const SY = S * 0.2 // relieve vertical ≈ 0,6 unidades
const REPEAT = 3 // veces que se repite la textura por baldosa (más detalle)
const TILES = []
for (const i of [-1, 0, 1]) for (const j of [-0.5, 0.5]) TILES.push({ key: `${i}_${j}`, pos: [i * W, 0, j * S], sx: i === 0 ? 1 : -1, sz: j > 0 ? 1 : -1 })

export function FlatFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#e3c98e" />
    </mesh>
  )
}

const down = new Vector3(0, -1, 0)
export default function Terrain({ onReady }) {
  const { scene } = useGLTF(URL)
  const group = useRef()
  const tiles = useMemo(() => TILES.map(() => scene.clone(true)), [scene])

  // Más detalle: la textura se repite y se acentúa el relieve del mapa de normales
  useEffect(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return
      const m = o.material
      for (const t of [m.map, m.normalMap]) {
        if (!t) continue
        t.wrapS = t.wrapT = RepeatWrapping
        t.repeat.set(REPEAT, REPEAT)
        t.anisotropy = 8
        t.needsUpdate = true
      }
      if (m.normalScale) m.normalScale.set(1.6, 1.6)
      m.needsUpdate = true
    })
  }, [scene])

  // Altura del suelo en (x, z) para apoyar corales, residuos y tortugas
  useEffect(() => {
    const g = group.current
    g.updateMatrixWorld(true)
    const ray = new Raycaster()
    const origin = new Vector3()
    onReady((x, z) => {
      ray.set(origin.set(x, 20, z), down)
      const hit = ray.intersectObject(g, true)[0]
      return hit ? hit.point.y : 0
    })
  }, [onReady])

  return (
    <group ref={group}>
      {TILES.map((t, i) => (
        <primitive key={t.key} object={tiles[i]} position={t.pos} scale={[t.sx * S, SY, t.sz * S]} />
      ))}
    </group>
  )
}
