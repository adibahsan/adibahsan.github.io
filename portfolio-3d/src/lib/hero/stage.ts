import { hero } from '../../content/identity'
import {
  faceAt, faceKeys, openingCues, openingScript, REST, scrollScript, type Face,
} from './acting'
import { createCharacterPortrait } from './characterPortrait'
import { loadEyes, type Eyes } from './eyes'
import { knit } from './knit'
import { landing } from './landing'
import { clamp, ease, follow, progress, smooth } from './math'

export interface StageElements {
  hero: HTMLElement
  pin: HTMLElement
  terms: HTMLElement
  headline: HTMLElement
  reveal: HTMLElement
  stage: HTMLElement
  head: HTMLElement
  headCanvas: HTMLCanvasElement
  eyes: HTMLCanvasElement
  eraser: HTMLElement
  glasses: HTMLElement
  lensScene: HTMLElement
  lensHead: HTMLElement
  lensCanvas: HTMLCanvasElement
  lensEyes: HTMLCanvasElement
  beanie: HTMLElement
  hat: HTMLElement
  knit: HTMLCanvasElement
  hatButton: HTMLButtonElement
  badge: HTMLElement
  handwriting: HTMLElement
  thought: HTMLElement
  cue: HTMLButtonElement
}

/** What clicking the hat does, in turn: a tip, then a flip. */
const HAT_TRICKS: { duration: number; frames: Keyframe[] }[] = [
  {
    duration: 1500,
    frames: [
      { transform: 'none' },
      { transform: 'translateY(-11%) rotate(-16deg)', offset: 0.22 },
      { transform: 'translateY(-12%) rotate(-19deg)', offset: 0.6 },
      { transform: 'translateY(.6%) scale(1.05,.93)', offset: 0.78 },
      { transform: 'translateY(-.8%) scale(.98,1.03)', offset: 0.88 },
      { transform: 'none' },
    ],
  },
  {
    duration: 1700,
    frames: [
      { transform: 'none' },
      { transform: 'translateY(1%) scale(1.06,.9)', offset: 0.08 },
      { transform: 'translateY(-34%) rotate(-200deg)', offset: 0.42 },
      { transform: 'translateY(0) rotate(-360deg)', offset: 0.66 },
      { transform: 'translateY(.8%) rotate(-360deg) scale(1.08,.9)', offset: 0.74 },
      { transform: 'rotate(-360deg)' },
    ],
  },
]

/** Sets styles that go back to the stylesheet when the value is empty. */
const style = (element: HTMLElement, values: Record<string, string | number>) => {
  for (const [name, value] of Object.entries(values)) {
    element.style.setProperty(name, String(value))
  }
}

/**
 * Runs the hero: the hat's drop on load, the scroll that lifts the hat and
 * glasses off, and the face throughout. Returns what stops it.
 *
 * Imperative on purpose. Every frame writes a dozen transforms and redraws a
 * canvas, none of which React needs to know about, so the component renders the
 * markup once and hands the elements over. Nothing here may be a value React
 * also sets; the stage's phases are data attributes for that reason.
 */
