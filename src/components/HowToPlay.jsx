import { useState, useEffect } from 'react'
import { STEPS } from '../utils/howToPlay.js'
import { audio } from '../services/game.js'

export default function HowToPlay() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button type="button" className="help-block" aria-label="How to play"
        onClick={() => { audio.unlock(); audio.bump(); setOpen(true) }}>
        <span className="help-img"><img className="px" src="/assets/images/question-block.png" alt="" /></span>
        <span className="help-caption">HOW TO PLAY</span>
      </button>
      {open && (
        <div className="modal show howto-modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="card howto">
            <h2>HOW TO PLAY</h2>
            <ol className="howto-list">
              {STEPS.map((step, i) => (
                <li key={step.title} className="howto-step">
                  <div className="howto-head"><span className="howto-num">{i + 1}</span><strong>{step.title}</strong></div>
                  <ul className="howto-lines">
                    {step.lines.map((line) => <li key={line.text}>{line.term && <b>{line.term} </b>}{line.text}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
            <div className="actions"><button type="button" className="btn green" onClick={() => setOpen(false)}>GOT IT!</button></div>
          </div>
        </div>
      )}
    </>
  )
}
