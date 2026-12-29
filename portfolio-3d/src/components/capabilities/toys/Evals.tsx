import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

import { chip, type ToyProps } from './toy'

/** Seconds a change takes to reach the gate and be let through, or not. */
const RUN = 1.2

/** Whether the nth change passes: one in three, and never the first. */
const passes = (change: number) => change % 3 === 2

/** Send changes at the gate. Most are only different; it lets the better ones by. */
export function Evals({ onDone }: ToyProps) {
  const [sent, setSent] = useState(0)
  const still = useReducedMotion()
  const passed = passes(sent)
  const released = Array.from({ length: sent }, (_, i) => i + 1).filter(passes).length

  useEffect(() => {
    if (!passed) return
    const timer = setTimeout(onDone, RUN * 1000)
    return () => clearTimeout(timer)
    // `onDone` is new each render; a change being sent is what starts a run.
  }, [sent])

  return (
    <div className="flex w-full max-w-[380px] flex-col items-center gap-5">
      <div aria-hidden className="relative h-[92px] w-full">
        <span className="absolute inset-x-0 bottom-3 h-0.5 bg-ink" />
        <motion.span
          key={`gate-${sent}`}
          animate={passed ? { scaleY: [1, 1, 0.12, 0.12, 1] } : { scaleY: 1 }}
          transition={{ duration: RUN, times: [0, 0.35, 0.45, 0.8, 1] }}
          className={`absolute bottom-3 left-[56%] h-[76px] w-3 origin-bottom rounded-t-md border-2 border-ink ${
            sent && !passed ? 'bg-[#ff5a4e]' : 'bg-lime'
          }`}
        />
        {sent > 0 && (
          <motion.span
            key={`change-${sent}`}
            initial={{ left: '0%', rotate: 0 }}
            animate={
              passed
                ? { left: '88%', rotate: 720 }
                : { left: ['0%', '47%', '24%'], rotate: [0, 360, 180] }
            }
            transition={{ duration: still ? 0 : RUN, ease: passed ? 'easeInOut' : 'easeOut' }}
            className="absolute bottom-3.5 grid size-10 place-items-center rounded-full border-2 border-ink bg-brand font-mono text-xs font-bold text-white"
          >
            {'</>'}
          </motion.span>
        )}
      </div>
      <p aria-live="polite" className="h-5 text-sm font-semibold">
        {!sent
          ? 'Is it better, or just different?'
          : passed
            ? 'Better. Released.'
            : 'Just different. Back to work.'}
      </p>
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => setSent(sent + 1)} className={chip()}>
          Ship a change
        </button>
        <span className="font-mono text-[13px]">
          {released} of {sent} released
        </span>
      </div>
    </div>
  )
}
