import { useState, useEffect } from 'react'
import { Helpers } from '../../utils/helpers.js'
import Modal from '../../components/Modal.jsx'
import Token from '../../components/Token.jsx'
import Sprite from '../../components/Sprite.jsx'

const coin = <Sprite name="coin" />

export default function FinishedModal({ snap, leave, playAgain, acceptRematch }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1100)
    return () => clearTimeout(timer)
  }, [])

  if (snap.rematchInvite) {
    return <Modal title="REMATCH?" text="THE OTHER PLAYER WANTS A REMATCH." icon={coin}
      buttons={[['REMATCH', acceptRematch, 'green'], ['EXIT', leave]]} />
  }
  if (!ready) return null

  const spectator = snap.role === 'spectator'
  const { winner, draw } = snap.result
  const won = spectator || winner === snap.myTile
  const title = draw ? "IT'S A DRAW!" : spectator ? Helpers.playerName(winner) + ' WINS!' : won ? 'STAGE CLEAR!' : 'GAME OVER'
  const tone = draw ? '' : won ? 'good' : 'bad'
  let text = 'PLAY AGAIN WITH THE SAME OPPONENT?'
  if (spectator) text = 'WAITING FOR THE PLAYERS...'
  else if (snap.vsBot) text = !draw && !won ? 'BOWSER BURNED YOU! TRY AGAIN?' : 'PLAY AGAIN?'
  else if (snap.rematchPrompt) text = 'OPPONENT LEFT OR WANTS A REMATCH? PRESS PLAY AGAIN TO JOIN, OR EXIT.'

  return (
    <Modal title={title} tone={tone} text={text} icon={draw ? coin : <Token tile={winner} vsBot={snap.vsBot} className="" />}
      buttons={spectator ? [['LEAVE', leave]] : [['PLAY AGAIN', playAgain, 'green'], ['EXIT GAME', leave]]} />
  )
}
