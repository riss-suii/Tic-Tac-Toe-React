import { playerName, tally } from './matches.js'
import { playerId } from '../../services/singletons.js'
import RoundMoves from './RoundMoves.jsx'
import Dates from './Dates.jsx'

export default function GameDetail({ game, gameKey, rounds = game.rounds, onReplay }) {
  if (!game) return <p>NO SAVED MOVES FOR THIS GAME.</p>
  const winsOf = (symbol) => game.players.find((p) => p.symbol === symbol)?.wins || 0
  const youSuffix = (symbol) => (game.players.find((p) => p.symbol === symbol)?.playerid === playerId ? ' (YOU)' : '')
  return (
    <>
      <div className="history-meta">
        {gameKey && <span className="history-line">GAME KEY: {gameKey}</span>}
        <Dates startedAt={game.startedAt} endedAt={game.endedAt} />
        <span className="history-line">
          {tally(game.roundCount, playerName(game, 'X') + youSuffix('X'), winsOf('X'), winsOf('O'), playerName(game, 'O') + youSuffix('O'), game.draws)}
        </span>
      </div>
      {rounds.map((round) => <RoundMoves key={round.round} round={round} onReplay={() => onReplay(round)} />)}
    </>
  )
}
