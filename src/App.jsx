import { useState, useEffect, useCallback, useRef } from 'react'
import { session } from './services/game.js'
import Lobby from './features/lobby/Lobby.jsx'
import Game from './features/game/Game.jsx'
import History from './features/history/History.jsx'
import Scenery from './components/Scenery.jsx'
import HowToPlay from './features/help/HowToPlay.jsx'

export default function App() {
  const [snap, setSnap] = useState(() => session.snapshot())
  const [showHistory, setShowHistory] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false })
  const toastTimer = useRef(null)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, visible: true })
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2200)
  }, [])

  useEffect(() => {
    const leaveHistory = (next) => next.phase !== 'lobby' && setShowHistory(false)
    const problem = (message) => showToast(message, 'error')
    session.on('state', setSnap)
    session.on('state', leaveHistory)
    session.on('problem', problem)
    const hide = () => session.onPageHide()
    window.addEventListener('pagehide', hide)
    session.tryReconnect()
    return () => {
      session.listeners.state = session.listeners.state.filter((f) => f !== setSnap && f !== leaveHistory)
      session.listeners.problem = session.listeners.problem.filter((f) => f !== problem)
      window.removeEventListener('pagehide', hide)
    }
  }, [showToast])

  const inLobby = snap.phase === 'lobby'

  return (
    <>
      <Scenery />
      <Lobby hidden={!inLobby || showHistory} onHistory={() => setShowHistory(true)} />
      {!inLobby && <Game snap={snap} showToast={showToast} />}
      <div id="toast" className={`toast ${toast.visible ? 'show' : ''} ${toast.type}`} role="status" aria-live="polite">{toast.message}</div>
      <HowToPlay />
      {showHistory && <History onClose={() => setShowHistory(false)} />}
    </>
  )
}
