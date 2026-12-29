import { FadeIn } from './FadeIn'

export interface SectionHeadingProps {
  /** The two halves: the first in ink, the second quieter, as the hero's headline is. */
  children: readonly [string, string]
  /** What to do here, handwritten underneath. */
  hint?: string
  className?: string
}

/** The two-tone heading the sections below the hero open with. */
export function SectionHeading({ children: [lead, rest], hint, className = '' }: SectionHeadingProps) {
  return (
    <div className={className}>
      <FadeIn as="h2" className="display text-[clamp(2.25rem,5.4vw,4.75rem)]">
        {lead}
        <br />
        <span className="text-quiet">{rest}</span>
      </FadeIn>
      {hint && (
        <FadeIn as="p" delay={0.1} className="mt-4 font-hand text-[28px] leading-none text-brand">
          {hint}
        </FadeIn>
      )}
    </div>
  )
}
