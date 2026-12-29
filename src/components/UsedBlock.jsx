export default function UsedBlock() {
  return (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="px">
    <rect width="16" height="16" fill="#181818" />
    <rect x="1" y="1" width="14" height="14" fill="#E45C10" />
    <rect x="2" y="2" width="12" height="12" fill="#F8D8B0" />
    <g fill="#181818">
      {[[2, 2], [13, 2], [2, 13], [13, 13]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </g>
  </svg>
  )
}
