import { outcomeText, stripeClass, tally } from './matches.js'
import Dates from './Dates.jsx'

export default function MatchList({ matches, onSelect }) {
  if (!matches.length) return <p>NO SAVED GAMES YET.</p>
  return (
    <table className="history-table">
      <thead>
        <tr>
          <th>MATCH</th>
          <th>GAME KEY</th>
          <th>RESULT</th>
          <th>ROUNDS</th>
          <th>DATES</th>
        </tr>
      </thead>
      <tbody>
        {matches.map((match) => {
          const nameX = match.nameX || 'X'
          const nameO = match.nameO || 'O'
          return (
            <tr key={match.key} className={`history-row ${stripeClass(match)}`}>
              <td>
                <button type="button" className="history-match-btn" onClick={() => onSelect(match)}>
                  {nameX} VS {nameO}
                </button>
              </td>
              <td>{match.gameKey || '-'}</td>
              <td>{outcomeText(match)}</td>
              <td>{match.roundCount > 0 ? tally(match.roundCount, nameX, match.xWins, match.oWins, nameO, match.draws) : '-'}</td>
              <td><Dates startedAt={match.startedAt} endedAt={match.endedAt} /></td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
