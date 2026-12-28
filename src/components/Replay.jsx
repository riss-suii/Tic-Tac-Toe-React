import { useState, useEffect } from 'react'
import { Helpers } from '../utils/helpers.js'
import { roundResult } from '../utils/matches.js'
import Board from './Board.jsx'

export default function Replay({ round, onClose }) {
  const [step, setStep] = useState(0)
  const { moves } = round
  const done = step === moves.length

  useEffect(() => {
    if (done) return
    const timer = setTimeout(() => setStep(step + 1), 2000)
    return () => clearTimeout(timer)
  }, [step])

  const board = Helpers.emptyBoard()
  moves.slice(0, step).forEach((m) => { board[m.location] = m.symbol })
  const vsBot = moves.some((m) => m.playerName === Helpers.playerName('O', true))
  const move = moves[step - 1]

  return (
    <div className="modal show replay-modal" role="dialog" aria-modal="true">
      <div className="card howto replay-card">
        <h2>REPLAY</h2>
        <div className="history-body replay-body">
          <Board board={board} vsBot={vsBot} line={done ? round.winLine : null} />
          <p className="replay-status" aria-live="polite">
            <span className="history-line">MOVE {step}/{moves.length}</span>
            {move && <span className="history-line">{move.playerName} ({move.symbol}) - BLOCK {move.location + 1}</span>}
            {move && <span className="history-date">{move.datesave}</span>}
            {done && <span className="history-line">{roundResult(round)}</span>}
          </p>
        </div>
        <div className="actions"><button type="button" className="btn gold" onClick={onClose}>BACK</button></div>
      </div>
    </div>
  )
}
