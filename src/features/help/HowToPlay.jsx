import { useState, useEffect } from 'react'
import { STEPS } from './howToPlaySteps.js'
import { audio } from '../../services/singletons.js'
import Sprite from '../../components/Sprite.jsx'

export default function HowToPlay() {
  const [open, setOpen] = useState(false)
  const [hits, setHits] = useState(0)

  const close = () => {
    setOpen(false)
    const helpBlock = document.getElementById('help-block')
    helpBlock?.classList.remove('hit')
    helpBlock?.focus()
  }

  useEffect(() => {
    if (!open) return
    const list = document.querySelector('.howto-list')
    if (list) list.scrollTop = 0
    document.getElementById('howto-gotit')?.focus()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!hits) return
    const helpBlock = document.getElementById('help-block')
    if (helpBlock) {
      helpBlock.classList.remove('hit')
      void helpBlock.offsetWidth
      helpBlock.classList.add('hit')
    }
    const show = setTimeout(() => setOpen(true), 260)
    const sound = setTimeout(() => audio.coin(), 90)
    const clear = setTimeout(() => setHits(0), 800)
    return () => { clearTimeout(show); clearTimeout(sound); clearTimeout(clear) }
  }, [hits])

  return (
    <>
      <button id="help-block" type="button" className="help-block" title="How to play"
        aria-label="How to play" aria-haspopup="dialog"
        onClick={() => { if (open) return; audio.unlock(); audio.bump(); setHits((n) => n + 1) }}>
        <span className="help-img"><Sprite name="question-block" /></span>
        <span className="help-caption">HOW TO PLAY</span>
        {hits > 0 && <span key={hits} className="coin"><Sprite name="coin" /></span>}
      </button>
      <div id="howto-popup" className={`modal howto-modal ${open ? 'show' : ''}`} role="dialog" aria-modal="true"
        aria-labelledby="howto-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="card howto">
          <h2 id="howto-title">HOW TO PLAY</h2>
          <ol className="howto-list">
            {STEPS.map((step, i) => (
              <li key={step.title} className="howto-step">
                <div className="howto-head"><span className="howto-num">{i + 1}</span><strong>{step.title}</strong></div>
                <ul className="howto-lines">
                  {step.lines.map((line) => <li key={line.text}>{line.term && <><b>{line.term}</b> </>}{line.text}</li>)}
                </ul>
              </li>
            ))}
          </ol>
          <div className="actions"><button id="howto-gotit" type="button" className="btn green" onClick={close}>GOT IT!</button></div>
        </div>
      </div>
    </>
  )
}
