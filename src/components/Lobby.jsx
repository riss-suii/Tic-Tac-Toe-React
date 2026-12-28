import { useState } from 'react'
import { Helpers } from '../utils/helpers.js'
import { session } from '../services/game.js'

const FAILURES = {
  KEY_IN_USE: 'THAT KEY IS ALREADY IN USE.',
  NOT_FOUND: 'NO GAME FOUND WITH THAT KEY.',
  FULL: 'THAT GAME ALREADY HAS 2 PLAYERS.',
  NOT_RUNNING: "THAT GAME HASN'T STARTED YET.",
}

export default function Lobby({ onHistory }) {
  const [key, setKey] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function enter(kind) {
    if (!Helpers.isValidKey(key)) return setMessage('ENTER A KEY WITH 3-16 LETTERS OR NUMBERS.')
    setBusy(true)
    setMessage('')
    try {
      const result = await session[kind](key)
      if (!result.ok) setMessage(FAILURES[result.reason])
    } catch (error) {
      setMessage('SOMETHING WENT WRONG: ' + error.message)
    }
    setBusy(false)
  }

  return (
    <section className="lobby-card">
      <div className="group">
        <label htmlFor="key-input">GAME KEY</label>
        <div className="key-row">
          <input id="key-input" value={key} maxLength={16} autoComplete="off"
            onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
          <button type="button" className="btn gold" onClick={() => setKey(Helpers.generateKey())}>AUTO</button>
        </div>
        <div className="controls">
          <button type="button" className="btn green" disabled={busy} onClick={() => enter('host')}>CREATE GAME</button>
          <button type="button" className="btn gold" disabled={busy} onClick={() => enter('join')}>JOIN GAME</button>
          <button type="button" className="btn red" disabled={busy} onClick={() => enter('watch')}>WATCH GAME</button>
        </div>
        <p className="lobby-message" role="alert">{message}</p>
      </div>
      <button type="button" className="btn green" onClick={() => session.playBot()}>VS BOWSER</button>
      <button type="button" className="btn gold" onClick={onHistory}>HISTORY</button>
    </section>
  )
}
