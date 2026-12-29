import Token from '../../components/Token.jsx'
import { Helpers } from '../../utils/helpers.js'
import Sprite from '../../components/Sprite.jsx'

export default function Scoreboard({ scores, turn, myTile, vsBot }) {
  return (
    <section id="hud-scoreboard" className="hud" aria-label="Scoreboard">
      {['X', 'D', 'O'].map((tile) => (
        <div key={tile} id={{ X: 'panel-mario', D: 'panel-draws', O: 'panel-luigi' }[tile]} className={`panel ${turn === tile ? 'active' : ''}`}>
          {tile !== 'D' && <span className="tag">{tile === myTile ? 'YOU' : ''}</span>}
          {tile === 'D'
            ? <span className="icon coin-icon"><Sprite name="mushroom" /></span>
            : <Token tile={tile} vsBot={vsBot} className="icon" />}
          <span>{tile === 'D' ? 'DRAWS' : Helpers.playerName(tile, vsBot)}</span>
          <b>{scores[tile]}</b>
          {tile !== 'D' && <small>LOSSES {scores[tile === 'X' ? 'O' : 'X']}</small>}
        </div>
      ))}
    </section>
  )
}
