// PROTOTYPE. Three ways to play with the git blame joke. All sit on the ink panel.
import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { useRef, useState, type PointerEvent } from 'react'
import { burst, Hand, useStill } from './bits'

const Shell = ({ hint, children }: { hint: string; children: React.ReactNode }) => (
  <section id="about" className="mx-auto max-w-[1240px] px-5 pt-20 text-white sm:px-10 md:pt-28">
    <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-mono text-[15px] font-medium"><span className="text-lime">$</span> git blame about-me.md</h2>
      <Hand className="-rotate-2 text-lime">{hint}</Hand>
    </div>
    {children}
  </section>
)

// ---- A. Fix the draft
const DRAFT: (string | [ai: string, adib: string])[] = [
  "I'm a tech lead in", ['the cloud', 'Dhaka'], '. My agents', ['never fail', 'get tested first'], ', ', ['need no humans', 'answer to one'], ', and', ['explain themselves', 'leave good notes'], '.',
]
const SLOTS = DRAFT.filter((d) => typeof d !== 'string').length
export function AboutDraft() {
  const [mine, setMine] = useState<number[]>([])
  const share = Math.round((mine.length / SLOTS) * 100)
  const done = mine.length === SLOTS
  let slot = -1
  return (
    <Shell hint={done ? 'much better.' : 'the AI wrote this. tap to fix it'}>
      <p className="display text-[clamp(1.9rem,5.2vw,4.6rem)] !leading-[1.32]">
        {DRAFT.map((part, i) => {
          if (typeof part === 'string') return <span key={i}>{part.replace(/^[.,]/, '')}{i < DRAFT.length - 1 && ' '}</span>
          const id = ++slot
          const on = mine.includes(id)
          return (
            <span key={i} className="whitespace-nowrap">
              <motion.button type="button" aria-pressed={on} layout whileTap={{ scale: 0.92 }} animate={{ rotate: on ? 0 : id % 2 ? 1.5 : -1.5 }}
                onClick={(e) => { const next = on ? mine.filter((m) => m !== id) : [...mine, id]; setMine(next); if (next.length === SLOTS) burst(e.currentTarget) }}
                className={`relative mr-0.5 inline-block rounded-[0.35em] border-2 px-[0.3em] leading-[1.12] transition-colors ${on ? 'border-lime bg-lime text-ink' : 'border-dashed border-white/60 text-white/70 hover:border-white hover:text-white'}`}>
                <motion.span key={String(on)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="inline-block">{on ? part[1] : part[0]}</motion.span>
              </motion.button>
              {String(DRAFT[i + 1]).match(/^[.,]/)?.[0]}
            </span>
          )
        })}
      </p>
      <div className="mt-14 flex flex-wrap items-center gap-5">
        <div className="min-w-[240px] flex-1">
          <div className="mb-2 flex justify-between font-mono text-[13px]"><span>AI {100 - share}%</span><span aria-live="polite">Blame on Adib: {share}%</span></div>
          <div className="h-5 overflow-hidden rounded-full border-2 border-white"><motion.div className="ml-auto h-full bg-lime" animate={{ width: `${share}%` }} transition={{ type: 'spring', stiffness: 140, damping: 16 }} /></div>
        </div>
        <button type="button" className="pill" onClick={(e) => { if (done) setMine([]); else { setMine([...Array(SLOTS).keys()]); burst(e.currentTarget) } }}>{done ? 'Let the AI try again' : 'Fix it all'}</button>
      </div>
    </Shell>
  )
}

// ---- B. Who wrote this?
const CARDS = [
  { text: "I'm a tech lead in Dhaka.", ai: false, reply: 'Adib. Checked on a map.' },
  { text: 'My agents have never been wrong.', ai: true, reply: 'AI. It was wrong about that too.' },
  { text: 'I build retrieval and agent systems that run in production.', ai: false, reply: 'Adib. Since the day job started.' },
  { text: 'If the demo works, testing is optional.', ai: true, reply: 'AI. Change rejected.' },
  { text: 'I write decisions down, so you can argue with them later.', ai: false, reply: 'Adib. Please do argue.' },
]
export function AboutQuiz() {
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [leaving, setLeaving] = useState(0)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-14, 14])
  const ai = useTransform(x, [-120, -30], [1, 0]), me = useTransform(x, [30, 120], [0, 1])
  const area = useRef<HTMLDivElement>(null)
  const card = CARDS[at]
  const score = answers.filter(Boolean).length
  const guess = (saysAI: boolean) => {
    if (!card || leaving) return
    setLeaving(saysAI ? -1 : 1)
    setTimeout(() => { setAnswers((a) => [...a, saysAI === card.ai]); setAt((n) => n + 1); setLeaving(0); x.set(0); if (at === CARDS.length - 1 && area.current) burst(area.current) }, 260)
  }
  const last = CARDS[at - 1]
  return (
    <Shell hint={card ? 'who wrote this line?' : 'review complete'}>
      <div ref={area} className="mx-auto flex max-w-[760px] flex-col items-center gap-8">
        <div className="relative h-[270px] w-full sm:h-[300px]">
          {CARDS[at + 1] && <div aria-hidden className="absolute inset-0 rotate-2 rounded-[32px] border-2 border-white/40 bg-ink" />}
          {card ? (
            <motion.div key={at} drag="x" dragSnapToOrigin dragElastic={0.7} style={{ x, rotate, touchAction: 'pan-y' }}
              initial={{ scale: 0.94, opacity: 0 }} animate={leaving ? { x: leaving * 700, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 0.25 }}
              onDragEnd={(_: unknown, i: PanInfo) => Math.abs(i.offset.x) > 110 && guess(i.offset.x < 0)}
              className="plate absolute inset-0 grid cursor-grab place-items-center rounded-[32px] p-8 text-center active:cursor-grabbing">
              <motion.b style={{ opacity: ai }} className="absolute left-6 top-5 -rotate-6 rounded-lg border-2 border-ink bg-mist px-3 py-1">AI</motion.b>
              <motion.b style={{ opacity: me }} className="absolute right-6 top-5 rotate-6 rounded-lg border-2 border-ink bg-lime px-3 py-1">Adib</motion.b>
              <p className="display text-[clamp(1.6rem,3.6vw,2.7rem)]">{card.text}</p>
            </motion.div>
          ) : (
            <div className="absolute inset-0 grid place-items-center text-center">
              <div><p className="display text-[clamp(2.4rem,6vw,4.4rem)]">{score} of {CARDS.length}</p><p className="mt-3 text-lg text-white/70">{score === CARDS.length ? 'You review code for a living, don’t you?' : 'Close. The AI is very sure of itself.'}</p>
                <button type="button" className="pill mt-6" onClick={() => { setAt(0); setAnswers([]) }}>Play again</button></div>
            </div>
          )}
        </div>
        <p aria-live="polite" className="h-7 text-lg text-lime">{last && `${answers[at - 1] ? 'Right.' : 'Nope.'} ${last.reply}`}</p>
        {card && <div className="flex w-full max-w-[460px] gap-3"><button type="button" onClick={() => guess(true)} className="pill !h-14 flex-1 justify-center !text-base">← AI</button><button type="button" onClick={() => guess(false)} className="pill !h-14 flex-1 justify-center !bg-lime !text-base">Adib →</button></div>}
        <div className="flex gap-2" aria-label={`Line ${Math.min(at + 1, 5)} of 5`}>{CARDS.map((_, i) => <span key={i} className={`h-2 w-9 rounded-full ${i < at ? (answers[i] ? 'bg-lime' : 'bg-white/50') : 'bg-white/20'}`} />)}</div>
      </div>
    </Shell>
  )
}

