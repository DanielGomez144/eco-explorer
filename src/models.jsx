<<<<<<< HEAD
// TH-03: modelos 3D de bajo poligonaje con geometrías y materiales COMPARTIDOS
// (una sola instancia por tipo -> menos memoria y menos llamadas de dibujo).
import { SphereGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, MeshStandardMaterial } from 'three'

const G = {
  fish: new SphereGeometry(0.35, 10, 8),
  coral: new ConeGeometry(0.8, 1, 6),
  shell: new SphereGeometry(1, 14, 10),
  head: new SphereGeometry(0.4, 10, 8),
  bottle: new CylinderGeometry(0.18, 0.18, 0.8, 8),
  can: new CylinderGeometry(0.2, 0.2, 0.4, 8),
  bag: new SphereGeometry(0.4, 8, 6),
  net: new TorusGeometry(0.6, 0.08, 6, 12),
}
const cache = new Map()
const mat = (c) => {
  if (!cache.has(c)) cache.set(c, new MeshStandardMaterial({ color: c }))
  return cache.get(c)
}

export const FishModel = ({ color }) => <mesh geometry={G.fish} material={mat(color)} />

export const CoralModel = ({ color, height }) => (
  <mesh geometry={G.coral} material={mat(color)} scale={[1, height, 1]} position={[0, height / 2, 0]} />
)

export const TurtleModel = () => (
  <group>
    <mesh geometry={G.shell} material={mat('#3d8b4f')} position={[0, 0.5, 0]} scale={[1.4, 0.7, 1]} />
    <mesh geometry={G.head} material={mat('#6fbf73')} position={[1.3, 0.5, 0]} />
  </group>
)

