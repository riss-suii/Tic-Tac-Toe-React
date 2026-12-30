import { outcomeText, stripeClass, tally } from './matches.js'

export default function MatchList({ matches, onSelect }) {
  if (!matches.length) return <p>NO SAVED GAMES YET.</p>
  return matches.map((match) => {
    const nameX = match.nameX || 'X'
    const nameO = match.nameO || 'O'
    const leftMeta = [
      match.gameKey ? 'GAME KEY: ' + match.gameKey : '',
      match.roundCount > 0 ? tally(match.roundCount, nameX, match.xWins, match.oWins, nameO, match.draws) : '',
    ].filter(Boolean).join(' · ')
    const dates = match.startedAt ? (match.endedAt && match.endedAt !== match.startedAt ? match.startedAt + ' - ' + match.endedAt : match.startedAt) : ''
    return (
      <button key={match.key} type="button" className={`btn history-game ${stripeClass(match)}`} onClick={() => onSelect(match)}>
        <span className="history-match-row">
          <span>{nameX} VS {nameO}</span>
          <span>{outcomeText(match)}</span>
        </span>
        {(leftMeta || dates) && (
          <span className="history-match-meta">
            {leftMeta && <span className="history-match-line">{leftMeta}</span>}
            {dates && <span className="history-match-line history-match-dates">{dates}</span>}
          </span>
        )}
      </button>
    )
  })
}
