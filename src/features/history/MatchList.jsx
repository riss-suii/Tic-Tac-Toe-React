import { outcomeText, stripeClass, tally } from './matches.js'
import Dates from './Dates.jsx'

export default function MatchList({ matches, onSelect }) {
  if (!matches.length) return <p>NO SAVED GAMES YET.</p>
  return matches.map((match) => {
    const nameX = match.nameX || 'X'
    const nameO = match.nameO || 'O'
    return (
      <button key={match.key} type="button" className={`btn history-game ${stripeClass(match)}`} onClick={() => onSelect(match)}>
        <span className="history-line">{nameX} VS {nameO}</span>
        {match.gameKey && <span className="history-line">GAME KEY: {match.gameKey}</span>}
        <span className="history-line">{outcomeText(match)}</span>
        {match.roundCount > 0 && <span className="history-line">{tally(match.roundCount, nameX, match.xWins, match.oWins, nameO, match.draws)}</span>}
        <Dates startedAt={match.startedAt} endedAt={match.endedAt} />
      </button>
    )
  })
}
