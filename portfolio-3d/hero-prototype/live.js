// PROTOTYPE. Beanie, knitted lines, and a face that acts once the glasses are gone. The acting is SCRIPT, below.
const $ = (id) => document.getElementById(id)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const EMAIL = 'adibahsanchowdhury@gmail.com'

// ---- other headlines to try: add ?h=2, 3 or 4 to the address
const HEADLINES = [
  ['AI writes the code.', 'I take the blame.'],
  ['I review 15 engineers', 'and one smug AI.'],
  ['Vibe coded by AI.', 'Fixed by a grown-up.'],
  ['10x engineer.', '9x is autocomplete.'],
]
const pick = HEADLINES[new URLSearchParams(location.search).get('h') - 1]
if (pick) { $('h1').firstChild.textContent = pick[0]; $('h1').querySelector('.g').textContent = pick[1] }

// ---- headline: words arrive one by one out of a blur
let word = 0
for (const node of [...$('h1').childNodes, ...$('h1').querySelector('.g').childNodes]) {
  if (node.nodeType !== 3) continue
  const parts = node.textContent.split(/(\s+)/).map((t) => {
    if (!t.trim()) return document.createTextNode(t)
    const s = document.createElement('span')
    s.className = 'w'; s.textContent = t; s.style.setProperty('--i', word++)
    return s
  })
  node.replaceWith(...parts)
}
requestAnimationFrame(() => requestAnimationFrame(() => $('copyA').classList.add('in')))

// ---- terms drifting out from behind the head
const TERMS = ['Aa', '8px', '24/32', '#1f3dff', 'auto layout', '⌘K', '◇', '✦', '○', '{ }', '</>', 'git push', '=>', '.tsx', '200 OK', 'npm run ship', '~/', '+12%', 'p95', 'A/B', 'NPS 72', '↗ 3.2%', 'DAU', 'retention', 'SELECT *', 'Σ', 'avg()', 'GROUP BY', '∆', 'cohort', 'p < 0.05']
let seed = 11
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const layers = [0, 1, 2].map(() => $('glyphs').appendChild(Object.assign(document.createElement('div'), { className: 'gl' })))
TERMS.map((t) => [rand(), t]).sort((a, b) => a[0] - b[0]).forEach(([, t], n) => {
  const a = ((-28 + 236 * ((n * 0.618034) % 1) + rand() * 10 - 5) * Math.PI) / 180
  const d = n % 3, dist = 0.82 + rand() * 0.3, T = 11 + rand() * 5 + d * 1.5
  const s = document.createElement('span')
  s.textContent = t
  if (/^[◇○✦Σ∆]$/.test(t)) s.className = 'sh'
  s.style.cssText = `--x:${Math.cos(a) * 52 * dist}vw;--y:${Math.sin(a) * 48 * dist}vh;--r:${rand() * 24 - 12}deg;--t:${T}s;--d:${n < 14 ? n * 0.16 : 1.2 + rand() * T}s;--fs:${[13, 15, 18][d]}px;--gc:${['#d6d6d1', '#c6c6c0', '#b4b4ae'][d]}`
  layers[d].append(s)
})

// ---- the portrait as code characters, pushed aside by the pointer
const CHARS = [...'{}<>/=;:()[]+*#&$01']
const head = $('head'), scene = $('scene'), sceneHead = $('sceneHead')
const cv = $('headCv'), sc = $('sceneCv')
let dots = [], W = 0, H = 0, dpr = 1, morph = 0, ptr = null, raf = 0, atlas, CELL = 0
const tone = new Image()
tone.onload = async () => { await document.fonts.load('600 12px "JetBrains Mono"').catch(() => {}); build() }
tone.src = 'assets/live-tone.webp'

function build() {
  W = head.offsetWidth; H = head.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1)
  for (const c of [cv, sc]) { c.width = W * dpr; c.height = H * dpr }
  const step = Math.max(2.6, W / 150), cols = Math.floor(W / step), rows = Math.floor(H / step)
  const t = Object.assign(document.createElement('canvas'), { width: cols, height: rows })
  const x = t.getContext('2d', { willReadFrequently: true })
  x.drawImage(tone, 0, 0, cols, rows)
  const px = x.getImageData(0, 0, cols, rows).data
  CELL = Math.ceil(step * 2.1 * dpr)
  atlas = Object.assign(document.createElement('canvas'), { width: CELL * CHARS.length, height: CELL * 2 })
  const ax = atlas.getContext('2d')
  ax.font = `600 ${step * 1.55 * dpr}px "JetBrains Mono", monospace`; ax.textAlign = 'center'; ax.textBaseline = 'middle'
  CHARS.forEach((c, i) => ['#141414', '#1f3dff'].forEach((col, r) => { ax.fillStyle = col; ax.fillText(c, CELL * (i + 0.5), CELL * (r + 0.5)) }))
  dots = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = 1 - px[(r * cols + c) * 4] / 255
    if (v < 0.12 || rand() > v * 1.5 + 0.1) continue
    const hx = (c + 0.5) * step, hy = (r + 0.5) * step, k = (rand() * CHARS.length) | 0
    dots.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, heat: 0, v, ch: k, base: k })
  }
  for (const e of [head, sceneHead]) e.classList.add('cv-on')
  draw()
}