export const TrashModel = ({ kind }) => {
  switch (kind) {
    case 'bottle': return <mesh geometry={G.bottle} material={mat('#9ad1ff')} rotation={[0, 0, 1.4]} position={[0, 0.2, 0]} />
    case 'can': return <mesh geometry={G.can} material={mat('#b8b8b8')} position={[0, 0.2, 0]} />
    case 'bag': return <mesh geometry={G.bag} material={mat('#f5f5f5')} scale={[1.4, 0.5, 1]} position={[0, 0.3, 0]} />
    default: return <mesh geometry={G.net} material={mat('#2f7d4f')} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} />
  }
}
=======
import { Component, Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { SphereGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, MeshStandardMaterial } from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'

const url = (n) => `${import.meta.env.BASE_URL}models/${n}.glb`
const NAMES = ['barco', 'bolsa', 'botella', 'coral', 'lata', 'peces', 'red', 'tortuga']
NAMES.forEach((n) => useGLTF.preload(url(n)))

const G = {
  fish: new SphereGeometry(0.35, 10, 8), coral: new ConeGeometry(0.8, 1, 6), shell: new SphereGeometry(1, 14, 10),
  head: new SphereGeometry(0.4, 10, 8), bottle: new CylinderGeometry(0.18, 0.18, 0.8, 8), can: new CylinderGeometry(0.2, 0.2, 0.4, 8),
  bag: new SphereGeometry(0.4, 8, 6), net: new TorusGeometry(0.6, 0.08, 6, 12),
}
const cache = new Map()
const mat = (c) => { if (!cache.has(c)) cache.set(c, new MeshStandardMaterial({ color: c })); return cache.get(c) }

class Safe extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
export const WithFallback = ({ fallback, children }) => (
  <Safe fallback={fallback}><Suspense fallback={fallback}>{children}</Suspense></Safe>
)


const useScene = (name) => useGLTF(url(name)).scene
const useCopy = (name) => { const s = useScene(name); return useMemo(() => s.clone(true), [s]) }
const usePiece = (name, piece) => {
  const s = useScene(name)
  return useMemo(() => { const o = s.getObjectByName(piece); return o ? o.clone(true) : s.clone(true) }, [s, piece])
}


function FishGLB({ variant }) {
  const obj = usePiece('peces', 'pez_' + (variant % 4))
  return <primitive object={obj} scale={1.4} />
}
export const FishModel = ({ color, variant = 0 }) => (
  <WithFallback fallback={<mesh geometry={G.fish} material={mat(color)} />}><FishGLB variant={variant} /></WithFallback>
)


function CoralGLB({ variant, size }) {
  const obj = usePiece('coral', 'coral_' + (variant % 4))
  return <primitive object={obj} scale={size} />
}
export const CoralModel = ({ variant = 0, size = 2 }) => (
  <WithFallback fallback={<mesh geometry={G.coral} material={mat('#ff8fab')} scale={[1, size, 1]} position={[0, size / 2, 0]} />}>
    <CoralGLB variant={variant} size={size} />
  </WithFallback>
)

function BleachGLB({ health }) {
  const scene = useScene('coral')
  useEffect(() => {
    const f = health < 50 ? Math.round(((50 - health) / 50) * 5) / 5 : 0
    scene.traverse((o) => {
      if (o.isMesh && o.material) { o.material.emissive.set('#ffffff'); o.material.emissiveIntensity = f * 0.6 }
    })
  }, [scene, health])
  return null
}
export const CoralBleach = ({ health }) => <WithFallback fallback={null}><BleachGLB health={health} /></WithFallback>

const TURTLE_SCALE = 0.62 
function TurtleGLB() {
  const s = useScene('tortuga')
  const obj = useMemo(() => cloneSkinned(s), [s])
  return <primitive object={obj} scale={TURTLE_SCALE} rotation={[0, Math.PI, 0]} />
}
function NetOver() {
  const obj = useCopy('red')
  return <primitive object={obj} scale={[4.4, 1.6, 4.4]} rotation={[Math.PI, 0, 0]} position={[0, 1.05, 0]} />
}
export const TurtleModel = ({ affected }) => (
  <group>
    <WithFallback fallback={
      <group>
        <mesh geometry={G.shell} material={mat('#3d8b4f')} position={[0, 0.5, 0]} scale={[1.4, 0.7, 1]} />
        <mesh geometry={G.head} material={mat('#6fbf73')} position={[1.3, 0.5, 0]} />
      </group>
    }><TurtleGLB /></WithFallback>
    {affected && <WithFallback fallback={<mesh geometry={G.net} material={mat('#2f7d4f')} position={[0.2, 0.6, 0]} rotation={[0, Math.PI / 2, 0]} scale={[2.2, 2.2, 2.2]} />}><NetOver /></WithFallback>}
  </group>
)

const TRASH = {
  bottle: { file: 'botella', scale: 1.2, fb: <mesh geometry={G.bottle} material={mat('#9ad1ff')} rotation={[0, 0, 1.4]} position={[0, 0.2, 0]} /> },
  can: { file: 'lata', scale: 0.6, fb: <mesh geometry={G.can} material={mat('#b8b8b8')} position={[0, 0.2, 0]} /> },
  bag: { file: 'bolsa', scale: 1.1, fb: <mesh geometry={G.bag} material={mat('#f5f5f5')} scale={[1.4, 0.5, 1]} position={[0, 0.3, 0]} /> },
  net: { file: 'red', scale: [2.2, 0.8, 2.2], fb: <mesh geometry={G.net} material={mat('#2f7d4f')} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} /> },
}
function TrashGLB({ file, scale }) { const obj = useCopy(file); return <primitive object={obj} scale={scale} /> }
export const TrashModel = ({ kind }) => {
  const t = TRASH[kind] || TRASH.net
  return <WithFallback fallback={t.fb}><TrashGLB file={t.file} scale={t.scale} /></WithFallback>
}

function BoatGLB() { const obj = useCopy('barco'); return <primitive object={obj} scale={11} rotation={[0, Math.PI / 2, 0]} /> }
export const BoatModel = () => (
  <WithFallback fallback={
    <group>
      <mesh position={[0, 0, 0]}><boxGeometry args={[6, 1, 2]} /><meshStandardMaterial color="#8b2e2e" /></mesh>
      <mesh position={[1, 1, 0]}><boxGeometry args={[2, 1.2, 1.6]} /><meshStandardMaterial color="#e6e6e6" /></mesh>
    </group>
  }><BoatGLB /></WithFallback>
)
>>>>>>> origin/main
