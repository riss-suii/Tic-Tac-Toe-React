export default function Modal({ title, text, buttons, children }) {
  return (
    <div className="modal show" role="dialog" aria-modal="true">
      <div className="card">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        {children}
        <div className="actions">
          {buttons.map(([label, onClick, kind = '']) => (
            <button key={label} type="button" className={`btn ${kind}`} onClick={onClick}>{label}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
