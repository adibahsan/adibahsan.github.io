import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

import { hero } from '../../content/identity'
import { copyText } from '../../lib/copyText'
import { WavingHand } from './WavingHand'

type Line = { text: string; note: string; copies?: boolean }

const lines: readonly Line[] = hero.badgeLines

const WILD_MS = 1400
const NOTE_MS = 2600
/** Room kept between the badge and the edge of the screen. */
const GUTTER = 12

/** The greeting beside the face. Each click says the next line; the last copies the address. */
export function Badge() {
  const button = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [copyFailed, setCopyFailed] = useState(false)
  const [clicks, setClicks] = useState(0)
  const [wild, setWild] = useState(false)
  const [noteShown, setNoteShown] = useState(false)
  const line = lines[index]

  useEffect(() => {
    if (!clicks) return
    setWild(true)
    setNoteShown(true)
    const calm = setTimeout(() => setWild(false), WILD_MS)
    const hide = setTimeout(() => setNoteShown(false), NOTE_MS)
    return () => {
      clearTimeout(calm)
      clearTimeout(hide)
    }
  }, [clicks])

  // A longer line can run off the right of a narrow screen, so pull it back.
  useLayoutEffect(() => {
    const badge = button.current
    if (!badge || !clicks) return
    badge.style.marginLeft = ''
    const over = badge.getBoundingClientRect().right - document.documentElement.clientWidth + GUTTER
    if (over > 0) badge.style.marginLeft = `${-Math.ceil(over)}px`
  }, [clicks])

  async function sayNext() {
    const next = (index + 1) % lines.length
    if (!still) {
      button.current?.animate(
        [{ scale: 1 }, { scale: 0.9, offset: 0.25 }, { scale: 1.08, offset: 0.6 }, { scale: 1 }],
        { duration: 480, easing: 'ease-out' },
      )
    }
    setCopyFailed(lines[next].copies ? !(await copyText(lines[next].note)) : false)
    setIndex(next)
    setClicks((count) => count + 1)
  }

  return (
    <button
      ref={button}
      type="button"
      className={`hero-badge${wild ? ' is-wild' : ''}${line.copies ? ' is-copied' : ''}`}
      onClick={sayNext}
    >
      {/* Keyed, so each line plays its entrance. */}
      <span key={clicks} className={clicks ? 'hero-badge-text is-new' : 'hero-badge-text'}>
        {copyFailed ? 'Here it is' : line.text}
      </span>
      <WavingHand />
      {line.note && <em className={`hero-note${noteShown ? ' is-on' : ''}`}>{line.note}</em>}
    </button>
  )
}
