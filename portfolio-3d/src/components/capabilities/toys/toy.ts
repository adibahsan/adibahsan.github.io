export interface ToyProps {
  /** Called when the toy has paid off. It may be called again on another go. */
  onDone: () => void
}

/** A button inside a toy, pressed or not. */
export const chip = (pressed = false) =>
  `h-10 rounded-full border-2 border-ink px-4 text-sm font-semibold transition-colors ${
    pressed ? 'bg-brand text-white' : 'bg-paper hover:bg-mist'
  }`