function draw() {
  const g = cv.getContext('2d')
  g.clearRect(0, 0, cv.width, cv.height)
  for (const p of dots) {
    g.globalAlpha = Math.min(1, 0.14 + p.v * 1.1)
    g.drawImage(atlas, p.ch * CELL, p.heat > 0.12 ? CELL : 0, CELL, CELL, p.x * dpr - CELL / 2, p.y * dpr - CELL / 2, CELL, CELL)
  }
  const s = sc.getContext('2d')
  s.clearRect(0, 0, sc.width, sc.height); s.drawImage(cv, 0, 0)
}

function stir() {
  let moving = false
  const R = W * 0.16
  for (const p of dots) {
    p.vx += (p.hx - p.x) * 0.085; p.vy += (p.hy - p.y) * 0.085
    let hot = 0
    if (ptr) {
      const dx = p.x - ptr[0], dy = p.y - ptr[1], q = Math.hypot(dx, dy)
      if (q < R) { hot = 1 - q / R; const f = hot * hot * 7.5; p.vx += (dx / (q || 1)) * f; p.vy += (dy / (q || 1)) * f; if (Math.random() < hot * 0.25) p.ch = (Math.random() * CHARS.length) | 0 }
    }
    p.heat += (hot - p.heat) * (hot > p.heat ? 0.35 : 0.14)
    if (p.heat < 0.05) p.ch = p.base
    p.vx *= 0.74; p.vy *= 0.74; p.x += p.vx; p.y += p.vy
    if (Math.abs(p.vx) + Math.abs(p.vy) > 0.03 || p.heat > 0.01) moving = true
  }
  draw()
  raf = moving || ptr ? requestAnimationFrame(stir) : 0
}
const kick = () => { if (!raf && dots.length && !reduce) raf = requestAnimationFrame(stir) }

let mx = 0, my = 0, gx = 0, gy = 0
addEventListener('pointermove', (e) => {
  lastMove = performance.now(); moved = true
  mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5
  const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height
  const near = x > 0 && y > 0 && x < W && y < H && morph < 0.5 && !busy
  if (near || ptr) { ptr = near ? [x, y] : null; kick() }
}, { passive: true })
document.addEventListener('pointerleave', () => { ptr = null; moved = false; lastMove = -1e9 })
let rs = 0
addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (tone.complete && Math.abs(head.offsetWidth - W) > 2) build() }, 200) })

// ---- scroll: the hat and glasses lift off, the line changes, the face fades
const hero = $('top'), stage = $('stage'), nav = document.querySelector('.nav')
let cur = 0, lastY = 0

