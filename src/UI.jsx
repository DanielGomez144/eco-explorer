import { useGame, TRASH_BASE, AFFECTED, CHALLENGES } from './store'
import { INFO } from './info'

function promptText(t, g) {
  if (t.type === 'trash') return `${INFO.trash[t.kind].title} · Clic o E para recoger`
  if (t.type === 'turtle' && g.isAffected(t.id))
    return g.identified.has(t.id) ? '🐢 Tortuga enredada · E o clic: retirar la red · F: darle comida' : '🐢 Tortuga con problemas · Clic o E para examinar'
  return `${INFO[t.type].title} · Clic o E para ver información`
}

export default function UI() {
  const g = useGame()
  const { target, info, points, health, collected, extraTrash, helped, message, lastGain, challengesDone } = g
  const totalTrash = TRASH_BASE + extraTrash.length
  return (
    <>
      <div className="crosshair">+</div>
      <div className="score">
        <div>🏆 Puntos de conservación: <b>{points}</b></div>
        <div>🗑️ Residuos recogidos: {collected.size}/{totalTrash}</div>
        <div>🐢 Animales ayudados: {helped.size}/{AFFECTED.length}</div>
        <div className="bar"><div style={{ width: health + '%', background: health < 40 ? '#e5533d' : health < 70 ? '#f0b429' : '#2ecc9a' }} /></div>
        <small>Estado del ecosistema: {health}%</small>
        <div className="challenges">
          {CHALLENGES.map((c) => <div key={c.id}>{challengesDone.has(c.id) ? '✅' : '⬜'} {c.title}</div>)}
        </div>
      </div>
      {lastGain && <div key={lastGain.key} className="gain">+{lastGain.amount}</div>}
      <button className="finish" onClick={(e) => { e.stopPropagation(); g.finish() }}>Finalizar exploración</button>
      {message && <div className="toast">{message}</div>}
      {target && <div className="prompt">{promptText(target, g)}</div>}
      {info && (
        <div className="info">
          <h3>{info.title}</h3>
          <p>{info.text}</p>
          {info.reward && <p className="reward">{info.reward}</p>}
          <small>Haz clic en el vacío para cerrar</small>
        </div>
      )}
      <div className="hud">Clic: capturar mouse · WASD: moverse · Espacio/Shift: subir/bajar · E o clic: interactuar · F: acción alterna · P: simular vertido · Enter: finalizar · Esc: soltar mouse (para usar el botón)</div>
    </>
  )
}
