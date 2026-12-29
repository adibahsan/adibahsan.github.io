import brow from '../../assets/hero/eyes-brow.png'
import grain from '../../assets/hero/eyes-grain.png'
import region from '../../assets/hero/eyes-region.png'
import skin from '../../assets/hero/eyes-skin.png'
import type { Face } from './acting'
import { clamp } from './math'
import { lightness } from './pixels'

/**
 * The eyes, lids and brows, drawn live in the same dots as the rest of the
 * portrait.
 *
 * The live region is 496 x 272 at (296, 916) on the 1120 x 1715 artwork, drawn
 * on a half-size grid. The artwork has the eyes lifted out; `eyes-skin` is what
 * is under them, `eyes-brow` the brows on their own, `eyes-region` where the
 * live drawing may put ink, and `eyes-grain` the threshold that turns tone into
 * dots. All are made by `hero-prototype/make/make_cap.py bare`.
 */
const WIDTH = 248
const HEIGHT = 136
const GRAIN = 128

type Point = [x: number, y: number]

const onGrid = (points: Point[]): Point[] =>
  points.map(([x, y]) => [(x - 296) / 2, (y - 916) / 2])

const EYES = [
  {
    top: onGrid([[362, 1055], [376, 1046], [390, 1038], [406, 1035], [423, 1035], [440, 1039], [457, 1047], [474, 1062], [489, 1080]]),
    bottom: onGrid([[362, 1056], [376, 1066], [390, 1074], [406, 1079], [423, 1080], [440, 1078], [457, 1074], [474, 1074], [489, 1081]]),
    centre: onGrid([[415, 1056]])[0],
    /** The portrait is lit from one side, so one eye's white is darker. */
    shade: 0.17,
  },
  {
    top: onGrid([[609, 1075], [622, 1056], [636, 1046], [650, 1039], [667, 1035], [684, 1037], [700, 1043], [716, 1053], [729, 1062]]),
    bottom: onGrid([[609, 1076], [622, 1077], [636, 1079], [650, 1082], [667, 1083], [684, 1081], [700, 1077], [716, 1068], [729, 1063]]),
    centre: onGrid([[664, 1057]])[0],
    shade: 0.07,
  },
]

const IRIS = 11.8

/** The height of a lid's outline at `x`. */
function outline(points: Point[], x: number) {
  for (let i = 1; i < points.length; i++) {
    if (x > points[i][0]) continue
    const [a, b] = [points[i - 1], points[i]]
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
  }
  return points[points.length - 1][1]
}

/** A one-dot soft edge: 0 outside, 1 inside. */
const edge = (distance: number) => clamp(distance + 0.5)

export interface Eyes {
  /** Draws the face onto each canvas. */
  draw(face: Face, canvases: readonly HTMLCanvasElement[]): void
}

