// PROTOTYPE. Three ways through the career. Each opens on the current job, since that is what most people came for.
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { experience } from '../content/identity'
import { burst, Hand } from './bits'
import { HatFace } from './HatFace'
import { mascots } from './mascots'

/** Oldest first, with the jokes each view needs. */
const JOBS = [...experience.entries].reverse().map((job, i) => ({ ...job, ...[
  { year: '2015', short: 'Student', hat: ['STILL', 'IN CLASS'], v: '0.1', bug: 'No tests. Plenty of exams.' },
  { year: '2019', short: 'Junior', hat: ['HELLO', 'WORLD'], v: '1.0', bug: 'Still looking for the coffee machine.' },
  { year: '2021', short: 'Engineer', hat: ['SHIP IT'], v: '2.0', bug: 'Thinks in coroutines.' },
  { year: '2022', short: 'Senior', hat: ['PROD IS FINE', 'PROBABLY'], v: '3.0', bug: 'Answers questions with better questions.' },
  { year: '2024', short: 'Associate lead', hat: ['ASK ME', 'LATER'], v: '4.0', bug: 'Meetings now ship with the product.' },
  { year: '2026', short: 'Tech lead', hat: ['WE NEED', 'MORE TOKENS'], v: '5.0', bug: 'Writes less of the code. Takes all of the blame.' },
][i] }))
const LAST = JOBS.length - 1
const Head = ({ lead, rest, note }: { lead: string; rest: string; note: string }) => (
  <div className="text-center"><h2 className="display text-[clamp(2.25rem,5.4vw,4.75rem)]">{lead}<br /><span className="text-quiet">{rest}</span></h2><p className="mt-4"><Hand className="text-brand">{note}</Hand></p></div>
)
const wrap = 'mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40'

// ---- A. Hats
export function CareerHats() {
  const [at, setAt] = useState(LAST)
  const job = JOBS[at]
  return (
    <section id="experience" className={wrap}>
      <Head lead="Seven years." rest="Six hats." note="slide through them" />
      <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
        <HatFace rows={job.hat} />
        <div aria-live="polite" className="min-h-[290px]">
          <motion.div key={at} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }}>
            <p className="font-display text-[clamp(3.6rem,9vw,7.5rem)] font-bold leading-none tracking-tighter text-brand">{job.year}</p>
            <h3 className="display mt-3 text-[clamp(1.6rem,3vw,2.6rem)]">{job.role}</h3>
            <p className="mt-2 font-semibold">{job.place} <span className="font-normal text-muted">· {job.when}</span></p>
            <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-muted">{job.text}</p>
          </motion.div>
        </div>
      </div>
      <div className="mx-auto mt-6 max-w-[980px]">
        <input type="range" min={0} max={LAST} step={1} value={at} onChange={(e) => setAt(+e.target.value)} aria-label="Year" aria-valuetext={`${job.year}, ${job.role}`} className="proto-range" style={{ '--p': `${(at / LAST) * 100}%` } as React.CSSProperties} />
        <div className="mt-3 flex justify-between">{JOBS.map((j, i) => <button key={j.v} type="button" tabIndex={-1} onClick={() => setAt(i)} className={`w-[52px] text-center text-[11px] font-semibold leading-tight sm:w-24 sm:text-sm ${i === at ? 'text-ink' : 'text-muted hover:text-ink'}`}>{j.short}</button>)}</div>
      </div>
    </section>
  )
}

// ---- B. Release notes
export function CareerReleases() {
  const [at, setAt] = useState(LAST)
  const [way, setWay] = useState(1)
  const go = (i: number) => { setWay(i > at ? 1 : -1); setAt(i) }
  const job = JOBS[at]
  return (
    <section id="experience" className={wrap}>
      <Head lead="Release notes." rest="No breaking changes." note="roll him back a version" />
      <article className="plate mt-12 grid overflow-clip rounded-[32px] lg:grid-cols-[250px_1fr]">
        <ol className="flex gap-2 overflow-x-auto border-b-2 border-ink bg-mist p-4 lg:flex-col lg:border-b-0 lg:border-r-2 lg:p-5">
          {JOBS.map((j, i) => ({ j, i })).reverse().map(({ j, i }) => <li key={j.v} className="shrink-0"><button type="button" aria-current={at === i || undefined} onClick={() => go(i)} className={`flex h-12 w-full items-center gap-3 rounded-full border-2 px-4 text-left text-sm font-semibold transition-colors ${at === i ? 'border-ink bg-ink text-white' : 'border-transparent hover:border-ink'}`}><span className="font-mono text-[13px]">v{j.v}</span>{j.short}{i === LAST && <span className="ml-auto rounded-full border border-ink bg-lime px-2 text-[11px] text-ink">latest</span>}</button></li>)}
        </ol>
        <div className="p-6 sm:p-10">
          <div className="flex items-end justify-between gap-4">
            <div className="flex h-[clamp(5rem,13vw,10.5rem)] items-center overflow-hidden font-display text-[clamp(4.6rem,13vw,10.5rem)] font-bold leading-none tracking-tighter">
              <span className="text-quiet">v</span>
              <AnimatePresence mode="popLayout" initial={false} custom={way}><motion.span key={job.v} custom={way} variants={{ in: (d: number) => ({ y: `${d * 100}%`, opacity: 0 }), on: { y: 0, opacity: 1 }, out: (d: number) => ({ y: `${d * -100}%`, opacity: 0 }) }} initial="in" animate="on" exit="out" transition={{ type: 'spring', stiffness: 220, damping: 24 }}>{job.v}</motion.span></AnimatePresence>
            </div>
            <div className="mb-3 flex gap-2"><button type="button" aria-label="Older version" disabled={at === 0} onClick={() => go(at - 1)} className="pill !px-4 disabled:opacity-40">↓</button><button type="button" aria-label="Newer version" disabled={at === LAST} onClick={() => go(at + 1)} className="pill !px-4 disabled:opacity-40">↑</button></div>
          </div>
          <div aria-live="polite" className="mt-6 min-h-[270px]">
            <motion.div key={at} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h3 className="display text-[clamp(1.6rem,3vw,2.4rem)]">{job.role}</h3><p className="mt-1 text-sm font-semibold">{job.place} <span className="font-normal text-muted">· {job.when}</span></p>
              <dl className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-[130px_1fr]">
                <dt><span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-[13px] font-semibold">What’s new</span></dt><dd className="max-w-[58ch] leading-relaxed">{job.text}</dd>
                <dt><span className="rounded-full border-2 border-dashed border-ink px-3 py-1 text-[13px] font-semibold">Known issues</span></dt><dd className="max-w-[58ch] leading-relaxed text-muted">{job.bug}</dd>
              </dl>
            </motion.div>
          </div>
        </div>
      </article>
    </section>
  )
}

