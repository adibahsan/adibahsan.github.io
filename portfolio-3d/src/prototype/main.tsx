// PROTOTYPE: about and capabilities you can play with, on the real page. See NOTES.md.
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
import { ProjectsSection } from '../sections/ProjectsSection'
import { AboutDraft, AboutGlasses, AboutQuiz } from './About'
import { CapConsole, CapPack, CapToys } from './Capabilities'
import { CareerHats, CareerReleases, CareerStairs } from './Career'
import './prototype.css'

const VIEWS = {
  about: { draft: ['A. Fix the draft', AboutDraft], quiz: ['B. Who wrote this?', AboutQuiz], glasses: ['C. My glasses', AboutGlasses], live: ['Live site now', AboutSection] },
  capabilities: { toys: ['A. Toy bench', CapToys], console: ['B. Cartridges', CapConsole], pack: ['C. Pack the PR', CapPack], live: ['Live site now', CapabilitiesSection] },
  experience: { hats: ['A. Hats', CareerHats], releases: ['B. Release notes', CareerReleases], stairs: ['C. Stairs', CareerStairs], live: ['Live site now', ExperienceSection] },
} as const
type Choice = Record<keyof typeof VIEWS, string>
const read = (): Choice => { const q = new URLSearchParams(location.search); return Object.fromEntries(Object.entries(VIEWS).map(([k, v]) => [k, (q.get(k) ?? '') in v ? q.get(k)! : Object.keys(v)[0]])) as Choice }

function Page() {
  const [choice, setChoice] = useState(read)
  const [open, setOpen] = useState(true)
  const show = (id: string) => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), 60)
  const pick = (k: keyof typeof VIEWS, v: string) => { const next = { ...choice, [k]: v }; setChoice(next); history.replaceState(null, '', `?${new URLSearchParams(next)}`); show(k) }
  useEffect(() => { if (location.search) show([...new URLSearchParams(location.search).keys()][0]) }, [])
  const About = (VIEWS.about as Record<string, readonly [string, () => JSX.Element]>)[choice.about][1]
  const Cap = (VIEWS.capabilities as Record<string, readonly [string, () => JSX.Element]>)[choice.capabilities][1]
  const Job = (VIEWS.experience as Record<string, readonly [string, () => JSX.Element]>)[choice.experience][1]
  return (
    <>
      <SiteNav />
      <main className="w-full overflow-x-clip">
        <HeroSection />
        <div className="relative z-10 -mt-[100svh] overflow-clip rounded-[32px] bg-ink sm:rounded-[50px] md:rounded-[60px]"><About key={choice.about} /><MarqueeSection /></div>
        <Cap key={choice.capabilities} /><ProjectsSection /><Job key={choice.experience} /><ContactSection />
      </main>
      <aside className="fixed bottom-3 right-3 z-[80] rounded-2xl border border-white/20 bg-ink p-3 text-white shadow-xl">
        <button type="button" className="flex w-full items-center justify-between gap-4 text-sm font-semibold" aria-expanded={open} onClick={() => setOpen(!open)}>Prototype <span>{open ? '–' : '+'}</span></button>
        {open && <div className="mt-3 flex w-[190px] flex-col gap-3">{(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => <label key={k} className="text-xs capitalize text-white/60">{k}<select value={choice[k]} onChange={(e) => pick(k, e.target.value)} className="mt-1 block w-full rounded-lg bg-white px-2 py-1.5 text-sm text-ink">{Object.entries(VIEWS[k]).map(([v, [n]]) => <option key={v} value={v}>{n}</option>)}</select></label>)}</div>}
      </aside>
    </>
  )
}
if (!import.meta.env.PROD) createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>)
