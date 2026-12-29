// PROTOTYPE. The hero's behaviour, written for this page to the timings measured on deckerj.com.
const $ = (id) => document.getElementById(id)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
// The reference lets the glasses fly off after the hat. Here they stay on, so the reveal is curls and glasses together.
const GLASSES_STAY = new URLSearchParams(location.search).get('glasses') !== 'fly'
const EMAIL = 'adibahsanchowdhury@gmail.com'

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
tone.src = 'assets/head-tone.webp'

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
  mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5
  const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * W) / r.width, y = ((e.clientY - r.top) * H) / r.height
  const near = x > 0 && y > 0 && x < W && y < H && morph < 0.5 && !busy
  if (near || ptr) { ptr = near ? [x, y] : null; kick() }
}, { passive: true })
document.addEventListener('pointerleave', () => { ptr = null })
let rs = 0
addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (tone.complete && Math.abs(head.offsetWidth - W) > 2) build() }, 200) })

// ---- scroll: the hat and glasses lift off, the line changes, the face fades
const hero = $('top'), stage = $('stage'), nav = document.querySelector('.nav')
let cur = 0, lastY = 0
function render(p) {
  const H = stage.offsetHeight
  const b = ease(seg(p, 0.03, 0.4)), sq = Math.sin(Math.PI * seg(p, 0, 0.06)) * 0.025
  const hat = `translate(${0.05 * H * b}px,${-0.62 * H * b}px) rotate(${-11 * b}deg) scale(${1 + 0.05 * b + sq * 0.6},${1 + 0.05 * b - sq})`
  const bn = $('beanie'), gl = $('glasses')
  bn.style.transform = $('eraser').style.transform = hat
  bn.style.setProperty('--bs', 6 + 40 * b); bn.style.setProperty('--bb', 10 + 26 * b); bn.style.setProperty('--bo', 0.35 * (1 - b) + 0.03 * b)
  bn.style.opacity = 1 - seg(p, 0.32, 0.42)
  const g = GLASSES_STAY ? 0 : ease(seg(p, 0.12, 0.44)), X = -0.02 * H * g, Y = -0.78 * H * g, R = 9 * g, S = 1 + 0.14 * g
  gl.style.transform = `translate(${X}px,${Y}px) rotate(${R}deg) scale(${S})`
  gl.style.setProperty('--gs', 4 + 30 * g); gl.style.setProperty('--gb', 5 + 20 * g); gl.style.setProperty('--go', 0.28 * (1 - g) + 0.06 * g)
  bn.style.visibility = p > 0.43 ? 'hidden' : ''
  scene.style.transform = `scale(${1 / S}) rotate(${-R}deg) translate(${-X}px,${-Y}px)` // keeps the view through the lenses still
  const h = ease(seg(p, 0.5, 0.8))
  const leave = `translateY(${-0.26 * H * h}px) scale(${1 - 0.08 * h})`, out = 1 - seg(p, 0.55, 0.74), blur = p > 0.56 ? `blur(${seg(p, 0.56, 0.76) * 6}px)` : ''
  Object.assign(head.style, { transform: leave, opacity: out, filter: blur })
  if (GLASSES_STAY) Object.assign(gl.style, { transform: leave, opacity: out, filter: blur })
  else { sceneHead.style.transform = leave; gl.style.opacity = 1 - seg(p, 0.36, 0.44); gl.style.visibility = p > 0.45 ? 'hidden' : '' }
  morph = ease(seg(p, 0.01, 0.3))
  head.style.setProperty('--m', morph); sceneHead.style.setProperty('--m', morph)
  const hh = seg(p, 0.005, 0.06)
  for (const id of ['hi', 'hand']) { $(id).style.opacity = hh ? 1 - hh : ''; $(id).style.translate = `0 ${-24 * hh}px`; $(id).style.visibility = hh === 1 ? 'hidden' : ''; if (id === 'hi' && hh) $(id).style.animation = 'none' }
  const a = seg(p, 0.02, 0.16), A = $('copyA').style
  A.opacity = 1 - a; A.transform = `translateY(${-40 * a}px)`; A.filter = a ? `blur(${a * 8}px)` : ''
  $('copyB').style.opacity = seg(p, 0.4, 0.48) * (1 - seg(p, 0.54, 0.6)); $('copyB').style.transform = `translateY(${30 * (1 - seg(p, 0.42, 0.52))}px)`
  $('hint').style.opacity = 1 - seg(p, 0, 0.05)
}
let shown = -1
function loop() {
  const target = clamp(scrollY / (hero.offsetHeight - innerHeight))
  cur = reduce ? target : cur + (target - cur) * 0.2
  if (Math.abs(target - cur) < 5e-4) cur = target
  if (cur !== shown) { render(cur); shown = cur }
  gx += (mx - gx) * 0.05; gy += (my - gy) * 0.05
  layers.forEach((l, d) => { const k = (d + 1) * 10; l.style.transform = `translate3d(${-gx * k * 1.6}px,${-gy * k - cur * innerHeight * 0.18 * (d + 1)}px,0)` })
  const f = 1 - clamp(cur / 0.05)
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

const LINES = [['Yes, I can center a div.', 'both axes'], ['Pixel-perfect. Mostly.', '±1px'], ['The hat stays on.', 'non-negotiable'], ['Ship it.', 'then iterate'], ["Fine. Let's talk →", 'click to copy my email'], ['Email copied ✓', EMAIL], ["Hi, I'm Adib", '']]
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
  if (busy || reduce) return
  busy = true; ptr = null
  const [duration, frames] = TRICKS[trick++ % TRICKS.length]
  $('eraser').firstElementChild.animate([{ opacity: 1 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.62 }, { opacity: 1, offset: 0.72 }, { opacity: 1 }], duration)
  $('beanie').querySelector('img').animate(frames, { duration, easing: 'ease-in-out' }).onfinish = () => { busy = false }
})
loop()
