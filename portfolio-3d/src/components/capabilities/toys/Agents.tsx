import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

import type { ToyProps } from './toy'

/** The four research angles: where each lands, and when it reports back. */
const ANGLES = [
  { name: 'Restaurants', at: 'left-0 top-3', from: { x: 110, y: 66 }, back: 900 },
  { name: 'Social buzz', at: 'right-0 top-2', from: { x: -110, y: 66 }, back: 1250 },
  { name: 'Delivery', at: 'bottom-3 left-2', from: { x: 110, y: -66 }, back: 1500 },
  { name: 'Cuisine', at: 'bottom-2 right-2', from: { x: -110, y: -66 }, back: 1900 },
]

/** One question goes in, four agents go out, one answer comes back. */
export function Agents({ onDone }: ToyProps) {
  const [asked, setAsked] = useState(0)
  const [back, setBack] = useState(0)

  useEffect(() => {
    if (!asked) return
    setBack(0)
    const timers = ANGLES.map(({ back: ms }, index) =>
      setTimeout(() => {
        setBack(index + 1)
        if (index === ANGLES.length - 1) onDone()
      }, ms),
    )
    return () => timers.forEach(clearTimeout)
    // `onDone` is new each render; asking is what starts a round.
  }, [asked])

  const label = !asked
    ? 'Ask one question'
    : back < ANGLES.length
      ? 'Asking four…'
      : 'One answer. Again?'

  return (
    <div className="relative grid h-[220px] w-full max-w-[370px] place-items-center">
      {asked > 0 &&
        ANGLES.map(({ name, at, from }, index) => (
          <motion.span
            key={`${name}-${asked}`}
            initial={{ ...from, scale: 0.3, opacity: 0 }}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 170, damping: 14, delay: index * 0.08 }}
            className={`absolute rounded-full border-2 border-ink px-3 py-1.5 text-[13px] font-semibold ${at} ${
              back > index ? 'bg-lime' : 'bg-paper'
            }`}
          >
            {name}
            {back > index && ' ✓'}
          </motion.span>
        ))}
      <button
        type="button"
        onClick={() => setAsked(asked + 1)}
        className="pill relative !h-14 !bg-brand !text-base !text-white"
      >
        {label}
      </button>
    </div>
  )
}
