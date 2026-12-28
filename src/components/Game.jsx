import { useState, useEffect } from 'react'
import { Helpers } from '../utils/helpers.js'
import { session, audio } from '../services/game.js'
import Modal from './Modal.jsx'

function Token({ tile, vsBot }) {
  return <span key={tile + vsBot} className="tok" ref={(el) => { el?.replaceChildren(Helpers.tokenFor(tile, vsBot)) }} />
}

function status({ phase, turn, myTile, result, vsBot }) {
  if (phase === 'waiting') return 'WAITING FOR PLAYERS...'
  if (phase === 'playing') return turn === myTile ? 'YOUR TURN!' : Helpers.playerName(turn, vsBot) + "'S TURN"
  if (phase === 'finished') return result.draw ? "IT'S A DRAW!" : Helpers.playerName(result.winner, vsBot) + ' WINS!'
  return phase === 'ended' ? 'GAME ENDED' : ''
}

export default function Game({ snap }) {
  const [muted, setMuted] = useState(audio.muted)
  const { phase, board, scores, turn, vsBot, role, result, dice } = snap
  const spectator = role === 'spectator'

  useEffect(() => {
    if (phase !== 'finished') return
    if (result.draw) audio.draw()
    else if (role === 'spectator' || result.winner === snap.myTile) audio.win()
    else audio.lose()
  }, [phase])

  function play(index) {
    audio.unlock()
    audio.click()
    session.move(index)
  }

  const exit = ['EXIT GAME', () => session.exit()]

  return (
    <>
      <div className="room">
        <span className="room-item room-key">{vsBot ? 'PRACTICE' : 'KEY: ' + snap.key}</span>
      </div>
      <section className="hud" aria-label="Scoreboard">
        {['X', 'D', 'O'].map((tile) => (
          <div key={tile} className={`panel ${turn === tile ? 'active' : ''}`}>
            {tile !== 'D' && <span className="icon"><Token tile={tile} vsBot={vsBot} /></span>}
            <span>{tile === 'D' ? 'DRAWS' : Helpers.playerName(tile, vsBot)}</span>
            <b>{scores[tile]}</b>
          </div>
        ))}
      </section>
      <div className="status" role="status">{status(snap)}</div>
      <section className="stage">
        <div className="frame">
          <div className="gameboard">
            {board.map((tile, i) => (
              <button key={i} type="button" aria-label={`Block ${i + 1}`} onClick={() => play(i)}
                className={`cell ${tile ? 'used' : ''} ${result?.line?.includes(i) ? 'win' : ''}`}>
                <span className="blk">{!tile && <img className="px" src="/assets/images/question-block.png" alt="" />}</span>
                {tile && <Token tile={tile} vsBot={vsBot} />}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="controls">
        <button type="button" className="btn" onClick={() => session.exit()}>{spectator ? 'LEAVE' : 'EXIT GAME'}</button>
        <button type="button" className="btn gold" onClick={() => setMuted(audio.toggleMuted())}>SOUND: {muted ? 'OFF' : 'ON'}</button>
      </div>
      {phase === 'rolling' && (
        <Modal title="ROLL FOR FIRST MOVE"
          text={snap.rollStarted
            ? `MARIO ${dice.attempts.at(-1).x} - ${dice.attempts.at(-1).o} ${Helpers.playerName('O', vsBot)}. ${Helpers.playerName(dice.first, vsBot)} GOES FIRST!`
            : snap.rollPressed ? 'WAITING...' : 'PRESS ROLL!'}
          buttons={snap.rollPressed ? [] : [['ROLL!', () => { audio.unlock(); audio.roll(); session.rollDice() }, 'green']]} />
      )}
      {phase === 'waiting' && !spectator && (
        <Modal title="WAITING FOR PLAYER" text={'GAME KEY: ' + snap.key} buttons={[['CANCEL', () => session.exit()]]} />
      )}
      {phase === 'finished' && (
        <Modal title={status(snap)} text={snap.rematchInvite ? 'THE OTHER PLAYER WANTS A REMATCH.' : ''}
          buttons={spectator ? [['LEAVE', () => session.exit()]] : [
            ['PLAY AGAIN', () => (snap.rematchInvite ? session.acceptRematch() : session.playAgain()), 'green'],
            exit,
          ]} />
      )}
      {phase === 'ended' && (
        <Modal title="GAME ENDED" text={`MARIO ${scores.X} - ${scores.O} ${Helpers.playerName('O', vsBot)}, DRAWS ${scores.D}`}
          buttons={[['BACK TO LOBBY', () => session.backToLobby(), 'gold']]} />
      )}
    </>
  )
}