// ---- the face: eyes, lids and brows are drawn live, in the same dots as the rest of the portrait
// gx, gy: where it looks (-1 to 1). l, r: how open each eye is (0 shut, 1 normal). s: squint, the lower lids coming up.
// bl, br: brow height. t: brows tilt, up in the middle when positive.
// x: eyes turning in towards the nose.
const REST = { gx: 0, gy: 0, l: 1, r: 1, s: 0, bl: 0, br: 0, t: 0, x: 0 }
const SCRIPT = [
  [0, {}],
  [0.03, { gy: -0.8, bl: 0.4, br: 0.4, l: 1.1, r: 1.1 }],                               // feels the hat go
  [0.08, { gy: -1, gx: 0.15, bl: 0.9, br: 0.9, l: 1.25, r: 1.25, t: 0.5 }],             // watches it leave
  [0.13, { gy: -1, gx: 0.3, bl: 0.9, br: 0.9, l: 1.25, r: 1.25, t: 0.5 }],
  [0.155, { gy: 0.15, x: 1, bl: 0.5, br: 0.5, l: 1.2, r: 1.2, t: 0.8 }],                // the glasses too? cross-eyed at the bridge
  [0.185, { gy: -0.2, x: 1, bl: 0.7, br: 0.7, l: 1.2, r: 1.2, t: 0.8 }],
  [0.24, { gy: -1, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.8 }],                           // there they go
  [0.3, { gy: -1, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.8 }],
  [0.335, { l: 0.5, r: 0.5, s: 1, bl: -0.6, br: -0.6, t: -0.5 }],                     // cannot see a thing
  [0.385, { l: 0.5, r: 0.5, s: 1, bl: -0.6, br: -0.6, t: -0.5, gx: 0.15 }],
  [0.43, { s: 0.95, l: 0.8, r: 0.8, bl: 0.6, br: 0.6, t: 0.3 }],                            // "That's me": smiling eyes
  [0.475, { s: 0.9, l: 0.82, r: 0.82, bl: 0.55, br: 0.55, t: 0.3 }],
  [0.515, { gx: -1, gy: -0.35, bl: 0.45, br: 0.15 }],                                   // thinks to the left
  [0.55, { gx: -1, gy: -0.35, bl: 0.45, br: 0.15 }],
  [0.59, { gx: 1, gy: -0.35, bl: 0.15, br: 0.45 }],                                     // and to the right
  [0.615, { gx: 1, gy: -0.35, bl: 0.15, br: 0.45 }],
  [0.65, { gx: 0.25, br: 1.2, bl: -0.5, l: 0.74, r: 1.15, t: -0.2 }],                   // one brow up
  [0.695, { gx: 0.25, br: 1.2, bl: -0.5, l: 0.74, r: 1.15, t: -0.2 }],
  [0.72, { l: 0, s: 0.8, r: 0.82, bl: -0.5, br: 0.45 }],                                // wink
  [0.745, { l: 0, s: 0.8, r: 0.82, bl: -0.5, br: 0.45 }],
  [0.775, { s: 0.3 }],
  [0.82, { gy: 1, l: 0.58, r: 0.58 }],                                // down, to what comes next
  [1, { gy: 1, l: 0.5, r: 0.5 }],
].map(([p, o]) => [p, { ...REST, ...o }])
// What it says along the way: from, to, line. A star in front means it is still working on it.
const SAYS = [
  [0.325, 0.4, 'Context lost. Glasses too.'],
  [0.5, 0.625, '*Discombobulating…'],
  [0.64, 0.705, 'git blame says… me.'],
  [0.712, 0.762, 'Works on my machine.'],
  [0.785, 0.845, '*Compacting conversation…'],
]
// The opening, in milliseconds from the moment the pictures are in.
const OPENING = [
  [0, {}],
  [120, {}],
  [320, { gy: -0.9, bl: 0.6, br: 0.6, l: 1.12, r: 1.12 }],                                // hears something
  [900, { gy: -1, bl: 1, br: 1, l: 1.24, r: 1.24, t: 0.6 }],                              // watches it come
  [1100, { gy: -0.5, l: 0.12, r: 0.12, s: 0.5, bl: 0, br: 0 }],                           // eyes close softly as it settles
  [1230, { gy: -0.5, l: 0.1, r: 0.1, s: 0.5, bl: 0, br: 0 }],
  [1480, { gy: -0.9, l: 1.05, r: 1.05, bl: 0.7, br: 0.7 }],                               // looks up at the brim
  [1700, { gy: -0.5, l: 1, r: 1, bl: 0.5, br: 0.5 }],
  [1860, { gx: -1, gy: 0.1, bl: 0.7, br: 0.25 }],                                         // the writing appears on the left
  [2480, { gx: -0.8, gy: 0.3, bl: 0.6, br: 0.2 }],
  [2660, { gx: 1, bl: -0.2, br: 1.1, l: 0.9, r: 1.15 }],                                  // the greeting pops up on the right
  [3180, { gx: 1, bl: -0.2, br: 1.1, l: 0.9, r: 1.15 }],
  [3420, { s: 0.6, l: 0.9, r: 0.9, bl: 0.5, br: 0.5 }],                                   // to you, with smiling eyes
  [4000, { s: 0.6, l: 0.9, r: 0.9, bl: 0.4, br: 0.4 }],
  [4300, {}],
].map(([p, o]) => [p, { ...REST, ...o }])
let opened = 0, opening = true, shows = [], cues = []
function endOpening() {
  if (!opening) return
  opening = false; busy = false; stage.classList.remove('front')
  cues.forEach(clearTimeout); shows.forEach((a) => a.cancel())
  document.documentElement.classList.remove('intro')
  for (const id of ['hi', 'hand']) $(id).classList.remove('wait')
  if (!knitRun) knit(KNITS[0])
}
// One continuous movement, worked out step by step so the speed never jumps: a fall, then a soft spring from
// the moment the wool touches the curls. The hat sinks a little too deep and glides back up. Units: % of the stage.
function landing() {
  const dt = 1 / 120, hat = [], nod = [], lag = []
  let y = -95, v = 0, r = -9, w = 0, touched = false, n = 0, nv = 0, g = 0, gv = 0, z = 0, zv = 0
  for (let t = 0; t < 1.75; t += dt) {
    if (!touched && y > -19) touched = true
    if (touched) v += (-SOFT.pull * y - SOFT.drag * v) * dt
    else v += SOFT.gravity * dt
    y += v * dt
    w += (-46 * r - 7.5 * w) * dt; r += w * dt                                   // sways level on the way down
    const press = touched ? Math.max(0, v) * 0.32 + Math.max(0, y) * 1.1 : 0     // how hard it leans on the head
    nv += (press * 1.6 - 95 * n - 15 * nv) * dt; n += nv * dt                    // the head gives way and comes back
    gv += (95 * (n - g) - 11 * gv) * dt; g += gv * dt                            // the glasses follow a moment later
    zv += (-press * 2.4 - 60 * z - 9 * zv) * dt; z += zv * dt                    // and tip slightly
    const s = clamp(v * 0.00013 - Math.max(0, y) * 0.006, -0.045, 0.035)         // long while falling, wide while sinking
    hat.push({ transform: `translateY(${y.toFixed(3)}%) rotate(${r.toFixed(3)}deg) scale(${(1 - s * 0.7).toFixed(4)},${(1 + s).toFixed(4)})` })
    nod.push({ translate: `0 ${n.toFixed(3)}%` })
    lag.push({ translate: `0 ${g.toFixed(3)}%`, rotate: `${z.toFixed(3)}deg` })
  }
  hat.push({ transform: 'none' }); nod.push({ translate: '0 0' }); lag.push({ translate: '0 0', rotate: '0deg' })
  return { hat, nod, lag, length: 1750 }
}
const SOFT = { gravity: 380, pull: 55, drag: 11.5 }
async function open() {
  await Promise.all([...stage.querySelectorAll('.head img, .beanie img, .eraser img')].map((i) => i.decode().catch(() => {})))
  // Opened in a background tab: wait until someone is looking.
  if (document.hidden) await new Promise((ok) => document.addEventListener('visibilitychange', ok, { once: true }))
  if (!opening) return
  if (reduce || scrollY > 4) return endOpening()
  busy = true; opened = performance.now(); stage.classList.add('front')
  document.documentElement.classList.remove('intro')
  const { hat, nod, lag, length } = landing()
  const play = (id, frames) => shows.push($(id).animate(frames, { duration: length, delay: 320, fill: 'backwards' }))
  play('beanie', hat); play('eraser', hat); play('head', nod); play('glasses', lag)
  const at = (ms, f) => cues.push(setTimeout(f, ms))
  at(1620, () => knit(KNITS[0]))
  at(1800, () => { $('hand').classList.remove('wait'); $('hand').classList.add('write') })
  at(2580, () => $('hi').classList.remove('wait'))
  at(4300, endOpening)
}
let said = -1
function speak(p) {
  const i = SAYS.findIndex(([a, b]) => p >= a && p < b), el = $('say')
  if (i === said) return
  said = i; el.classList.toggle('on', i >= 0)
  if (i < 0) return
  const text = SAYS[i][2]
  el.textContent = text.replace(/^\*/, '')
  if (text[0] === '*') el.prepend(Object.assign(document.createElement('i'), { textContent: '✻' }))
}
const face = { ...REST }
let lastAct = 0, attention = 1, lastMove = -1e9, lastScroll = -1e9, moved = false
let turning = false, watchCap = 0, blinkAt = 2600, still = ''

