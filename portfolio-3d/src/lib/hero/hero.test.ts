import { describe, expect, it } from 'vitest'

import { faceAt, faceKeys, openingCues, openingScript, REST, scrollScript } from './acting'
import { stitches, unknittable } from './knit'
import { landing } from './landing'
import { follow } from './math'

describe('the face', () => {
  it('starts at rest, with the scripts in order', () => {
    for (const rows of [scrollScript, openingScript]) {
      const times = rows.map(([at]) => at)

      expect(rows[0]).toEqual([0, REST])
      expect(times).toEqual([...times].sort((a, b) => a - b))
    }
  })

  it('covers the whole scroll', () => {
    expect(scrollScript[scrollScript.length - 1][0]).toBe(1)
  })

  it('hands back to the pointer at rest when the opening ends', () => {
    expect(faceAt(openingScript, openingCues.end)).toEqual(REST)
  })

  it('hits each row exactly and holds the ends', () => {
    for (const [at, face] of scrollScript) expect(faceAt(scrollScript, at)).toEqual(face)
    expect(faceAt(scrollScript, -1)).toEqual(REST)
    expect(faceAt(scrollScript, 2)).toEqual(scrollScript[scrollScript.length - 1][1])
  })

  it('stays between two rows on the way from one to the other', () => {
    const [[from, a], [to, b]] = [scrollScript[1], scrollScript[2]]
    const between = faceAt(scrollScript, (from + to) / 2)

    for (const key of faceKeys) {
      expect(between[key]).toBeCloseTo((a[key] + b[key]) / 2)
    }
  })
})

describe('the landing', () => {
  const { hat, head, glasses } = landing()
  const height = (frame: Keyframe) => Number(/translateY\((-?[\d.]+)%\)/.exec(String(frame.transform))?.[1])

  it('drops from above, sinks past its place and is back by the end', () => {
    const heights = hat.slice(0, -1).map(height)

    expect(heights[0]).toBeLessThan(-90)
    expect(Math.max(...heights)).toBeGreaterThan(0)
    // Close enough that the last frame, exactly in place, is not a jump.
    expect(Math.abs(heights[heights.length - 1])).toBeLessThan(0.1)
  })

  it('leaves everything where the stylesheet puts it', () => {
    expect(hat[hat.length - 1]).toEqual({ transform: 'none' })
    expect(head[head.length - 1]).toEqual({ translate: '0 0' })
    expect(glasses[glasses.length - 1]).toEqual({ translate: '0 0', rotate: '0deg' })
  })
})

describe('knitting', () => {
  it('names the characters it has no stitches for', () => {
    expect(unknittable('MORE TOKENS')).toEqual([])
    expect(unknittable('JAZZ-3')).toEqual(['J', 'Z', 'Z', '-'])
  })

  it('centres every row and fits it to the cuff', () => {
    const { cells } = stitches(['HHHHHHHHHHHHHHHHHHHH', 'H'])
    const along = cells.map((cell) => cell.along)

    expect(Math.min(...along)).toBeCloseTo(-Math.max(...along))
    expect(Math.max(...along)).toBeLessThanOrEqual(295)
  })
})

describe('following', () => {
  it('covers the same ground at 60Hz and 120Hz', () => {
    const left = (frames: number, steps: number) => (1 - follow(0.2, frames)) ** steps

    expect(left(0.5, 2)).toBeCloseTo(left(1, 1))
  })
})
