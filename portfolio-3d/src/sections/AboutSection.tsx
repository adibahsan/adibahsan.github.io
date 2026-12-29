import { motion } from 'framer-motion'
import { useState, type MouseEvent } from 'react'

import { about, sectionIds } from '../content/identity'
import { confetti } from '../lib/confetti'

interface Slip {
  ai: string
  adib: string
}

/** A sentence is words, and slips of the AI's to put right. */
const draft: readonly (string | Slip)[] = about.draft
const slips = draft.filter((part) => typeof part !== 'string')

/** Punctuation a slip is followed by. Kept on its line, so a full stop never wraps alone. */
const trailing = (part: string | Slip | undefined) =>
  typeof part === 'string' ? (/^[.,]/.exec(part)?.[0] ?? '') : ''

interface SlipButtonProps {
  slip: Slip
  fixed: boolean
  tilt: number
  onToggle: (event: MouseEvent) => void
}

function SlipButton({ slip, fixed, tilt, onToggle }: SlipButtonProps) {
  return (
    <motion.button
      type="button"
      layout
      aria-pressed={fixed}
      onClick={onToggle}
      whileTap={{ scale: 0.92 }}
      animate={{ rotate: fixed ? 0 : tilt }}
      className={`mr-0.5 inline-block rounded-[0.35em] border-2 px-[0.3em] leading-[1.12] transition-colors ${
        fixed
          ? 'border-lime bg-lime text-ink'
          : 'border-dashed border-white/60 text-white/70 hover:border-white hover:text-white'
      }`}
    >
      {/* Keyed, so each version of the words arrives. */}
      <motion.span
        key={fixed ? 'adib' : 'ai'}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-block"
      >
        {fixed ? slip.adib : slip.ai}
      </motion.span>
    </motion.button>
  )
}

/**
 * The bio, as a draft the AI got carried away with. Putting each slip right moves
 * the blame for it to Adib, which is the joke the headline makes.
 */
export function AboutSection() {
  const [fixed, setFixed] = useState<ReadonlySet<Slip>>(new Set())
  const done = fixed.size === slips.length
  const share = Math.round((fixed.size / slips.length) * 100)

  function toggle(slip: Slip, button: Element) {
    const next = new Set(fixed)
    if (!next.delete(slip)) next.add(slip)
    setFixed(next)
    if (next.size === slips.length) confetti(button)
  }

  function toggleAll(button: Element) {
    setFixed(new Set(done ? [] : slips))
    if (!done) confetti(button)
  }

  return (
    <section
      id={sectionIds.about}
      className="mx-auto max-w-[1240px] px-5 pt-20 text-white sm:px-10 md:pt-28"
    >
      <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-mono text-[15px] font-medium">
          <span aria-hidden className="text-lime">
            ${' '}
          </span>
          {about.heading}
        </h2>
        <p aria-live="polite" className="-rotate-2 font-hand text-[28px] leading-none text-lime">
          {done ? about.fixed : about.hint}
        </p>
      </div>

      <p className="display text-[clamp(1.9rem,5.2vw,4.6rem)] !leading-[1.32]">
        {draft.map((part, index) =>
          typeof part === 'string' ? (
            <span key={index}>
              {part.replace(/^[.,]/, '')}{' '}
            </span>
          ) : (
            <span key={index} className="whitespace-nowrap">
              <SlipButton
                slip={part}
                fixed={fixed.has(part)}
                tilt={slips.indexOf(part) % 2 ? 1.5 : -1.5}
                onToggle={(event) => toggle(part, event.currentTarget)}
              />
              {trailing(draft[index + 1])}
            </span>
          ),
        )}
      </p>

      <div className="mt-14 flex flex-wrap items-center gap-5">
        <div className="min-w-[240px] flex-1">
          <p className="mb-2 flex justify-between font-mono text-[13px]">
            <span>AI {100 - share}%</span>
            <span aria-live="polite">Blame on Adib: {share}%</span>
          </p>
          <div aria-hidden className="h-5 overflow-hidden rounded-full border-2 border-white">
            <motion.div
              className="ml-auto h-full bg-lime"
              initial={false}
              animate={{ width: `${share}%` }}
              transition={{ type: 'spring', stiffness: 140, damping: 18 }}
            />
          </div>
        </div>
        <button type="button" className="pill" onClick={(event) => toggleAll(event.currentTarget)}>
          {done ? 'Let the AI try again' : 'Fix it all'}
        </button>
      </div>
    </section>
  )
}