export function runStage(el: StageElements): () => void {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const listeners = new AbortController()
  const { signal } = listeners
  const timers = new Set<number>()
  const animations = new Set<Animation>()
  const after = (ms: number, run: () => void) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      run()
    }, ms)
    timers.add(id)
  }
  const animate = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    const animation = element.animate(frames, options)
    animations.add(animation)
    animation.onfinish = () => animations.delete(animation)
    return animation
  }

  const portrait = createCharacterPortrait(el.head, el.headCanvas, el.lensCanvas, still)
  portrait.build().catch(() => {}) // Without it the plain portrait stays up.

  // ---- Shared state
  /** Scroll progress through the hero, 0 to 1, following the scrollbar. */
  let at = 0
  let morph = 0
  /** The hat is in the air, so the face and the characters leave the pointer alone. */
  let busy = false
  const pointer = { x: 0, y: 0, seen: false, movedAt: -Infinity }

  // ---- The hat's lines
  let hatLine = -1
  let stopKnitting = () => {}
  function knitNext() {
    hatLine = (hatLine + 1) % hero.hatLines.length
    const rows = hero.hatLines[hatLine]
    stopKnitting()
    stopKnitting = knit(el.knit, rows, still)
    el.hatButton.setAttribute(
      'aria-label',
      `The hat says: ${rows.join(' ').toLowerCase()}. Tip it for another line`,
    )
  }

  // ---- The opening
  let openedAt: number | null = null
  let opening = true
  const openingTimers = new Set<number>()
  const openingMoves = new Set<Animation>()

  function endOpening() {
    if (!opening) return
    opening = false
    busy = false
    openingTimers.forEach(clearTimeout)
    openingMoves.forEach((move) => move.cancel())
    delete el.stage.dataset.waiting
    delete el.stage.dataset.front
    el.stage.dataset.badge = 'on'
    if (el.stage.dataset.handwriting !== 'writing') el.stage.dataset.handwriting = 'on'
    if (hatLine < 0) knitNext()
    el.cue.dataset.shown = ''
  }

  async function open() {
    const pictures = [...el.stage.querySelectorAll('img')]
    await Promise.all(pictures.map((picture) => picture.decode().catch(() => {})))
    // Opened in a background tab: wait until someone is looking.
    if (document.hidden) {
      await new Promise<void>((seen) =>
        document.addEventListener('visibilitychange', () => seen(), { once: true, signal }),
      )
    }
    if (signal.aborted || !opening) return
    if (still || scrollY > 4) return endOpening()

    busy = true
    openedAt = performance.now()
    el.stage.dataset.front = ''
    delete el.stage.dataset.waiting

    const drop = landing()
    const play = (element: HTMLElement, frames: Keyframe[]) =>
      openingMoves.add(
        element.animate(frames, {
          duration: drop.duration,
          delay: openingCues.drop,
          fill: 'backwards',
        }),
      )
    play(el.beanie, drop.hat)
    play(el.eraser, drop.hat)
    play(el.head, drop.head)
    play(el.glasses, drop.glasses)

    const cue = (ms: number, run: () => void) => openingTimers.add(window.setTimeout(run, ms))
    cue(openingCues.knit, knitNext)
    cue(openingCues.handwriting, () => (el.stage.dataset.handwriting = 'writing'))
    cue(openingCues.badge, () => (el.stage.dataset.badge = 'on'))
    cue(openingCues.end, endOpening)
  }

  // ---- The face
  const face: Face = { ...REST }
  let eyes: Eyes | null = null
  let drawn = ''
  let moving = false
  /** 1 while it watches the pointer, 0 while it performs. */
  let attention = 1
  let scrolledAt = -Infinity
  let watchHatUntil = 0
  let blinkAt = performance.now() + 2600
  loadEyes().then(
    (loaded) => {
      eyes = loaded
      drawn = ''
    },
    () => {}, // Without them the portrait simply has its eyes shut away.
  )

  function lookAtPointer(): Pick<Face, 'gx' | 'gy' | 'x'> {
    if (!pointer.seen) return { gx: 0, gy: 0, x: 0 }
    const box = el.head.getBoundingClientRect()
    const dx = pointer.x - (box.left + box.width * 0.486)
    const dy = pointer.y - (box.top + box.height * 0.65)
    const distance = Math.hypot(dx, dy) || 1
    const pull = Math.min(1, distance / (box.width * 0.75))
    return {
      gx: (dx / distance) * pull,
      gy: (dy / distance) * pull,
      // Crosses its eyes when the pointer is on its nose.
      x: clamp(1.35 - distance / (box.width * 0.3)),
    }
  }

  function wantedFace(now: number, lagging: number, frames: number): Face {
    if (still) return REST
    if (Math.abs(lagging) > 0.002) scrolledAt = now

    let want: Face
    if (opening) {
      want = faceAt(openingScript, openedAt === null ? 0 : now - openedAt)
      blinkAt = now + 1600
    } else {
      want = faceAt(scrollScript, at)
      // It watches the pointer before you scroll, and later whenever you stop
      // scrolling and move it.
      const idle = now - pointer.movedAt < 4000 && now - scrolledAt > 350
      const free = idle ? progress(at, 0.31, 0.33) * (1 - progress(at, 0.8, 0.84)) : 0
      const target = Math.max(1 - progress(at, 0, 0.025), free)
      attention += (target - attention) * follow(0.12, frames)

      const look = lookAtPointer()
      want.gx += (look.gx - want.gx) * attention
      want.gy += (look.gy - want.gy) * attention
      want.x += (look.x - want.x) * attention
      const lift = Math.max(0, -look.gy) * 0.5 * attention
      want.bl += lift
      want.br += lift
      // Glances the way you are scrolling.
      want.gy = clamp(want.gy + clamp(lagging * 9, -0.5, 0.5), -1, 1)
    }

    if (now < watchHatUntil) Object.assign(want, { gx: 0, gy: -1, bl: 1, br: 1, l: 1.25, r: 1.25 })
    if (now > blinkAt + 230) blinkAt = now + 2200 + Math.random() * 3200
    if (now > blinkAt && want.l > 0.7 && want.l < 1.2) {
      const lids = 1 - Math.sin((Math.PI * (now - blinkAt)) / 230)
      want.l *= lids
      want.r *= lids
    }
    return want
  }

  function act(now: number, lagging: number, frames: number) {
    const want = wantedFace(now, lagging, frames)
    moving = false
    for (const key of faceKeys) {
      const gap = want[key] - face[key]
      if (still || Math.abs(gap) <= 0.002) {
        face[key] = want[key]
        continue
      }
      const share = key === 'l' || key === 'r' ? 0.5 : opening ? 0.4 : 0.2
      face[key] += gap * follow(share, frames)
      moving = true
    }

    const key = faceKeys.map((name) => face[name].toFixed(2)).join()
    if (eyes && key !== drawn) {
      eyes.draw(face, [el.eyes, el.lensEyes])
      drawn = key
    }
  }

  let thinking = -1
  function think() {
    const next = hero.thoughts.findIndex(({ from, to }) => at >= from && at < to)
    if (next === thinking) return
    thinking = next
    el.thought.classList.toggle('is-on', next >= 0)
    if (next < 0) return
    const { text, working } = hero.thoughts[next]
    el.thought.textContent = text
    if (working) {
      const spinner = document.createElement('i')
      spinner.textContent = '✻'
      el.thought.prepend(spinner)
    }
  }

  // ---- Where everything is at this point in the scroll
  function place() {
    const height = el.stage.offsetHeight

    // The hat squashes, then lifts away.
    const off = ease(progress(at, 0.03, 0.21))
    const squash = Math.sin(Math.PI * progress(at, 0.005, 0.035)) * 0.028
    const lift = `translate(${0.05 * height * off}px,${-0.66 * height * off}px) rotate(${-11 * off}deg) scale(${1 + 0.05 * off + squash * 0.6},${1 + 0.05 * off - squash})`
    style(el.eraser, { transform: lift })
    style(el.beanie, {
      transform: lift,
      opacity: 1 - progress(at, 0.17, 0.22),
      visibility: at > 0.225 ? 'hidden' : '',
      '--shadow-y': `${6 + 40 * off}px`,
      '--shadow-blur': `${10 + 26 * off}px`,
      '--shadow-alpha': 0.35 - 0.32 * off,
    })

    // The glasses follow, slow off the nose and then away. The picture inside
    // the lenses is moved back by as much, so they look through to the face.
    const gone = ease(progress(at, 0.135, 0.315))
    const [x, y, turn, size] = [-0.02 * height * gone, -0.8 * height * gone, 9 * gone, 1 + 0.14 * gone]
    style(el.glasses, {
      transform: `translate(${x}px,${y}px) rotate(${turn}deg) scale(${size})`,
      opacity: 1 - progress(at, 0.27, 0.315),
      visibility: at > 0.32 ? 'hidden' : '',
      '--shadow-y': `${4 + 30 * gone}px`,
      '--shadow-blur': `${5 + 20 * gone}px`,
      '--shadow-alpha': 0.28 - 0.22 * gone,
    })
    style(el.lensScene, {
      transform: `scale(${1 / size}) rotate(${-turn}deg) translate(${-x}px,${-y}px)`,
    })

    // With everything off, the whole head leans a little into the look.
    const lean = progress(at, 0.32, 0.36)
    const leaving = ease(progress(at, 0.82, 0.99))
    style(el.head, {
      transform: `translate(${face.gx * 6 * lean}px,${-0.26 * height * leaving + face.gy * 5 * lean}px) rotate(${face.gx * 1.8 * lean}deg) scale(${1 - 0.08 * leaving})`,
      opacity: 1 - progress(at, 0.85, 0.97),
      filter: at > 0.85 ? `blur(${progress(at, 0.85, 0.98) * 6}px)` : '',
    })

    // From characters to the clear portrait.
    morph = ease(progress(at, 0.01, 0.17))
    style(el.head, { '--clear': morph })
    style(el.lensHead, { '--clear': morph })

    const aside = progress(at, 0.004, 0.035)
    for (const element of [el.badge, el.handwriting]) {
      style(element, {
        opacity: aside ? 1 - aside : '',
        translate: `0 ${-24 * aside}px`,
        visibility: aside === 1 ? 'hidden' : '',
      })
    }

    const out = progress(at, 0.012, 0.09)
    style(el.headline, {
      opacity: 1 - out,
      transform: `translateY(${-40 * out}px)`,
      filter: out ? `blur(${out * 8}px)` : '',
    })
    style(el.reveal, {
      opacity: progress(at, 0.4, 0.45) * (1 - progress(at, 0.8, 0.85)),
      transform: `translateY(${30 * (1 - progress(at, 0.4, 0.46))}px)`,
    })
    const cueLeft = progress(at, 0, 0.02)
    style(el.cue, { opacity: 1 - cueLeft, visibility: cueLeft === 1 ? 'hidden' : '' })
  }

  // ---- Every frame, while any of the hero is on screen
  let frame = 0
  let lastFrame = 0
  let placedAt = -1
  const drift = { x: 0, y: 0 }
  const termLayers = [...el.terms.children] as HTMLElement[]

  function loop(now: number) {
    const frames = lastFrame ? Math.min(3, (now - lastFrame) / (1000 / 60)) : 1
    lastFrame = now
    const target = clamp(
      (scrollY - el.hero.offsetTop) / (el.hero.offsetHeight - el.pin.offsetHeight),
    )
    at = still ? target : at + (target - at) * follow(0.2, frames)
    if (Math.abs(target - at) < 5e-4) at = target

    act(now, target - at, frames)
    think()
    if (at !== placedAt || moving) {
      place()
      placedAt = at
    }

    if (!still) {
      const share = follow(0.05, frames)
      drift.x += ((pointer.seen ? pointer.x / innerWidth - 0.5 : 0) - drift.x) * share
      drift.y += ((pointer.seen ? pointer.y / innerHeight - 0.5 : 0) - drift.y) * share
      termLayers.forEach((layer, depth) => {
        const k = (depth + 1) * 10
        const rise = at * innerHeight * 0.18 * (depth + 1)
        layer.style.transform = `translate3d(${-drift.x * k * 1.6}px,${-drift.y * k - rise}px,0)`
      })
      style(el.terms, { opacity: smooth(1 - clamp(at / 0.04)) })
    }
    frame = requestAnimationFrame(loop)
  }

  const onScreen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    lastFrame = 0
    if (entry.isIntersecting) frame = requestAnimationFrame(loop)
  })

  // ---- Listening
  addEventListener(
    'pointermove',
    (event) => {
      Object.assign(pointer, {
        x: event.clientX, y: event.clientY, seen: true, movedAt: performance.now(),
      })
      const box = el.headCanvas.getBoundingClientRect()
      const x = ((event.clientX - box.left) * portrait.width) / box.width
      const y = ((event.clientY - box.top) * portrait.height) / box.height
      const over = x > 0 && y > 0 && x < portrait.width && y < portrait.height
      portrait.touch(over && morph < 0.5 && !busy ? [x, y] : null)
    },
    { passive: true, signal },
  )
  document.documentElement.addEventListener(
    'pointerleave',
    () => {
      portrait.touch(null)
      pointer.seen = false
      pointer.movedAt = -Infinity
    },
    { signal },
  )
  addEventListener('scroll', () => scrollY > 4 && endOpening(), { passive: true, signal })

  let resized = 0
  addEventListener(
    'resize',
    () => {
      placedAt = -1
      clearTimeout(resized)
      resized = window.setTimeout(() => {
        if (Math.abs(el.head.offsetWidth - portrait.width) > 2) portrait.build().catch(() => {})
      }, 200)
    },
    { signal },
  )

  // As far as the hat being gone, which is what the cue promises.
  el.cue.addEventListener(
    'click',
    () => {
      const range = el.hero.offsetHeight - el.pin.offsetHeight
      scrollTo({ top: el.hero.offsetTop + range * 0.22, behavior: still ? 'instant' : 'smooth' })
    },
    { signal },
  )

  let trick = 0
  el.hatButton.addEventListener(
    'click',
    () => {
      if (busy) return
      if (still) return knitNext()
      const { duration, frames } = HAT_TRICKS[trick++ % HAT_TRICKS.length]
      busy = true
      portrait.touch(null)
      watchHatUntil = performance.now() + duration * 0.75
      // The curls the hat was hiding show while it is up.
      animate(
        el.eraser.firstElementChild!,
        [
          { opacity: 1 },
          { opacity: 0, offset: 0.06 },
          { opacity: 0, offset: 0.62 },
          { opacity: 1, offset: 0.72 },
          { opacity: 1 },
        ],
        { duration },
      )
      animate(el.hat, frames, { duration, easing: 'ease-in-out' })
      after(duration, () => (busy = false))
      after(duration * 0.45, knitNext)
    },
    { signal },
  )

  delete el.cue.dataset.shown
  Object.assign(el.stage.dataset, { waiting: '', badge: 'wait', handwriting: 'wait' })
  onScreen.observe(el.hero)
  open()

  return () => {
    listeners.abort()
    onScreen.disconnect()
    cancelAnimationFrame(frame)
    clearTimeout(resized)
    timers.forEach(clearTimeout)
    openingTimers.forEach(clearTimeout)
    animations.forEach((animation) => animation.cancel())
    openingMoves.forEach((animation) => animation.cancel())
    stopKnitting()
    portrait.dispose()
  }
}
