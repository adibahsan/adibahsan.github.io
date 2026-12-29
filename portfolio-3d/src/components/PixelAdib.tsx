const COLOURS: Record<string, string> = {
  K: '#141414',
  G: '#38383b',
  W: '#ffffff',
  B: '#1f3dff',
  H: '#241a16',
  S: '#dca57a',
  D: '#b97f56',
  L: '#cfe0ff',
}

/** Adib in 16 x 16: the beanie and its blue tag, round glasses, moustache. */
const ROWS = [
  '................',
  '.....KKKKKK.....',
  '...KKKKKKKKKK...',
  '..KKKKKKKKKKKK..',
  '..KKKKKKKKKKKK..',
  '.GGGGGGGGGGGGGG.',
  '.GWGWGGWGWGGWGGB',
  '.GGGGGGGGGGGGGGB',
  '..HSSSSSSSSSSH..',
  '..KKKKKSSKKKKK..',
  '..KLLLKKKKLLLK..',
  '..KLKLKSSKLKLK..',
  '..KKKKKSSKKKKK..',
  '...SSSSDDSSSS...',
  '...SSKKKKKKSS...',
  '....SSSSSSSS....',
]

export function PixelAdib({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden className={className}>
      {ROWS.flatMap((row, y) =>
        [...row].map(
          (pixel, x) =>
            pixel !== '.' && (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLOURS[pixel]} />
            ),
        ),
      )}
    </svg>
  )
}
