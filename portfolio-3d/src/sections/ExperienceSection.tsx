import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import { PixelAdib } from '../components/PixelAdib'
import { SectionHeading } from '../components/SectionHeading'
import { experience, sectionIds } from '../content/identity'
import { confetti } from '../lib/confetti'

/** The content is newest first. Stairs go up. */
const steps = [...experience.entries].reverse()
const TOP = steps.length - 1

/** Each step's width, and how high the nth stands, as percentages of the staircase. */
const WIDTH = 100 / steps.length
const height = (step: number) => 14 + step * 11.5
const middle = (step: number) => `${(step + 0.5) * WIDTH}%`

const HOP = 0.45

/** The career as a staircase, a step for each role. It opens at the top, on the job he has. */
export function ExperienceSection() {
  const section = useRef<HTMLElement>(null)
  const flag = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()
  const [{ at, from }, setHop] = useState({ at: TOP, from: TOP })
  const { when, role, place, text } = steps[at]

  function go(to: number) {
    if (to < 0 || to > TOP || to === at) return
    setHop({ at: to, from: at })
  }

  useEffect(() => {
    if (at !== TOP || from === TOP) return
    const landed = setTimeout(() => flag.current && confetti(flag.current), HOP * 1000)
    return () => clearTimeout(landed)
  }, [at, from])

  // Arrow keys work without focus, but only while the stairs hold the middle of
  // the screen, and never where they already mean something.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!by || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, dialog, [role=tablist]')) return
      const box = section.current?.getBoundingClientRect()
      if (!box || box.top > innerHeight / 2 || box.bottom < innerHeight / 2) return
      go(at + by)
    }
    addEventListener('keydown', onKeyDown)
    return () => removeEventListener('keydown', onKeyDown)
  })

  const stays = from === at || still

  return (
    <section
      ref={section}
      id={sectionIds.experience}
      className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40"
    >
      <SectionHeading hint={experience.hint} className="text-center">
        {experience.heading}
      </SectionHeading>

      <div className="dots relative mt-10 overflow-hidden rounded-[36px] border-2 border-ink/10">
        <div
          aria-live="polite"
          // As tall as the longest on a phone, so the stairs below stay put.
          className="min-h-[300px] p-6 sm:min-h-0 sm:p-10 lg:absolute lg:left-0 lg:top-0 lg:w-[56%]"
        >
          <motion.div key={at} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-mono text-[13px] font-medium text-muted">{when}</p>
            <h3 className="display mt-1 text-[clamp(1.7rem,3vw,2.7rem)]">{role}</h3>
            <p className="mt-1 font-semibold">{place}</p>
            <p className="mt-3 max-w-[46ch] leading-relaxed text-muted">{text}</p>
          </motion.div>
        </div>

        <div className="relative h-[330px] lg:h-[620px]">
          {steps.map((step, index) => (
            <button
              key={step.role}
              type="button"
              onClick={() => go(index)}
              aria-current={index === at ? 'step' : undefined}
              aria-label={`${step.year}, ${step.role}`}
              style={{
                left: `${index * WIDTH}%`,
                width: `${WIDTH}%`,
                height: `${height(index)}%`,
              }}
              className={`absolute bottom-0 flex flex-col items-center border-2 border-b-0 border-r-0 border-ink pt-2.5 text-center -outline-offset-4 transition-colors ${
                index <= at ? 'bg-lime' : 'bg-paper hover:bg-mist'
              }`}
            >
              <b className="font-display text-sm sm:text-xl">{step.year}</b>
              <span className="mt-0.5 hidden text-[13px] font-medium leading-tight sm:block">
                {step.short}
              </span>
            </button>
          ))}

          <span
            ref={flag}
            aria-hidden
            className="absolute right-[1.3%] h-[78px] w-0.5 bg-ink sm:h-14"
            style={{ bottom: `${height(TOP)}%` }}
          >
            <i className="absolute right-0 top-0 h-5 w-7 border-2 border-ink bg-brand sm:h-6 sm:w-9" />
          </span>

          {/* Keyed by the hop, so each starts from the step he is on. */}
          <motion.div
            key={`${from}-${at}`}
            className="pointer-events-none absolute size-12 sm:size-20"
            style={{ x: '-50%' }}
            initial={{ left: middle(from), bottom: `${height(from)}%` }}
            animate={{
              left: middle(at),
              bottom: stays
                ? `${height(at)}%`
                : [
                    `${height(from)}%`,
                    `${Math.max(height(from), height(at)) + 13}%`,
                    `${height(at)}%`,
                  ],
              rotate: stays ? 0 : [0, at > from ? 9 : -9, 0],
            }}
            transition={{ duration: still ? 0 : HOP, ease: 'easeInOut' }}
          >
            <PixelAdib className="size-full" />
          </motion.div>
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          aria-disabled={at === 0}
          onClick={() => go(at - 1)}
          className="pill aria-disabled:opacity-40"
        >
          ← Step down
        </button>
        <button
          type="button"
          aria-disabled={at === TOP}
          onClick={() => go(at + 1)}
          className="pill !bg-lime aria-disabled:opacity-40"
        >
          Step up →
        </button>
      </div>
    </section>
  )
}
