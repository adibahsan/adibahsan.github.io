// PROTOTYPE: three takes on the projects view, two scroll cues and three mascots, on the real page. See NOTES.md.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SiteNav } from '../components/SiteNav'
import '../index.css'
import { AboutSection } from '../sections/AboutSection'
import { CapabilitiesSection } from '../sections/CapabilitiesSection'
import { ContactSection } from '../sections/ContactSection'
import { ExperienceSection } from '../sections/ExperienceSection'
import { HeroSection } from '../sections/HeroSection'
import { MarqueeSection } from '../sections/MarqueeSection'
import { OtherProjects, ProjectsSection } from '../sections/ProjectsSection'
import { mascots, type MascotKey } from './mascots'
import { ProjectsBoard } from './ProjectsBoard'
import { ProjectsCards } from './ProjectsCards'
import { ProjectsScene } from './ProjectsScene'
import './prototype.css'
import { ScrollCue } from './ScrollCue'

const OPTIONS = {
  projects: { board: 'A. Board and drawer', scene: 'B. One scene', cards: 'C. Open in place', live: 'Live site now' },
  cue: { note: 'Handwritten', button: 'Button' },
  mascot: { beanie: 'Beanie', curls: 'Curls', portrait: 'Dotted portrait' },
}
type Choice = { [K in keyof typeof OPTIONS]: string }
const read = (): Choice => {
  const q = new URLSearchParams(location.search)
  return Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => [k, q.get(k)! in o ? q.get(k)! : Object.keys(o)[0]])) as Choice
}

const TITLE = 'Adib Ahsan Chowdhury, Tech Lead in applied AI'
/** The mascot everywhere it would appear off the page. */
function OffPage({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-auto bg-ink/40 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="plate flex w-full max-w-[640px] flex-col gap-6 rounded-[28px] p-6">
        <div className="flex items-center justify-between"><b className="display text-2xl">Off the page</b><button type="button" className="pill !h-10" onClick={onClose}>Close ✕</button></div>
        <div><p className="mb-2 text-sm text-muted">Browser tab, at real size</p>
          <div className="rounded-xl bg-[#dfe1e6] px-3 pt-2"><div className="flex w-[260px] items-center gap-2 rounded-t-lg bg-white px-3 py-2 text-[13px]"><img src={src} width={16} height={16} alt="" /><span className="truncate">{TITLE}</span></div></div></div>
        <div><p className="mb-2 text-sm text-muted">Search result</p>
          <div className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full border bg-mist"><img src={src} width={22} height={22} alt="" /></span>
            <div><p className="text-[13px]">adibahsan.dev</p><p className="text-lg leading-snug text-[#1a0dab]">{TITLE}</p><p className="text-sm text-muted">Tech Lead at hSenid Mobile in Dhaka, building retrieval and agent systems that run in production. AI writes the code. I take the blame.</p></div></div></div>
        <div><p className="mb-2 text-sm text-muted">Link preview</p>
          <div className="overflow-hidden rounded-xl border"><div className="dots flex aspect-[1200/630] items-center gap-[5%] px-[7%]"><img src={src} alt="" className="w-[36%] [image-rendering:pixelated]" /><p className="display text-[clamp(1.3rem,5vw,2.4rem)]">AI writes the code.<br /><span className="text-quiet">I take the blame.</span><span className="mt-3 block font-hand text-[0.75em] font-normal text-brand">Adib Chowdhury</span></p></div>
            <p className="px-4 py-3 text-sm font-semibold">{TITLE}</p></div></div>
      </div>
    </div>
  )
}

function Page() {
  const [choice, setChoice] = useState(read)
  const [panel, setPanel] = useState(innerWidth > 760)
  const [offPage, setOffPage] = useState(false)
  const src = mascots[choice.mascot as MascotKey].src
  const pick = (key: string, value: string) => {
    const next = { ...choice, [key]: value }
    setChoice(next)
    history.replaceState(null, '', `?${new URLSearchParams(next)}`)
    if (key === 'projects') setTimeout(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' }), 50)
  }
  useEffect(() => { document.querySelector<HTMLLinkElement>('link[rel=icon]')!.href = src; document.title = TITLE }, [src])
  // Out of the way once you start looking.
  useEffect(() => {
    const away = () => { if (innerWidth < 1700) setPanel(false) }
    addEventListener('wheel', away, { passive: true }); addEventListener('touchmove', away, { passive: true })
    return () => { removeEventListener('wheel', away); removeEventListener('touchmove', away) }
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!/^Arrow(Left|Right)$/.test(e.key) || (e.target as HTMLElement).closest('input, textarea, dialog')) return
      const keys = Object.keys(OPTIONS.projects)
      pick('projects', keys[(keys.indexOf(choice.projects) + (e.key === 'ArrowRight' ? 1 : -1) + keys.length) % keys.length])
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })
  return (
    <>
      <style>{`.site-nav-hat{background:url("${src}") center/contain no-repeat!important;animation:none!important;width:34px;height:34px;margin:0 2px 0 4px;image-rendering:${choice.mascot === 'portrait' ? 'auto' : 'pixelated'}}`}</style>
      <SiteNav />
      <main className="w-full overflow-x-clip">
        <div className="relative">
          <HeroSection />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] [&_button]:pointer-events-auto"><ScrollCue key={choice.cue} kind={choice.cue as 'note' | 'button'} /></div>
        </div>
        <div className="relative z-10 -mt-[100svh] overflow-clip rounded-[32px] bg-ink sm:rounded-[50px] md:rounded-[60px]"><AboutSection /><MarqueeSection /></div>
        <CapabilitiesSection />
        {choice.projects === 'live' ? <ProjectsSection /> : <>{choice.projects === 'board' ? <ProjectsBoard /> : choice.projects === 'scene' ? <ProjectsScene /> : <ProjectsCards />}<OtherProjects /></>}
        <ExperienceSection />
        <ContactSection />
      </main>
      <aside className="fixed bottom-20 right-3 z-[80] sm:bottom-3 rounded-2xl bg-ink p-3 text-white shadow-xl">
        <button type="button" className="flex w-full items-center justify-between gap-4 text-sm font-semibold" aria-expanded={panel} onClick={() => setPanel(!panel)}>Prototype <span>{panel ? '–' : '+'}</span></button>
        {panel && (
          <div className="mt-3 flex w-[200px] flex-col gap-3">
            {Object.entries(OPTIONS).map(([key, options]) => (
              <label key={key} className="text-xs capitalize text-white/60">{key}
                <select value={choice[key as keyof Choice]} onChange={(e) => pick(key, e.target.value)} className="mt-1 block w-full rounded-lg bg-white px-2 py-1.5 text-sm text-ink">{Object.entries(options).map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select>
              </label>
            ))}
            <button type="button" className="rounded-lg bg-lime px-2 py-2 text-sm font-semibold text-ink" onClick={() => setOffPage(true)}>Tab, search, link preview</button>
            <button type="button" className="rounded-lg border border-white/30 px-2 py-2 text-sm" onClick={() => location.reload()}>Replay the opening</button>
          </div>
        )}
      </aside>
      {offPage && <OffPage src={src} onClose={() => setOffPage(false)} />}
    </>
  )
}
if (!import.meta.env.PROD) createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
