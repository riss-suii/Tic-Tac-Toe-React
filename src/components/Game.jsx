import { useState, useEffect } from 'react'
import { Helpers } from '../utils/helpers.js'
import { session, audio } from '../services/game.js'
import Modal from './Modal.jsx'
import Board, { Token } from './Board.jsx'
import Dice from './Dice.jsx'

const ENDINGS = {
  YOU_LEFT: ['FINAL SCORE', 'YOU LEFT THE GAME.'],
  OPPONENT_LEFT: ['OPPONENT LEFT', 'YOUR OPPONENT LEFT, SO THE GAME HAS ENDED.'],
  GAME_ENDED: ['GAME ENDED', 'THE PLAYERS HAVE LEFT THIS GAME.'],
  SESSION_CLEARED: ['SESSION CLEARED', "THIS GAME'S SESSION WAS CLEARED FROM THE BROWSER, SO THE GAME HAS ENDED."],
  TAB_CLOSED: ['TAB CLOSED', 'ANOTHER TAB OF THIS GAME WAS CLOSED, SO THE GAME HAS ENDED.'],
  OTHER_TAB_ENDED: ['GAME ENDED', 'THE GAME WAS ENDED FROM ANOTHER TAB.'],
}

function verdict({ scores, myTile, vsBot }) {
  if (scores.X === scores.O) return 'THE MATCH IS A TIE!'
  const leader = scores.X > scores.O ? 'X' : 'O'
  if (!myTile) return Helpers.playerName(leader, vsBot) + ' WON THE MATCH!'
  return leader === myTile ? 'YOU WON THE MATCH!' : 'YOU LOST THE MATCH.'
}

function status(snap) {
  const { phase, turn, myTile, result, vsBot } = snap
  const opponent = myTile ? Helpers.playerName(Helpers.otherTile(myTile), vsBot) : ''
  if (phase === 'waiting') return myTile ? `WAITING FOR ${opponent}...` : 'WAITING FOR PLAYERS...'
  if (phase === 'playing') {
    if (!myTile) return turn ? Helpers.playerName(turn) + "'S TURN" : 'WAITING FOR THE FIRST MOVE...'
    if (turn === myTile) return 'YOUR TURN!'
    return vsBot ? 'BOWSER IS PLOTTING...' : `WAITING FOR ${opponent}...`
  }
  if (phase === 'finished') return result.draw ? "IT'S A DRAW!" : (!myTile ? Helpers.playerName(result.winner, vsBot) + ' WINS!' : result.winner === myTile ? 'YOU WIN!' : 'YOU LOSE!')
  if (phase === 'ended') return snap.endReason === 'OPPONENT_LEFT' ? 'OPPONENT LEFT THE GAME' : 'GAME ENDED'
  return ''
}

function Finished({ snap, leave }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1100)
    return () => clearTimeout(timer)
  }, [])

  if (!ready && !snap.rematchInvite) return null
  const spectator = snap.role === 'spectator'
  const { winner, draw } = snap.result
  let title = draw ? "IT'S A DRAW!" : spectator ? Helpers.playerName(winner) + ' WINS!' : winner === snap.myTile ? 'STAGE CLEAR!' : 'GAME OVER'
  let text = spectator ? 'WAITING FOR THE PLAYERS...' : 'PLAY AGAIN?'
  if (snap.rematchPrompt) text = 'OPPONENT LEFT OR WANTS A REMATCH? PRESS PLAY AGAIN TO JOIN, OR EXIT.'
  if (snap.rematchInvite) [title, text] = ['REMATCH?', 'THE OTHER PLAYER WANTS A REMATCH.']
  const again = () => (snap.rematchInvite ? session.acceptRematch() : session.playAgain())

  return (
    <Modal title={title} text={text}
      buttons={spectator ? [['LEAVE', leave]] : [['PLAY AGAIN', again, 'green'], ['EXIT GAME', leave]]} />
  )
}

