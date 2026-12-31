import { useState, useEffect, useRef } from 'react'
import Title from '../../components/Title.jsx'
import { Helpers } from '../../utils/helpers.js'
import { session, audio } from '../../services/singletons.js'

const FAILURES = {
  KEY_IN_USE: 'THAT KEY IS ALREADY IN USE. JOIN IT, OR PICK ANOTHER KEY.',
  NOT_FOUND: 'NO GAME FOUND WITH THAT KEY. ASK THE HOST FOR THE KEY.',
  FULL: 'THAT GAME ALREADY HAS 2 PLAYERS. TRY WATCH INSTEAD.',
  NOT_RUNNING: "THAT GAME HASN'T STARTED YET. WATCH IT ONCE BOTH PLAYERS ARE IN.",
}

export default function Lobby({ hidden, onHistory }) {
  const [key, setKey] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState('two')

  const [shake, setShake] = useState(0)
  const input = useRef(null)

  useEffect(() => {
    if (!shake) return
    input.current.classList.remove('nope')
    void input.current.offsetWidth
    input.current.classList.add('nope')
  }, [shake])

  function fail(text) {
    setMessage(text)
    setShake((n) => n + 1)
  }

  async function enter(kind) {
    if (busy) return
    if (!key) return fail(kind === 'host' ? 'ENTER A GAME KEY, OR PRESS AUTO TO MAKE ONE.' : 'ENTER THE GAME KEY.')
    if (!Helpers.isValidKey(key)) return fail('ENTER A KEY WITH 3-16 LETTERS OR NUMBERS.')
    audio.unlock()
    audio.click()
    setBusy(true)
    setMessage('')
    try {
      const result = await session[kind](key)
      if (!result.ok) fail(FAILURES[result.reason])
    } catch (error) {
      fail('SOMETHING WENT WRONG: ' + error.message)
    }
    setBusy(false)
  }

  return (
    <main id="lobby-page" className="shell" hidden={hidden}>
      <Title />
      <section className="lobby-card">
      <span>CHOOSE A MODE</span>
      <div className="mode-row">
        <button type="button" className="btn green" aria-pressed={mode === 'two'} onClick={() => setMode('two')}>2 PLAYER</button>
        <button type="button" className="btn green" aria-pressed={mode === 'bot'} onClick={() => setMode('bot')}>VS BOWSER</button>
      </div>
      <div className="group" hidden={mode !== 'two'}>
        <label htmlFor="key-input">GAME KEY</label>
        <div className="key-row">
          <input id="key-input" type="text" spellCheck={false} ref={input} value={key} maxLength={16} autoComplete="off" placeholder="E.G. MARIO1"
            onKeyDown={(e) => e.key === 'Enter' && enter('host')}
            onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
          <button type="button" className="btn gold" title="Generate a key" disabled={busy} onClick={() => setKey(Helpers.generateKey())}>AUTO</button>
        </div>
        <p className="hint">CREATE A GAME AND SHARE ITS KEY, OR TYPE THE KEY TO JOIN. USE A SECOND TAB OR WINDOW OF THIS BROWSER FOR PLAYER 2.</p>
        <div className="controls">
          <button type="button" className="btn green" disabled={busy} onClick={() => enter('host')}>CREATE GAME</button>
          <button type="button" className="btn gold" disabled={busy} onClick={() => enter('join')}>JOIN GAME</button>
          <button type="button" className="btn red" disabled={busy} onClick={() => enter('watch')}>WATCH GAME</button>
        </div>
        <p className="lobby-message" role="alert">{message}</p>
      </div>
      <div className="group" hidden={mode !== 'bot'}>
        <p className="hint">PRACTICE AGAINST BOWSER, NO KEY NEEDED.</p>
        <button id="start-bot-button" type="button" className="btn green" onClick={() => { audio.unlock(); audio.click(); session.playBot() }}>START GAME</button>
      </div>
      <button type="button" className="btn gold" onClick={onHistory}>HISTORY</button>
    </section>
    </main>
  )
}
