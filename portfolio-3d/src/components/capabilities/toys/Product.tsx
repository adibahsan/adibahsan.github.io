import { motion } from 'framer-motion'
import { useState } from 'react'

import { marqueeMarks } from '../../../content/identity'
import { chip, type ToyProps } from './toy'

type MarkName = (typeof marqueeMarks)[number]['name']

const LAYERS: readonly { name: string; marks: readonly MarkName[] }[] = [
  { name: 'Web', marks: ['Next.js', 'React', 'TypeScript'] },
  { name: 'Mobile', marks: ['Expo', 'React'] },
  { name: 'Backend', marks: ['FastAPI', 'Kotlin', 'PostgreSQL'] },
  { name: 'Containers', marks: ['Docker'] },
]

/** Drop the layers on one another until there is something to ship. */
export function Product({ onDone }: ToyProps) {
  const [stack, setStack] = useState<typeof LAYERS>([])
  const loose = LAYERS.filter((layer) => !stack.includes(layer))

  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-4">
      <div className="flex h-[196px] w-full flex-col-reverse gap-1">
        {stack.map((layer) => (
          <motion.p
            key={layer.name}
            initial={{ y: -150, rotate: -5 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 15 }}
            className="plate flex h-11 shrink-0 items-center justify-between rounded-xl px-4 text-[15px] font-semibold"
          >
            {layer.name}
            <span className="flex gap-2.5">
              {layer.marks.map((name) => (
                <img
                  key={name}
                  src={marqueeMarks.find((mark) => mark.name === name)?.src}
                  alt={name}
                  width={19}
                  height={19}
                  // The marks are drawn pale, for the band. Here they are ink.
                  className="brightness-0"
                />
              ))}
            </span>
          </motion.p>
        ))}
        {!stack.length && (
          <p className="grid h-full place-items-center font-hand text-[28px] text-muted">
            stack it up
          </p>
        )}
      </div>
      <div className="flex min-h-[88px] flex-wrap content-start justify-center gap-2">
        {loose.map((layer) => (
          <button
            key={layer.name}
            type="button"
            className={chip()}
            onClick={() => {
              setStack([...stack, layer])
              if (loose.length === 1) onDone()
            }}
          >
            + {layer.name}
          </button>
        ))}
        {!loose.length && (
          <button type="button" className={chip()} onClick={() => setStack([])}>
            It ships. Rebuild?
          </button>
        )}
      </div>
    </div>
  )
}
