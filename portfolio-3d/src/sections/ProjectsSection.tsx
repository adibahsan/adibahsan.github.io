import { useReducedMotion } from 'framer-motion'

import { FadeIn } from '../components/FadeIn'
import { SectionHeading } from '../components/SectionHeading'
import { PinnedSystem, StillSystem } from '../components/systems/SystemCard'
import { otherProjects, otherProjectsHeading, projects, sectionIds } from '../content/identity'
import { systems } from '../content/systems'
import { useMedia } from '../lib/useMedia'

/**
 * The rest of the work, named rather than drawn.
 *
 * A row links where its project is public and says so where it is not: two thirds
 * of these are private, and a dead button would be a worse answer than the word.
 */
export function OtherProjects() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-28 sm:px-10 md:pt-40">
      <SectionHeading className="text-center">{otherProjectsHeading}</SectionHeading>
      <ul className="mt-12 border-b-2 border-ink md:mt-16">
        {otherProjects.map(({ name, note, stack, href }) => (
          <FadeIn
            key={name}
            as="li"
            className="group relative grid gap-x-10 gap-y-3 border-t-2 border-ink py-7 md:grid-cols-[4fr_6fr_110px] md:items-start md:py-8"
          >
            <div>
              <h3 className="display text-[clamp(1.35rem,2vw,1.75rem)]">
                {href ? (
                  // The link covers the row, so all of it is the target.
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors after:absolute after:inset-0 group-hover:text-brand"
                  >
                    {name}
                  </a>
                ) : (
                  name
                )}
              </h3>
              <p className="mt-2 font-mono text-[13px] font-medium text-muted">{stack.join(' · ')}</p>
            </div>
            <p className="max-w-[60ch] leading-relaxed text-muted">{note}</p>
            {href ? (
              <span
                aria-hidden
                className="pill !h-9 justify-self-start !px-4 transition-colors group-hover:bg-lime md:justify-self-end"
              >
                Visit ↗
              </span>
            ) : (
              <span className="text-sm text-muted md:pt-2 md:text-right">Private</span>
            )}
          </FadeIn>
        ))}
      </ul>
    </div>
  )
}

/** Three systems drawn in full, then six more named. Depth is what a reader takes away. */
export function ProjectsSection() {
  const still = useReducedMotion()
  const roomToPin = useMedia('(min-width: 1024px) and (min-height: 740px)')
  const Card = roomToPin && !still ? PinnedSystem : StillSystem

  return (
    <section id={sectionIds.projects} className="pt-28 md:pt-40">
      <div className="px-5 text-center">
        <SectionHeading>{projects.heading}</SectionHeading>
        <FadeIn as="p" delay={0.1} className="mb-10 mt-5 text-[17px] text-muted md:mb-6">
          {projects.intro}
        </FadeIn>
      </div>
      {/* The cards pin inside this box and nowhere else, so the list below waits for the last. */}
      <div>
        {systems.map((system, index) => (
          <Card key={system.name} system={system} index={index} total={systems.length} />
        ))}
      </div>
      <OtherProjects />
    </section>
  )
}