// ---- C. The glasses
const LINES = [
  ['My agents never fail.', 'My agents get tested first.'],
  ['They need no humans.', 'I am the human in the loop.'],
  ['The code explains itself.', 'I write the decisions down.'],
  ['Shipped on the first try.', 'Shipped through the gate.'],
]
export function AboutGlasses() {
  const area = useRef<HTMLDivElement>(null)
  const [worn, setWorn] = useState(false)
  const move = (e: PointerEvent) => {
    const el = area.current!, r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  const text = 'display whitespace-nowrap text-[clamp(1.3rem,6.1vw,5.2rem)] !leading-[1.3]'
  return (
    <Shell hint={worn ? 'ah. that’s him.' : 'the AI’s version. try my glasses'}>
      <div ref={area} onPointerMove={move} onPointerDown={move} className={`proto-lens relative -mx-5 touch-pan-y select-none overflow-hidden px-5 py-10 sm:-mx-10 sm:px-10 ${worn ? 'is-worn' : ''}`}>
        <div aria-hidden={worn}>{LINES.map(([ai]) => <p key={ai} className={`${text} text-white/45`}>{ai}</p>)}</div>
        <div className="proto-truth absolute inset-0 px-5 py-10 sm:px-10">{LINES.map(([, me]) => <p key={me} className={`${text} text-white`}>{me}</p>)}</div>
        <svg aria-hidden viewBox="0 0 520 220" className="proto-frame">
          <g fill="none" stroke="#fff" strokeWidth="13"><circle cx="135" cy="110" r="100" /><circle cx="385" cy="110" r="100" /><path d="M233 92C248 76 272 76 287 92" /></g>
          <path d="M70 70C85 45 110 34 135 34M320 70C335 45 360 34 385 34" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".55" />
        </svg>
      </div>
      <button type="button" aria-pressed={worn} className={`pill mt-4 ${worn ? '!bg-lime' : ''}`} onClick={() => setWorn(!worn)}>{worn ? 'Take them off' : 'Put them on'}</button>
    </Shell>
  )
}
export { useStill }
