import { useEffect } from 'react'

import { SiteNav } from './components/SiteNav'
import { AboutSection } from './sections/AboutSection'
import { CapabilitiesSection } from './sections/CapabilitiesSection'
import { ContactSection } from './sections/ContactSection'
import { ExperienceSection } from './sections/ExperienceSection'
import { HeroSection } from './sections/HeroSection'
import { MarqueeSection } from './sections/MarqueeSection'
import { ProjectsSection } from './sections/ProjectsSection'

/**
 * The page: the hero, an ink panel, then paper to the end.
 *
 * Clipped rather than hidden: hiding overflow would make these ancestor scroll
 * containers, and break the hero and the project cards, which are sticky.
 */
export default function App() {
  // The browser looks for a link's section before React has drawn it, so go
  // there once it exists. A reload keeps the reader's own place instead.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    const section = document.getElementById(location.hash.slice(1))
    if (!section || visit?.type !== 'navigate') return
    // Again once the pictures and fonts are in, since both move what is below
    // them, unless the reader has already set off somewhere else.
    const moved = new AbortController()
    const { signal } = moved
    const go = () => {
      if (!signal.aborted) section.scrollIntoView({ behavior: 'instant' })
    }
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      addEventListener(type, () => moved.abort(), { passive: true, once: true, signal })
    }
    go()
    addEventListener('load', () => requestAnimationFrame(go), { once: true, signal })
    document.fonts.ready.then(() => requestAnimationFrame(go))
    return () => moved.abort()
  }, [])

  return (
    <>
      <SiteNav />
      <main className="w-full overflow-x-clip">
        <HeroSection />
        {/* Pulled up by one screen, so it slides over the pinned hero while the
            face looks down at it. `lib/hero/acting.ts` times the look. */}
        <div className="relative z-10 -mt-[100svh] overflow-clip rounded-[32px] bg-ink sm:rounded-[50px] md:rounded-[60px]">
          <AboutSection />
          <MarqueeSection />
        </div>
        <CapabilitiesSection />
        <ProjectsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
    </>
  )
}
