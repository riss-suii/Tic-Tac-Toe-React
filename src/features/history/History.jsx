import { useState, useEffect, useRef } from 'react'
import { gameApi } from '../../api/gameApi.js'
import { playerId } from '../../services/game.js'
import { toHistory, toSummary } from './buildHistory.js'
import { groupMatches, mergeRounds, playerName } from './matches.js'
import MatchList from './MatchList.jsx'
import GameDetail from './GameDetail.jsx'
import Replay from './Replay.jsx'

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

export default function History({ onClose }) {
  const [match, setMatch] = useState(null)
  const [data, setData] = useState({ key: null, value: null, error: '' })
  const [replay, setReplay] = useState(null)
  const [listPage, setListPage] = useState(1)
  const [roundPage, setRoundPage] = useState(1)
  const bodyRef = useRef(null)
  const key = match ? match.key : 'list'
  const loading = data.key !== key

  useEffect(() => {
    let ignore = false
    const load = match ? loadMatch(match) : loadMatches()
    const failed = match ? 'CANNOT LOAD THIS GAME. IS THE WEB SERVICE RUNNING?' : 'CANNOT LOAD HISTORY. IS THE WEB SERVICE RUNNING?'
    load
      .then((value) => !ignore && setData({ key, value, error: '' }))
      .catch((error) => !ignore && setData({ key, value: null, error: error?.status ? error.message.toUpperCase() : failed }))
    return () => { ignore = true }
  }, [key, match])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }, [listPage, roundPage, match])

  const ready = !loading && !data.error && data.value
  const items = match ? data.value?.rounds || [] : data.value || []
  const perPage = 5
  const totalPages = Math.max(1, Math.ceil(items.length / perPage))
  const page = Math.min(match ? roundPage : listPage, totalPages)
  const pageItems = items.slice((page - 1) * perPage, page * perPage)
  const setPage = (next) => (match ? setRoundPage(next) : setListPage(next))
  const selectMatch = (next) => { setMatch(next); setRoundPage(1) }

  let title = 'HISTORY'
  if (match) {
    const game = !loading && data.value
    title = game ? `${playerName(game, 'X')} VS ${playerName(game, 'O')}` : `${match.nameX || 'X'} VS ${match.nameO || 'O'}`
  }

  return (
    <main id="history-page" className="shell history-shell">
      <section className="card howto history-card">
        <h2>{title}</h2>
        <div className="history-body" ref={bodyRef}>
          {loading && <p>LOADING...</p>}
          {!loading && data.error && <p>{data.error}</p>}
          {!loading && !data.error && !match && <MatchList matches={pageItems} onSelect={selectMatch} />}
          {!loading && !data.error && match && <GameDetail game={data.value} gameKey={match.gameKey} rounds={pageItems} onReplay={setReplay} />}
        </div>
        {ready && totalPages > 1 && (
          <div className="history-pager">
            <button type="button" className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>PREV</button>
            <span className="history-page-label" aria-live="polite">PAGE {page}/{totalPages}</span>
            <button type="button" className="btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>NEXT</button>
          </div>
        )}
        <div className="actions">
          <button type="button" className="btn gold" hidden={!match} onClick={() => setMatch(null)}>BACK</button>
          <button type="button" className="btn" onClick={onClose}>CLOSE</button>
        </div>
      </section>
      {replay && <Replay round={replay} vsBot={playerName(data.value, 'O') === 'BOWSER'} onClose={() => setReplay(null)} />}
    </main>
  )
}
