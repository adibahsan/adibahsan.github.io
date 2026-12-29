import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { toys } from '../components/capabilities/toys'
import { SectionHeading } from '../components/SectionHeading'
import { Tick } from '../components/Tick'
import { capabilities, sectionIds } from '../content/identity'
import { confetti } from '../lib/confetti'

const { items } = capabilities
const SCREEN = 'capability-screen'

/**
 * The five capabilities as cartridges for one console. Whichever is plugged in is
 * on the screen: what he does on one side, a toy that acts it out on the other.
 *
 * Tabs to a screen reader and a keyboard, so arrows move along the cartridges.
 */
export function CapabilitiesSection() {
  const [at, setAt] = useState(0)
  const [played, setPlayed] = useState<ReadonlySet<string>>(new Set())
  const cartridges = useRef<HTMLDivElement>(null)
  const merge = useRef<HTMLAnchorElement>(null)
  const { check, name, short, description } = items[at]
  const Toy = toys[check]
  const all = played.size === items.length

  // On a phone the cartridges run off the side. Moved by hand rather than with
  // `scrollIntoView`, which would move the page as well.
  useEffect(() => {
    const row = cartridges.current
    const tab = row?.children[at]
    if (row && tab instanceof HTMLElement) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
    }
  }, [at])

  function markPlayed() {
    if (played.has(check)) return
    const next = new Set(played).add(check)
    setPlayed(next)
    if (next.size === items.length && merge.current) confetti(merge.current)
  }

  function onKeyDown(event: KeyboardEvent) {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    const next = (to + items.length) % items.length
    setAt(next)
    const tab = cartridges.current?.children[next]
    if (tab instanceof HTMLElement) tab.focus({ preventScroll: true })
  }

  return (
    <section
      id={sectionIds.capabilities}
      className="mx-auto max-w-[1240px] px-4 pt-28 sm:px-10 md:pt-40"
    >
      <SectionHeading hint={capabilities.hint} className="text-center">
        {capabilities.heading}
      </SectionHeading>

      <div
        ref={cartridges}
        role="tablist"
        aria-label="Capabilities"
        onKeyDown={onKeyDown}
        // The foot of the row runs in behind the console, with room for one to be
        // pushed further, so there is nothing for it to scroll down to.
        className="relative -mb-8 mt-10 flex items-end gap-2 overflow-x-auto overflow-y-hidden px-6 pb-6 pt-4 [scrollbar-width:none] sm:justify-center sm:gap-4"
      >
        {items.map((item, index) => {
          const plugged = index === at
          return (
            <motion.button
              key={item.check}
              type="button"
              role="tab"
              id={`capability-${item.check}`}
              aria-selected={plugged}
              aria-controls={SCREEN}
              tabIndex={plugged ? 0 : -1}
              onClick={() => setAt(index)}
              initial={false}
              animate={{ y: plugged ? 20 : 0 }}
              whileHover={plugged ? undefined : { y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className={`flex h-[136px] w-[128px] shrink-0 flex-col gap-2 rounded-t-2xl border-2 border-b-0 border-ink p-3 text-left -outline-offset-4 sm:w-[160px] ${
                plugged ? 'bg-lime' : played.has(item.check) ? 'bg-paper' : 'bg-mist'
              }`}
            >
              <span aria-hidden className="flex justify-between font-mono text-[13px]">
                0{index + 1}
                <span>{played.has(item.check) && '✓'}</span>
              </span>
              <span className="font-display text-[15px] font-bold leading-tight sm:text-[17px]">
                {item.name}
              </span>
            </motion.button>
          )
        })}
      </div>

      <div className="plate relative z-10 rounded-[36px] !bg-ink p-3 sm:p-5">
        <div
          id={SCREEN}
          role="tabpanel"
          aria-labelledby={`capability-${check}`}
          className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[24px] bg-paper lg:grid-cols-[1fr_1.15fr]"
        >
          <motion.div
            key={check}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            // Tall enough for the longest, so changing cartridge moves nothing below.
            className="flex min-h-[390px] flex-col min-[380px]:min-h-[330px] justify-center p-6 sm:min-h-[270px] sm:p-10"
          >
            <p className="text-sm text-muted">{name}</p>
            <h3 className="display mt-1 text-[clamp(1.9rem,3.4vw,3rem)]">{short}</h3>
            <p className="mt-4 leading-relaxed text-muted">{description}</p>
          </motion.div>
          <div className="dots grid h-[360px] place-items-center p-5">
            <Toy key={check} onDone={markPlayed} />
          </div>
        </div>
        <div className="flex items-center justify-between px-3 pt-3 text-white sm:px-5 sm:pt-4">
          <p className="whitespace-nowrap font-mono text-[13px] text-white/70">
            {played.size} / {items.length} played
          </p>
          <button
            type="button"
            onClick={() => setAt((at + 1) % items.length)}
            className="whitespace-nowrap rounded-lg px-2 py-1 font-semibold hover:text-lime"
          >
            Next cartridge →
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
        <p aria-live="polite" className="flex items-center gap-3 font-semibold">
          <Tick done={all} />
          {all ? 'All five played' : 'Or skip the games'}
        </p>
        <motion.a
          ref={merge}
          href={`#${sectionIds.contact}`}
          animate={all ? { rotate: [0, -3, 3, 0] } : {}}
          transition={{ repeat: 2, duration: 0.4 }}
          className={`pill !h-12 !px-7 ${all ? '!bg-lime' : ''}`}
        >
          {capabilities.merge}
        </motion.a>
      </div>
    </section>
  )
}
