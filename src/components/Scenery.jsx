import Sprite from './Sprite.jsx'

export default function Scenery() {
  return (
    <div className="world" aria-hidden="true">
      {['cloud c1', 'cloud c2', 'cloud c3', 'hill h1', 'hill h2', 'hill h3', 'bush b1', 'bush b2'].map((c) => <div key={c} className={c} />)}
      {[1, 2, 3].map((n) => <span key={n} className={`bd-pipe q${n}`}><span className="lip" /><span className="body" /></span>)}
      {[1, 2].map((n) => <span key={'p' + n} className={`prop plant p${n}`}><Sprite name="piranha-plant" /></span>)}
      {[1, 2].map((n) => <span key={'m' + n} className={`prop shroom m${n}`}><Sprite name="mushroom" /></span>)}
      <div className="ground" />
    </div>
  )
}
