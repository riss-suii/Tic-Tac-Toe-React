export default function Cap({ color, shine, letter }) {
  return (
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
}
