import { useState, useEffect } from 'react'
import { gameApi } from '../../api/gameApi.js'
import { playerId } from '../../services/game.js'
import { toHistory, toSummary } from './buildHistory.js'
import { groupMatches, mergeRounds, playerName, tally } from './matches.js'
import MatchList from './MatchList.jsx'
import RoundMoves from './RoundMoves.jsx'
import Replay from './Replay.jsx'
import Dates from './Dates.jsx'

async function loadHistory(gameid) {
  const moves = await gameApi.gameMoves(gameid)
  return moves.length ? toHistory(gameid, moves) : null
}

async function loadMatches() {
  const games = await gameApi.playerGames(playerId)
  const histories = await Promise.all(games.map((game) => loadHistory(game.gameid)))
  return groupMatches(histories.filter(Boolean).map(toSummary)).reverse()
}

async function loadMatch(match) {
  const histories = (await Promise.all(match.gameids.map(loadHistory))).filter(Boolean)
  return histories.length ? mergeRounds(histories) : null
}

function GameDetail({ game, gameKey, onReplay }) {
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
      {game.rounds.map((round) => <RoundMoves key={round.round} round={round} onReplay={() => onReplay(round)} />)}
    </>
  )
}

export default function History({ onClose }) {
  const [match, setMatch] = useState(null)
  const [data, setData] = useState({ key: null, value: null, error: '' })
  const [replay, setReplay] = useState(null)
  const key = match ? match.key : 'list'
  const loading = data.key !== key

  useEffect(() => {
    let ignore = false
    const load = match ? loadMatch(match) : loadMatches()
    const failed = match ? 'CANNOT LOAD THIS GAME. IS THE WEB SERVICE RUNNING?' : 'CANNOT LOAD HISTORY. IS THE WEB SERVICE RUNNING?'
    load
      .then((value) => !ignore && setData({ key, value, error: '' }))
      .catch(() => !ignore && setData({ key, value: null, error: failed }))
    return () => { ignore = true }
  }, [key, match])

  let title = 'HISTORY'
  if (match) {
    const game = !loading && data.value
    title = game ? `${playerName(game, 'X')} VS ${playerName(game, 'O')}` : `${match.nameX || 'X'} VS ${match.nameO || 'O'}`
  }

  return (
    <main id="history-page" className="shell history-shell">
      <section className="card howto history-card">
        <h2>{title}</h2>
        <div className="history-body">
          {loading && <p>LOADING...</p>}
          {!loading && data.error && <p>{data.error}</p>}
          {!loading && !data.error && !match && <MatchList matches={data.value} onSelect={setMatch} />}
          {!loading && !data.error && match && <GameDetail game={data.value} gameKey={match.gameKey} onReplay={setReplay} />}
        </div>
        <div className="actions">
          <button type="button" className="btn gold" hidden={!match} onClick={() => setMatch(null)}>BACK</button>
          <button type="button" className="btn" onClick={onClose}>CLOSE</button>
        </div>
      </section>
      {replay && <Replay round={replay} vsBot={playerName(data.value, 'O') === 'BOWSER'} onClose={() => setReplay(null)} />}
    </main>
  )
}
