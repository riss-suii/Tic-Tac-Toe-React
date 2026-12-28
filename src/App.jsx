import { useState, useEffect } from 'react'
import { session } from './services/game.js'
import Title from './components/Title.jsx'
import Lobby from './components/Lobby.jsx'
import Game from './components/Game.jsx'
import History from './components/History.jsx'

export default function App() {
  const [snap, setSnap] = useState(() => session.snapshot())
  const [showHistory, setShowHistory] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    session.on('state', setSnap)
    session.on('problem', setNotice)
    const hide = () => session.onPageHide()
    window.addEventListener('pagehide', hide)
    session.tryReconnect()
    return () => {
      session.listeners.state = session.listeners.state.filter((f) => f !== setSnap)
      session.listeners.problem = session.listeners.problem.filter((f) => f !== setNotice)
      window.removeEventListener('pagehide', hide)
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2200)
    return () => clearTimeout(timer)
  }, [notice])

  return (
    <>
      <main className={`shell ${showHistory ? 'history-shell' : ''}`}>
        {showHistory ? <History onClose={() => setShowHistory(false)} /> : (
          <>
            <Title />
            {snap.phase === 'lobby'
              ? <Lobby onHistory={() => setShowHistory(true)} />
              : <Game snap={snap} />}
          </>
        )}
      </main>
      {notice && <div className="toast show error" role="status">{notice}</div>}
    </>
  )
}
