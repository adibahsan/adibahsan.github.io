/** A check: a dashed ring until it is done, then a tick. */
export function Tick({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink text-sm font-bold transition-colors ${
        done ? 'bg-lime' : 'border-dashed bg-paper text-transparent'
      }`}
    >
      ✓
    </span>
  )
}
