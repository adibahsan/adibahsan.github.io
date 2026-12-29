const COLOURS = ['#1f3dff', '#aadf37', '#ffffff']

/** Paper scraps from the top of an element. Nothing for those who asked for less motion. */
export function confetti(from: Element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = from.getBoundingClientRect()

  for (let i = 0; i < 36; i++) {
    const scrap = document.createElement('i')
    scrap.setAttribute('aria-hidden', 'true')
    Object.assign(scrap.style, {
      position: 'fixed',
      zIndex: '99',
      pointerEvents: 'none',
      left: `${box.left + box.width / 2}px`,
      top: `${box.top}px`,
      width: '9px',
      height: '13px',
      border: '1.5px solid #141414',
      borderRadius: '2px',
      background: COLOURS[i % COLOURS.length],
    })
    document.body.append(scrap)

    const across = (Math.random() - 0.5) * 520
    const up = -120 - Math.random() * 260
    const flight = scrap.animate(
      [
        { transform: 'none' },
        {
          transform: `translate(${across * 0.7}px, ${up}px) rotate(${across}deg)`,
          offset: 0.4,
          easing: 'ease-in',
        },
        {
          transform: `translate(${across}px, ${up + 620}px) rotate(${across * 3}deg)`,
          opacity: 0.6,
        },
      ],
      { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.1,.7,.4,1)' },
    )
    flight.onfinish = () => scrap.remove()
  }
}
