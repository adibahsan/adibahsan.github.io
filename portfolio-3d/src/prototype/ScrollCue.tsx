// PROTOTYPE. Arrives once the opening has played, leaves at the first scroll, and scrolls when clicked.
import { useEffect, useState } from 'react'

export function ScrollCue({ kind }: { kind: 'note' | 'button' }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    let ready = false
    const update = () => setShown(ready && scrollY < 8)
    const id = setTimeout(() => { ready = true; update() }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 4500)
    addEventListener('scroll', update, { passive: true })
    return () => { clearTimeout(id); removeEventListener('scroll', update) }
  }, [])
  const go = () => window.scrollTo({ top: innerHeight * 0.95, behavior: 'smooth' })
  return (
    <div className={`proto-cue ${shown ? 'is-shown' : ''}`}>
      {kind === 'note' ? (
        <button type="button" onClick={go} tabIndex={shown ? 0 : -1} className="proto-note">
          scroll, the hat comes off
          <svg viewBox="0 0 40 46" aria-hidden><path d="M22 3C13 14 27 22 19 40" /><path d="M10 31L19 41L29 32" /></svg>
        </button>
      ) : (
        <button type="button" onClick={go} tabIndex={shown ? 0 : -1} className="pill !h-12">Scroll to lift the hat <span aria-hidden className="proto-bob inline-block">↓</span></button>
      )}
    </div>
  )
}
