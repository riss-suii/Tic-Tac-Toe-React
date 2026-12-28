const Cap = ({ color, shine, letter }) => (
  <>
    <path d="M6 22V16C6 9 11 5 17 5S27 9 27 16V22Z" fill="#181818" />
    <path d="M8 21V16C8 10.5 12 7 17 7S25 10.5 25 16V21Z" fill={color} />
    <rect x="4" y="21" width="26" height="5" fill="#181818" />
    <rect x="6" y="21" width="22" height="3" fill={color} />
    <rect x="8" y="9" width="5" height="3" fill={shine} />
    <circle cx="16.5" cy="14.5" r="5.5" fill="#181818" />
    <circle cx="16.5" cy="14.5" r="4.4" fill="#FFFFFF" />
    <path d={letter} fill={color} />
  </>
)

const Mario = () => <Cap color="#E52521" shine="#FF7A70" letter="M13.6 17V12H14.8L16.5 14.4 18.2 12H19.4V17H18.2V14L16.5 16.2 14.8 14V17Z" />
const Luigi = () => <Cap color="#00A800" shine="#80D010" letter="M14.2 12H15.6V15.7H18.8V17H14.2Z" />

const Bowser = () => (
  <>
    <path d="M3 24C3 14 9 9 16 9S29 14 29 24Z" fill="#181818" />
    <path d="M5 23C5 15 10 11 16 11S27 15 27 23Z" fill="#00A800" />
    <path d="M7 14C9 12.5 11 12 13 12L9 18Z" fill="#80D010" />
    <g fill="#181818">
      <path d="M8 11 L10 3 L14 10Z" />
      <path d="M14 9 L16 1 L20 9Z" />
      <path d="M20 10 L24 3 L25 12Z" />
    </g>
    <g fill="#E52521">
      <path d="M9.2 10.2 L10.2 5.5 L12.6 10Z" />
      <path d="M15 9 L16.2 4 L18.6 9Z" />
      <path d="M21.2 10 L23.2 5.6 L23.8 11Z" />
    </g>
    <g fill="#FFFFFF">
      <rect x="9" y="10" width="3" height="1" />
      <rect x="15" y="9" width="3" height="1" />
      <rect x="21" y="10" width="3" height="1" />
    </g>
    <rect x="3" y="23" width="26" height="4" fill="#181818" />
    <rect x="4" y="23" width="24" height="2" fill="#F8D8B0" />
    <g fill="#181818">
      <rect x="11" y="16" width="1" height="5" />
      <rect x="16" y="15" width="1" height="6" />
      <rect x="21" y="16" width="1" height="5" />
    </g>
  </>
)

export default function Token({ tile, vsBot, className = 'tok' }) {
  const Art = tile === 'X' ? Mario : vsBot ? Bowser : Luigi
  return (
    <span key={tile + vsBot} className={className}>
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges"><Art /></svg>
    </span>
  )
}

export const UsedBlock = () => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="px">
    <rect width="16" height="16" fill="#181818" />
    <rect x="1" y="1" width="14" height="14" fill="#E45C10" />
    <rect x="2" y="2" width="12" height="12" fill="#F8D8B0" />
    <g fill="#181818">
      {[[2, 2], [13, 2], [2, 13], [13, 13]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </g>
  </svg>
)
