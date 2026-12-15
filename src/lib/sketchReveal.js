// Phone opening: one HD photo that starts as a coloured-pencil drawing; as the reader scrolls, colour washes in
// from the Green Dome outward with soft, organic edges while the view pushes gently in. The same effect as the
// rendered film of invest-haramain-partners, but computed live by one small shader from two textures (the photo
// and its drawing, scripts/make-phone-stills.py), so a phone never decodes anything while scrolling.
//
// set(t) takes the scroll progress through the opening, 0..1, and draws only when it changed.

const VERT = `attribute vec2 p; void main () { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `precision highp float;
uniform sampler2D uSketch; uniform sampler2D uPhoto;
uniform vec2 uRes; uniform float uAspect; uniform vec2 uAim; uniform float uZoom; uniform float uReveal; uniform vec2 uOrigin;
float hash (vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise (vec2 q) {
  vec2 i = floor(q); vec2 f = fract(q); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main () {
  // cover the screen with the photo, centred on uAim, zoomed by uZoom (y up throughout)
  float h = uRes.y * uZoom;
  vec2 uv = uAim + (gl_FragCoord.xy - 0.5 * uRes) / vec2(h * uAspect, h);
  vec3 sk = texture2D(uSketch, uv).rgb;
  vec3 ph = texture2D(uPhoto, uv).rgb;
  // reveal field: distance from the Green Dome (in pixels of the photo), roughened by soft noise
  float r = length((uv - uOrigin) * vec2(uAspect, 1.0)) / 0.9;
  float n = 0.6 * noise(uv * vec2(4.0 * uAspect, 4.0)) + 0.4 * noise(uv * vec2(11.0 * uAspect, 11.0));
  float field = 0.74 * r + 0.26 * n;
  float edge = 0.16;
  float m = smoothstep(0.0, 1.0, (uReveal * (1.0 + edge) - field) / edge);
  vec3 c = mix(sk, ph, m);
  // a faint warm bloom where the colour is arriving, like wet watercolour
  c += vec3(0.06, 0.035, 0.0) * m * (1.0 - m) * 4.0;
  gl_FragColor = vec4(c, 1.0);
}`

const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

export function createSketchReveal(canvas, { sketch, photo, aspect, origin, aimFrom, aimTo, onReady }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.bindAttribLocation(prog, 0, 'p')
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  const u = {}
  for (const n of ['uSketch', 'uPhoto', 'uRes', 'uAspect', 'uAim', 'uZoom', 'uReveal', 'uOrigin']) u[n] = gl.getUniformLocation(prog, n)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)
  gl.useProgram(prog)

  const textures = []
  const load = (src, unit) => new Promise((res, rej) => {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    img.decode().then(() => {
      const t = gl.createTexture()
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      textures.push(t)
      res()
    }, rej)
  })

  let ready = false
  let dead = false
  let t = 0
  let drawn = -1
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    drawn = -1
  }
  const draw = () => {
    if (!ready || dead || t === drawn) return
    drawn = t
    const W = canvas.width
    const H = canvas.height
    // push in through the whole opening; colour arrives between 6% and 58% of it
    const z = 1 + 0.12 * smooth(t / 0.75)
    const reveal = smooth((t - 0.06) / 0.52)
    const k = smooth(t / 0.75)
    let ax = aimFrom[0] + (aimTo[0] - aimFrom[0]) * k
    let ay = aimFrom[1] + (aimTo[1] - aimFrom[1]) * k
    // never show past the photo's edges
    const hx = W / (2 * H * z * aspect)
    const hy = 1 / (2 * z)
    ax = Math.min(1 - hx, Math.max(hx, ax))
    ay = Math.min(1 - hy, Math.max(hy, 1 - ay))
    gl.viewport(0, 0, W, H)
    gl.uniform1i(u.uSketch, 0)
    gl.uniform1i(u.uPhoto, 1)
    gl.uniform2f(u.uRes, W, H)
    gl.uniform1f(u.uAspect, aspect)
    gl.uniform2f(u.uAim, ax, ay)
    gl.uniform1f(u.uZoom, z)
    gl.uniform1f(u.uReveal, reveal)
    gl.uniform2f(u.uOrigin, origin[0], 1 - origin[1])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  resize()
  Promise.all([load(sketch, 0), load(photo, 1)]).then(() => {
    if (dead) return
    ready = true
    draw()
    onReady?.()
  }, () => {})
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true })

  return {
    set(v) { t = Math.min(1, Math.max(0, v)); draw() },
    resize() { resize(); draw() },
    destroy() {
      dead = true
      for (const x of textures) gl.deleteTexture(x)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
