import type { ReactNode } from 'react'

import { marqueeMarks } from '../../content/identity'

/**
 * A small drawing for each capability, by the name of its check.
 *
 * Each says only what the copy beside it says, and gives no figure the owner has
 * not published. All are decoration to a screen reader, which has the copy.
 */

function Tag({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'brand' | 'off' }) {
  const tones = {
    plain: 'border-ink bg-paper',
    brand: 'border-ink bg-brand text-white',
    off: 'border-dashed border-quiet text-muted',
  }
  return (
    <span className={`rounded-full border-2 px-2.5 py-1.5 text-[13px] font-semibold sm:px-3 leading-none ${tones[tone]}`}>
      {children}
    </span>
  )
}

/** One sentence, split into the constraints it holds. */
function Retrieval() {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="plate -rotate-1 rounded-2xl px-4 py-3 text-center text-[15px] font-medium leading-snug">
        “somewhere in Colombo under 5,000 LKR with a Sampath Bank offer”
      </p>
      <span className="h-5 w-0.5 bg-ink" />
      <p className="flex flex-wrap justify-center gap-2">
        <Tag tone="brand">Colombo</Tag>
        <Tag tone="brand">under 5,000 LKR</Tag>
        <Tag tone="brand">Sampath Bank</Tag>
        <Tag tone="off">cuisine: not asked</Tag>
      </p>
    </div>
  )
}

/** One question, fanned out. */
function Agents() {
  const angles = ['Restaurants', 'Social buzz', 'Delivery', 'Cuisine trends']
  return (
    <div className="flex w-full max-w-[360px] items-center">
      <span className="plate rounded-2xl px-4 py-3 text-[15px] font-semibold">Agent</span>
      <svg viewBox="0 0 60 176" className="h-44 min-w-0 flex-1" preserveAspectRatio="none">
        {angles.map((angle, i) => (
          <path
            key={angle}
            d={`M0 88C30 88 30 ${22 + i * 44} 60 ${22 + i * 44}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <span className="flex h-44 flex-col justify-around">
        {angles.map((angle) => (
          <Tag key={angle}>{angle}</Tag>
        ))}
      </span>
    </div>
  )
}

/** Nothing gets to release except through the gate. */
function Evals() {
  return (
    <div className="flex flex-col items-center gap-5">
      <p className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
        <Tag>change</Tag>
        <span className="rotate-90 leading-none sm:rotate-0">→</span>
        <Tag>evals</Tag>
        <span className="rotate-90 leading-none sm:rotate-0">→</span>
        <span className="plate -rotate-3 rounded-xl !bg-brand px-3 py-2.5 sm:px-4 sm:py-3 font-display text-lg font-bold text-white">
          gate
        </span>
        <span className="rotate-90 leading-none sm:rotate-0">→</span>
        <Tag>release</Tag>
      </p>
      <span className="font-hand text-[26px] leading-none text-brand">
        better, or just different?
      </span>
    </div>
  )
}

/** Three layers, with a few of the marks from the band above. */
function Product() {
  const layers = [
    ['Web', ['Next.js', 'React', 'TypeScript']],
    ['Mobile', ['Expo', 'React']],
    ['Backend', ['FastAPI', 'Kotlin', 'PostgreSQL']],
  ] as const
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2.5">
      {layers.map(([layer, names]) => (
        <p key={layer} className="plate flex items-center justify-between rounded-2xl px-4 py-2.5 text-[15px] font-semibold">
          {layer}
          <span className="flex gap-3">
            {names.map((name) => (
              <img
                key={name}
                src={marqueeMarks.find((mark) => mark.name === name)?.src}
                alt=""
                width={20}
                height={20}
                // The marks are drawn pale, for the band. Here they are ink.
                className="brightness-0"
              />
            ))}
          </span>
        </p>
      ))}
    </div>
  )
}

/** Fifteen engineers, five products. */
function Leadership() {
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="grid grid-cols-5 gap-2.5">
        {Array.from({ length: 5 }, (_, product) => (
          <span key={product} className="plate size-12 rounded-xl" />
        ))}
        {Array.from({ length: 15 }, (_, engineer) => (
          <span key={engineer} className="mx-auto size-5 rounded-full border-2 border-ink bg-brand" />
        ))}
      </span>
      <span className="text-sm font-semibold">5 products, 15 engineers</span>
    </div>
  )
}

export const visuals = {
  retrieval: Retrieval,
  agents: Agents,
  evals: Evals,
  product: Product,
  leadership: Leadership,
}
