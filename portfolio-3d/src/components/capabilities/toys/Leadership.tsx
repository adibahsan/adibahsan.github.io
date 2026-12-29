import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

import type { ToyProps } from './toy'

const PRODUCTS = 5
const ENGINEERS_EACH = 3
/** Milliseconds a review takes. It cannot be clicked through. */
const REVIEW = 550

/** Five products, three engineers waiting on each: hold to review, one at a time. */
export function Leadership({ onDone }: ToyProps) {
  const [reviewed, setReviewed] = useState(0)
  const [holding, setHolding] = useState(false)
  const timer = useRef(0)
  const all = reviewed === PRODUCTS

  useEffect(() => () => clearTimeout(timer.current), [])

  function start() {
    if (holding) return
    if (all) return setReviewed(0)
    setHolding(true)
    timer.current = window.setTimeout(() => {
      setHolding(false)
      setReviewed(reviewed + 1)
      if (reviewed + 1 === PRODUCTS) onDone()
    }, REVIEW)
  }

  function stop() {
    clearTimeout(timer.current)
    setHolding(false)
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div aria-hidden className="flex gap-2.5">
        {Array.from({ length: PRODUCTS }, (_, product) => {
          const done = reviewed > product
          return (
            <motion.div
              key={product}
              initial={false}
              animate={{ y: done ? -6 : 0, rotate: done ? (product % 2 ? 4 : -4) : 0 }}
              className={`plate flex h-[86px] w-[50px] flex-col items-center justify-between rounded-xl py-2.5 sm:w-[54px] ${
                done ? '!bg-lime' : ''
              }`}
            >
              <span className="text-lg font-bold">{done && '✓'}</span>
              <span className="flex gap-1">
                {Array.from({ length: ENGINEERS_EACH }, (_, engineer) => (
                  <i key={engineer} className="size-2.5 rounded-full border border-ink bg-brand" />
                ))}
              </span>
            </motion.div>
          )
        })}
      </div>
      <button
        type="button"
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onBlur={stop}
        // Safari would take the focus off this on a press, and the blur would end it.
        onMouseDown={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key !== ' ' && event.key !== 'Enter') return
          event.preventDefault()
          if (!event.repeat) start()
        }}
        onKeyUp={stop}
        onContextMenu={(event) => event.preventDefault()}
        className="pill relative !h-12 touch-none select-none overflow-hidden !px-7"
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-left bg-lime ease-linear"
          style={{
            transform: `scaleX(${holding ? 1 : 0})`,
            transition: `transform ${holding ? REVIEW : 150}ms linear`,
          }}
        />
        <span className="relative">{all ? 'All reviewed. Again?' : 'Hold to review'}</span>
      </button>
      <p aria-live="polite" className="text-sm text-muted">
        {all ? 'Fifteen engineers unblocked' : `${reviewed} of ${PRODUCTS} products reviewed`}
      </p>
    </div>
  )
}
