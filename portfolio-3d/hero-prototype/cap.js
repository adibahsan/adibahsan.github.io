// PROTOTYPE. The token cap variation: hero.js plus a face that acts as you scroll. The acting is SCRIPT, below.
const $ = (id) => document.getElementById(id)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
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
const head = $('head'), sceneHead = $('sceneHead')
const cv = $('headCv'), sc = $('sceneCv')
let dots = [], W = 0, H = 0, dpr = 1, morph = 0, ptr = null, raf = 0, atlas, CELL = 0
const tone = new Image()
tone.onload = async () => { await document.fonts.load('600 12px "JetBrains Mono"').catch(() => {}); build() }
tone.src = 'assets/cap-tone.webp'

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

// ---- the face: eyes, lids and brows are drawn live, in the same dots as the rest of the portrait
// gx, gy: where it looks (-1 to 1). l, r: how open each eye is (0 shut, 1 normal). s: squint, the lower lids coming up.
// bl, br: brow height. t: brows tilt, up in the middle when positive.
const REST = { gx: 0, gy: 0, l: 1, r: 1, s: 0, bl: 0, br: 0, t: 0 }
const SCRIPT = [
  [0, {}],
  [0.04, { gy: -0.8, bl: 0.5, br: 0.5, l: 1.1, r: 1.1 }],                               // feels the cap move
  [0.12, { gy: -1, gx: 0.15, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.6 }],                 // watches it go
  [0.24, { gy: -1, gx: 0.35, bl: 1, br: 1, l: 1.28, r: 1.28, t: 0.6 }],
  [0.31, { bl: 0.7, br: 0.7, l: 1.2, r: 1.2 }],                                         // back to you
  [0.37, { s: 0.75, l: 0.82, r: 0.82, bl: 0.15, br: 0.15 }],                            // "That's me": smiling eyes
  [0.42, { s: 0.6, l: 0.85, r: 0.85 }],
  [0.47, { gx: -1, bl: 0.35, br: 0.1 }],                                                // looks left
  [0.51, { gx: -1, gy: 0.1, bl: 0.35, br: 0.1 }],
  [0.57, { gx: 1, bl: 0.1, br: 0.35 }],                                                 // looks right
  [0.605, { gx: 0.3, br: 1.15, bl: -0.5, l: 0.72, r: 1.15, t: -0.2 }],                  // one brow up
  [0.645, { br: 1.15, bl: -0.5, l: 0.72, r: 1.15, t: -0.2 }],
  [0.675, { l: 0, s: 0.7, r: 0.8, bl: -0.5, br: 0.4 }],                                 // wink
  [0.695, { l: 0, s: 0.7, r: 0.8, bl: -0.5, br: 0.4 }],
  [0.725, { s: 0.3 }],
  [0.79, { gy: 1, l: 0.85, r: 0.85, bl: 0.4, br: 0.4 }],                                // down, to what comes next
  [1, { gy: 1, l: 0.6, r: 0.6 }],
].map(([p, o]) => [p, { ...REST, ...o }])
const face = { ...REST }
let turning = false, watchCap = 0, blinkAt = 2600, still = ''

