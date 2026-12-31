import { useState, useEffect } from 'react'
import { Helpers } from '../../utils/helpers.js'
import { roundResult } from './matches.js'
import Board from '../game/Board.jsx'
import { playerId } from '../../services/singletons.js'

export default function Replay({ round, vsBot, onClose }) {
  const [step, setStep] = useState(0)
  const { moves } = round
  const done = moves.length > 0 && step === moves.length

  useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setStep(step + 1), 2000)
    return () => clearTimeout(timer)
  }, [step, done])

  useEffect(() => {
    if (done) document.getElementById('replay-again')?.focus()
  }, [done])

  const board = Helpers.emptyBoard()
  moves.slice(0, step).forEach((m) => { board[m.location] = m.symbol })
  const move = moves[step - 1]

  return (
    <div className="modal show replay-modal" role="dialog" aria-modal="true">
      <div className="card howto replay-card">
        <h2>ROUND {round.round} REPLAY</h2>
        <div className="history-body replay-body">
          <Board id="history" className="history-stage" disabled squares={board} vsBot={vsBot} line={done ? round.winLine : null} />
          <p className="replay-status" aria-live="polite">
            <span className="history-line">MOVE {step}/{moves.length}</span>
            {move && <span className="history-line">{move.playerName}{move.playerid === playerId ? ' (YOU)' : ''} ({move.symbol}) - BLOCK {move.location + 1}</span>}
            {move && <span className="history-date">{move.datesave}</span>}
            {done && <span className="history-line">{roundResult(round)}</span>}
          </p>
        </div>
        <div className="actions">
          <button id="replay-again" type="button" className="btn green" onClick={() => setStep(0)}>REPLAY</button>
          <button type="button" className="btn gold" onClick={onClose}>BACK</button>
        </div>
      </div>
    </div>
  )
}
