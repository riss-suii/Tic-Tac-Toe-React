const img = (name) => <img className="px" src={`/assets/images/${name}.png`} alt="" />

export default function Scenery() {
  return (
    <div className="world" aria-hidden="true">
      {['cloud c1', 'cloud c2', 'cloud c3', 'hill h1', 'hill h2', 'hill h3', 'bush b1', 'bush b2'].map((c) => <div key={c} className={c} />)}
      {[1, 2, 3].map((n) => <span key={n} className={`bd-pipe q${n}`}><span className="lip" /><span className="body" /></span>)}
      {[1, 2].map((n) => <span key={'p' + n} className={`prop plant p${n}`}>{img('piranha-plant')}</span>)}
      {[1, 2].map((n) => <span key={'m' + n} className={`prop shroom m${n}`}>{img('mushroom')}</span>)}
      <div className="ground" />
    </div>
  )
}
