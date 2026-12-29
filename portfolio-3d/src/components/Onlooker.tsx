import { useEffect, useRef } from 'react'

import beanie from '../assets/hero/beanie.webp'
import eraser from '../assets/hero/eraser.webp'
import mascot from '../assets/hero/mascot.webp'
import { contact, hero } from '../content/identity'
import { faceKeys, REST, type Face } from '../lib/hero/acting'
import { loadEyes, type Eyes } from '../lib/hero/eyes'
import { knit } from '../lib/hero/knit'
import { clamp, follow } from '../lib/hero/math'

/** Reading along: looking down, lids lowered to match. */
const READING: Partial<Face> = { gy: 1, l: 0.72, r: 0.72 }
const PLEASED: Partial<Face> = { s: 0.9, l: 0.82, r: 0.82, bl: 0.6, br: 0.6, t: 0.3 }

export interface OnlookerProps {
  /** Smiling, once the message is away. */
  pleased: boolean
}

/**
 * The face from the hero, back in its hat and peering over the form. It reads
 * along with whoever is typing, and otherwise watches the pointer.
 *
 * It borrows the hero's layers (`hero.css`) and its live eyes. Decoration: the
 * hero has already introduced him.
 */
export function Onlooker({ pleased }: OnlookerProps) {
  const root = useRef<HTMLDivElement>(null)
  const eyesCanvas = useRef<HTMLCanvasElement>(null)
  const knitCanvas = useRef<HTMLCanvasElement>(null)
  const isPleased = useRef(pleased)
  isPleased.current = pleased

  useEffect(() => {
    const box = root.current
    const canvas = eyesCanvas.current
    if (!box || !canvas || !knitCanvas.current) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const stopKnitting = knit(knitCanvas.current, contact.hat, true)
    const listeners = new AbortController()
    const face: Face = { ...REST }
    let pointer: { x: number; y: number } | null = null
    let eyes: Eyes | null = null
    let [drawn, frame, last, blinkAt] = ['', 0, 0, performance.now() + 2000]

    loadEyes().then((loaded) => (eyes = loaded), () => {})
    addEventListener(
      'pointermove',
      (event) => (pointer = { x: event.clientX, y: event.clientY }),
      { passive: true, signal: listeners.signal },
    )

    const typingIn = () => {
      const field = document.activeElement
      return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field : null
    }

    /** -1 to 1, from the face to a point on the page. */
    function towards(x: number, y: number) {
      const at = box!.getBoundingClientRect()
      const dx = x - (at.left + at.width * 0.486)
      const dy = y - (at.top + at.height * 0.61)
      const distance = Math.hypot(dx, dy) || 1
      const pull = Math.min(1, distance / at.width)
      return { gx: (dx / distance) * pull, gy: (dy / distance) * pull }
    }

    function wanted(now: number): Face {
      if (isPleased.current) return { ...REST, ...PLEASED }
      if (still) return REST
      const want: Face = { ...REST }
      const field = typingIn()
      if (field) {
        // Along the line as it is typed: about where the caret would be.
        const at = field.getBoundingClientRect()
        const line = field.value.slice(field.value.lastIndexOf('\n') + 1).length
        const along = clamp((line * 9) / (at.width - 40))
        Object.assign(want, READING, { gx: (along - 0.5) * 1.6 })
      } else if (pointer) {
        Object.assign(want, towards(pointer.x, pointer.y))
      }
      if (now > blinkAt + 230) blinkAt = now + 2200 + Math.random() * 3200
      if (now > blinkAt) {
        const lids = 1 - Math.sin((Math.PI * (now - blinkAt)) / 230)
        want.l *= lids
        want.r *= lids
      }
      return want
    }

    function loop(now: number) {
      const frames = last ? Math.min(3, (now - last) / (1000 / 60)) : 1
      last = now
      const want = wanted(now)
      for (const key of faceKeys) {
        const share = still ? 1 : key === 'l' || key === 'r' ? 0.5 : 0.18
        face[key] += (want[key] - face[key]) * follow(share, frames)
      }
      const key = faceKeys.map((name) => face[name].toFixed(2)).join()
      if (eyes && key !== drawn) {
        eyes.draw(face, [canvas!])
        drawn = key
      }
      frame = requestAnimationFrame(loop)
    }

    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(loop)
    })
    onScreen.observe(box)

    return () => {
      listeners.abort()
      onScreen.disconnect()
      cancelAnimationFrame(frame)
      stopKnitting()
    }
  }, [])

  return (
    // The artwork has room above the hat and a chin below, neither wanted here:
    // the box shows it from the crown to just under the eyes.
    <div
      aria-hidden
      className="pointer-events-none relative mx-auto h-[226px] w-[330px] overflow-clip [overflow-clip-margin:0px] sm:h-[268px] sm:w-[390px]"
    >
      <div ref={root} className="absolute inset-x-0 -top-[128px] aspect-[1120/1715] sm:-top-[151px]">
        <div className="hero-layer hero-head">
          <img src={hero.portrait.src} alt="" loading="lazy" />
          <canvas ref={eyesCanvas} className="hero-eyes" width={496} height={272} />
        </div>
        <div className="hero-wipe">
          <div className="hero-layer hero-eraser">
            <img src={eraser} alt="" loading="lazy" />
          </div>
        </div>
        <div className="hero-layer hero-beanie">
          <div className="hero-hat">
            <img src={beanie} alt="" loading="lazy" />
            <img className="hero-mascot" src={mascot} alt="" loading="lazy" />
            <canvas ref={knitCanvas} width={1400} height={460} />
          </div>
        </div>
      </div>
    </div>
  )
}
