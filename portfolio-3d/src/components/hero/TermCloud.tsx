import { forwardRef, type CSSProperties } from 'react'

import { hero } from '../../content/identity'

/** Three depths: nearer layers are larger, darker, and move more with the pointer. */
const DEPTHS = [
  { size: 13, colour: '#d6d6d1' },
  { size: 15, colour: '#c6c6c0' },
  { size: 18, colour: '#b4b4ae' },
]
const SYMBOL = /^[◇○✦Σ∆]$/

/** The same scatter on every load, so the composition is one that has been looked at. */
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
}

const terms = (() => {
  const random = seeded(11)
  const shuffled = hero.terms
    .map((text) => ({ text, order: random() }))
    .sort((a, b) => a.order - b.order)

  return shuffled.map(({ text }, index) => {
    // Spread by the golden ratio round a fan that leaves the headline clear.
    const angle = ((-28 + 236 * ((index * 0.618034) % 1) + random() * 10 - 5) * Math.PI) / 180
    const depth = index % DEPTHS.length
    const distance = 0.82 + random() * 0.3
    const duration = 11 + random() * 5 + depth * 1.5
    const style = {
      '--x': `${Math.cos(angle) * 52 * distance}vw`,
      '--y': `${Math.sin(angle) * 48 * distance}svh`,
      '--turn': `${random() * 24 - 12}deg`,
      fontSize: DEPTHS[depth].size,
      color: DEPTHS[depth].colour,
      animationDuration: `${duration}s`,
      animationDelay: `${index < 14 ? index * 0.16 : 1.2 + random() * duration}s`,
    } as CSSProperties

    return { text, depth, style }
  })
})()

/** Words drifting out from behind the head. Decoration: hidden from assistive tech. */
export const TermCloud = forwardRef<HTMLDivElement>(function TermCloud(_, ref) {
  return (
    <div ref={ref} className="hero-terms" aria-hidden="true">
      {DEPTHS.map((_, depth) => (
        <div key={depth} className="hero-term-layer">
          {terms
            .filter((term) => term.depth === depth)
            .map(({ text, style }) => (
              <span key={text} className={SYMBOL.test(text) ? 'is-symbol' : undefined} style={style}>
                {text}
              </span>
            ))}
        </div>
      ))}
    </div>
  )
})
