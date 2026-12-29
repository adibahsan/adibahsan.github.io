import { useEffect, useRef } from 'react'

import { systems } from '../../content/systems'
import { SystemView } from './SystemView'
import './system-drawer.css'

export interface SystemDrawerProps {
  index: number
  onPick: (index: number) => void
  /** Called once it has slid away. */
  onClose: () => void
}

/**
 * One system, in a drawer over the page.
 *
 * A native modal dialog, for what the browser then does: Escape closes it, focus
 * stays in it, and the page behind is inert. A click on the backdrop closes it
 * too, as do buttons at both ends, so there is a way out wherever the reader is.
 */
export function SystemDrawer({ index, onPick, onClose }: SystemDrawerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const leaving = useRef(0)
  const system = systems[index]

  useEffect(() => {
    const drawer = dialog.current
    if (!drawer) return
    // Named rather than left to the browser: Safari does not focus a button
    // that was clicked, so it would have nothing to go back to.
    const opener = document.activeElement
    const page = document.documentElement
    if (!drawer.open) drawer.showModal()
    page.style.overflow = 'hidden'

    return () => {
      clearTimeout(leaving.current)
      page.style.overflow = ''
      drawer.close()
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    dialog.current?.scrollTo(0, 0)
  }, [index])

  function leave() {
    const drawer = dialog.current
    if (!drawer || leaving.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    drawer.dataset.leaving = ''
    // As long as the slide in `system-drawer.css`.
    leaving.current = window.setTimeout(onClose, 330)
  }

  return (
    <dialog
      ref={dialog}
      className="system-drawer"
      aria-labelledby="system-drawer-title"
      onCancel={(event) => {
        event.preventDefault()
        leave()
      }}
      // The dialog has no padding, so a click that lands on it is on the backdrop.
      onClick={(event) => event.target === event.currentTarget && leave()}
    >
      <div className="min-h-full px-5 pb-8 sm:px-10">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between bg-paper/90 px-5 py-4 backdrop-blur sm:-mx-10 sm:px-10">
          <p className="font-mono text-[13px] font-medium text-muted">
            System {index + 1} of {systems.length}
          </p>
          <button type="button" onClick={leave} className="pill">
            Close <span aria-hidden>✕</span>
          </button>
        </div>

        <h3 id="system-drawer-title" className="display mt-3 text-[clamp(1.9rem,3.4vw,3rem)]">
          {system.name}
        </h3>
        <p className="mb-6 mt-2 font-mono text-[13px] font-medium text-muted">
          {[system.status, ...system.stack].join(' · ')}
        </p>

        <SystemView key={system.name} system={system} />

        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t-2 border-ink pt-6">
          <button type="button" onClick={leave} className="pill">
            ← Back to the page
          </button>
          <button
            type="button"
            onClick={() => onPick((index + 1) % systems.length)}
            className="pill !bg-lime"
          >
            Next system →
          </button>
        </div>
      </div>
    </dialog>
  )
}
