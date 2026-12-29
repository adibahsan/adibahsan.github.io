import { clamp } from './math'

/**
 * The knit font: seven rows of five stitches, each row a hex bitmask.
 *
 * Only the letters the lines use, so there is no J, V, Z, hyphen or digit but 3.
 * `knit.test.ts` holds every line on the hat to what is here.
 */
const FONT: Record<string, string> = {
  A: 'e,11,11,1f,11,11,11', B: '1e,11,11,1e,11,11,1e', C: 'f,10,10,10,10,10,f',
  D: '1e,11,11,11,11,11,1e', E: '1f,10,10,1e,10,10,1f', F: '1f,10,10,1e,10,10,10',
  G: 'f,10,10,13,11,11,f', H: '11,11,11,1f,11,11,11', I: '1f,4,4,4,4,4,1f',
  K: '11,12,14,18,14,12,11', L: '10,10,10,10,10,10,1f', M: '11,1b,15,15,11,11,11',
  N: '11,19,15,15,13,11,11', O: 'e,11,11,11,11,11,e', P: '1e,11,11,1e,10,10,10',
  Q: 'e,11,11,11,15,12,d', R: '1e,11,11,1e,14,12,11', S: 'f,10,10,e,1,1,1e',
  T: '1f,4,4,4,4,4,4', U: '11,11,11,11,11,11,e', W: '11,11,11,15,15,1b,11',
  X: '11,11,a,4,a,11,11', Y: '11,11,a,4,4,4,4', 3: '1e,1,1,e,1,1,1e',
  '%': '19,19,2,4,8,13,13', '!': '4,4,4,4,4,0,4', "'": '4,4,8,0,0,0,0',
  '.': '0,0,0,0,0,0,4', ':': '0,4,0,0,0,4,0', '(': '2,4,8,8,8,4,2',
  ')': '8,4,2,2,2,4,8', ' ': '0,0,0,0,0,0,0',
}

const GLYPH_WIDTH = 5
const GLYPH_HEIGHT = 7
/** Five stitches and the gap after them. */
const ADVANCE = 6
const LINE_GAP = 2.4

/** The cuff, in the artwork's own pixels: its radius, and the room across it. */
const CUFF_RADIUS = 351
const CUFF_WIDTH = 590
const MAX_STITCH = 8.4

/** Characters in `line` the hat has no stitches for. */
export const unknittable = (line: string): string[] => [...line].filter((char) => !(char in FONT))

export interface Stitch {
  /** Along the cuff and down it, measured from the middle of the text. */
  along: number
  down: number
  /** 0..1, the stitch's own variation: when it appears, and how light it is. */
  grain: number
}

/** Lays rows of text out as single stitches, centred, at the size that fits the cuff. */
export function stitches(rows: readonly string[], random = Math.random) {
  const columns = Math.max(...rows.map((row) => row.length * ADVANCE - 1))
  const size = Math.min(MAX_STITCH, CUFF_WIDTH / columns)
  const top = -(rows.length * GLYPH_HEIGHT + (rows.length - 1) * LINE_GAP) / 2
  const cells: Stitch[] = []

  rows.forEach((row, line) => {
    const left = -(row.length * ADVANCE - 1) / 2
    ;[...row].forEach((char, index) => {
      FONT[char]?.split(',').forEach((bits, y) => {
        for (let x = 0; x < GLYPH_WIDTH; x++) {
          if (!((parseInt(bits, 16) >> (GLYPH_WIDTH - 1 - x)) & 1)) continue
          cells.push({
            along: (left + index * ADVANCE + x + 0.5) * size,
            down: (top + line * (GLYPH_HEIGHT + LINE_GAP) + y + 0.5) * size,
            grain: random(),
          })
        }
      })
    })
  })

  return { cells, size }
}

/** Milliseconds a line takes to knit itself, all stitches in. */
const KNIT_TIME = 700
const STITCH_TIME = 260

/**
 * Knits `rows` into the cuff, stitch by stitch. Returns a cancel; call it before
 * knitting the next line on the same canvas.
 */
export function knit(canvas: HTMLCanvasElement, rows: readonly string[], instant: boolean) {
  const g = canvas.getContext('2d')
  if (!g) return () => {}

  const { cells, size } = stitches(rows)
  // Wrapped round the cuff, which bows down in the middle.
  const place = ({ along, down }: Stitch) => {
    const angle = along / CUFF_RADIUS
    const across = Math.sin(angle)
    return {
      x: 349 + CUFF_RADIUS * across,
      y: 152 - 54 * (1 - across * across) + down,
      facing: Math.cos(angle),
    }
  }

  let frame = 0
  let start: number | null = null
  const paint = (now: number) => {
    start ??= now
    const elapsed = instant ? KNIT_TIME : now - start
    const shown = (cell: Stitch) => clamp(elapsed / STITCH_TIME - cell.grain * 1.6)

    g.setTransform(2, 0, 0, 2, 0, 0)
    g.clearRect(0, 0, canvas.width / 2, canvas.height / 2)
    g.lineCap = 'round'

    // A soft dark bed first, so the letters stand clear of the ribs.
    for (const cell of cells) {
      const { x, y } = place(cell)
      g.fillStyle = `rgba(8,8,9,${0.5 * shown(cell)})`
      g.beginPath()
      g.arc(x, y, size * 0.95, 0, Math.PI * 2)
      g.fill()
    }

    // Each stitch is a small V, with a shadow down its outer edge.
    for (const cell of cells) {
      const k = shown(cell)
      if (!k) continue
      const { x, y, facing } = place(cell)
      const tone = (0.84 + 0.16 * facing) * (0.92 + cell.grain * 0.1)
      for (const side of [-1, 1]) {
        g.strokeStyle = `rgba(${248 * tone},${241 * tone},${226 * tone},${k})`
        g.lineWidth = size * 0.56
        g.beginPath()
        g.moveTo(x + side * size * 0.33 * facing, y - size * 0.38)
        g.lineTo(x + side * size * 0.1 * facing, y + size * 0.34 * k)
        g.stroke()
        g.strokeStyle = `rgba(120,108,88,${0.45 * k})`
        g.lineWidth = size * 0.1
        g.beginPath()
        g.moveTo(x + side * size * 0.4 * facing, y - size * 0.36)
        g.lineTo(x + side * size * 0.18 * facing, y + size * 0.2)
        g.stroke()
      }
    }

    if (elapsed < KNIT_TIME) frame = requestAnimationFrame(paint)
  }
  frame = requestAnimationFrame(paint)

  return () => cancelAnimationFrame(frame)
}
