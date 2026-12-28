import { Helpers } from '../utils/helpers.js'

export function Token({ tile, vsBot, className = 'tok' }) {
  return <span key={tile + vsBot} className={className} ref={(el) => { el?.replaceChildren(Helpers.tokenFor(tile, vsBot)) }} />
}

export default function Board({ board, vsBot, line, locked, shaking, onPlay }) {
  return (
    <section className={`stage ${locked ? 'locked' : ''}`} aria-label="Game board">
      <div className="frame">
        <div className="gameboard">
          {board.map((tile, i) => (
            <button key={i} type="button" aria-label={`Block ${i + 1}`} onClick={() => onPlay?.(i)}
              className={`cell ${tile ? 'used bump' : ''} ${line?.includes(i) ? 'win' : ''} ${shaking === i ? 'nope' : ''}`}>
              <span className="blk">{!tile && <img className="px" src="/assets/images/question-block.png" alt="" />}</span>
              {tile && <Token tile={tile} vsBot={vsBot} />}
              {tile && onPlay && <span className="coin"><img className="px" src="/assets/images/coin.png" alt="" /></span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
