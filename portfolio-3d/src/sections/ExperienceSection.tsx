import { FadeIn } from '../components/FadeIn'
import { SectionHeading } from '../components/SectionHeading'
import { experience, sectionIds } from '../content/identity'

/** Work history as a `git log`: one line down the side, a commit for each role. */
export function ExperienceSection() {
  return (
    <section id={sectionIds.experience} className="mx-auto max-w-[1000px] px-5 pt-28 sm:px-10 md:pt-40">
      <SectionHeading className="text-center">{experience.heading}</SectionHeading>
      <ol className="mt-12 md:mt-16">
        {experience.entries.map(({ when, role, place, text }, index) => (
          <FadeIn
            key={role}
            as="li"
            // The line runs from this dot to the next, so the last one has none.
            className="relative pb-10 pl-10 before:absolute before:bottom-[-14px] before:left-[9px] before:top-[14px] before:w-0.5 before:bg-ink last:pb-0 last:before:hidden md:grid md:grid-cols-[190px_1fr] md:gap-x-8 md:pb-12"
          >
            <span
              aria-hidden
              className={`absolute left-0 top-1 size-5 rounded-full border-2 border-ink ${
                index === 0 ? 'bg-lime' : 'bg-paper'
              }`}
            />
            <p className="font-mono text-[13px] font-medium leading-7 text-muted">{when}</p>
            <div>
              <h3 className="display text-[clamp(1.35rem,2vw,1.75rem)]">{role}</h3>
              <p className="mt-1 text-sm font-semibold">{place}</p>
              <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">{text}</p>
            </div>
          </FadeIn>
        ))}
      </ol>
    </section>
  )
}