// ---- C. Stairs
export function CareerStairs() {
  const [at, setAt] = useState(LAST)
  const [from, setFrom] = useState(LAST)
  const flag = useRef<HTMLSpanElement>(null), section = useRef<HTMLElement>(null)
  const go = (i: number) => { if (i < 0 || i > LAST || i === at) return; setFrom(at); setAt(i); if (i === LAST) setTimeout(() => flag.current && burst(flag.current), 420) }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = section.current!.getBoundingClientRect()
      if (r.top > innerHeight * 0.6 || r.bottom < innerHeight * 0.4 || (e.target as Element).closest('input,textarea,select,dialog')) return
      if (e.key === 'ArrowRight') go(at + 1)
      if (e.key === 'ArrowLeft') go(at - 1)
    }
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey)
  })
  const job = JOBS[at], col = 100 / JOBS.length, x = (i: number) => `${i * col + col / 2}%`, y = (i: number) => 14 + i * 11.5
  return (
    <section ref={section} id="experience" className={wrap}>
      <Head lead="Seven years," rest="one step at a time." note="click a step, or use ← →" />
      <div className="dots relative mt-10 overflow-hidden rounded-[36px] border-2 border-ink/10">
        <div aria-live="polite" className="p-6 sm:p-10 lg:absolute lg:left-0 lg:top-0 lg:w-[56%]">
          <motion.div key={at} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><p className="font-mono text-[13px] font-medium text-muted">{job.when}</p><h3 className="display mt-1 text-[clamp(1.7rem,3vw,2.7rem)]">{job.role}</h3><p className="mt-1 font-semibold">{job.place}</p><p className="mt-3 max-w-[46ch] leading-relaxed text-muted">{job.text}</p></motion.div>
        </div>
        <div className="relative h-[330px] lg:h-[620px]">
          {JOBS.map((j, i) => (
            <button key={j.v} type="button" onClick={() => go(i)} aria-pressed={at === i} style={{ left: `${i * col}%`, width: `${col}%`, height: `${y(i)}%` }}
              className={`absolute bottom-0 flex flex-col items-center border-2 border-b-0 border-r-0 border-ink pt-2.5 text-center transition-colors last-of-type:border-r-2 ${i <= at ? 'bg-lime' : 'bg-paper hover:bg-mist'}`}><b className="font-display text-sm sm:text-xl">{j.year}</b><span className="mt-0.5 hidden text-[13px] font-medium leading-tight sm:block">{j.short}</span></button>
          ))}
          <span ref={flag} aria-hidden className="absolute h-14 w-0.5 bg-ink" style={{ right: `${col * 0.08}%`, bottom: `${y(LAST)}%` }}><i className="absolute right-0 top-0 h-5 w-7 border-2 border-ink bg-brand sm:h-6 sm:w-9" /></span>
          <motion.img key={`${from}-${at}`} src={mascots.beanie.src} alt="" initial={{ left: x(from), bottom: `${y(from)}%` }} transition={{ duration: 0.45, ease: 'easeInOut' }}
            animate={{ left: x(at), bottom: from === at ? `${y(at)}%` : [`${y(from)}%`, `${Math.max(y(from), y(at)) + 13}%`, `${y(at)}%`], scaleY: from === at ? 1 : [1, 1.12, 1], rotate: from === at ? 0 : [0, at > from ? 9 : -9, 0] }}
            className="pointer-events-none absolute size-12 -translate-x-1/2 [image-rendering:pixelated] sm:size-20" style={{ x: '-50%' }} />
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-3"><button type="button" className="pill" disabled={at === 0} onClick={() => go(at - 1)}>← Step down</button><button type="button" className="pill !bg-lime disabled:opacity-40" disabled={at === LAST} onClick={() => go(at + 1)}>Step up →</button></div>
    </section>
  )
}
