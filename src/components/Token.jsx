import Mario from './tokens/Mario.jsx'
import Luigi from './tokens/Luigi.jsx'
import Bowser from './tokens/Bowser.jsx'

export default function Token({ tile, vsBot, className = 'tok' }) {
  const Art = tile === 'X' ? Mario : vsBot ? Bowser : Luigi
  return (
    <span key={tile + vsBot} className={className}>
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges"><Art /></svg>
    </span>
  )
}