function act(now, speed) {
  let i = SCRIPT.findIndex(([p]) => p > cur); if (i < 0) i = SCRIPT.length - 1
  const [p0, A] = SCRIPT[Math.max(0, i - 1)], [p1, B] = SCRIPT[i]
  const f = clamp((cur - p0) / (p1 - p0 || 1)), e = f * f * (3 - 2 * f), want = {}
  for (const k in REST) want[k] = A[k] + (B[k] - A[k]) * e
  if (reduce) Object.assign(want, REST)
  else {
    // It looks at the pointer: always before you scroll, and later whenever you stop scrolling and move the mouse.
    if (Math.abs(speed) > 0.002) lastScroll = now
    const free = seg(cur, 0.31, 0.33) * (1 - seg(cur, 0.8, 0.84)) * (now - lastMove < 4000 && now - lastScroll > 350 ? 1 : 0)
    attention += (Math.max(1 - seg(cur, 0, 0.025), free) - attention) * 0.12
    const r = head.getBoundingClientRect(), dx = (mx + 0.5) * innerWidth - (r.left + r.width * 0.486), dy = (my + 0.5) * innerHeight - (r.top + r.height * 0.65)
    const far = Math.hypot(dx, dy) || 1, pull = Math.min(1, far / (r.width * 0.75))
    const see = { gx: moved ? (dx / far) * pull : 0, gy: moved ? (dy / far) * pull : 0, x: moved ? clamp(1.35 - far / (r.width * 0.3)) : 0 }
    for (const k of ['gx', 'gy', 'x']) want[k] += (see[k] - want[k]) * attention
    want.bl += Math.max(0, -see.gy) * 0.5 * attention; want.br += Math.max(0, -see.gy) * 0.5 * attention
    want.gy = clamp(want.gy + clamp(speed * 9, -0.5, 0.5), -1, 1)     // glances the way you are scrolling
    if (opening) {
      const T = opened ? now - opened : 0, n = Math.max(1, OPENING.findIndex(([ms]) => ms > T)), [t0, P] = OPENING[n - 1], [t1, Q] = OPENING[n]
      const u = clamp((T - t0) / (t1 - t0)), v = u * u * (3 - 2 * u)
      for (const k in REST) want[k] = P[k] + (Q[k] - P[k]) * v
      blinkAt = now + 1600
    }
    if (now < watchCap) Object.assign(want, { gx: 0, gy: -1, bl: 1, br: 1, l: 1.25, r: 1.25 })
    if (now > blinkAt + 230) blinkAt = now + 2200 + Math.random() * 3200
    if (now > blinkAt && want.l > 0.7 && want.l < 1.2) { const c = 1 - Math.sin((Math.PI * (now - blinkAt)) / 230); want.l *= c; want.r *= c }
  }
  const step = Math.min(3, (now - lastAct) / 16.7 || 1); lastAct = now
  turning = false
  for (const k in REST) {
    const fast = k === 'l' || k === 'r', d = want[k] - face[k]
    if (Math.abs(d) > 0.002) { face[k] += reduce ? d : d * (1 - (1 - (fast ? 0.5 : opening ? 0.4 : 0.2)) ** step); turning = true } else face[k] = want[k]
  }
  const key = Object.values(face).map((v) => v.toFixed(2)).join()
  if (key !== still && skin) { drawEyes(); still = key }
}

