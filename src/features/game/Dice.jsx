import { useState, useEffect } from 'react'
import { CONFIG } from '../../utils/config.js'
import { Helpers } from '../../utils/helpers.js'
import { session, audio } from '../../services/singletons.js'
import Token from '../../components/Token.jsx'

const FACES = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }
const random = () => 1 + Math.floor(Math.random() * 6)

export default function Dice({ snap }) {
  const { dice, vsBot, myTile, rollPressed, rollStarted } = snap
  const [view, setView] = useState({ x: 0, o: 0, spinning: false, message: 'PRESS ROLL TO SEE WHO GOES FIRST!', winner: null })

  useEffect(() => {
    if (!rollStarted) return
    const timers = []
    let spin
    dice.attempts.forEach(({ x, o }, i) => {
      const start = i * CONFIG.DICE_STEP_MS
      const last = i === dice.attempts.length - 1
      timers.push(setTimeout(() => {
        audio.roll()
        spin = setInterval(() => setView({ x: random(), o: random(), spinning: true, message: i ? 'TIE! ROLLING AGAIN...' : 'ROLLING...', winner: null }), 90)
      }, start))
      timers.push(setTimeout(() => {
        clearInterval(spin)
        audio.coin()
        setView({ x, o, spinning: false, winner: last ? dice.first : null, message: last ? Helpers.playerName(dice.first, vsBot) + ' GOES FIRST!' : "IT'S A TIE!" })
        if (last) audio.start()
      }, start + CONFIG.DICE_SPIN_MS))
    })
    return () => { timers.forEach(clearTimeout); clearInterval(spin) }
  }, [rollStarted, dice, vsBot])

  const waiting = rollPressed && !rollStarted && !vsBot && myTile

  return (
    <div id="dice-roll" className="modal show" role="dialog" aria-modal="true" aria-labelledby="dice-title">
      <div className="card">
        <h2 id="dice-title">ROLL FOR FIRST MOVE</h2>
        <div className="dice-row">
          {['X', 'O'].map((tile) => {
            const face = view[tile.toLowerCase()]
            return (
              <div key={tile} className="dice-player">
                <Token tile={tile} vsBot={vsBot} className="dice-icon" />
                <span>{Helpers.playerName(tile, vsBot)}{tile === myTile ? ' (YOU)' : ''}</span>
                <div aria-label={face ? 'Rolled ' + face : 'Not rolled yet'} className={`die ${face ? '' : 'blank'} ${view.spinning ? 'spinning' : ''} ${view.winner === tile ? 'winner' : ''}`}>
                  {Array.from({ length: 9 }, (_, i) => <i key={i} className={FACES[face]?.includes(i) ? 'on' : ''} />)}
                </div>
              </div>
            )
          })}
        </div>
        <p className="dice-message" aria-live="polite">{waiting ? 'YOU ROLLED! WAITING FOR ' + Helpers.playerName(Helpers.otherTile(myTile)) + '...' : view.message}</p>
        {!rollPressed && (
          <div className="actions">
            <button type="button" className="btn green" autoFocus onClick={() => { audio.unlock(); audio.click(); session.rollDice() }}>ROLL!</button>
          </div>
        )}
      </div>
    </div>
  )
}
