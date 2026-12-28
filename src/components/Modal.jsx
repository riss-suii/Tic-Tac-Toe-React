export default function Modal({ title, tone = '', text, icon, code, details, buttons }) {
  return (
    <div id="popup" className="modal show" role="dialog" aria-modal="true" aria-labelledby="popup-title">
      <div className="card">
        {icon && <div className="big">{icon}</div>}
        <h2 id="popup-title" className={tone}>{title}</h2>
        {text && <p>{text}</p>}
        {code && <div className="code">{code}</div>}
        {details && <div className="details">{details.map((line) => <p key={line}>{line}</p>)}</div>}
        <div className="actions">
          {buttons.map(([label, onClick, kind = ''], i) => (
            <button key={label} type="button" autoFocus={i === 0} className={`btn ${kind}`} onClick={onClick}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