// The live region is 496 x 272 at (296, 916) on the stage, drawn on a half-size grid.
const GW = 248, GH = 136, G = (pts) => pts.map(([x, y]) => [(x - 296) / 2, (y - 916) / 2])
const EYES = [
  { top: G([[362, 1055], [376, 1046], [390, 1038], [406, 1035], [423, 1035], [440, 1039], [457, 1047], [474, 1062], [489, 1080]]), bot: G([[362, 1056], [376, 1066], [390, 1074], [406, 1079], [423, 1080], [440, 1078], [457, 1074], [474, 1074], [489, 1081]]), c: G([[415, 1056]])[0], dim: 0.17 },
  { top: G([[609, 1075], [622, 1056], [636, 1046], [650, 1039], [667, 1035], [684, 1037], [700, 1043], [716, 1053], [729, 1062]]), bot: G([[609, 1076], [622, 1077], [636, 1079], [650, 1082], [667, 1083], [684, 1081], [700, 1077], [716, 1068], [729, 1063]]), c: G([[664, 1057]])[0], dim: 0.07 },
]
const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]], f = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f } return pts[pts.length - 1][1] }
const small = Object.assign(document.createElement('canvas'), { width: GW, height: GH }), sg = small.getContext('2d')
const buf = sg.createImageData(GW, GH), T = new Float32Array(GW * GH)
let skin = null, brow = null, grain = null, live = null

const pixels = (src, w, h) => new Promise((ok, no) => {
  const im = new Image()
  im.onload = () => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; ok(Float32Array.from({ length: w * h }, (_, i) => d[i * 4] / 255)) }
  im.onerror = no; im.src = src
})
Promise.all([pixels('assets/live-skin.png', GW, GH), pixels('assets/live-brow.png', GW, GH), pixels('assets/eye-grain.png', 128, 128), pixels('assets/live-live.png', GW, GH)]).then((r) => { [skin, brow, grain, live] = r; drawEyes() })

