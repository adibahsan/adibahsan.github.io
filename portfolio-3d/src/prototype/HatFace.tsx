// PROTOTYPE. The hero's face, wearing whatever hat it is given. Watches the pointer; looks up when the hat changes.
import { useEffect, useRef } from 'react'
import beanie from '../assets/hero/beanie.webp'
import eraser from '../assets/hero/eraser.webp'
import { hero } from '../content/identity'
import { faceKeys, REST, type Face } from '../lib/hero/acting'
import { loadEyes, type Eyes } from '../lib/hero/eyes'
import { knit } from '../lib/hero/knit'
import { follow } from '../lib/hero/math'

export function HatFace({ rows }: { rows: readonly string[] }) {
  const root = useRef<HTMLDivElement>(null), eyesCv = useRef<HTMLCanvasElement>(null), knitCv = useRef<HTMLCanvasElement>(null), hat = useRef<HTMLDivElement>(null), white = useRef<HTMLDivElement>(null)
  const lookUp = useRef(0), first = useRef(true)
  const key = rows.join('|')
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (first.current || still) { first.current = false; return knit(knitCv.current!, rows, still) }
    // Off with the old one, on with the new.
    lookUp.current = performance.now() + 620
    const frames = [{ transform: 'none' }, { transform: 'translateY(-46%) rotate(-14deg)', opacity: 0, offset: 0.4 }, { transform: 'translateY(-46%) rotate(10deg)', opacity: 0, offset: 0.45 }, { transform: 'translateY(1.4%) scale(1.03,.96)', opacity: 1, offset: 0.82 }, { transform: 'none' }]
    const moves = [hat.current!, white.current!].map((e) => e.animate(frames, { duration: 760, easing: 'cubic-bezier(.3,.6,.3,1)' }))
    let stop = () => {}
    const id = setTimeout(() => { stop = knit(knitCv.current!, rows, false) }, 300)
    return () => { clearTimeout(id); stop(); moves.forEach((m) => m.cancel()) }
  }, [key])
  useEffect(() => {
    const box = root.current!, still = matchMedia('(prefers-reduced-motion: reduce)').matches, face: Face = { ...REST }, off = new AbortController()
    let eyes: Eyes | null = null, p: [number, number] | null = null, frame = 0, last = 0, drawn = '', blink = 2500
    loadEyes().then((e) => (eyes = e), () => {})
    addEventListener('pointermove', (e) => (p = [e.clientX, e.clientY]), { passive: true, signal: off.signal })
    const loop = (now: number) => {
      const f = last ? Math.min(3, (now - last) / 16.7) : 1; last = now
      const want: Face = { ...REST }
      if (!still) {
        if (now < lookUp.current) Object.assign(want, { gy: -1, bl: 1, br: 1, l: 1.2, r: 1.2 })
        else if (p) { const r = box.getBoundingClientRect(), dx = p[0] - r.left - r.width * 0.486, dy = p[1] - r.top - r.height * 0.61, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / r.width); want.gx = (dx / d) * k; want.gy = (dy / d) * k }
        if (now > blink + 230) blink = now + 2200 + Math.random() * 3000
        if (now > blink && now > lookUp.current) { const c = 1 - Math.sin((Math.PI * (now - blink)) / 230); want.l *= c; want.r *= c }
      }
      for (const k of faceKeys) face[k] += (want[k] - face[k]) * follow(still ? 1 : 0.22, f)
      const id = faceKeys.map((k) => face[k].toFixed(2)).join()
      if (eyes && id !== drawn) { eyes.draw(face, [eyesCv.current!]); drawn = id }
      frame = requestAnimationFrame(loop)
    }
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); last = 0; if (e.isIntersecting) frame = requestAnimationFrame(loop) })
    seen.observe(box)
    return () => { off.abort(); seen.disconnect(); cancelAnimationFrame(frame) }
  }, [])
  return (
    <div aria-hidden className="relative mx-auto h-[330px] w-[290px] overflow-visible sm:h-[440px] sm:w-[380px]">
      <div ref={root} className="absolute inset-x-0 -top-[108px] aspect-[1120/1715] sm:-top-[142px]">
        <div className="hero-layer hero-head"><img src={hero.portrait.src} alt="" /><canvas ref={eyesCv} className="hero-eyes" width={496} height={272} /></div>
        <div className="hero-wipe"><div ref={white} className="hero-layer hero-eraser"><img src={eraser} alt="" /></div></div>
        <div ref={hat} className="hero-layer hero-beanie"><div className="hero-hat"><img src={beanie} alt="" /><canvas ref={knitCv} width={1400} height={460} /></div></div>
      </div>
    </div>
  )
}
