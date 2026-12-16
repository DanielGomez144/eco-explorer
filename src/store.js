// TH-04: estado global del juego (zustand)
import { create } from 'zustand'

export const TRASH_BASE = 12
export const AFFECTED = ['turtle-0', 'turtle-1'] // tortugas enredadas al iniciar
// HU-07: puntos de conservación (valores provisorios, ajustables en el diseño de gamificación)
export const POINTS = { trash: 10, rescue: 25, challenge: 50 }
export const CHALLENGES = [
  { id: 'rescue', title: 'Rescata a las 2 tortugas', done: (s) => s.helped.size >= AFFECTED.length },
  { id: 'clean', title: 'Recoge todos los residuos', done: (s) => s.collected.size >= TRASH_BASE + s.extraTrash.length },
]
const KINDS = ['bottle', 'bag', 'can', 'net']
const clamp = (v) => Math.max(0, Math.min(100, v))
let timer

const initial = () => ({
  points: 0, health: 80, // ecosystemHealth (0-100)
  collected: new Set(), extraTrash: [], helped: new Set(), identified: new Set(), challengesDone: new Set(),
  info: null, target: null, message: null, pollutionEvents: 0,
  lastGain: null, gainCount: 0, finished: false,
})

// Suma puntos, comprueba desafíos completados y actualiza el panel de información
function award(set, get, amount, extra, info) {
  const s = get()
  const next = { ...s, ...extra }
  const done = new Set(s.challengesDone)
  let bonus = 0
  const newly = []
  for (const c of CHALLENGES) {
    if (!done.has(c.id) && c.done(next)) { done.add(c.id); bonus += POINTS.challenge; newly.push(c) }
  }
  const gain = amount + bonus
  set({
    ...extra, points: s.points + gain, challengesDone: done,
    gainCount: s.gainCount + 1, lastGain: { amount: gain, key: s.gainCount + 1 },
    info: { ...info, reward: `+${amount} puntos de conservación` + (bonus ? ` · 🎯 ¡Desafío completado! +${bonus}` : '') },
  })
  if (newly.length) get().notify(`🎯 Desafío completado: ${newly.map((c) => c.title).join(', ')}`)
}

export const useGame = create((set, get) => ({
  ...initial(),
  setTarget: (target) => set({ target }),
  setInfo: (info) => set({ info }),
  isAffected: (id) => AFFECTED.includes(id) && !get().helped.has(id),
  notify: (message) => {
    clearTimeout(timer)
    set({ message })
    timer = setTimeout(() => set({ message: null }), 4000)
  },

  // HU-04
  collectTrash: (id, kind, info) => {
    const s = get()
    if (s.collected.has(id)) return
    award(set, get, POINTS.trash, { collected: new Set(s.collected).add(id), health: clamp(s.health + 3) }, info)
  },

  // HU-05: identificar el problema y ayudar al animal
  examine: (id, info) => set((s) => ({ identified: new Set(s.identified).add(id), info })),
  rescue: (id, info) => {
    const s = get()
    if (s.helped.has(id)) return
    award(set, get, POINTS.rescue, { helped: new Set(s.helped).add(id), health: clamp(s.health + 5) }, info)
  },
  wrongHelp: () => get().notify('Esa acción no ayuda: la tortuga está enredada, no tiene hambre. Retira la red.'),

  // HU-06: actividad contaminante que deteriora el ecosistema
  pollute: () => {
    const n = get().pollutionEvents + 1
    const items = [0, 1].map((i) => ({
      id: `trash-x${n}-${i}`, kind: KINDS[(n + i) % 4],
      position: [(Math.random() - 0.5) * 50, 0, (Math.random() - 0.5) * 50], rot: Math.random() * 6, drop: true,
    }))
    set((s) => ({ pollutionEvents: n, health: clamp(Math.max(10, s.health - 10)), extraTrash: [...s.extraTrash, ...items], info: null }))
    get().notify('⚠️ Un barco arrojó residuos al mar: el estado del ecosistema bajó 10 puntos.')
  },

  // HU-08: finalizar la exploración y reiniciar
  finish: () => set({ finished: true, info: null, target: null, message: null }),
  reset: () => { clearTimeout(timer); set(initial()) },
}))
