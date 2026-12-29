import { useState } from 'react'

import { marqueeMarks } from '../../content/identity'
import { systems } from '../../content/systems'
import { StillDiagram } from './SystemDiagram'
import { SystemDrawer } from './SystemDrawer'

/** Where each card lies on the board, once there is room to lay them out. */
const CARDS = [
  'lg:left-[3.5%] lg:top-[8%] lg:-rotate-3',
  'lg:left-[35.5%] lg:top-[38%] lg:rotate-1',
  'lg:right-[3.5%] lg:top-[10%] lg:rotate-3',
]

/** Marks from the band above, lying in the gaps. */
const LOOSE: readonly (readonly [name: (typeof marqueeMarks)[number]['name'], at: string])[] = [
  ['Python', 'left-[41%] top-[9%] -rotate-3'],
  ['FastAPI', 'left-[50%] top-[21%] rotate-3'],
  ['LangGraph', 'left-[5%] top-[68%] rotate-3'],
  ['Qdrant', 'left-[18%] top-[83%] -rotate-3'],
  ['Docker', 'right-[6%] top-[70%] -rotate-3'],
  ['TypeScript', 'right-[16%] top-[85%] rotate-2'],
]

/** The three systems as cards on a board. Each opens in a drawer; nothing holds the scroll. */
export function SystemBoard() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <>
      <div className="dots relative flex flex-col gap-5 rounded-[36px] border-2 border-ink/10 p-4 lg:block lg:h-[690px] lg:p-0">
        {LOOSE.map(([name, at]) => (
          <span key={name} aria-hidden className={`pill absolute !hidden !h-12 lg:!inline-flex ${at}`}>
            <img
              src={marqueeMarks.find((mark) => mark.name === name)?.src}
              alt=""
              width={20}
              height={20}
              // The marks are drawn pale, for the band. Here they are ink.
              className="brightness-0"
            />
            {name}
          </span>
        ))}

        {systems.map((system, index) => (
          <button
            key={system.name}
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              // For the drawer to give focus back to: see `SystemDrawer`.
              event.currentTarget.focus()
              setOpen(index)
            }}
            className={`plate group rounded-[26px] p-4 text-left transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] hover:z-10 motion-reduce:transition-none lg:absolute lg:w-[29%] lg:hover:-translate-y-2 lg:hover:rotate-0 ${CARDS[index]}`}
          >
            <span aria-hidden className="block rounded-2xl bg-mist p-3">
              <StillDiagram system={system} step={1} className="w-full" />
            </span>
            <span className="mt-4 flex items-end justify-between gap-3">
              <span>
                <span className="display block text-[22px]">{system.name}</span>
                <span className="mt-1.5 block text-sm text-muted">{system.steps[0].lead}</span>
              </span>
              <span className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition-colors group-hover:bg-lime">
                Open
              </span>
            </span>
          </button>
        ))}
      </div>

      {open !== null && (
        <SystemDrawer index={open} onPick={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  )
}
