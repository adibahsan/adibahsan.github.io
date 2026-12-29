// PROTOTYPE. Three ways to handle the five capabilities.
import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { burst, Hand, Tick } from './bits'
import { items, SHORT, toys } from './toys'

const Head = ({ lead, rest, note }: { lead: string; rest: string; note: string }) => (
  <div className="text-center"><h2 className="display text-[clamp(2.25rem,5.4vw,4.75rem)]">{lead}<br /><span className="text-quiet">{rest}</span></h2><p className="mt-4"><Hand className="text-brand">{note}</Hand></p></div>
)
function useDone() {
  const [done, setDone] = useState<string[]>([])
  return { done, mark: (k: string) => setDone((d) => (d.includes(k) ? d : [...d, k])) }
}
function Merge({ done }: { done: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const ready = done === 5
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
      <p aria-live="polite" className="flex items-center gap-3 font-semibold"><Tick on={ready} />{ready ? 'All five passed' : `${done} of 5 tried`}</p>
      <motion.a ref={ref} href="#contact" onClick={() => ref.current && burst(ref.current)} animate={ready ? { rotate: [0, -3, 3, 0] } : {}} transition={{ repeat: ready ? 2 : 0, duration: 0.4 }} className={`pill !h-12 !px-7 ${ready ? '!bg-lime' : ''}`}>Merge Adib</motion.a>
    </div>
  )
}

// ---- A. Toy bench
export function CapToys() {
  const { done, mark } = useDone()
  const span = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2']
  return (
    <section id="capabilities" className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40">
      <Head lead="Five things I do." rest="Go on, touch them." note="every card does something" />
      <div className="mt-12 grid gap-4 lg:grid-cols-6">
        {items.map(({ check, name }, i) => {
          const Toy = toys[check]
          return (
            <article key={check} className={`plate flex flex-col rounded-[28px] p-3 ${span[i]}`}>
              <div className="dots grid min-h-[320px] flex-1 place-items-center rounded-[20px] p-4"><Toy onDone={() => mark(check)} /></div>
              <div className="flex gap-3 p-4"><Tick on={done.includes(check)} /><div><p className="text-sm text-muted">{name}</p><h3 className="display text-[24px]">{SHORT[check][0]}</h3><p className="mt-1.5 leading-relaxed text-muted">{SHORT[check][1]}</p></div></div>
            </article>
          )
        })}
      </div>
      <Merge done={done.length} />
    </section>
  )
}

