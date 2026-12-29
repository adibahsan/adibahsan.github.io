// PROTOTYPE B. deckerj.com's "Many hats": one pinned scene for all three systems, that says how far along you are and lets you out.
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState } from 'react'
import { systems } from '../content/systems'
import { useMedia } from '../lib/useMedia'
import { Drawing, StepPills, SystemView } from './SystemView'

export function ProjectsScene() {
  const scene = useRef<HTMLDivElement>(null)
  const after = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0) // 0 to 8: three systems, three states each
  const roomy = useMedia('(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)')
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (p) => setAt(Math.min(8, Math.floor(p * 9))))
  const goTo = (i: number) => {
    const el = scene.current!
    window.scrollTo({ top: el.offsetTop + ((i + 0.4) / 9) * (el.offsetHeight - innerHeight), behavior: 'smooth' })
  }
  const [index, step] = [Math.floor(at / 3), at % 3]
  const system = systems[index]
  const { lead, text } = system.steps[step]

  if (!roomy)
    return (
      <section id="projects" className="px-4 pt-28 sm:px-10">
        <h2 className="display mb-10 text-center text-[clamp(2.25rem,5.4vw,4.75rem)]">Three systems, <span className="text-quiet">one scene.</span></h2>
        {systems.map((s) => <article key={s.name} className="plate mb-8 rounded-[28px] p-5 sm:p-8"><h3 className="display mb-5 text-2xl">{s.name}</h3><SystemView system={s} /></article>)}
      </section>
    )
  return (
    <section id="projects" className="pt-28">
      <div ref={scene} className="relative h-[330vh]">
        <div className="sticky top-0 flex h-screen flex-col items-center bg-[#eef0ff] px-10 pb-6 pt-7">
          <h2 className="display text-[clamp(2rem,3.4vw,3rem)]">Three systems, <span className="text-quiet">drawn as they work.</span></h2>
          <div className="mt-4 flex items-center gap-2">
            {systems.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2">
                {i > 0 && <span className="h-0.5 w-8 bg-ink/20"><motion.span className="block h-full origin-left bg-ink" animate={{ scaleX: index >= i ? 1 : 0 }} /></span>}
                <button type="button" onClick={() => goTo(i * 3)} aria-current={index === i || undefined}
                  className={`h-11 rounded-full px-5 text-sm font-semibold transition-colors ${index === i ? 'plate' : 'text-muted hover:text-ink'}`}>{s.name}</button>
              </div>
            ))}
          </div>
          <div className="plate mt-4 flex min-h-0 w-full max-w-[1240px] flex-1 flex-col rounded-[28px] p-5">
            <div className="mb-3 flex items-center justify-between gap-6">
              <p className="font-mono text-[13px] font-medium text-muted">{system.status} · {system.stack.join(' · ')}</p>
              <StepPills system={system} step={step} onPick={(i) => goTo(index * 3 + i)} />
            </div>
            <div className="dots flex min-h-0 flex-1 rounded-2xl p-4"><Drawing key={system.name} system={system} step={step} className="min-h-0" /></div>
          </div>
          <div className="mt-4 flex w-full max-w-[1240px] items-center justify-between gap-8">
            <p className="text-[17px] text-muted"><strong className="font-semibold text-ink">{lead}</strong> {text}</p>
            <button type="button" className="pill shrink-0" onClick={() => after.current?.scrollIntoView({ behavior: 'smooth' })}>
              <span className="font-mono text-[13px] text-muted">{at + 1} / 9</span> Skip ahead ↓
            </button>
          </div>
        </div>
      </div>
      <div ref={after} />
    </section>
  )
}
