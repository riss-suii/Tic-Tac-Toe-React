import { useState, useEffect } from 'react'
import Token, { UsedBlock } from '../../components/Token.jsx'
import { Helpers } from '../../utils/helpers.js'

export default function Square({ index, value, vsBot, winning, shaking, locked, disabled, onSquareClick }) {
  const [placed, setPlaced] = useState(null)
  const [popped, setPopped] = useState(null)

  useEffect(() => {
    if (!value) {
      const reset = setTimeout(() => { setPlaced(null); setPopped(null) })
      return () => clearTimeout(reset)
    }
    const place = setTimeout(() => setPlaced(value), 160)
    const pop = setTimeout(() => setPopped(value), 800)
    return () => { clearTimeout(place); clearTimeout(pop) }
  }, [value])

  const used = Boolean(value) && placed === value
  return (
    <button type="button" role="gridcell" data-index={index} disabled={disabled} aria-disabled={locked} onClick={onSquareClick}
      aria-label={`Block ${index + 1}, ${used ? Helpers.playerName(value, vsBot) : 'empty'}`}
      className={`cell ${value ? 'bump' : ''} ${used ? 'used' : ''} ${winning ? 'win' : ''} ${shaking ? 'nope' : ''}`}>
      <span className="blk">{used ? <UsedBlock /> : <img className="px" src="/assets/images/question-block.png" alt="" />}</span>
      {used ? <Token tile={value} vsBot={vsBot} /> : <span className="tok" />}
      {value && popped !== value && <span className="coin"><img className="px" src="/assets/images/coin.png" alt="" /></span>}
    </button>
  )
}
