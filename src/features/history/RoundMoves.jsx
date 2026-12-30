import { roundResult } from './matches.js'
import Dates from './Dates.jsx'

export default function RoundMoves({ round, onReplay }) {
  return (
    <div className="history-round">
      <div className="history-round-main">
        <span className="history-match-row">
          <span className="history-round-title">ROUND {round.round}</span>
          <span>{roundResult(round)}</span>
        </span>
        <Dates startedAt={round.startedAt} endedAt={round.endedAt} />
      </div>
      <button type="button" className="btn gold history-replay" onClick={onReplay}>REPLAY ROUND {round.round}</button>
    </div>
  )
}
