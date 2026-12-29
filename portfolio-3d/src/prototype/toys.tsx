// PROTOTYPE. One small toy per capability. Each calls `onDone` the first time it pays off.
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { capabilities, marqueeMarks } from '../content/identity'

type Toy = (p: { onDone: () => void }) => JSX.Element
const chip = (on: boolean) => `h-10 rounded-full border-2 border-ink px-4 text-sm font-semibold transition-colors ${on ? 'bg-brand text-white' : 'bg-paper hover:bg-mist'}`

/** Switch the constraints on, and the crowd thins out to the ones that fit all of them. */
const Retrieval: Toy = ({ onDone }) => {
  const [on, setOn] = useState<number[]>([])
  const rules = ['in Colombo', 'under 5,000 LKR', 'Sampath Bank offer']
  const fits = (i: number) => [i % 2 === 0, i % 3 !== 1, i % 5 < 2].every((ok, r) => !on.includes(r) || ok)
  const left = Array.from({ length: 40 }, (_, i) => i).filter(fits).length
  useEffect(() => { if (on.length === 3) onDone() }, [on.length])
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="grid grid-cols-10 gap-2">{Array.from({ length: 40 }, (_, i) => <motion.span key={i} animate={{ scale: fits(i) ? 1 : 0.35, opacity: fits(i) ? 1 : 0.25 }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: (i % 10) * 0.015 }} className={`size-5 rounded-full border-2 border-ink ${fits(i) && on.length ? 'bg-brand' : 'bg-paper'}`} />)}</div>
      <p aria-live="polite" className="font-mono text-[13px] font-medium">{on.length ? `${left} of 40 still fit` : 'Somewhere to eat…'}</p>
      <div className="flex flex-wrap justify-center gap-2">{rules.map((r, i) => <button key={r} type="button" aria-pressed={on.includes(i)} className={chip(on.includes(i))} onClick={() => setOn(on.includes(i) ? on.filter((o) => o !== i) : [...on, i])}>{r}</button>)}</div>
    </div>
  )
}
/** Ask once: four go out, four come back. */
const Agents: Toy = ({ onDone }) => {
  const [run, setRun] = useState(0)
  const [back, setBack] = useState(0)
  useEffect(() => {
    if (!run) return
    setBack(0)
    const ids = [900, 1250, 1500, 1900].map((ms, i) => setTimeout(() => { setBack(i + 1); if (i === 3) onDone() }, ms))
    return () => ids.forEach(clearTimeout)
  }, [run])
  const spots = [[-120, -62, 'Restaurants'], [118, -66, 'Social buzz'], [-116, 60, 'Delivery'], [120, 62, 'Cuisine']] as const
  return (
    <div className="relative grid h-[230px] w-full max-w-[380px] place-items-center">
      {spots.map(([x, y, name], i) => (
        <motion.span key={`${name}${run}`} initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }} animate={run ? { x: innerWidth < 640 ? x * 0.74 : x, y, scale: 1, opacity: 1 } : {}} transition={{ type: 'spring', stiffness: 170, damping: 14, delay: i * 0.08 }}
          className={`absolute rounded-full border-2 border-ink px-3 py-1.5 text-[13px] font-semibold ${back > i ? 'bg-lime' : 'bg-paper'}`}>{name}{back > i && ' ✓'}</motion.span>
      ))}
      <button type="button" className="pill relative !h-14 !bg-brand !text-base !text-white" onClick={() => setRun(run + 1)}>{!run ? 'Ask one question' : back < 4 ? 'Asking four…' : 'One answer. Again?'}</button>
    </div>
  )
}
/** Send changes at the gate. It does not care how good the demo was. */
const Evals: Toy = ({ onDone }) => {
  const [sent, setSent] = useState<{ id: number; ok: boolean }[]>([])
  const now = sent[sent.length - 1]
  const passed = sent.filter((s) => s.ok).length
  return (
    <div className="flex w-full max-w-[380px] flex-col items-center gap-5">
      <div className="relative h-[92px] w-full">
        <span className="absolute inset-x-0 bottom-3 h-0.5 bg-ink" />
        <motion.span key={`g${now?.id}`} style={{ originY: 1 }} animate={now ? { scaleY: now.ok ? [1, 1, 0.12, 0.12, 1] : [1, 1, 1, 1, 1] } : {}} transition={{ duration: 1.3, times: [0, 0.35, 0.45, 0.8, 1] }} className={`absolute bottom-3 left-[56%] h-[76px] w-3 rounded-t-md border-2 border-ink ${now && !now.ok ? 'bg-[#ff5a4e]' : 'bg-lime'}`} />
        {now && <motion.span key={now.id} initial={{ left: '0%', rotate: 0 }} animate={now.ok ? { left: '88%', rotate: 720 } : { left: ['0%', '47%', '24%'], rotate: [0, 360, 180] }} transition={{ duration: 1.2, ease: now.ok ? 'easeInOut' : 'easeOut' }} className="absolute bottom-3.5 grid size-10 place-items-center rounded-full border-2 border-ink bg-brand font-mono text-xs font-bold text-white">{'</>'}</motion.span>}
      </div>
      <p aria-live="polite" className="h-5 text-sm font-semibold">{!now ? 'Is it better, or just different?' : now.ok ? 'Better. Released.' : 'Just different. Back to work.'}</p>
      <div className="flex items-center gap-4"><button type="button" className={chip(false)} onClick={() => { const ok = sent.length % 3 === 1; setSent([...sent, { id: sent.length, ok }]); if (ok) setTimeout(onDone, 1200) }}>Ship a change</button><span className="font-mono text-[13px]">{passed} of {sent.length} released</span></div>
    </div>
  )
}
const LAYERS = { Web: ['Next.js', 'React', 'TypeScript'], Mobile: ['Expo', 'React'], Backend: ['FastAPI', 'Kotlin', 'PostgreSQL'], Ops: ['Docker', 'Redis'] }
/** Stack the layers up into something that ships. */
const Product: Toy = ({ onDone }) => {
  const [stack, setStack] = useState<string[]>([])
  const all = Object.keys(LAYERS) as (keyof typeof LAYERS)[]
  const next = all.filter((l) => !stack.includes(l))
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-4">
      <div className="flex h-[196px] w-full flex-col-reverse gap-1">
        {all.filter((l) => stack.includes(l)).sort((a, b) => stack.indexOf(a) - stack.indexOf(b)).map((l) => (
          <motion.div key={l} initial={{ y: -150, rotate: -5 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 15 }} className="plate flex h-11 items-center justify-between rounded-xl px-4 text-[15px] font-semibold">{l}<span className="flex gap-2.5">{LAYERS[l].map((n) => <img key={n} src={marqueeMarks.find((m) => m.name === n)?.src} alt={n} width={19} height={19} className="brightness-0" />)}</span></motion.div>
        ))}
        {!stack.length && <span className="grid h-full place-items-center font-hand text-[28px] text-muted">stack it up</span>}
      </div>
      <div className="flex min-h-10 flex-wrap justify-center gap-2">{next.length ? next.map((l) => <button key={l} type="button" className={chip(false)} onClick={() => { setStack([...stack, l]); if (next.length === 1) onDone() }}>+ {l}</button>) : <button type="button" className={chip(false)} onClick={() => setStack([])}>It ships. Rebuild?</button>}</div>
    </div>
  )
}
/** Five products, one reviewer: hold to read, let go to approve. */
const Leadership: Toy = ({ onDone }) => {
  const [done, setDone] = useState(0)
  const [holding, setHolding] = useState(false)
  const timer = useRef(0)
  const start = () => { if (done >= 5) return setDone(0); setHolding(true); timer.current = window.setTimeout(() => { setHolding(false); setDone(done + 1); if (done + 1 === 5) onDone() }, 550) }
  const stop = () => { clearTimeout(timer.current); setHolding(false) }
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex gap-2.5">{[0, 1, 2, 3, 4].map((i) => (
        <motion.div key={i} animate={{ y: done > i ? -6 : 0, rotate: done > i ? (i % 2 ? 4 : -4) : 0 }} className={`plate flex h-[86px] w-[54px] flex-col items-center justify-between rounded-xl py-2.5 ${done > i ? '!bg-lime' : ''}`}>
          <span className="text-lg font-bold">{done > i ? '✓' : ''}</span><span className="flex gap-1">{[0, 1, 2].map((e) => <i key={e} className="size-2.5 rounded-full border border-ink bg-brand" />)}</span>
        </motion.div>))}</div>
      <button type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onKeyDown={(e) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) start() }} onKeyUp={stop} onContextMenu={(e) => e.preventDefault()}
        className="pill relative !h-12 touch-none select-none overflow-hidden !px-7"><motion.span className="absolute inset-0 origin-left bg-lime" initial={false} animate={{ scaleX: holding ? 1 : 0 }} transition={{ duration: holding ? 0.55 : 0.15, ease: 'linear' }} /><span className="relative">{done >= 5 ? 'All reviewed. Again?' : 'Hold to review'}</span></button>
      <p aria-live="polite" className="text-sm text-muted">{done >= 5 ? 'Fifteen engineers unblocked' : `${done} of 5 products reviewed`}</p>
    </div>
  )
}
export const toys = { retrieval: Retrieval, agents: Agents, evals: Evals, product: Product, leadership: Leadership }
/** Said short. The long version stays under it. */
export const SHORT = {
  retrieval: ['Find the right thing.', 'Search that reads one sentence as several constraints, then ranks what is left.'],
  agents: ['Split the work.', 'Agents that fan a question out, remember the conversation, and sit in the channel with people.'],
  evals: ['Prove it got better.', 'A fixed test set gates every release, and every model call is traced.'],
  product: ['Build the whole thing.', 'Web, mobile, backend and containers, shipped to real users since 2019.'],
  leadership: ['Keep the bar up.', 'Architecture and code review for five products and fifteen engineers.'],
} as const
export const items = capabilities.items