function act(now, speed) {
  let i = SCRIPT.findIndex(([p]) => p > cur); if (i < 0) i = SCRIPT.length - 1
  const [p0, A] = SCRIPT[Math.max(0, i - 1)], [p1, B] = SCRIPT[i]
  const f = clamp((cur - p0) / (p1 - p0 || 1)), e = f * f * (3 - 2 * f), want = {}
  for (const k in REST) want[k] = A[k] + (B[k] - A[k]) * e
  if (reduce) Object.assign(want, REST)
  else {
    const here = 1 - seg(cur, 0, 0.03)                        // before you scroll, it looks at the pointer
    want.gx += clamp(mx * 2.2, -1, 1) * 0.9 * here; want.gy += clamp((my - 0.12) * 2.2, -1, 1) * 0.8 * here
    want.gy = clamp(want.gy + clamp(speed * 9, -0.5, 0.5), -1, 1)     // glances the way you are scrolling
    if (now < watchCap) Object.assign(want, { gx: 0, gy: -1, bl: 1, br: 1, l: 1.25, r: 1.25 })
    if (now > blinkAt + 230) blinkAt = now + 2200 + Math.random() * 3200
    if (now > blinkAt && want.l > 0.7 && want.l < 1.2) { const c = 1 - Math.sin((Math.PI * (now - blinkAt)) / 230); want.l *= c; want.r *= c }
  }
  turning = false
  for (const k in REST) {
    const fast = k === 'l' || k === 'r', d = want[k] - face[k]
    if (Math.abs(d) > 0.002) { face[k] += reduce ? d : d * (fast ? 0.5 : 0.2); turning = true } else face[k] = want[k]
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
Promise.all([pixels('assets/eye-skin.png', GW, GH), pixels('assets/eye-brow.png', GW, GH), pixels('assets/eye-grain.png', 128, 128), pixels('assets/eye-live.png', GW, GH)]).then((r) => { [skin, brow, grain, live] = r; drawEyes() })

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
    const ix = E.c[0] + F.gx * 14, iy = E.c[1] + F.gy * (F.gy < 0 ? 8 : 6), R = 11.8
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
  const b = ease(seg(p, 0.045, 0.27)), sq = Math.sin(Math.PI * seg(p, 0.01, 0.05)) * 0.03
  const hat = `translate(${0.07 * H * b}px,${-0.66 * H * b}px) rotate(${-13 * b}deg) scale(${1 + 0.05 * b + sq * 0.6},${1 + 0.05 * b - sq})`
  const bn = $('beanie'), gl = $('glasses')
  bn.style.transform = $('eraser').style.transform = hat
  bn.style.setProperty('--bs', 6 + 40 * b); bn.style.setProperty('--bb', 10 + 26 * b); bn.style.setProperty('--bo', 0.35 * (1 - b) + 0.03 * b)
  bn.style.opacity = 1 - seg(p, 0.22, 0.28); bn.style.visibility = p > 0.285 ? 'hidden' : ''
  // Once the cap is gone the whole head leans a little into the look.
  const free = seg(p, 0.27, 0.33), h = ease(seg(p, 0.76, 0.98))
  const leave = `translate(${face.gx * 5 * free}px,${-0.26 * H * h + face.gy * 4 * free}px) rotate(${face.gx * 1.6 * free}deg) scale(${1 - 0.08 * h})`
  const look = { transform: leave, opacity: 1 - seg(p, 0.79, 0.95), filter: p > 0.79 ? `blur(${seg(p, 0.79, 0.97) * 6}px)` : '' }
  Object.assign(head.style, look); Object.assign(gl.style, look)
  morph = ease(seg(p, 0.01, 0.2))
  head.style.setProperty('--m', morph); sceneHead.style.setProperty('--m', morph)
  const hh = seg(p, 0.004, 0.04)
  for (const id of ['hi', 'hand']) { $(id).style.opacity = hh ? 1 - hh : ''; $(id).style.translate = `0 ${-24 * hh}px`; $(id).style.visibility = hh === 1 ? 'hidden' : ''; if (id === 'hi' && hh) $(id).style.animation = 'none' }
  const a = seg(p, 0.015, 0.11), A = $('copyA').style
  A.opacity = 1 - a; A.transform = `translateY(${-40 * a}px)`; A.filter = a ? `blur(${a * 8}px)` : ''
  $('copyB').style.opacity = seg(p, 0.29, 0.35) * (1 - seg(p, 0.74, 0.8)); $('copyB').style.transform = `translateY(${30 * (1 - seg(p, 0.29, 0.37))}px)`
  $('hint').style.opacity = 1 - seg(p, 0, 0.04)
}
let shown = -1
function loop(now) {
  const target = clamp(scrollY / (hero.offsetHeight - innerHeight))
  cur = reduce ? target : cur + (target - cur) * 0.2
  if (Math.abs(target - cur) < 5e-4) cur = target
  act(now || 0, target - cur)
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

const LINES = [['Yes, I can center a div.', 'both axes'], ['Pixel-perfect. Mostly.', '±1px'], ['We require more tokens.', 'non-negotiable'], ['Ship it.', 'then iterate'], ["Fine. Let's talk →", 'click to copy my email'], ['Email copied ✓', EMAIL], ["Hi, I'm Adib", '']]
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
  busy = true; ptr = null; watchCap = performance.now() + TRICKS[trick % TRICKS.length][0] * 0.75
  const [duration, frames] = TRICKS[trick++ % TRICKS.length]
  $('eraser').firstElementChild.animate([{ opacity: 1 }, { opacity: 0, offset: 0.06 }, { opacity: 0, offset: 0.62 }, { opacity: 1, offset: 0.72 }, { opacity: 1 }], duration)
  $('beanie').querySelector('img').animate(frames, { duration, easing: 'ease-in-out' }).onfinish = () => { busy = false }
})
loop()
