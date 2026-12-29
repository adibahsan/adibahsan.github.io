// PROTOTYPE A. deckerj.com's projects view: an open board, and a drawer you can click out of. Nothing is pinned.
import { useEffect, useRef, useState } from 'react'
import { StillDiagram } from '../components/systems/SystemDiagram'
import { marqueeMarks } from '../content/identity'
import { systems } from '../content/systems'
import { SystemView } from './SystemView'

const TILES = [
  'lg:left-[3.5%] lg:top-[8%] lg:-rotate-3', 'lg:left-[35.5%] lg:top-[38%] lg:rotate-1', 'lg:right-[3.5%] lg:top-[10%] lg:rotate-3',
]
const PILLS: [string, string][] = [
  ['Python', 'left-[41%] top-[9%] -rotate-3'], ['FastAPI', 'left-[50%] top-[21%] rotate-3'], ['LangGraph', 'left-[5%] top-[68%] rotate-3'], ['Qdrant', 'left-[18%] top-[83%] -rotate-3'],
  ['Docker', 'right-[6%] top-[70%] -rotate-3'], ['TypeScript', 'right-[16%] top-[85%] rotate-2'],
]

function Drawer({ index, onMove, onClose }: { index: number; onMove: (i: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const system = systems[index]
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null
    const el = dialog.current
    if (!el?.open) el?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = ''; el?.close(); from?.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => { dialog.current?.scrollTo(0, 0) }, [index])
  // Slides back out before it goes.
  const leave = () => {
    const el = dialog.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    el.dataset.leaving = ''
    setTimeout(onClose, 330)
  }
  return (
    <dialog ref={dialog} className="proto-drawer" aria-labelledby="proto-title"
      onCancel={(e) => { e.preventDefault(); leave() }} onClick={(e) => e.target === e.currentTarget && leave()}>
      <div className="min-h-full px-5 pb-8 sm:px-10">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-paper/90 px-5 py-4 backdrop-blur sm:-mx-10 sm:px-10">
          <span className="pill !h-9 !px-4">System {index + 1} of {systems.length}</span>
          <button type="button" onClick={leave} className="pill !h-11">Close <span aria-hidden>✕</span></button>
        </div>
        <h3 id="proto-title" className="display mt-3 text-[clamp(1.9rem,3.4vw,3rem)]">{system.name}</h3>
        <p className="mb-6 mt-2 font-mono text-[13px] font-medium text-muted">{system.status} · {system.stack.join(' · ')}</p>
        <SystemView key={system.name} system={system} />
        <div className="mt-8 flex justify-between gap-3 border-t-2 border-ink pt-6">
          <button type="button" className="pill" onClick={leave}>← Back to the page</button>
          <button type="button" className="pill !bg-lime" onClick={() => onMove((index + 1) % systems.length)}>Next system →</button>
        </div>
      </div>
    </dialog>
  )
}

export function ProjectsBoard() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section id="projects" className="mx-auto max-w-[1360px] px-4 pt-28 sm:px-10 md:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h2 className="display text-[clamp(2.25rem,5.4vw,4.75rem)]">Selected <span className="text-quiet">systems.</span></h2>
        <p className="max-w-[34ch] leading-relaxed text-muted">The code is private, so here is the architecture instead. Open one.</p>
      </div>
      <div className="dots relative mt-10 flex flex-col gap-5 rounded-[36px] border-2 border-ink/10 p-4 lg:block lg:h-[690px] lg:p-0">
        {PILLS.map(([name, at]) => (
          <span key={name} aria-hidden className={`pill absolute !hidden !h-12 lg:!inline-flex ${at}`}>
            <img src={marqueeMarks.find((m) => m.name === name)?.src} alt="" width={20} height={20} className="brightness-0" />{name}
          </span>
        ))}
        {systems.map((system, i) => (
          <button key={system.name} type="button" onClick={(e) => { e.currentTarget.focus(); setOpen(i) }} aria-haspopup="dialog"
            className={`plate group rounded-[26px] p-4 text-left transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.3,1.5,.5,1)] hover:z-20 lg:absolute lg:w-[29%] lg:hover:-translate-y-2 lg:hover:rotate-0 ${TILES[i]}`}>
            <span aria-hidden className="block rounded-2xl bg-mist p-3"><StillDiagram system={system} step={1} className="w-full" /></span>
            <span className="mt-4 flex items-end justify-between gap-3">
              <span>
                <span className="display block text-[22px]">{system.name}</span>
                <span className="mt-1.5 block text-sm text-muted">{system.steps[0].lead}</span>
              </span>
              <span className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition-colors group-hover:bg-lime">Open</span>
            </span>
          </button>
        ))}
      </div>
      {open !== null && <Drawer index={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </section>
  )
}
