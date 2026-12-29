import toneImage from '../../assets/hero/head-tone.webp'
import { lightness } from './pixels'

/** The portrait redrawn as code characters, which the pointer pushes aside. */

const CHARS = [...'{}<>/=;:()[]+*#&$01']
const INK = '#141414'
const BRAND = '#1f3dff'

/** Shorter than a 60Hz frame, longer than a 120Hz one: fast screens step every other frame. */
const MIN_STEP_MS = 12

interface Character {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  /** 0..1, how recently the pointer was on it. Hot characters turn blue and change. */
  heat: number
  darkness: number
  glyph: number
  homeGlyph: number
}

export interface CharacterPortrait {
  /** Lays the characters out again for the current size. */
  build(): Promise<void>
  /** Where the pointer is over the portrait, in its own pixels, or null when it is not. */
  touch(point: [x: number, y: number] | null): void
  readonly width: number
  readonly height: number
  dispose(): void
}

export function createCharacterPortrait(
  box: HTMLElement,
  canvas: HTMLCanvasElement,
  /** The same drawing again, for the picture seen through the glasses. */
  copy: HTMLCanvasElement,
  still: boolean,
): CharacterPortrait {
  let characters: Character[] = []
  let atlas: HTMLCanvasElement | null = null
  let [width, height, scale, cell] = [0, 0, 1, 0]
  let pointer: [number, number] | null = null
  let frame = 0
  let last = 0
  let builds = 0
  let disposed = false

  async function build() {
    const run = ++builds
    width = box.offsetWidth
    height = box.offsetHeight
    if (!width || !height) return
    const step = Math.max(2.6, width / 150)
    const columns = Math.floor(width / step)
    const rows = Math.floor(height / step)
    const [tone] = await Promise.all([
      lightness(toneImage, columns, rows),
      document.fonts.load('600 12px "JetBrains Mono"').catch(() => []),
    ])
    if (disposed || run !== builds) return

    scale = Math.min(2, devicePixelRatio || 1)
    for (const target of [canvas, copy]) {
      target.width = width * scale
      target.height = height * scale
    }

    // Every character once in ink and once in blue, so a frame is all image copies.
    cell = Math.ceil(step * 2.1 * scale)
    atlas = document.createElement('canvas')
    atlas.width = cell * CHARS.length
    atlas.height = cell * 2
    const g = atlas.getContext('2d')
    if (!g) return
    g.font = `600 ${step * 1.55 * scale}px "JetBrains Mono", monospace`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    CHARS.forEach((char, i) =>
      [INK, BRAND].forEach((colour, row) => {
        g.fillStyle = colour
        g.fillText(char, cell * (i + 0.5), cell * (row + 0.5))
      }),
    )

    characters = []
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const darkness = 1 - tone[row * columns + column]
        if (darkness < 0.12 || Math.random() > darkness * 1.5 + 0.1) continue
        const [x, y] = [(column + 0.5) * step, (row + 0.5) * step]
        const glyph = Math.floor(Math.random() * CHARS.length)
        characters.push({
          homeX: x, homeY: y, x, y, vx: 0, vy: 0, heat: 0, darkness, glyph, homeGlyph: glyph,
        })
      }
    }
    draw()
    box.dataset.characters = 'ready'
    copy.parentElement!.dataset.characters = 'ready'
  }

  function draw() {
    const g = canvas.getContext('2d')
    const through = copy.getContext('2d')
    if (!g || !through || !atlas) return
    g.clearRect(0, 0, canvas.width, canvas.height)
    for (const c of characters) {
      g.globalAlpha = Math.min(1, 0.14 + c.darkness * 1.1)
      g.drawImage(
        atlas,
        c.glyph * cell, c.heat > 0.12 ? cell : 0, cell, cell,
        c.x * scale - cell / 2, c.y * scale - cell / 2, cell, cell,
      )
    }
    through.clearRect(0, 0, copy.width, copy.height)
    through.drawImage(canvas, 0, 0)
  }

  function stir(now: number) {
    if (now - last < MIN_STEP_MS) {
      frame = requestAnimationFrame(stir)
      return
    }
    last = now

    let moving = false
    const reach = width * 0.16
    for (const c of characters) {
      c.vx += (c.homeX - c.x) * 0.085
      c.vy += (c.homeY - c.y) * 0.085
      let hot = 0
      if (pointer) {
        const [dx, dy] = [c.x - pointer[0], c.y - pointer[1]]
        const distance = Math.hypot(dx, dy)
        if (distance < reach) {
          hot = 1 - distance / reach
          const push = (hot * hot * 7.5) / (distance || 1)
          c.vx += dx * push
          c.vy += dy * push
          if (Math.random() < hot * 0.25) c.glyph = Math.floor(Math.random() * CHARS.length)
        }
      }
      c.heat += (hot - c.heat) * (hot > c.heat ? 0.35 : 0.14)
      if (c.heat < 0.05) c.glyph = c.homeGlyph
      c.vx *= 0.74
      c.vy *= 0.74
      c.x += c.vx
      c.y += c.vy
      if (Math.abs(c.vx) + Math.abs(c.vy) > 0.03 || c.heat > 0.01) moving = true
    }
    draw()
    frame = moving || pointer ? requestAnimationFrame(stir) : 0
  }

  return {
    build,
    touch(point) {
      if (!point && !pointer) return
      pointer = point
      if (!frame && characters.length && !still) frame = requestAnimationFrame(stir)
    },
    get width() {
      return width
    },
    get height() {
      return height
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
    },
  }
}
