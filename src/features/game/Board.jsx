import Square from './Square.jsx'

export default function Board({ id = 'gameboard', className = '', squares, vsBot, line, locked, disabled, shaking, onPlay }) {
  return (
    <section id={`${id}-stage`} className={`stage ${className} ${locked ? 'locked' : ''}`} aria-label="Game board">
      <div className="frame">
        <div id={`${id}-grid`} className="gameboard" role="grid">
          {squares.map((value, i) => (
            <Square key={i} index={i} value={value} vsBot={vsBot} locked={locked} disabled={disabled}
              winning={line?.includes(i)} shaking={shaking === i} onSquareClick={() => onPlay?.(i)} />
          ))}
        </div>
      </div>
    </section>
  )
}
