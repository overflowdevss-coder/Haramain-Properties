// Liquid titles: one shared WebGL layer that lends itself to one title at a time.
//
// When a section title scrolls into view, the layer is placed over it, the title is drawn into a texture and
// a current flows through it (src/lib/fluid.js, velocity only). The text arrives slightly liquid and settles;
// then the layer steps away and the real, crisp HTML text is back. Desktop: hovering a title stirs it.
// Touch: tapping a title sends a ripple through it. While nothing is moving, nothing runs (no loop, no GPU).
//
// The HTML title stays in place the whole time (layout, selection, screen readers); during the effect only its
// paint is hidden (.fluid-live in index.css). If WebGL or half-float targets are missing, nothing happens and
// the titles stay as they are.
import { createFluid } from './fluid.js'

const VERT = `attribute vec2 p; varying vec2 vUv;
void main () { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uText; uniform sampler2D uVel;
uniform float uCur; uniform float uAlpha; uniform vec2 uRes; uniform float uDpr; uniform vec3 uTint;
void main () {
  vec2 cv = texture2D(uVel, vUv).xy * uCur;
  // bend the text with the current: offset in device px, as a uv shift
  vec2 flow = clamp(cv * 0.034, -10.0, 10.0) * uDpr / uRes;
  vec4 c = texture2D(uText, vUv - flow);
  // where the current runs strong, the ink catches a little brass light
  float m = clamp(length(cv) * 0.0012, 0.0, 1.0);
  c.rgb = mix(c.rgb, uTint * c.a, m * 0.35);
  gl_FragColor = c * uAlpha;
}`

const REVEAL_MS = 1700
const IDLE_MS = 1100 // after the last stir, how long before the layer steps away

