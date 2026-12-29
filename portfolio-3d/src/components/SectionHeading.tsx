import { FadeIn } from './FadeIn'

export interface SectionHeadingProps {
  /** The two halves: the first in ink, the second quieter, as the hero's headline is. */
  children: readonly [string, string]
  className?: string
}

/** The two-tone heading every section below the hero opens with. */
export function SectionHeading({ children: [lead, rest], className = '' }: SectionHeadingProps) {
  return (
    <FadeIn as="h2" className={`display text-[clamp(2.25rem,5.4vw,4.75rem)] ${className}`}>
      {lead}
      <br />
      <span className="text-quiet">{rest}</span>
    </FadeIn>
  )
}