const soft = (d) => clamp(d + 0.5)       // one-dot edge
function drawEyes() {
  const F = face
  // Skin, with each brow moved up or down and tilted.
  for (let x = 0; x < GW; x++) {
    const left = x < 126, mid = left ? 58 : 190, out = ((x - mid) / 46) * (left ? 1 : -1)     // 1 at the nose end
    const up = (left ? F.bl : F.br) * 15 + F.t * out * 6
    for (let y = 0; y < GH; y++) {
      const i = y * GW + x, sy = y + up, y0 = Math.floor(sy), f = sy - y0
      const v = y0 >= 0 && y0 < GH - 1 ? brow[y0 * GW + x] * (1 - f) + brow[(y0 + 1) * GW + x] * f : 0
      T[i] = Math.max(skin[i], skin[i] * (1 - v) + v * 0.98)
    }
  }
  EYES.forEach((E, n) => {
    const open = n ? F.r : F.l, x0 = Math.ceil(E.top[0][0]), x1 = Math.floor(E.top[8][0])
    const ix = E.c[0] + clamp(F.gx * 0.82 + F.x * (n ? -0.8 : 0.8), -1, 1) * 14, iy = E.c[1] + F.gy * (F.gy < 0 ? 8 : 6), R = 11.8
    for (let x = x0 - 3; x <= x1 + 3; x++) {
      const u = clamp((x - x0) / (x1 - x0)), arch = Math.sin(Math.PI * u), t0 = at(E.top, x), b0 = at(E.bot, x)
      const bot = b0 - F.s * 5 * arch + Math.max(0, F.gy) * 1.5 * arch
      const shut = b0 - 3 * arch                                            // where the lids meet
      const top = open <= 1 ? shut + (Math.min(t0, shut) - shut) * open - 0 : t0 - (open - 1) * 20 * arch
      const inside = x >= x0 && x <= x1
      for (let y = 12; y < GH - 6; y++) {
        const i = y * GW + x; let v = T[i]
        const above = top - y
        if (inside && bot > top) {
          const m = soft(y - top) * soft(bot - y)
          if (m > 0) {
            // White of the eye, shaded under the lid and in the corners.
            let e = E.dim + 0.5 * Math.exp(-(y - top) / 2.6) + 0.3 * (1 - arch) ** 2
            const q = Math.hypot(x - ix, y - iy), inI = soft(R - q)
            if (inI > 0) {
              let c = q < R * 0.5 ? 1 : q > R * 0.86 ? 0.98 : 0.8 - 0.25 * clamp((y - iy) / R)
              const g = Math.hypot(x - ix - 4.6, y - iy + 3.6); if (g < 3) c = 0
              e = e * (1 - inI) + c * inI
            }
            v = v * (1 - m) + e * m
          }
        }
        const lash = (1.6 + 2.2 * arch) * (open < 0.3 ? 0.8 : 1)
        if (above > -0.5 && above < lash + 1) v = Math.max(v, soft(lash - above) * (0.75 + 0.25 * arch))        // upper lashes
        else if (above >= lash && above < 16) { const w = 7 + (open - 1) * 6 + (1 - Math.min(1, open)) * 9; v = Math.max(v, v + 0.34 * arch * Math.exp(-(((above - w) / 1.5) ** 2))) } // crease
        const under = y - bot
        if (inside && open > 0.12 && under > -0.5 && under < 3) v = Math.max(v, 0.5 * arch * soft(1.3 - under) + skin[i] * 0.6)
        if (F.s > 0.05 && under > 4 && under < 10) v += 0.4 * F.s * arch * Math.exp(-(((under - 6.5) / 1.3) ** 2))                        // cheek line
        T[i] = v
      }
    }
  })
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, on = live[i] > 0.5 && T[i] > 0.05 + grain[(y & 127) * 128 + (x & 127)] * 0.86
    buf.data[i * 4] = buf.data[i * 4 + 1] = buf.data[i * 4 + 2] = 20; buf.data[i * 4 + 3] = on ? 255 : 0
  }
  sg.putImageData(buf, 0, 0)
  for (const id of ['eyesA', 'eyesB']) { const g = $(id).getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 496, 272); g.drawImage(small, 0, 0, 496, 272) }
}
function render(p) {
  const H = stage.offsetHeight
  const b = ease(seg(p, 0.03, 0.21)), sq = Math.sin(Math.PI * seg(p, 0.005, 0.035)) * 0.028
  const lift = `translate(${0.05 * H * b}px,${-0.66 * H * b}px) rotate(${-11 * b}deg) scale(${1 + 0.05 * b + sq * 0.6},${1 + 0.05 * b - sq})`
  const bn = $('beanie'), gl = $('glasses')
  bn.style.transform = $('eraser').style.transform = lift
  bn.style.setProperty('--bs', 6 + 40 * b); bn.style.setProperty('--bb', 10 + 26 * b); bn.style.setProperty('--bo', 0.35 * (1 - b) + 0.03 * b)
  bn.style.opacity = 1 - seg(p, 0.17, 0.22); bn.style.visibility = p > 0.225 ? 'hidden' : ''
  // The glasses follow, slow off the nose and then away.
  const g = ease(seg(p, 0.135, 0.315)), X = -0.02 * H * g, Y = -0.8 * H * g, R = 9 * g, S = 1 + 0.14 * g
  gl.style.transform = `translate(${X}px,${Y}px) rotate(${R}deg) scale(${S})`
  gl.style.setProperty('--gs', 4 + 30 * g); gl.style.setProperty('--gb', 5 + 20 * g); gl.style.setProperty('--go', 0.28 * (1 - g) + 0.06 * g)
  gl.style.opacity = 1 - seg(p, 0.27, 0.315); gl.style.visibility = p > 0.32 ? 'hidden' : ''
  scene.style.transform = `scale(${1 / S}) rotate(${-R}deg) translate(${-X}px,${-Y}px)`
  // With everything off, the whole head leans a little into the look.
  const free = seg(p, 0.32, 0.36), h = ease(seg(p, 0.82, 0.99))
  head.style.transform = `translate(${face.gx * 6 * free}px,${-0.26 * H * h + face.gy * 5 * free}px) rotate(${face.gx * 1.8 * free}deg) scale(${1 - 0.08 * h})`
  head.style.opacity = 1 - seg(p, 0.85, 0.97); head.style.filter = p > 0.85 ? `blur(${seg(p, 0.85, 0.98) * 6}px)` : ''
  morph = ease(seg(p, 0.01, 0.17))
  head.style.setProperty('--m', morph); sceneHead.style.setProperty('--m', morph)
  const hh = seg(p, 0.004, 0.035)
  for (const id of ['hi', 'hand']) { $(id).style.opacity = hh ? 1 - hh : ''; $(id).style.translate = `0 ${-24 * hh}px`; $(id).style.visibility = hh === 1 ? 'hidden' : ''; if (id === 'hi' && hh) $(id).style.animation = 'none' }
  const a = seg(p, 0.012, 0.09), A = $('copyA').style
  A.opacity = 1 - a; A.transform = `translateY(${-40 * a}px)`; A.filter = a ? `blur(${a * 8}px)` : ''
  $('copyB').style.opacity = seg(p, 0.4, 0.45) * (1 - seg(p, 0.8, 0.85)); $('copyB').style.transform = `translateY(${30 * (1 - seg(p, 0.4, 0.46))}px)`
  $('hint').style.opacity = 1 - seg(p, 0, 0.03)
}
let shown = -1
function loop(now) {
  const target = clamp(scrollY / (hero.offsetHeight - innerHeight))
  cur = reduce ? target : cur + (target - cur) * 0.2
  if (Math.abs(target - cur) < 5e-4) cur = target
  act(now || 0, target - cur); speak(cur)
  if (cur !== shown || turning) { render(cur); shown = cur }
  gx += (mx - gx) * 0.05; gy += (my - gy) * 0.05
  layers.forEach((l, d) => { const k = (d + 1) * 10; l.style.transform = `translate3d(${-gx * k * 1.6}px,${-gy * k - cur * innerHeight * 0.18 * (d + 1)}px,0)` })
  const f = 1 - clamp(cur / 0.04)
  $('glyphs').style.opacity = f * f * (3 - 2 * f)
  if (Math.abs(scrollY - lastY) > 4) { nav.classList.toggle('away', scrollY > lastY && scrollY > 80); lastY = scrollY }
  requestAnimationFrame(loop)
}

