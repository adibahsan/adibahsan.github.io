import { progress, smooth } from './math'

/** What the face is doing. Everything the eyes and brows can express is here. */
export interface Face {
  /** Where it looks, -1 to 1: left to right, and up to down. */
  gx: number
  gy: number
  /** How open the eye on the left and right of the picture is: 0 shut, 1 normal. */
  l: number
  r: number
  /** Squint: the lower lids coming up. */
  s: number
  /** Brow height, left and right. */
  bl: number
  br: number
  /** Brow tilt: up in the middle when positive. */
  t: number
  /** Eyes turning in towards the nose. */
  x: number
}

export type Script = readonly (readonly [at: number, face: Face])[]

export const REST: Face = { gx: 0, gy: 0, l: 1, r: 1, s: 0, bl: 0, br: 0, t: 0, x: 0 }

export const faceKeys = Object.keys(REST) as (keyof Face)[]

/** Fills each row out from {@link REST}, so a row names only what it changes. */
const script = (rows: readonly (readonly [number, Partial<Face>])[]): Script =>
  rows.map(([at, face]) => [at, { ...REST, ...face }])

/**
 * The performance, by scroll progress through the hero (0 to 1). Two rows with
 * the same face are a hold. Lines spoken along the way are `hero.thoughts` in
 * the identity module, on the same scale.
 */
export const scrollScript = script([
  [0, {}],
  // Feels the hat go, and watches it leave.
  [0.03, { gy: -0.8, bl: 0.4, br: 0.4, l: 1.1, r: 1.1 }],
  [0.08, { gy: -1, gx: 0.15, bl: 0.9, br: 0.9, l: 1.25, r: 1.25, t: 0.5 }],
  [0.13, { gy: -1, gx: 0.3, bl: 0.9, br: 0.9, l: 1.25, r: 1.25, t: 0.5 }],
  // The glasses too? Cross-eyed at the bridge.
  [0.155, { gy: 0.15, x: 1, bl: 0.5, br: 0.5, l: 1.2, r: 1.2, t: 0.8 }],
  [0.185, { gy: -0.2, x: 1, bl: 0.7, br: 0.7, l: 1.2, r: 1.2, t: 0.8 }],
  [0.24, { gy: -1, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.8 }],
  [0.3, { gy: -1, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.8 }],
  // Cannot see a thing.
  [0.335, { l: 0.5, r: 0.5, s: 1, bl: -0.6, br: -0.6, t: -0.5 }],
  [0.385, { l: 0.5, r: 0.5, s: 1, bl: -0.6, br: -0.6, t: -0.5, gx: 0.15 }],
  // "That's me": smiling eyes.
  [0.43, { s: 0.95, l: 0.8, r: 0.8, bl: 0.6, br: 0.6, t: 0.3 }],
  [0.475, { s: 0.9, l: 0.82, r: 0.82, bl: 0.55, br: 0.55, t: 0.3 }],
  // Thinks to one side, then the other.
  [0.515, { gx: -1, gy: -0.35, bl: 0.45, br: 0.15 }],
  [0.55, { gx: -1, gy: -0.35, bl: 0.45, br: 0.15 }],
  [0.59, { gx: 1, gy: -0.35, bl: 0.15, br: 0.45 }],
  [0.615, { gx: 1, gy: -0.35, bl: 0.15, br: 0.45 }],
  // One brow up.
  [0.65, { gx: 0.25, br: 1.2, bl: -0.5, l: 0.74, r: 1.15, t: -0.2 }],
  [0.695, { gx: 0.25, br: 1.2, bl: -0.5, l: 0.74, r: 1.15, t: -0.2 }],
  // Wink.
  [0.72, { l: 0, s: 0.8, r: 0.82, bl: -0.5, br: 0.45 }],
  [0.745, { l: 0, s: 0.8, r: 0.82, bl: -0.5, br: 0.45 }],
  [0.775, { s: 0.3 }],
  // Down, at the page sliding up to meet it.
  [0.82, { gy: 1, l: 0.58, r: 0.58 }],
  [1, { gy: 1, l: 0.5, r: 0.5 }],
])

/** The opening, in milliseconds from the moment the pictures are in. */
export const openingScript = script([
  [0, {}],
  [120, {}],
  // Hears something, and watches the hat come.
  [320, { gy: -0.9, bl: 0.6, br: 0.6, l: 1.12, r: 1.12 }],
  [900, { gy: -1, bl: 1, br: 1, l: 1.24, r: 1.24, t: 0.6 }],
  // Eyes close softly as it settles, then look up at the brim.
  [1100, { gy: -0.5, l: 0.12, r: 0.12, s: 0.5 }],
  [1230, { gy: -0.5, l: 0.1, r: 0.1, s: 0.5 }],
  [1480, { gy: -0.9, l: 1.05, r: 1.05, bl: 0.7, br: 0.7 }],
  [1700, { gy: -0.5, bl: 0.5, br: 0.5 }],
  // The handwriting appears on the left.
  [1860, { gx: -1, gy: 0.1, bl: 0.7, br: 0.25 }],
  [2480, { gx: -0.8, gy: 0.3, bl: 0.6, br: 0.2 }],
  // The badge pops up on the right.
  [2660, { gx: 1, bl: -0.2, br: 1.1, l: 0.9, r: 1.15 }],
  [3180, { gx: 1, bl: -0.2, br: 1.1, l: 0.9, r: 1.15 }],
  // To you, with smiling eyes.
  [3420, { s: 0.6, l: 0.9, r: 0.9, bl: 0.5, br: 0.5 }],
  [4000, { s: 0.6, l: 0.9, r: 0.9, bl: 0.4, br: 0.4 }],
  [4300, {}],
])

/** When the opening's other cues fire, on the same clock as {@link openingScript}. */
export const openingCues = { drop: 320, knit: 1620, handwriting: 1800, badge: 2580, end: 4300 }

/** The face a script calls for at `at`, eased between the rows either side of it. */
export function faceAt(rows: Script, at: number): Face {
  const next = rows.findIndex(([time]) => time > at)
  if (next === 0) return { ...rows[0][1] }
  if (next === -1) return { ...rows[rows.length - 1][1] }

  const [from, a] = rows[next - 1]
  const [to, b] = rows[next]
  const share = smooth(progress(at, from, to))
  const face = { ...REST }
  for (const key of faceKeys) face[key] = a[key] + (b[key] - a[key]) * share

  return face
}
