import { useEffect } from 'react'
import { useGame, CHALLENGES, AFFECTED, TRASH_BASE } from './store'

// HU-08: pantalla de resultado final
export default function Result() {
  const g = useGame()
  useEffect(() => { document.exitPointerLock && document.exitPointerLock() }, [])
  const msg = g.health >= 70 ? '¡Gran trabajo! El ecosistema está sano.'
    : g.health >= 40 ? 'Mejoraste el ecosistema, pero todavía necesita ayuda.'
    : 'El ecosistema sigue muy afectado: cada acción de conservación cuenta.'
  return (
    <div className="start result">
      <h1>🌊 Resultado final</h1>
      <div className="big">🏆 {g.points}</div>
      <p>puntos de conservación</p>
      <ul>
        <li>🗑️ Residuos recogidos: {g.collected.size}/{TRASH_BASE + g.extraTrash.length}</li>
        <li>🐢 Animales ayudados: {g.helped.size}/{AFFECTED.length}</li>
        <li>🎯 Desafíos completados: {g.challengesDone.size}/{CHALLENGES.length}</li>
        <li>🌊 Estado del ecosistema: {g.health}%</li>
      </ul>
      <p>{msg}</p>
      <button onClick={g.reset}>Volver a explorar</button>
    </div>
  )
}
