import { clamp } from './math'

/** How the hat lands. More `drag` is softer; less `gravity` is slower. */
const SOFT = { gravity: 380, pull: 55, drag: 11.5 }

const DURATION = 1750

export interface Landing {
  hat: Keyframe[]
  head: Keyframe[]
  glasses: Keyframe[]
  duration: number
}

/**
 * The hat's drop onto the head, worked out as keyframes.
 *
 * One continuous movement, stepped so the speed never jumps: a fall, then a soft
 * spring from the moment the wool touches the curls. The hat sinks a little too
 * deep and glides back; the head gives way under it, and the glasses follow a
 * moment after the head. Distances are percentages of the stage.
 */
export function landing(): Landing {
  const dt = 1 / 120
  const hat: Keyframe[] = []
  const head: Keyframe[] = []
  const glasses: Keyframe[] = []

  let [y, vy] = [-95, 0]
  let [tilt, vTilt] = [-9, 0]
  let [nod, vNod] = [0, 0]
  let [lag, vLag] = [0, 0]
  let [tip, vTip] = [0, 0]
  let touched = false

  for (let t = 0; t < DURATION / 1000; t += dt) {
    if (y > -19) touched = true
    vy += (touched ? -SOFT.pull * y - SOFT.drag * vy : SOFT.gravity) * dt
    y += vy * dt

    // Sways level on the way down.
    vTilt += (-46 * tilt - 7.5 * vTilt) * dt
    tilt += vTilt * dt

    // How hard it leans on the head.
    const press = touched ? Math.max(0, vy) * 0.32 + Math.max(0, y) * 1.1 : 0
    vNod += (press * 1.6 - 95 * nod - 15 * vNod) * dt
    nod += vNod * dt
    vLag += (95 * (nod - lag) - 11 * vLag) * dt
    lag += vLag * dt
    vTip += (-press * 2.4 - 60 * tip - 9 * vTip) * dt
    tip += vTip * dt

    // Long while falling, wide while sinking.
    const stretch = clamp(vy * 0.00013 - Math.max(0, y) * 0.006, -0.045, 0.035)
    hat.push({
      transform: `translateY(${y.toFixed(3)}%) rotate(${tilt.toFixed(3)}deg) scale(${(1 - stretch * 0.7).toFixed(4)},${(1 + stretch).toFixed(4)})`,
    })
    head.push({ translate: `0 ${nod.toFixed(3)}%` })
    glasses.push({ translate: `0 ${lag.toFixed(3)}%`, rotate: `${tip.toFixed(3)}deg` })
  }

  hat.push({ transform: 'none' })
  head.push({ translate: '0 0' })
  glasses.push({ translate: '0 0', rotate: '0deg' })

  return { hat, head, glasses, duration: DURATION }
}
