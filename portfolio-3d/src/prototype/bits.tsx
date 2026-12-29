// PROTOTYPE. Shared bits.
import { useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

/** Paper scraps from a point. */
export function burst(from: Element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = from.getBoundingClientRect()
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('i')
    s.style.cssText = `position:fixed;z-index:99;pointer-events:none;left:${box.left + box.width / 2}px;top:${box.top}px;width:9px;height:13px;border:1.5px solid #141414;border-radius:2px;background:${['#1f3dff', '#aadf37', '#fff'][i % 3]}`
    document.body.append(s)
    const [x, y] = [(Math.random() - 0.5) * 520, -120 - Math.random() * 260]
    s.animate([{ transform: 'none' }, { transform: `translate(${x * 0.7}px,${y}px) rotate(${x}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${x}px,${y + 620}px) rotate(${x * 3}deg)`, opacity: 0.6 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => s.remove()
  }
}
export const useStill = () => !!useReducedMotion()
export const Hand = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={`font-hand text-[28px] leading-none ${className}`}>{children}</span>
export function Tick({ on }: { on: boolean }) {
  return <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink text-sm font-bold transition-colors ${on ? 'bg-lime' : 'border-dashed bg-paper text-transparent'}`}>✓</span>
}
