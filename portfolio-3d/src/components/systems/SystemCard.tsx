import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import type { System } from '../../content/systems'
import { useMedia } from '../../lib/useMedia'
import { StillDiagram, SystemDiagram, SystemFlow } from './SystemDiagram'

/** Scroll spent on a pinned card's three states, in viewport heights. */
const RUNWAY = 240
/** Room above a pinned card, so the nav coming back does not cover its title. */
const TOP = 78
/** How much of each card shows above the one that covers it. */
const EDGE = 14
const BOTTOM = 24

interface StepsProps {
  system: System
  step: number
  onPick: (step: number) => void
}

/** Which part of the drawing is up, and the way to another. */
function Steps({ system, step, onPick }: StepsProps) {
  return (
    <div
      role="group"
      aria-label={`${system.name}: parts of the drawing`}
      className="flex rounded-full border-2 border-ink bg-paper p-1"
    >
      {system.steps.map(({ name }, i) => (
        <button
          key={name}
          type="button"
          onClick={() => onPick(i)}
          aria-pressed={step === i}
          className={`h-10 flex-1 whitespace-nowrap rounded-full px-2 text-sm font-semibold transition-colors duration-300 sm:px-5 ${
            step === i ? 'bg-ink text-white' : 'hover:bg-mist'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

function CardHead({ index, ...steps }: StepsProps & { index: number }) {
  const { system } = steps
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="grid size-12 shrink-0 -rotate-6 place-items-center rounded-2xl border-2 border-ink bg-lime font-display text-xl font-bold"
        >
          {index + 1}
        </span>
        <div>
          <h3 className="display text-[clamp(1.5rem,2.4vw,2.1rem)]">{system.name}</h3>
          <p className="mt-1 text-sm text-muted">{system.status}</p>
          <p className="font-mono text-[13px] font-medium text-muted">{system.stack.join(' · ')}</p>
        </div>
      </div>
      <div className="w-full sm:w-auto">
        <Steps {...steps} />
      </div>
    </header>
  )
}

function Proof({ system }: { system: System }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
      {system.proof.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end border-l-2 border-ink pl-4">
          <dt className="text-sm leading-snug text-muted">{label}</dt>
          <dd className="font-display text-xl font-bold leading-tight">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

interface CardProps {
  system: System
  index: number
  total: number
}

/** One system, held on screen while scrolling moves its drawing through three states. */
export function PinnedSystem({ system, index, total }: CardProps) {
  const runway = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: runway, offset: ['start end', 'end end'] })
  const { scrollYProgress: leaving } = useScroll({ target: runway, offset: ['end end', 'end start'] })
  const scale = useTransform(leaving, [0, 1], [1, index === total - 1 ? 1 : 0.94])

  // Scrolling picks the state and the drawing then moves to it by itself, so it
  // never comes to rest half-way between two.
  const t = useSpring(0, { stiffness: 90, damping: 20 })
  useMotionValueEvent(scrollYProgress, 'change', (p) =>
    setStep(Math.min(2, Math.max(0, Math.floor(p * 3)))),
  )
  useEffect(() => t.set(step), [t, step])

  const goTo = (target: number) => {
    const box = runway.current?.getBoundingClientRect()
    if (!box) return
    const start = box.top + window.scrollY - window.innerHeight
    window.scrollTo({ top: start + (box.height * (target + 0.5)) / 3, behavior: 'smooth' })
  }
  const current = system.steps[step]

  return (
    <>
      <div className="sticky top-0 h-screen px-10" style={{ paddingTop: TOP + index * EDGE }}>
        <motion.article
          style={{ scale, height: `calc(100vh - ${TOP + BOTTOM + (total - 1) * EDGE}px)` }}
          className="plate mx-auto flex max-w-[1360px] origin-top flex-col gap-4 rounded-[36px] px-8 py-6"
        >
          <CardHead system={system} index={index} step={step} onPick={goTo} />

          <div className="dots flex min-h-0 flex-1 rounded-3xl p-5">
            <SystemDiagram system={system} step={step} t={t} className="min-h-0 w-full" />
          </div>

          <div className="grid grid-cols-[5fr_6fr] items-start gap-10">
            <motion.p
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="min-h-[4.5em] text-[17px] leading-normal text-muted"
            >
              <strong className="font-semibold text-ink">{current.lead}</strong> {current.text}
            </motion.p>
            <Proof system={system} />
          </div>
        </motion.article>
      </div>
      <div ref={runway} style={{ height: `${RUNWAY}vh` }} />
    </>
  )
}

/** Reduced motion, or a screen too small to pin on: the same drawing, moved by its buttons. */
export function StillSystem({ system, index }: CardProps) {
  const board = useMedia('(min-width: 1024px)')
  const [step, setStep] = useState(0)
  const { lead, text } = system.steps[step]

  return (
    <article className="plate mx-4 mb-8 flex max-w-[1360px] flex-col gap-6 rounded-[28px] px-5 py-7 sm:mx-10 sm:px-8 xl:mx-auto">
      <CardHead system={system} index={index} step={step} onPick={setStep} />
      <p aria-live="polite" className="max-w-[60ch] text-[17px] leading-normal text-muted">
        <strong className="font-semibold text-ink">{lead}</strong> {text}
      </p>
      <div className="dots rounded-3xl p-4 sm:p-6">
        {board ? (
          <StillDiagram key={step} system={system} step={step} className="w-full" />
        ) : (
          <SystemFlow system={system} step={step} />
        )}
      </div>
      <Proof system={system} />
    </article>
  )
}
