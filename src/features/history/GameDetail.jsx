import { playerName, tally } from './matches.js'
import RoundMoves from './RoundMoves.jsx'
import Dates from './Dates.jsx'

export default function GameDetail({ game, gameKey, rounds = game.rounds, onReplay }) {
  if (!game) return <p>NO SAVED MOVES FOR THIS GAME.</p>
  const winsOf = (symbol) => game.players.find((p) => p.symbol === symbol)?.wins || 0
  return (
    <>
      <div className="history-meta">
        {gameKey && <span className="history-line">GAME KEY: {gameKey}</span>}
        <Dates startedAt={game.startedAt} endedAt={game.endedAt} />
        <span className="history-line">
          {tally(game.roundCount, playerName(game, 'X'), winsOf('X'), winsOf('O'), playerName(game, 'O'), game.draws)}
        </span>
      </div>
      {rounds.map((round) => <RoundMoves key={round.round} round={round} onReplay={() => onReplay(round)} />)}
    </>
  )
}