// ---- small touches: nav highlight, copy email, talking badge, hat tricks
const hl = document.querySelector('.hl'), links = document.querySelector('.links')
links.addEventListener('pointerover', (e) => {
  const a = e.target.closest('a'); if (!a) return
  links.querySelectorAll('a').forEach((n) => n.classList.toggle('on', n === a))
  hl.style.cssText = `left:${a.offsetLeft}px;width:${a.offsetWidth}px;opacity:1`
})
links.addEventListener('pointerleave', () => { hl.style.opacity = 0; links.querySelectorAll('a').forEach((n) => n.classList.remove('on')) })

const copy = () => navigator.clipboard?.writeText(EMAIL).then(() => true, () => false) ?? Promise.resolve(false)
$('mail').addEventListener('click', async () => {
  const label = [...$('mail').querySelectorAll('b span')], was = ['Copy', 'Copy email'], done = await copy()
  $('mail').classList.toggle('ok', done); label.forEach((l) => (l.textContent = done ? 'Copied' : 'Failed'))
  setTimeout(() => { $('mail').classList.remove('ok'); label.forEach((l, i) => (l.textContent = was[i])) }, 1600)
})

const LINES = [['Great question!', 'I have no idea'], ['All tests pass.', 'I deleted the tests'], ['I found the root cause.', 'fourth time today'], ["It's a one-line fix.", '412 files changed'], ['Usage limit reached.', 'resets at 3am'], ["Fine. Let's talk →", 'click to copy my email'], ['Email copied ✓', EMAIL], ["Hi, I'm Adib", '']]
let line = -1, t1 = 0, t2 = 0
$('hi').addEventListener('click', async () => {
  line = (line + 1) % LINES.length
  let [text, note] = LINES[line]
  if (note === EMAIL && !(await copy())) text = 'Here it is'
  const hi = $('hi'), t = $('hiT')
  t.textContent = text; t.classList.remove('swap'); void t.offsetWidth; t.classList.add('swap')
  hi.classList.toggle('mailed', note === EMAIL); hi.classList.add('wild'); clearTimeout(t1); t1 = setTimeout(() => hi.classList.remove('wild'), 1400)
  if (!reduce) hi.animate([{ scale: 1 }, { scale: 0.9, offset: 0.25 }, { scale: 1.08, offset: 0.6 }, { scale: 1 }], { duration: 480, easing: 'ease-out' })
  $('note').textContent = note; $('note').classList.toggle('on', !!note); clearTimeout(t2); t2 = setTimeout(() => $('note').classList.remove('on'), 2600)
  hi.style.marginLeft = ''; const over = hi.getBoundingClientRect().right - innerWidth + 12; if (over > 0) hi.style.marginLeft = `${-Math.ceil(over)}px`
})

