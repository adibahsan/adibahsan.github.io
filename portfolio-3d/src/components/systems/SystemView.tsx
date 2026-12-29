import { useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

import type { System } from '../../content/systems'
import { useMedia } from '../../lib/useMedia'
import { SystemDiagram, SystemFlow } from './SystemDiagram'

/** One system in full: its drawing, the part of it on show, and the proof. */
export function SystemView({ system }: { system: System }) {
  const [step, setStep] = useState(0)
  const board = useMedia('(min-width: 1024px)')
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const t = useSpring(0, { stiffness: 90, damping: 20 })
  const { lead, text } = system.steps[step]

  useEffect(() => {
    if (still) t.jump(step)
    else t.set(step)
  }, [t, step, still])

  return (
    <div className="flex flex-col gap-6">
      <div
        role="group"
        aria-label={`${system.name}: parts of the drawing`}
        className="flex rounded-full border-2 border-ink bg-paper p-1 sm:self-start"
      >
        {system.steps.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            onClick={() => setStep(i)}
            aria-pressed={step === i}
            className={`h-10 flex-1 whitespace-nowrap rounded-full px-2 text-sm font-semibold transition-colors duration-300 sm:px-5 ${
              step === i ? 'bg-ink text-white' : 'hover:bg-mist'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="max-w-[62ch] text-[17px] leading-normal text-muted">
        <strong className="font-semibold text-ink">{lead}</strong> {text}
      </p>

      <div className="dots rounded-3xl p-4 sm:p-6">
        {board ? (
          <SystemDiagram system={system} step={step} t={t} className="w-full" />
        ) : (
          <SystemFlow system={system} step={step} />
        )}
      </div>

      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {system.proof.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end border-l-2 border-ink pl-4">
            <dt className="text-sm leading-snug text-muted">{label}</dt>
            <dd className="font-display text-xl font-bold leading-tight">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
