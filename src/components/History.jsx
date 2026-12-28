import { useState, useEffect } from 'react'
import { playerId, historyBase } from '../services/game.js'

const ERRORS = { 400: 'INVALID REQUEST (400).', 404: 'NO RECORDS FOUND (404).', 500: 'SERVER ERROR (500).' }

async function fetchList(path, signal) {
  const response = await fetch(historyBase + path, { cache: 'no-store', signal })
  if (!response.ok) throw new Error(ERRORS[response.status] || `REQUEST FAILED (${response.status}).`)
  return (await response.json()).list
}

export default function History({ onClose }) {
  const [gameId, setGameId] = useState(null)
  const [data, setData] = useState({ path: '', rows: [], error: '' })
  const path = gameId ? `/games/${gameId}` : `/players/${playerId}/games`
  const loading = data.path !== path

  useEffect(() => {
    const controller = new AbortController()
    fetchList(path, controller.signal)
      .then((rows) => setData({ path, rows, error: '' }))
      .catch((error) => {
        if (controller.signal.aborted) return
        const message = error instanceof TypeError ? 'CANNOT REACH THE WEB SERVICE.' : error.message
        setData({ path, rows: [], error: message })
      })
    return () => controller.abort()
  }, [path])

  const moves = gameId && !loading
    ? [...data.rows].sort((a, b) => a.datesave.localeCompare(b.datesave))
    : []

  return (
    <section className="card howto history-card">
      <h2>{gameId ? 'MOVES' : 'HISTORY'}</h2>
      <div className="history-body">
        {loading && <p>LOADING...</p>}
        {!loading && data.error && <p role="alert">{data.error}</p>}
        {!loading && !data.error && (gameId ? (
          <table>
            <thead><tr><th>PLAYER</th><th>SYMBOL</th><th>BLOCK</th><th>SAVED</th></tr></thead>
            <tbody>
              {moves.map((m) => (
                <tr key={`${m.datesave}-${m.symbol}-${m.location}`}>
                  <td>{m.playerName}</td><td>{m.symbol}</td><td>{m.location + 1}</td><td>{m.datesave}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <thead><tr><th>#</th><th>GAME</th></tr></thead>
            <tbody>
              {data.rows.map((game, i) => (
                <tr key={game.gameid}>
                  <td>{i + 1}</td>
                  <td><button type="button" className="btn gold" onClick={() => setGameId(game.gameid)}>{game.gameid.slice(0, 8)}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <div className="actions">
        {gameId && <button type="button" className="btn gold" onClick={() => setGameId(null)}>BACK</button>}
        <button type="button" className="btn" onClick={onClose}>CLOSE</button>
      </div>
    </section>
  )
}