const TRICKS = [
  [1500, [{ transform: 'none' }, { transform: 'translateY(-11%) rotate(-16deg)', offset: 0.22 }, { transform: 'translateY(-12%) rotate(-19deg)', offset: 0.6 }, { transform: 'translateY(.6%) scale(1.05,.93)', offset: 0.78 }, { transform: 'translateY(-.8%) scale(.98,1.03)', offset: 0.88 }, { transform: 'none' }]],
  [1700, [{ transform: 'none' }, { transform: 'translateY(1%) scale(1.06,.9)', offset: 0.08 }, { transform: 'translateY(-34%) rotate(-200deg)', offset: 0.42 }, { transform: 'translateY(0) rotate(-360deg)', offset: 0.66 }, { transform: 'translateY(.8%) rotate(-360deg) scale(1.08,.9)', offset: 0.74 }, { transform: 'rotate(-360deg)' }]],
]
let trick = 0, busy = false
$('hit').addEventListener('click', () => {
  if (busy) return
  if (reduce) return nextKnit()
  busy = true; ptr = null; watchCap = performance.now() + TRICKS[trick % TRICKS.length][0] * 0.75
  const [duration, frames] = TRICKS[trick++ % TRICKS.length]
  $('eraser').firstElementChild.animate([{ opacity: 1 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.62 }, { opacity: 1, offset: 0.72 }, { opacity: 1 }], duration)
  $('hat').animate(frames, { duration, easing: 'ease-in-out' }).onfinish = () => { busy = false }
  setTimeout(nextKnit, duration * 0.45)
})
// ---- lines knitted into the cuff, one stitch per pixel. Click the hat for the next one.
const KNITS = ['WE NEED|MORE TOKENS', "YOU'RE|ABSOLUTELY RIGHT!", 'ULTRATHINK', 'WORKS ON|MY HEAD', 'CONTEXT LEFT: 3%|PLEASE BE BRIEF', 'ESC TO|INTERRUPT', 'I SEE THE ISSUE|NOW', 'PROD IS FINE|PROBABLY', "LGTM|(DIDN'T READ IT)"]
const FONT = { A: 'e,11,11,1f,11,11,11', B: '1e,11,11,1e,11,11,1e', C: 'f,10,10,10,10,10,f', D: '1e,11,11,11,11,11,1e', E: '1f,10,10,1e,10,10,1f', F: '1f,10,10,1e,10,10,10', G: 'f,10,10,13,11,11,f', H: '11,11,11,1f,11,11,11', I: '1f,4,4,4,4,4,1f', K: '11,12,14,18,14,12,11', L: '10,10,10,10,10,10,1f', M: '11,1b,15,15,11,11,11', N: '11,19,15,15,13,11,11', O: 'e,11,11,11,11,11,e', P: '1e,11,11,1e,10,10,10', Q: 'e,11,11,11,15,12,d', R: '1e,11,11,1e,14,12,11', S: 'f,10,10,e,1,1,1e', T: '1f,4,4,4,4,4,4', U: '11,11,11,11,11,11,e', W: '11,11,11,15,15,1b,11', X: '11,11,a,4,a,11,11', Y: '11,11,a,4,4,4,4', 3: '1e,1,1,e,1,1,1e', '%': '19,19,2,4,8,13,13', '!': '4,4,4,4,4,0,4', "'": '4,4,8,0,0,0,0', '.': '0,0,0,0,0,0,4', ':': '0,4,0,0,0,4,0', '(': '2,4,8,8,8,4,2', ')': '8,4,2,2,2,4,8', ' ': '0,0,0,0,0,0,0' }
let knitAt = 0, knitRun = 0
function knit(text) {
  const g = $('knit').getContext('2d'), rows = text.split('|'), cells = []
  const cols = Math.max(...rows.map((r) => r.length * 6 - 1)), c = Math.min(8.4, 590 / cols), top = -(rows.length * 7 + (rows.length - 1) * 2.4) / 2
  rows.forEach((row, n) => [...row].forEach((ch, i) => FONT[ch].split(',').forEach((bits, y) => { for (let x = 0; x < 5; x++) if ((parseInt(bits, 16) >> (4 - x)) & 1) cells.push([(i * 6 + x + 0.5 - (row.length * 6 - 1) / 2) * c, (top + n * 9.4 + y + 0.5) * c, Math.random()]) })))
  const run = ++knitRun, t0 = performance.now()
  const paint = (now) => {
    if (run !== knitRun) return
    const f = reduce ? 9 : (now - t0) / 260
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 700, 230); g.lineCap = 'round'
    // A soft dark bed first, so the letters stand clear of the ribs.
    for (const [s, y, r] of cells) {
      const a = s / 351, q = Math.sin(a)
      g.fillStyle = `rgba(8,8,9,${0.5 * clamp(f - r * 1.6)})`; g.beginPath(); g.arc(533 + 351 * q - 184, 832 - 54 * (1 - q * q) + y - 680, c * 0.95, 0, 7); g.fill()
    }
    for (const [s, y, r] of cells) {
      const k = clamp(f - r * 1.6); if (!k) continue
      const a = s / 351, q = Math.sin(a), wide = Math.cos(a)                              // wrapped round the cuff
      const px = 533 + 351 * q - 184, py = 832 - 54 * (1 - q * q) + y - 680, tone = (0.84 + 0.16 * wide) * (0.92 + r * 0.1)
      for (const side of [-1, 1]) {                                                       // a stitch is a small V
        g.strokeStyle = `rgba(${248 * tone},${241 * tone},${226 * tone},${k})`; g.lineWidth = c * 0.56
        g.beginPath(); g.moveTo(px + side * c * 0.33 * wide, py - c * 0.38); g.lineTo(px + side * c * 0.1 * wide, py + c * 0.34 * k); g.stroke()
        g.strokeStyle = `rgba(120,108,88,${0.45 * k})`; g.lineWidth = c * 0.1
        g.beginPath(); g.moveTo(px + side * c * 0.4 * wide, py - c * 0.36); g.lineTo(px + side * c * 0.18 * wide, py + c * 0.2); g.stroke()
      }
    }
    if (f < 2.7) requestAnimationFrame(paint)
  }
  requestAnimationFrame(paint)
  $('hit').setAttribute('aria-label', `The hat says: ${text.replace('|', ' ').toLowerCase()}. Tip it for another line`)
}
const nextKnit = () => knit(KNITS[(knitAt = (knitAt + 1) % KNITS.length)])
open()
addEventListener('scroll', () => { if (scrollY > 4) endOpening() }, { passive: true })

loop()
