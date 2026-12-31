import { useState, useEffect } from 'react'
import { Helpers } from '../../utils/helpers.js'
import { session, audio } from '../../services/singletons.js'
import Title from '../../components/Title.jsx'
import Modal from '../../components/Modal.jsx'
import Board from './Board.jsx'
import Dice from './Dice.jsx'
import Scoreboard from './Scoreboard.jsx'
import FinishedModal from './FinishedModal.jsx'
import { ENDINGS, verdict, status } from './gameText.js'
import Sprite from '../../components/Sprite.jsx'

export default function Game({ snap, showToast }) {
  const [muted, setMuted] = useState(audio.muted)
  const { phase, board, scores, turn, vsBot, role, result, myTile } = snap
  const [shaking, setShaking] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const spectator = role === 'spectator'

  useEffect(() => {
    if (phase !== 'finished' || !result) return
    if (result.draw) audio.draw()
    else if (spectator || result.winner === myTile) audio.win()
    else audio.lose()
  }, [phase, result, spectator, myTile])

  useEffect(() => {
    if (shaking === null) return
    const timer = setTimeout(() => setShaking(null), 400)
    return () => clearTimeout(timer)
  }, [shaking])

  const marks = board.filter(Boolean).length
  const [prevMarks, setPrevMarks] = useState(0)

  useEffect(() => {
    if (marks === prevMarks) return
    const wasIncrease = marks > prevMarks
    const timer = setTimeout(() => {
      setPrevMarks(marks)
      if (!marks || !wasIncrease) return
      if (spectator || turn !== myTile) audio.mark()
      else audio.enemyMark()
    }, 0)
    return () => clearTimeout(timer)
  }, [marks, prevMarks, turn, myTile, spectator])

  function reject(index, message) {
    audio.enemyMark()
    setShaking(index)
    showToast(message, 'error')
  }

  async function play(index) {
    audio.unlock()
    if (spectator) return reject(index, "SPECTATORS CAN'T PLAY - ENJOY THE SHOW!")
    if (phase !== 'playing') return reject(index, "THE GAME HASN'T STARTED YET.")
    if (board[index]) return reject(index, 'THAT BLOCK IS ALREADY HIT! PICK ANOTHER.')
    if (turn !== myTile) return reject(index, `NOT YOUR TURN - WAIT FOR ${Helpers.playerName(Helpers.otherTile(myTile), vsBot)}.`)
    const result = await session.move(index)
    if (result.reason === 'TAKEN') reject(index, 'THAT BLOCK IS ALREADY HIT! PICK ANOTHER.')
    else if (result.reason === 'NETWORK') showToast("COULDN'T SEND YOUR MOVE. TRY AGAIN.", 'error')
  }

  async function rematch(start) {
    const result = await session[start]()
    if (!result.ok && result.reason === 'NETWORK') showToast("COULDN'T START A REMATCH. TRY AGAIN.", 'error')
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(snap.key)
      showToast('KEY COPIED!')
    } catch {
      showToast('COPY BLOCKED - SELECT THE KEY AND COPY IT.', 'error')
    }
  }

  function toggleSound() {
    const next = audio.toggleMuted()
    setMuted(next)
    if (!next) audio.coin()
  }

  const leave = () => { setConfirming(false); session.exit() }
  const requestExit = () => (spectator ? leave() : setConfirming(true))
  const opponent = myTile ? Helpers.playerName(Helpers.otherTile(myTile), vsBot) : ''
  const [endTitle, endText] = ENDINGS[snap.endReason] || ENDINGS.GAME_ENDED
  const wins = (count) => count + (count === 1 ? ' WIN' : ' WINS')

  return (
    <>
      <main id="game-page" className="shell">
        <Title />
        <div id="room-info" className="room">
          <span className="room-item room-key">{vsBot ? 'PRACTICE' : 'KEY: ' + snap.key}</span>
          <span className="room-item">{{ host: 'YOU: MARIO (P1)', guest: 'YOU: LUIGI (P2)', spectator: 'SPECTATING', solo: 'YOU: MARIO' }[role]}</span>
        </div>
        <Scoreboard scores={scores} turn={turn} myTile={myTile} vsBot={vsBot} />
        <div id="status-bar" className="status" role="status" aria-live="polite">
          <span className="plant-ico"><Sprite name="piranha-plant" /></span>
          <span id="status-text">{status(snap)}</span>
        </div>
        <Board squares={board} vsBot={vsBot} line={result?.line} shaking={shaking} onPlay={play}
          locked={!(phase === 'playing' && turn === myTile)} />
        <div id="controls-bar" className="controls">
          <button id="exit-button" type="button" className="btn" onClick={requestExit}>{spectator ? 'LEAVE' : 'EXIT GAME'}</button>
          <button id="mute-button" type="button" className="btn gold" aria-pressed={muted} onClick={toggleSound}>SOUND: {muted ? 'OFF' : 'ON'}</button>
        </div>
      </main>
      {confirming && phase !== 'ended' && (
        <Modal title="LEAVE THE GAME?" text={vsBot ? 'YOUR SCORE WILL BE LOST.' : 'THIS ENDS THE GAME FOR BOTH PLAYERS.'}
          buttons={[['YES, LEAVE', leave], ['STAY', () => setConfirming(false), 'green']]} />
      )}
      {!confirming && phase === 'waiting' && !spectator && snap.rematchRequested && (
        <Modal title="REMATCH SENT!" text={`WAITING FOR ${opponent} TO ACCEPT...`} icon={<Sprite name="coin" />} buttons={[['CANCEL', leave]]} />
      )}
      {!confirming && phase === 'waiting' && role === 'host' && !snap.rematchRequested && (
        <Modal title="WAITING FOR PLAYER 2" text="SHARE THIS GAME KEY:" code={snap.key}
          buttons={[['COPY KEY', copyKey, 'gold'], ['CANCEL', leave]]} />
      )}
      {!confirming && phase === 'finished' && (
        <FinishedModal key={snap.round} snap={snap} leave={leave}
          playAgain={() => rematch('playAgain')} acceptRematch={() => rematch('acceptRematch')} />
      )}
      {phase === 'ended' && (
        <Modal title={endTitle} text={endText} icon={<Sprite name="coin" />}
          tone={['YOU_LEFT', 'OTHER_TAB_ENDED'].includes(snap.endReason) ? '' : 'bad'}
          details={[`MARIO: ${wins(scores.X)}`, `${Helpers.playerName('O', vsBot)}: ${wins(scores.O)}`, `DRAWS: ${scores.D}`, verdict(snap)]}
          buttons={[['BACK TO LOBBY', () => session.backToLobby(), 'gold']]} />
      )}
      {phase === 'rolling' && <Dice key={snap.round} snap={snap} />}
    </>
  )
}
