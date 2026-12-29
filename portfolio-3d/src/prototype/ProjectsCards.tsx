// PROTOTYPE C. Cards that open where they are. Nothing pinned, nothing over the page.
import { useState } from 'react'
import { systems } from '../content/systems'
import { SystemView } from './SystemView'

export function ProjectsCards() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="projects" className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40">
      <h2 className="display text-center text-[clamp(2.25rem,5.4vw,4.75rem)]">Three systems,<br /><span className="text-quiet">drawn as they work.</span></h2>
      <div className="mt-12 flex flex-col gap-5">
        {systems.map((system, i) => (
          <article key={system.name} className="plate rounded-[28px]">
            <h3>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-4 rounded-[26px] p-5 text-left sm:gap-6 sm:p-7">
                <span aria-hidden className={`grid size-12 shrink-0 -rotate-6 place-items-center rounded-2xl border-2 border-ink font-display text-xl font-bold ${open === i ? 'bg-lime' : 'bg-paper'}`}>{i + 1}</span>
                <span className="flex-1"><span className="display block text-[clamp(1.4rem,2.6vw,2.2rem)]">{system.name}</span><span className="mt-1 block text-sm text-muted">{system.steps[0].lead} {system.stack.join(' · ')}</span></span>
                <span className="pill !h-10 !px-4" aria-hidden>{open === i ? 'Close ✕' : 'Open +'}</span>
              </button>
            </h3>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className={`overflow-hidden ${open === i ? '' : 'invisible'}`}><div className="px-5 pb-7 sm:px-7"><SystemView system={system} /></div></div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
