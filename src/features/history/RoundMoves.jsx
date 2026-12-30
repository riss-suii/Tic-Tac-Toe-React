import { roundResult } from './matches.js'
import Dates from './Dates.jsx'

export default function RoundMoves({ round, onReplay }) {
  return (
    <div className="history-round">
      <p className="history-round-title">ROUND {round.round}</p>
      <Dates startedAt={round.startedAt} endedAt={round.endedAt} />
      <span className="history-line">{roundResult(round)}</span>
      <button type="button" className="btn gold history-replay" onClick={onReplay}>REPLAY ROUND {round.round}</button>
    </div>
  )
}
