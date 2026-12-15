// TH-05: pruebas funcionales de la lógica del juego (npm test)
import { describe, it, expect, beforeEach } from 'vitest'
import { useGame, POINTS, TRASH_BASE } from './store'

const g = () => useGame.getState()
const info = { title: 't', text: 'x' }
beforeEach(() => g().reset())

describe('HU-04 / HU-07: puntos por recoger residuos', () => {
  it('recoger un residuo suma 10 puntos y sube el estado', () => {
    g().collectTrash('trash-0', 'bottle', info)
    expect(g().points).toBe(POINTS.trash)
    expect(g().health).toBe(83)
    expect(g().collected.has('trash-0')).toBe(true)
  })
  it('no cuenta dos veces el mismo residuo', () => {
    g().collectTrash('trash-0', 'bottle', info)
    g().collectTrash('trash-0', 'bottle', info)
    expect(g().points).toBe(POINTS.trash)
  })
})

describe('HU-05 / HU-07: rescate de animales y desafíos', () => {
  it('rescatar una tortuga suma 25 puntos', () => {
    g().rescue('turtle-0', info)
    expect(g().points).toBe(POINTS.rescue)
    expect(g().isAffected('turtle-0')).toBe(false)
  })
  it('rescatar a las dos tortugas completa el desafío (+50)', () => {
    g().rescue('turtle-0', info)
    g().rescue('turtle-1', info)
    expect(g().points).toBe(POINTS.rescue * 2 + POINTS.challenge)
    expect(g().challengesDone.has('rescue')).toBe(true)
  })
  it('el desafío solo se premia una vez', () => {
    g().rescue('turtle-0', info); g().rescue('turtle-1', info); g().rescue('turtle-1', info)
    expect(g().points).toBe(POINTS.rescue * 2 + POINTS.challenge)
  })
})

describe('HU-06: efectos sobre el ecosistema', () => {
  it('la contaminación baja el estado 10 puntos y agrega 2 residuos', () => {
    g().pollute()
    expect(g().health).toBe(70)
    expect(g().extraTrash).toHaveLength(2)
  })
  it('el estado se mantiene entre 10 y 100', () => {
    for (let i = 0; i < 20; i++) g().pollute()
    expect(g().health).toBe(10)
    for (let i = 0; i < 60; i++) g().collectTrash('t' + i, 'can', info)
    expect(g().health).toBe(100)
  })
})

describe('HU-08: resultado final', () => {
  it('finalizar conserva los puntos y reiniciar los pone en cero', () => {
    for (let i = 0; i < TRASH_BASE; i++) g().collectTrash('trash-' + i, 'can', info)
    g().finish()
    expect(g().finished).toBe(true)
    expect(g().points).toBeGreaterThan(0)
    g().reset()
    expect(g().finished).toBe(false)
    expect(g().points).toBe(0)
    expect(g().health).toBe(80)
  })
})
