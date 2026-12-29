// PROTOTYPE. Adib in 16 x 16 pixels, so it stays sharp as a tab icon.
import portrait from './portrait.png'

const COLOURS: Record<string, string> = {
  K: '#141414', G: '#38383b', B: '#1f3dff', H: '#241a16', h: '#4a362d', S: '#dca57a', D: '#b97f56', L: '#cfe0ff', W: '#ffffff',
}
const BEANIE = [
  '................', '.....KKKKKK.....', '...KKKKKKKKKK...', '..KKKKKKKKKKKK..', '..KKKKKKKKKKKK..', '.GGGGGGGGGGGGGG.', '.GWGWGGWGWGGWGGB', '.GGGGGGGGGGGGGGB',
  '..HSSSSSSSSSSH..', '..KKKKKSSKKKKK..', '..KLLLKKKKLLLK..', '..KLKLKSSKLKLK..', '..KKKKKSSKKKKK..', '...SSSSDDSSSS...', '...SSKKKKKKSS...', '....SSSSSSSS....',
]
const CURLS = [
  '...HH.HHH.HH....', '..HHHHHHHHHHHH..', '.HHhHHHhHHHhHHH.', 'HHHHHHHHHHHHHHHH', 'HhHHhHHHhHHHhHHH', 'HHHHHHHHHHHHHHhH', '.HHHSHHHSHHHSHH.', '.HHSSSSSSSSSSHH.',
  '..KKKKKSSKKKKK..', '..KLLLKKKKLLLK..', '..KLKLKSSKLKLK..', '..KKKKKSSKKKKK..', '..SSSSSDDSSSSS..', '...SSKKKKKKSS...', '...SSSDDDDSSS...', '.....SSSSSS.....',
]
const draw = (rows: string[]) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rows
      .flatMap((row, y) => [...row].map((c, x) => (c === '.' ? '' : `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLOURS[c]}"/>`)))
      .join('')}</svg>`,
  )}`

export const mascots = {
  beanie: { name: 'Beanie', src: draw(BEANIE) },
  curls: { name: 'Curls', src: draw(CURLS) },
  portrait: { name: 'Dotted portrait', src: portrait },
}
export type MascotKey = keyof typeof mascots
