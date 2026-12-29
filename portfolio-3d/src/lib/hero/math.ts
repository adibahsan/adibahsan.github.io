export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))

/** How far `value` has travelled from `from` to `to`, held to 0..1 outside them. */
export const progress = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from))

/** Cubic ease in and out, over 0..1. */
export const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)

/** The gentler S-curve, over 0..1. */
export const smooth = (x: number) => x * x * (3 - 2 * x)

/**
 * The share of a gap to close this frame, for a follow that closes `share` of it
 * every 60th of a second. Scaling by elapsed time is what keeps the hero moving
 * at one speed on 60Hz and 120Hz screens alike.
 */
export const follow = (share: number, frames: number) => 1 - (1 - share) ** frames