export async function loadEyes(): Promise<Eyes> {
  const [skinTone, browTone, threshold, live] = await Promise.all([
    lightness(skin, WIDTH, HEIGHT),
    lightness(brow, WIDTH, HEIGHT),
    lightness(grain, GRAIN, GRAIN),
    lightness(region, WIDTH, HEIGHT),
  ])
  const small = document.createElement('canvas')
  small.width = WIDTH
  small.height = HEIGHT
  const g = small.getContext('2d')
  if (!g) throw new Error('No 2D canvas')
  const image = g.createImageData(WIDTH, HEIGHT)
  /** Darkness, 0..1, before it is broken into dots. */
  const ink = new Float32Array(WIDTH * HEIGHT)

  /** Skin, with each brow moved up or down and tilted. */
  function drawBrows(face: Face) {
    for (let x = 0; x < WIDTH; x++) {
      const left = x < 126
      // 1 at the nose end of the brow, -1 at the temple.
      const inward = ((x - (left ? 58 : 190)) / 46) * (left ? 1 : -1)
      const up = (left ? face.bl : face.br) * 15 + face.t * inward * 6
      for (let y = 0; y < HEIGHT; y++) {
        const i = y * WIDTH + x
        const row = Math.floor(y + up)
        const part = y + up - row
        const hair =
          row >= 0 && row < HEIGHT - 1
            ? browTone[row * WIDTH + x] * (1 - part) + browTone[(row + 1) * WIDTH + x] * part
            : 0
        ink[i] = Math.max(skinTone[i], skinTone[i] * (1 - hair) + hair * 0.98)
      }
    }
  }

  function drawEye(face: Face, index: number) {
    const eye = EYES[index]
    const open = index ? face.r : face.l
    const from = Math.ceil(eye.top[0][0])
    const to = Math.floor(eye.top[eye.top.length - 1][0])
    const irisX = eye.centre[0] + clamp(face.gx * 0.82 + face.x * (index ? -0.8 : 0.8), -1, 1) * 14
    const irisY = eye.centre[1] + face.gy * (face.gy < 0 ? 8 : 6)

    for (let x = from - 3; x <= to + 3; x++) {
      const arch = Math.sin(Math.PI * clamp((x - from) / (to - from)))
      const restTop = outline(eye.top, x)
      const restBottom = outline(eye.bottom, x)
      const bottom = restBottom - face.s * 5 * arch + Math.max(0, face.gy) * 1.5 * arch
      // Where the lids meet when shut.
      const shut = restBottom - 3 * arch
      const top =
        open <= 1
          ? shut + (Math.min(restTop, shut) - shut) * open
          : restTop - (open - 1) * 20 * arch
      const inside = x >= from && x <= to
      const lash = (1.6 + 2.2 * arch) * (open < 0.3 ? 0.8 : 1)

      for (let y = 12; y < HEIGHT - 6; y++) {
        const i = y * WIDTH + x
        let v = ink[i]

        if (inside && bottom > top) {
          const within = edge(y - top) * edge(bottom - y)
          if (within > 0) {
            // White of the eye, shaded under the lid and in the corners.
            let ball = eye.shade + 0.5 * Math.exp(-(y - top) / 2.6) + 0.3 * (1 - arch) ** 2
            const distance = Math.hypot(x - irisX, y - irisY)
            const inIris = edge(IRIS - distance)
            if (inIris > 0) {
              let colour = 0.8 - 0.25 * clamp((y - irisY) / IRIS)
              if (distance < IRIS * 0.5) colour = 1
              else if (distance > IRIS * 0.86) colour = 0.98
              // The catchlight.
              if (Math.hypot(x - irisX - 4.6, y - irisY + 3.6) < 3) colour = 0
              ball = ball * (1 - inIris) + colour * inIris
            }
            v = v * (1 - within) + ball * within
          }
        }

        const above = top - y
        if (above > -0.5 && above < lash + 1) {
          v = Math.max(v, edge(lash - above) * (0.75 + 0.25 * arch))
        } else if (above >= lash && above < 16) {
          // The crease above the lid.
          const crease = 7 + (open - 1) * 6 + (1 - Math.min(1, open)) * 9
          v += 0.34 * arch * Math.exp(-(((above - crease) / 1.5) ** 2))
        }

        const under = y - bottom
        if (inside && open > 0.12 && under > -0.5 && under < 3) {
          v = Math.max(v, 0.5 * arch * edge(1.3 - under) + skinTone[i] * 0.6)
        }
        if (face.s > 0.05 && under > 4 && under < 10) {
          // The cheek pushed up by a squint.
          v += 0.4 * face.s * arch * Math.exp(-(((under - 6.5) / 1.3) ** 2))
        }
        ink[i] = v
      }
    }
  }

  return {
    draw(face, canvases) {
      drawBrows(face)
      drawEye(face, 0)
      drawEye(face, 1)

      for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
          const i = y * WIDTH + x
          const cut = 0.05 + threshold[(y % GRAIN) * GRAIN + (x % GRAIN)] * 0.86
          image.data.fill(20, i * 4, i * 4 + 3)
          image.data[i * 4 + 3] = live[i] > 0.5 && ink[i] > cut ? 255 : 0
        }
      }
      g.putImageData(image, 0, 0)

      for (const canvas of canvases) {
        const target = canvas.getContext('2d')
        if (!target) continue
        target.imageSmoothingEnabled = false
        target.clearRect(0, 0, canvas.width, canvas.height)
        target.drawImage(small, 0, 0, canvas.width, canvas.height)
      }
    },
  }
}
