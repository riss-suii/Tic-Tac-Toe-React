import { useState, useEffect } from 'react'
import { playerId, historyBase } from '../services/game.js'
import { HistoryApi } from '../services/historyApi.js'
import { gameInfoFor } from '../services/recorder.js'
import { groupMatches, outcomeText, stripeClass } from '../utils/matches.js'
import Replay from './Replay.jsx'

const ERRORS = { 400: 'INVALID REQUEST (400).', 404: 'NO RECORDS FOUND (404).', 500: 'SERVER ERROR (500).' }

async function fetchList(path, signal) {
  const response = await fetch(historyBase + path, { cache: 'no-store', signal })
  if (!response.ok) throw new Error(ERRORS[response.status] || `REQUEST FAILED (${response.status}).`)
  return (await response.json()).list
}

const api = new HistoryApi()

export default function History({ onClose }) {
  const [match, setMatch] = useState(null)
  const [data, setData] = useState({ key: null, rows: [], error: '' })
  const [replay, setReplay] = useState(null)
  const key = match ? match.key : 'list'
  const loading = data.key !== key

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      if (match) {
        const lists = await Promise.all(match.gameids.map((id) => fetchList(`/games/${id}`, controller.signal)))
        return lists.map((moves, i) => ({ id: match.gameids[i], moves: [...moves].sort((a, b) => a.datesave.localeCompare(b.datesave)) }))
      }
      const games = await fetchList(`/players/${playerId}/games`, controller.signal)
      const summaries = await api.playerGames(playerId)
      return groupMatches(summaries.filter((s) => games.some((g) => g.gameid === s.gameid))).reverse()
    }
    load()
      .then((rows) => setData({ key, rows, error: '' }))
      .catch((error) => {
        if (controller.signal.aborted) return
        const message = error instanceof TypeError ? 'CANNOT REACH THE WEB SERVICE.' : error.message
        setData({ key, rows: [], error: message })
      })
    return () => controller.abort()
  }, [key])

  async function openReplay(id) {
    const history = await api.gameHistory(id).catch(() => null)
    if (history) setReplay(history.rounds[0])
    else setData({ key, rows: [], error: 'CANNOT LOAD THIS GAME.' })
  }

  return (
    <section className="card howto history-card">
      <h2>{match ? `${match.nameX || 'X'} VS ${match.nameO || 'O'}` : 'HISTORY'}</h2>
      <div className="history-body">
        {loading && <p>LOADING...</p>}
        {!loading && data.error && <p role="alert">{data.error}</p>}
        {!loading && !data.error && !match && (data.rows.length ? (
          <table>
            <thead><tr><th>GAME (TAP TO OPEN)</th></tr></thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <button type="button" className={`btn history-game ${stripeClass(row)}`} onClick={() => setMatch(row)}>
                      <span className="history-line">{row.nameX || 'X'} VS {row.nameO || 'O'}</span>
                      {row.gameKey && <span className="history-line">GAME KEY: {row.gameKey}</span>}
                      <span className="history-line">{outcomeText(row)}</span>
                      <span className="history-line">ROUNDS {row.roundCount} · {row.xWins} - {row.oWins} · DRAWS {row.draws}</span>
                      <span className="history-date">STARTED {row.startedAt}</span>
                      <span className="history-date">ENDED {row.endedAt}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>NO SAVED GAMES YET.</p>)}
        {!loading && !data.error && match && data.rows.map(({ id, moves }, n) => (
          <div key={id} className="history-round">
            <p className="history-round-title">ROUND {gameInfoFor(id)?.round ?? n + 1}</p>
            <table>
              <thead><tr><th>PLAYER</th><th>SYMBOL</th><th>BLOCK</th><th>SAVED</th></tr></thead>
              <tbody>
                {moves.map((m) => (
                  <tr key={`${m.datesave}-${m.location}`}>
                    <td>{m.playerName}</td><td>{m.symbol}</td><td>{m.location + 1}</td><td>{m.datesave}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" className="btn gold history-replay" onClick={() => openReplay(id)}>REPLAY</button>
          </div>
        ))}
      </div>
      <div className="actions">
        {match && <button type="button" className="btn gold" onClick={() => setMatch(null)}>BACK</button>}
        <button type="button" className="btn" onClick={onClose}>CLOSE</button>
      </div>
      {replay && <Replay round={replay} onClose={() => setReplay(null)} />}
    </section>
  )
}
