import { useEffect, useRef, useState } from 'react'

import logo from '../assets/logo.png'
import { contact, hero, navItems, sectionIds } from '../content/identity'
import { copyText } from '../lib/copyText'
import './site-nav.css'

const COPIED_MS = 1600

/**
 * The page's nav, fixed over every section: home, the sections, and the address
 * to copy. It leaves on the way down and comes back on the way up.
 */
export function SiteNav() {
  const [away, setAway] = useState(false)
  const [marker, setMarker] = useState<{ target: string; left: number; width: number } | null>(null)
  const [copied, setCopied] = useState<boolean | null>(null)
  const resetCopied = useRef(0)

  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      if (Math.abs(scrollY - last) <= 4) return
      setAway(scrollY > last && scrollY > 80)
      last = scrollY
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      clearTimeout(resetCopied.current)
    }
  }, [])

  async function copyAddress() {
    setCopied(await copyText(contact.email))
    clearTimeout(resetCopied.current)
    resetCopied.current = window.setTimeout(() => setCopied(null), COPIED_MS)
  }

  const mark = (target: string, link: HTMLElement) =>
    setMarker({ target, left: link.offsetLeft, width: link.offsetWidth })
  const outcome = copied === null ? null : copied ? 'Copied' : 'Failed'

  return (
    <header className={`site-nav${away ? ' is-away' : ''}`}>
      <a className="site-nav-logo" href={`#${sectionIds.hero}`} aria-label={`${hero.name}, top of page`}>
        <img src={logo} alt="" width={36} height={36} />
        {hero.firstName}
      </a>

      <nav className="site-nav-links" aria-label="Main" onPointerLeave={() => setMarker(null)}>
        <span
          className="site-nav-marker"
          aria-hidden="true"
          style={marker ? { left: marker.left, width: marker.width, opacity: 1 } : undefined}
        />
        {navItems.map(({ label, target }) => (
          <a
            key={target}
            href={`#${target}`}
            className={marker?.target === target ? 'is-marked' : undefined}
            onPointerEnter={(event) =>
              event.pointerType === 'mouse' && mark(target, event.currentTarget)
            }
          >
            {label}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className={`site-nav-mail${copied ? ' is-copied' : ''}`}
        onClick={copyAddress}
      >
        <span className="site-nav-address">{contact.email}</span>
        <b aria-live="polite">
          <span className="site-nav-long">{outcome ?? 'Copy'}</span>
          <span className="site-nav-short">{outcome ?? 'Copy email'}</span>
        </b>
      </button>
    </header>
  )
}