// ---- B. Cartridges
export function CapConsole() {
  const { done, mark } = useDone()
  const [at, setAt] = useState(0)
  const { check, name, description } = items[at]
  const Toy = toys[check]
  return (
    <section id="capabilities" className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40">
      <Head lead="Pick a skill." rest="Plug it in." note="each cartridge is a tiny game" />
      <div className="mt-10 flex items-end gap-2 overflow-x-auto px-2 pt-4 sm:justify-center sm:gap-4 sm:px-8" role="tablist" aria-label="Capabilities">
        {items.map((c, i) => (
          <motion.button key={c.check} type="button" role="tab" id={`tab-${c.check}`} aria-selected={at === i} aria-controls="screen" onClick={() => setAt(i)} initial={false} animate={{ y: at === i ? 20 : 0 }} whileHover={at === i ? {} : { y: -8 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className={`flex h-[128px] w-[122px] shrink-0 flex-col gap-2 rounded-t-2xl border-2 border-b-0 border-ink p-3 text-left sm:w-[160px] ${at === i ? 'bg-lime' : done.includes(c.check) ? 'bg-paper' : 'bg-mist'}`}>
            <span className="flex justify-between font-mono text-[13px]">0{i + 1}<span>{done.includes(c.check) && '✓'}</span></span><span className="font-display text-[15px] font-bold leading-tight sm:text-[17px]">{c.name}</span>
          </motion.button>
        ))}
      </div>
      <div className="plate relative z-10 rounded-[36px] !bg-ink p-3 sm:p-5">
        <div id="screen" role="tabpanel" aria-labelledby={`tab-${check}`} className="grid overflow-hidden rounded-[24px] bg-paper lg:grid-cols-[1fr_1.15fr]">
          <motion.div key={check} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col justify-center p-6 sm:p-10"><p className="text-sm text-muted">{name}</p><h3 className="display mt-1 text-[clamp(1.9rem,3.4vw,3rem)]">{SHORT[check][0]}</h3><p className="mt-4 leading-relaxed text-muted">{description}</p></motion.div>
          <div className="dots grid min-h-[340px] place-items-center p-5"><Toy key={check} onDone={() => mark(check)} /></div>
        </div>
        <div className="flex items-center justify-between px-3 pt-3 text-white sm:px-5 sm:pt-4"><span className="font-mono text-[13px] text-white/70">{done.length} / 5 played</span><button type="button" onClick={() => setAt((at + 1) % 5)} className="font-semibold hover:text-lime">Next cartridge →</button></div>
      </div>
      <Merge done={done.length} />
    </section>
  )
}

// ---- C. Pack the PR
const PLACES = [['4%', '8%', -7], ['37%', '3%', 4], ['70%', '10%', -3], ['15%', '40%', 5], ['58%', '38%', -5]] as const
export function CapPack() {
  const { done, mark } = useDone()
  const [last, setLast] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const board = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null)
  const pack = (k: (typeof items)[number]['check']) => { mark(k); setLast(k); setOver(false); if (done.length === 4 && box.current) burst(box.current) }
  const inside = (x: number, y: number) => { const r = box.current!.getBoundingClientRect(); return x > r.left - 30 && x < r.right + 30 && y > r.top - 40 }
  const shown = items.find((i) => i.check === last)
  return (
    <section id="capabilities" className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40">
      <Head lead="Five loose parts." rest="One pull request." note="drag them in, or just tap" />
      <div ref={board} className="dots relative mt-10 h-[720px] overflow-hidden rounded-[36px] border-2 border-ink/10 sm:h-[640px]">
        {items.map(({ check, name }, i) => !done.includes(check) && (
          <motion.button key={check} type="button" drag dragConstraints={board} dragElastic={0.2} dragSnapToOrigin whileDrag={{ scale: 1.08, rotate: 0, zIndex: 30 }} initial={{ rotate: PLACES[i][2] }} whileHover={{ rotate: 0, y: -4 }}
            onDrag={(e) => { const p = e as globalThis.PointerEvent; setOver(inside(p.clientX, p.clientY)) }} onDragEnd={(e) => { const p = e as globalThis.PointerEvent; if (inside(p.clientX, p.clientY)) pack(check); setOver(false) }} onTap={() => pack(check)}
            style={{ '--l': PLACES[i][0], '--t': PLACES[i][1], '--mt': `${i * 74 + 18}px` } as React.CSSProperties}
            className="proto-part plate absolute flex h-16 cursor-grab touch-none items-center gap-3 rounded-2xl px-5 text-left active:cursor-grabbing sm:h-[92px] sm:w-[27%] sm:rounded-3xl">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand font-display font-bold text-white">{i + 1}</span><span className="font-display text-[17px] font-bold leading-tight sm:text-xl">{name}</span>
          </motion.button>
        ))}
        <motion.div ref={box} animate={{ scale: over ? 1.03 : 1 }} className={`absolute inset-x-4 bottom-4 flex min-h-[250px] flex-col rounded-[28px] border-2 p-5 transition-colors sm:inset-x-8 sm:bottom-8 sm:min-h-[240px] sm:p-7 ${over ? 'border-ink bg-lime' : 'border-dashed border-ink bg-paper'}`}>
          <div className="flex flex-wrap items-center gap-2"><b className="mr-2 font-display text-lg">Add Adib to your team</b>{items.map((c) => <motion.span key={c.check} animate={{ scale: done.includes(c.check) ? [1.5, 1] : 1 }}><Tick on={done.includes(c.check)} /></motion.span>)}{done.length === 5 && <a href="#contact" className="pill ml-auto !bg-lime">Merge Adib</a>}</div>
          <div aria-live="polite" className="mt-4">{shown ? <motion.div key={shown.check} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><h3 className="display text-[clamp(1.6rem,3vw,2.6rem)]">{SHORT[shown.check][0]}</h3><p className="mt-2 max-w-[68ch] leading-relaxed text-muted">{SHORT[shown.check][1]}</p></motion.div> : <Hand className="text-muted">nothing in here yet</Hand>}</div>
        </motion.div>
      </div>
    </section>
  )
}
