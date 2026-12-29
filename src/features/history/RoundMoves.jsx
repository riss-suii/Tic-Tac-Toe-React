import { roundResult } from './matches.js'
import Dates from './Dates.jsx'

export default function RoundMoves({ round, onReplay }) {
  return (
    <div className="history-round">
      <p className="history-round-title">ROUND {round.round}</p>
      <Dates startedAt={round.startedAt} endedAt={round.endedAt} />
      <span className="history-line">{roundResult(round)}</span>
      <table className="history-table history-moves">
        <thead>
          <tr>
            <th>#</th>
            <th>PLAYER</th>
            <th>SYMBOL</th>
            <th>BLOCK</th>
            <th>DATE SAVED</th>
          </tr>
        </thead>
        <tbody>
          {round.moves.map((move, i) => (
            <tr key={move.datesave + '-' + move.location + '-' + move.symbol}>
              <td>{i + 1}</td>
              <td>{move.playerName}</td>
              <td>{move.symbol}</td>
              <td>{move.location + 1}</td>
              <td>{move.datesave}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="btn gold history-replay" onClick={onReplay}>REPLAY ROUND {round.round}</button>
    </div>
  )
}