export default function Game({ snap }) {
  const [muted, setMuted] = useState(audio.muted)
  const { phase, board, scores, turn, vsBot, role, result, myTile } = snap
  const [shaking, setShaking] = useState(null)
  const [hint, setHint] = useState('')
  const [confirming, setConfirming] = useState(false)
  const spectator = role === 'spectator'

  useEffect(() => {
    if (phase !== 'finished') return
    if (result.draw) audio.draw()
    else if (role === 'spectator' || result.winner === snap.myTile) audio.win()
    else audio.lose()
  }, [phase])

  useEffect(() => {
    if (!hint) return
    const timer = setTimeout(() => { setHint(''); setShaking(null) }, 2200)
    return () => clearTimeout(timer)
  }, [hint])

  const marks = board.filter(Boolean).length
  useEffect(() => {
    if (!marks) return
    if (spectator || turn !== myTile) audio.mark()
    else audio.enemyMark()
  }, [marks])

  function reject(index, message) {
    audio.enemyMark()
    setShaking(index)
    setHint(message)
  }

  async function play(index) {
    audio.unlock()
    if (spectator) return reject(index, "SPECTATORS CAN'T PLAY - ENJOY THE SHOW!")
    if (phase !== 'playing') return reject(index, "THE GAME HASN'T STARTED YET.")
    if (board[index]) return reject(index, 'THAT BLOCK IS ALREADY HIT! PICK ANOTHER.')
    if (turn !== myTile) return reject(index, 'NOT YOUR TURN!')
    const result = await session.move(index)
    if (result.reason === 'NETWORK') setHint("COULDN'T SEND YOUR MOVE. TRY AGAIN.")
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(snap.key)
      setHint('KEY COPIED!')
    } catch {
      setHint('COPY BLOCKED - SELECT THE KEY AND COPY IT.')
    }
  }

  const leave = () => { setConfirming(false); session.exit() }
  const requestExit = () => (spectator ? leave() : setConfirming(true))

  return (
    <>
      <div className="room">
        <span className="room-item room-key">{vsBot ? 'PRACTICE' : 'KEY: ' + snap.key}</span>
        <span className="room-item">{{ host: 'YOU: MARIO (P1)', guest: 'YOU: LUIGI (P2)', spectator: 'SPECTATING', solo: 'YOU: MARIO' }[role]}</span>
      </div>
      <section className="hud" aria-label="Scoreboard">
        {['X', 'D', 'O'].map((tile) => (
          <div key={tile} className={`panel ${turn === tile ? 'active' : ''}`}>
            {tile !== 'D' && <span className="tag">{tile === myTile ? 'YOU' : ''}</span>}
            {tile === 'D'
              ? <span className="icon coin-icon"><img className="px" src="/assets/images/mushroom.png" alt="" /></span>
              : <Token tile={tile} vsBot={vsBot} className="icon" />}
            <span>{tile === 'D' ? 'DRAWS' : Helpers.playerName(tile, vsBot)}</span>
            <b>{scores[tile]}</b>
            {tile !== 'D' && <small>LOSSES {scores[tile === 'X' ? 'O' : 'X']}</small>}
          </div>
        ))}
      </section>
      <div className="status" role="status">
        <span className="plant-ico"><img className="px" src="/assets/images/piranha-plant.png" alt="" /></span>
        <span>{status(snap)}</span>
      </div>
      <Board board={board} vsBot={vsBot} line={result?.line} shaking={shaking} onPlay={play}
        locked={!(phase === 'playing' && turn === myTile)} />
      <div className="controls">
        <button type="button" className="btn" onClick={requestExit}>{spectator ? 'LEAVE' : 'EXIT GAME'}</button>
        <button type="button" className="btn gold" onClick={() => setMuted(audio.toggleMuted())}>SOUND: {muted ? 'OFF' : 'ON'}</button>
      </div>
      {hint && <div className="toast show error" role="status">{hint}</div>}
      {phase === 'rolling' && <Dice key={snap.round} snap={snap} />}
      {confirming && phase !== 'ended' && (
        <Modal title="LEAVE THE GAME?" text={vsBot ? 'YOUR SCORE WILL BE LOST.' : 'THIS ENDS THE GAME FOR BOTH PLAYERS.'}
          buttons={[['YES, LEAVE', leave], ['STAY', () => setConfirming(false), 'green']]} />
      )}
      {!confirming && phase === 'waiting' && !spectator && snap.rematchRequested && (
        <Modal title="REMATCH SENT!" text="WAITING FOR THE OTHER PLAYER TO ACCEPT..." buttons={[['CANCEL', leave]]} />
      )}
      {!confirming && phase === 'waiting' && role === 'host' && !snap.rematchRequested && (
        <Modal title="WAITING FOR PLAYER 2" text="SHARE THIS GAME KEY:" buttons={[['COPY KEY', copyKey, 'gold'], ['CANCEL', leave]]}>
          <div className="code">{snap.key}</div>
        </Modal>
      )}
      {!confirming && phase === 'finished' && <Finished snap={snap} leave={leave} />}
      {phase === 'ended' && (
        <Modal title={(ENDINGS[snap.endReason] || ENDINGS.GAME_ENDED)[0]} text={(ENDINGS[snap.endReason] || ENDINGS.GAME_ENDED)[1]}
          buttons={[['BACK TO LOBBY', () => session.backToLobby(), 'gold']]}>
          <div className="details">
            <p>MARIO: {scores.X} - {Helpers.playerName('O', vsBot)}: {scores.O}</p>
            <p>DRAWS: {scores.D}</p>
            <p>{verdict(snap)}</p>
          </div>
        </Modal>
      )}
    </>
  )
}
