// PROTOTYPE. One system: its three-state drawing, the words for the state, and the proof.
import { useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { SystemDiagram, SystemFlow } from '../components/systems/SystemDiagram'
import type { System } from '../content/systems'
import { useMedia } from '../lib/useMedia'

export function StepPills({ system, step, onPick }: { system: System; step: number; onPick: (i: number) => void }) {
  return (
    <div role="group" aria-label={`${system.name}: parts of the drawing`} className="flex w-full rounded-full border-2 border-ink bg-paper p-1 sm:w-auto">
      {system.steps.map(({ name }, i) => (
        <button key={name} type="button" aria-pressed={i === step} onClick={() => onPick(i)}
          className={`h-10 flex-1 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors sm:px-5 ${i === step ? 'bg-ink text-white' : 'hover:bg-mist'}`}>
          {name}
        </button>
      ))}
    </div>
  )
}

export function Drawing({ system, step, className = '' }: { system: System; step: number; className?: string }) {
  const wide = useMedia('(min-width: 1024px)')
  const t = useSpring(step, { stiffness: 90, damping: 20 })
  useEffect(() => t.set(step), [t, step])
  return wide ? <SystemDiagram system={system} step={step} t={t} className={`w-full ${className}`} /> : <SystemFlow system={system} step={step} />
}

export function SystemView({ system }: { system: System }) {
  const [step, setStep] = useState(0)
  const { lead, text } = system.steps[step]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex"><StepPills system={system} step={step} onPick={setStep} /></div>
      <p className="max-w-[62ch] text-[17px] leading-normal text-muted"><strong className="font-semibold text-ink">{lead}</strong> {text}</p>
      <div className="dots rounded-3xl p-4 sm:p-6"><Drawing system={system} step={step} /></div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {system.proof.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end border-l-2 border-ink pl-4">
            <dt className="text-sm text-muted">{label}</dt><dd className="font-display text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
