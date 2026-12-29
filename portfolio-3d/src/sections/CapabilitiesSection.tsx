import { useInView } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'

import { visuals } from '../components/capabilities/visuals'
import { SectionHeading } from '../components/SectionHeading'
import { capabilities, sectionIds } from '../content/identity'

type Capability = (typeof capabilities.items)[number]

/** A check's state: a ring while it waits, a tick once it has passed. */
function CheckMark({ passed }: { passed: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink transition-[background-color,scale] duration-300 ${
        passed ? 'scale-100 bg-lime' : 'scale-90 border-dashed bg-paper'
      }`}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6">
        <path
          d="M3 8.5 6.5 12 13 4.5"
          strokeDasharray="16"
          strokeDashoffset={passed ? 0 : 16}
          className="transition-[stroke-dashoffset] delay-100 duration-300"
        />
      </svg>
    </span>
  )
}

interface CheckProps {
  capability: Capability
  onPass: (check: string) => void
}

/** One capability: it passes when its middle has been read, and stays passed. */
function Check({ capability: { check, name, description }, onPass }: CheckProps) {
  const row = useRef<HTMLLIElement>(null)
  const passed = useInView(row, { once: true, margin: '0px 0px -35% 0px', amount: 0.4 })
  const Visual = visuals[check]

  useEffect(() => {
    if (passed) onPass(check)
  }, [passed, check, onPass])

  return (
    <li
      ref={row}
      className="grid grid-cols-[minmax(0,1fr)] gap-6 border-t-2 border-ink p-5 sm:p-8 lg:grid-cols-[1fr_minmax(0,440px)] lg:items-center lg:gap-12"
    >
      <div className="flex gap-4 sm:gap-5">
        <CheckMark passed={passed} />
        <div>
          <p className="font-mono text-[13px] font-medium leading-7 text-muted">
            {check} / {passed ? 'passed' : 'running'}
          </p>
          <h3 className="display mt-1 text-[clamp(1.5rem,2.4vw,2.1rem)]">{name}</h3>
          <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      <div aria-hidden className="dots grid min-h-[230px] place-items-center rounded-3xl p-5">
        <Visual />
      </div>
    </li>
  )
}

/**
 * What he can be handed, as a pull request to the reader's team. The checks pass
 * as they are read, and merging it is getting in touch.
 */
export function CapabilitiesSection() {
  const [passed, setPassed] = useState<ReadonlySet<string>>(new Set())
  const pass = useCallback((check: string) => setPassed((all) => new Set(all).add(check)), [])
  const total = capabilities.items.length
  const green = passed.size === total

  return (
    <section id={sectionIds.capabilities} className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40">
      <SectionHeading className="text-center">{capabilities.heading}</SectionHeading>

      <article className="plate mt-12 overflow-clip rounded-[28px] md:mt-16 md:rounded-[36px]">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 p-5 sm:p-8">
          <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-sm font-semibold">
            Open
          </span>
          <p className="font-display text-xl font-bold tracking-tight">{capabilities.request}</p>
          <p className="font-mono text-[13px] font-medium text-muted md:ml-auto">
            {capabilities.branch.from} <span aria-label="into">→</span> {capabilities.branch.to}
          </p>
        </header>

        <ul>
          {capabilities.items.map((capability) => (
            <Check key={capability.check} capability={capability} onPass={pass} />
          ))}
        </ul>

        <footer className="flex flex-wrap items-center justify-between gap-5 border-t-2 border-ink bg-mist p-5 sm:p-8">
          <p className="flex items-center gap-4 font-semibold">
            <CheckMark passed={green} />
            {green ? 'All checks have passed' : `${passed.size} of ${total} checks passed`}
          </p>
          <a
            href={`#${sectionIds.contact}`}
            className={`pill !h-12 !px-7 ${green ? '!bg-lime' : ''}`}
          >
            {capabilities.merge}
          </a>
        </footer>
      </article>
    </section>
  )
}
