import { motion } from 'framer-motion'
import { useState } from 'react'

import { chip, type ToyProps } from './toy'

const CROWD = Array.from({ length: 40 }, (_, place) => place)

/** The constraints in one sentence, and which of the crowd each lets through. */
const RULES = [
  { name: 'in Colombo', fits: (place: number) => place % 2 === 0 },
  { name: 'under 5,000 LKR', fits: (place: number) => place % 3 !== 1 },
  { name: 'Sampath Bank offer', fits: (place: number) => place % 5 < 2 },
]

/** Switch the constraints on, and the crowd thins to what meets all of them. */
export function Retrieval({ onDone }: ToyProps) {
  const [on, setOn] = useState<readonly string[]>([])
  const rules = RULES.filter((rule) => on.includes(rule.name))
  const fits = (place: number) => rules.every((rule) => rule.fits(place))

  function toggle(name: string) {
    const next = on.includes(name) ? on.filter((other) => other !== name) : [...on, name]
    setOn(next)
    if (next.length === RULES.length) onDone()
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div aria-hidden className="grid grid-cols-10 gap-2">
        {CROWD.map((place) => (
          <motion.span
            key={place}
            initial={false}
            animate={fits(place) ? { scale: 1, opacity: 1 } : { scale: 0.35, opacity: 0.25 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: (place % 10) * 0.015 }}
            className={`size-5 rounded-full border-2 border-ink ${
              on.length && fits(place) ? 'bg-brand' : 'bg-paper'
            }`}
          />
        ))}
      </div>
      <p aria-live="polite" className="font-mono text-[13px] font-medium">
        {on.length
          ? `${CROWD.filter(fits).length} of ${CROWD.length} still fit`
          : 'Somewhere to eat…'}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {RULES.map(({ name }) => (
          <button
            key={name}
            type="button"
            aria-pressed={on.includes(name)}
            onClick={() => toggle(name)}
            className={chip(on.includes(name))}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