export function createFluidTitles({ small = false } = {}) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.className = 'fluid-title-layer'
  const attrs = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }
  const gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs)
  if (!gl) return null
  const fluid = createFluid(gl, { simResolution: small ? 40 : 56, pressureIterations: small ? 10 : 12, velocityDissipation: 0.85, curl: 9 })
  if (!fluid) return null

  // ---- our draw pass
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  const u = {}
  for (const n of ['uText', 'uVel', 'uCur', 'uAlpha', 'uRes', 'uDpr', 'uTint']) u[n] = gl.getUniformLocation(prog, n)
  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const tex = (w = 1, h = 1) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(w * h * 4))
    return t
  }
  const textTex = tex()
  const zeroTex = tex()
  const paper = document.createElement('canvas') // the title, drawn in 2D
  const pctx = paper.getContext('2d')

  let lost = false
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; release() })

  let host = null // the title the layer is lending itself to
  let pad = 0
  let W = 0
  let H = 0
  let dpr = 1
  let raf = 0
  let started = 0
  let lastInput = 0
  let reveal = false
  let sweep = null
  let tint = [0.89, 0.64, 0.52]

  // Draw the title's words where the browser laid them out (wrapping, colours, letter-spacing included).
  const paint = (el) => {
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    pad = Math.round(parseFloat(cs.fontSize) * 0.45)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = Math.round(r.width + pad * 2)
    H = Math.round(r.height + pad * 2)
    paper.width = Math.round(W * dpr)
    paper.height = Math.round(H * dpr)
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    pctx.clearRect(0, 0, W, H)
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const s = getComputedStyle(n.parentElement)
      pctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      pctx.fillStyle = s.color
      if ('letterSpacing' in pctx) pctx.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing
      pctx.textBaseline = 'alphabetic'
      const text = n.textContent
      const re = /\S+/g
      for (let m = re.exec(text); m; m = re.exec(text)) {
        range.setStart(n, m.index)
        range.setEnd(n, m.index + m[0].length)
        const rects = range.getClientRects()
        if (!rects.length) continue
        const b = rects[0]
        const mt = pctx.measureText(m[0])
        const asc = mt.fontBoundingBoxAscent ?? b.height * 0.8
        const desc = mt.fontBoundingBoxDescent ?? b.height * 0.2
        const base = b.top + (b.height - asc - desc) / 2 + asc
        pctx.fillText(m[0], b.left - r.left + pad, base - r.top + pad)
      }
    }
    const tc = s2rgb(getComputedStyle(el).getPropertyValue('--fluid-tint')) || (isLight(cs.color) ? [0.89, 0.64, 0.52] : [0.68, 0.35, 0.22])
    tint = tc
    canvas.width = paper.width
    canvas.height = paper.height
    canvas.style.cssText = `position:absolute;left:${-pad}px;top:${-pad}px;width:${W}px;height:${H}px;pointer-events:none;z-index:1`
    gl.bindTexture(gl.TEXTURE_2D, textTex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    fluid.resize(canvas.width, canvas.height)
  }

  const attach = (el) => {
    if (lost) return false
    if (host === el) return true
    release()
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
    paint(el)
    host = el
    el.appendChild(canvas)
    el.classList.add('fluid-live')
    return true
  }

  function release() {
    cancelAnimationFrame(raf)
    raf = 0
    if (!host) return
    host.classList.remove('fluid-live')
    canvas.remove()
    host = null
    reveal = false
    sweep = null
  }

  // Strength: px moved -> simulation units, as the skill recommends (x14), kept gentle for type.
  const push = (x, y, dx, dy, radius) => fluid.splat(x / W, 1 - y / H, dx * 14, -dy * 14, radius)

  let last = 0
  const frame = (t) => {
    raf = 0
    if (!host) return
    const dt = Math.min((t - (last || t)) / 1000, 1 / 30) || 1 / 60
    last = t
    const age = t - started
    if (sweep && fluid.ready) {
      // the reveal: a soft current runs along the title, left to right, with a gentle swell
      const k = Math.min(1, age / 700)
      const x = W * (-0.05 + k * 1.1)
      const y = H * (0.5 + 0.18 * Math.sin(k * 6.2))
      const gain = 1.3 * Math.min(1, 420 / W) // same push per letter on a wide title as on a phone
      if (sweep.x != null) push(x, y, (x - sweep.x) * gain, (y - sweep.y) * gain + 2.5 * Math.sin(age / 90), 0.02)
      sweep = k < 1 ? { x, y } : null
    }
    fluid.step(dt)
    // draw
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.disable(gl.BLEND)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(0)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, textTex)
    gl.uniform1i(u.uText, 0)
    if (fluid.ready) gl.uniform1i(u.uVel, fluid.velocity.read.attach(1))
    else { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, zeroTex); gl.uniform1i(u.uVel, 1) }
    gl.uniform1f(u.uCur, fluid.ready ? 1 : 0)
    const a = reveal ? Math.min(1, age / 650) : 1
    gl.uniform1f(u.uAlpha, a * a * (3 - 2 * a))
    gl.uniform2f(u.uRes, canvas.width, canvas.height)
    gl.uniform1f(u.uDpr, dpr)
    gl.uniform3f(u.uTint, tint[0], tint[1], tint[2])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    const done = reveal ? age > REVEAL_MS && t - lastInput > IDLE_MS : t - lastInput > IDLE_MS
    if (done) release()
    else raf = requestAnimationFrame(frame)
  }
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }

  return {
    // a current flows through the title as it arrives
    reveal(el) {
      if (!attach(el)) return
      reveal = true
      sweep = {}
      started = lastInput = performance.now()
      run()
    },
    // stir at a point (CSS px relative to the title's box), moved by (dx, dy)
    stir(el, x, y, dx, dy) {
      if (!attach(el)) return
      if (!reveal) started = performance.now()
      lastInput = performance.now()
      push(x + pad, y + pad, dx * 0.6, dy * 0.6, 0.008)
      run()
    },
    // a ripple from a tap: four small pushes outwards
    ripple(el, x, y) {
      if (!attach(el)) return
      lastInput = performance.now()
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) push(x + pad + dx * 6, y + pad + dy * 6, dx * 12, dy * 9, 0.006)
      run()
    },
    isBusy: (el) => host === el && reveal,
    destroy() {
      release()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

function isLight(color) {
  const m = color.match(/\d+(\.\d+)?/g)
  if (!m) return false
  const [r, g, b] = m.map(Number)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150
}
function s2rgb(v) {
  const m = v && v.trim().match(/^#([0-9a-f]{6})$/i)
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
