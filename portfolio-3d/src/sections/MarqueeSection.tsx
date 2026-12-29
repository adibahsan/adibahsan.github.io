import { useLayoutEffect, useRef, type RefObject } from 'react'

import { marqueeMarks, sectionIds } from '../content/identity'
import { marqueeAtRest, marqueeShift } from '../lib/scroll'

type Mark = (typeof marqueeMarks)[number]

/** The design splits the 21 marks across the two rows: first 11, then the rest. */
const rightwardMarks = marqueeMarks.slice(0, 11)
const leftwardMarks = marqueeMarks.slice(11)

/**
 * Copies of each row laid end to end. This is travel buffer, not an infinite
 * loop: the rows move a few hundred px across the section's whole pass, so there
 * is no wrap to reset. A row of pills is about 1,600px, and sits one copy left
 * of its natural place, so five leave the trailing edge past 6,000px.
 */
const COPIES = 5

/** One copy's width, as a share of the row's own. */
const PARKED = `translateX(-${100 / COPIES}%)`

interface MarqueeRowProps {
  marks: readonly Mark[]
  /** Where the row sits until the first scroll reading, in px. */
  restingShift: number
  rowRef: RefObject<HTMLDivElement>
}

/**
 * One row of technology marks, sliding as a unit.
 *
 * The outer element parks the row a copy's width left of where it would
 * naturally sit, so the travel happens inside the middle copy and neither end
 * comes into view. Parking is static and separate from the transform below
 * precisely so it applies on the first paint, before any scroll has been read.
 */
function MarqueeRow({ marks, restingShift, rowRef }: MarqueeRowProps) {
  return (
    <div aria-hidden className="w-max" style={{ transform: PARKED }}>
      <div
        ref={rowRef}
        className="flex w-max gap-3"
        style={{
          transform: `translateX(${restingShift}px)`,
          willChange: 'transform',
        }}
      >
        {Array.from({ length: COPIES }).flatMap((_, copy) =>
          marks.map((mark) => (
            <div
              key={`${copy}-${mark.name}`}
              className="flex h-14 shrink-0 items-center gap-3 rounded-full border-2 border-white/25 px-6 font-display text-[17px] font-bold tracking-tight text-white"
            >
              <img src={mark.src} alt="" loading="lazy" width={22} height={22} />
              {mark.name}
            </div>
          )),
        )}
      </div>
    </div>
  )
}

/**
 * A band of technology marks that slides as the page scrolls — the top row
 * right, the bottom row left — so the section reads as motion rather than as a
 * grid.
 */
export function MarqueeSection() {
  const band = useRef<HTMLElement>(null)
  const rightRow = useRef<HTMLDivElement>(null)
  const leftRow = useRef<HTMLDivElement>(null)

  // Layout rather than passive: on a reload that restores a scroll position
  // inside the band, an effect would let the browser paint the resting
  // transform for a frame before correcting it.
  useLayoutEffect(() => {
    const section = band.current
    const right = rightRow.current
    const left = leftRow.current
    if (!section || !right || !left) return

    // Written straight to the nodes rather than held in state: the rows are a
    // hundred pills between them, and re-rendering that on every scroll event to move a
    // transform React never reads back would be the whole cost of the effect.
    //
    // The section is measured each time rather than cached, so the rows stay
    // correct through anything that moves the page under them — a late webfont,
    // an image settling, a section added above. One rect read against clean
    // layout is cheaper than the staleness caching it would buy.
    const update = () => {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const shift = marqueeShift(window.scrollY, sectionTop, window.innerHeight)

      right.style.transform = `translateX(${shift.rightward}px)`
      left.style.transform = `translateX(${shift.leftward}px)`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    // Both the viewport height and the section's position feed the offset, and
    // a resize changes them without scrolling anything.
    window.addEventListener('resize', update, { passive: true })

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <section
      ref={band}
      id={sectionIds.marquee}
      className="flex flex-col gap-3 py-20 md:py-28"
    >
      {/* Said once here; the five copies of each name are left to the eye. */}
      <p className="sr-only">Built with {marqueeMarks.map((mark) => mark.name).join(', ')}.</p>
      <MarqueeRow
        marks={rightwardMarks}
        restingShift={marqueeAtRest.rightward}
        rowRef={rightRow}
      />
      <MarqueeRow marks={leftwardMarks} restingShift={marqueeAtRest.leftward} rowRef={leftRow} />
    </section>
  )
}
