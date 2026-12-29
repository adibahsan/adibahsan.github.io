import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

import { about, sectionIds } from '../content/identity'

type Line = (typeof about.lines)[number]

/** Each line lights up while it climbs from low on the screen to just past the middle. */
const PASS: ['start 0.92', 'start 0.55'] = ['start 0.92', 'start 0.55']

/**
 * One blamed line. The words brighten with the scroll; a struck one is then
 * crossed out, just before the line that corrects it arrives.
 */
function BlameLine({ line, number }: { line: Line; number: number }) {
  const row = useRef<HTMLLIElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: row, offset: PASS })
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.18, line.struck ? 0.6 : 1])
  const strike = useTransform(scrollYProgress, [0.6, 1], ['0% 100%', '100% 100%'])
  const byAI = line.by === 'AI'
  const Text = line.struck ? 'del' : 'span'

  return (
    <li
      ref={row}
      className="grid gap-x-8 gap-y-3 border-t border-white/15 py-7 md:grid-cols-[250px_1fr] md:py-9"
    >
      <p className="flex items-center gap-3 self-start font-mono text-[13px] font-medium text-white/60 md:pt-3">
        <span aria-hidden className="w-4 text-right text-white/40">
          {number}
        </span>
        <span
          className={`rounded-full border-2 px-2.5 py-0.5 ${
            byAI ? 'border-dashed border-white/50 text-white' : 'border-white bg-white text-ink'
          }`}
        >
          {line.by}
        </span>
        {line.why}
      </p>
      <motion.p
        className="display text-[clamp(1.75rem,4.3vw,3.75rem)] text-white"
        style={{ opacity: still ? (line.struck ? 0.6 : 1) : opacity }}
      >
        <Text className="no-underline">
          {/* Drawn rather than `line-through`, so it can cross the words out in order. */}
          <motion.span
            className="bg-no-repeat"
            style={
              line.struck
                ? {
                    backgroundImage:
                      'linear-gradient(transparent 54%, #fff 54%, #fff 61%, transparent 61%)',
                    backgroundSize: still ? '100% 100%' : strike,
                  }
                : undefined
            }
          >
            {line.text}
          </motion.span>
        </Text>
      </motion.p>
    </li>
  )
}

/** The bio, as the file that records who wrote it. */
export function AboutSection() {
  return (
    <section id={sectionIds.about} className="mx-auto max-w-[1240px] px-5 pt-20 sm:px-10 md:pt-28">
      <h2 className="mb-10 flex items-center gap-3 font-mono text-[15px] font-medium text-white md:mb-14">
        <span aria-hidden className="text-lime">
          $
        </span>
        {about.heading}
      </h2>
      <ol className="border-b border-white/15">
        {about.lines.map((line, index) => (
          <BlameLine key={line.text} line={line} number={index + 1} />
        ))}
      </ol>
    </section>
  )
}
