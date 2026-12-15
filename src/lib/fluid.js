/* oxlint-disable react-hooks/rules-of-hooks -- `use()` below binds a GL program; it is not a React hook */
// Velocity-only port of WebGL-Fluid-Simulation by Pavel Dobryakov
// https://github.com/PavelDoGreat/WebGL-Fluid-Simulation (MIT License, Copyright (c) 2017 Pavel Dobryakov;
// full licence text in src/lib/fluid.LICENSE).
//
// Kept: splat, curl, vorticity confinement, divergence, pressure solve, gradient subtract, advection.
// Dropped: dye, bloom, sunrays, GUI, analytics, screenshots. The water shader samples `velocity` to bend
// what is seen under the surface, so the currents themselves are never drawn.
//
// It runs inside an existing WebGL context (the water's), so the water can read the velocity texture.

const BASE_VERT = `
precision highp float;
attribute vec2 aPosition;
varying vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const HEAD = `precision highp float; precision highp sampler2D;
varying vec2 vUv, vL, vR, vT, vB;
`

const FRAGS = {
  clear: HEAD + `uniform sampler2D uTexture; uniform float value;
void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,

  splat: HEAD + `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 s = exp(-dot(p, p) / radius) * color;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
}`,

  advection: HEAD + `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
  vec2 st = uv / tsize - 0.5;
  vec2 iuv = floor(st); vec2 fuv = fract(st);
  vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
  vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
  vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
  vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
  return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}
void main () {
#ifdef MANUAL_FILTERING
  vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
  vec4 result = bilerp(uSource, coord, texelSize);
#else
  vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
  vec4 result = texture2D(uSource, coord);
#endif
  gl_FragColor = result / (1.0 + dissipation * dt);
}`,

  divergence: HEAD + `uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).x;
  float R = texture2D(uVelocity, vR).x;
  float T = texture2D(uVelocity, vT).y;
  float B = texture2D(uVelocity, vB).y;
  vec2 C = texture2D(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,

  curl: HEAD + `uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uVelocity, vL).y;
  float R = texture2D(uVelocity, vR).y;
  float T = texture2D(uVelocity, vT).x;
  float B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,

  vorticity: HEAD + `uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main () {
  float L = texture2D(uCurl, vL).x;
  float R = texture2D(uCurl, vR).x;
  float T = texture2D(uCurl, vT).x;
  float B = texture2D(uCurl, vB).x;
  float C = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
  gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,

  pressure: HEAD + `uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  float d = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
}`,

  gradient: HEAD + `uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main () {
  float L = texture2D(uPressure, vL).x;
  float R = texture2D(uPressure, vR).x;
  float T = texture2D(uPressure, vT).x;
  float B = texture2D(uPressure, vB).x;
  vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
  gl_FragColor = vec4(v, 0.0, 1.0);
}`,
}

export const FLUID_DEFAULTS = {
  simResolution: 96,
  pressure: 0.8,
  pressureIterations: 14,
  curl: 22,
  velocityDissipation: 0.35,
  splatRadius: 0.0035,
}

// Returns null when the device cannot render to half-float textures; the water then runs without currents.
export function createFluid(gl, opts = {}) {
  const cfg = { ...FLUID_DEFAULTS, ...opts }
  const isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
  let type, internal, linear
  if (isGL2) {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null
    type = gl.HALF_FLOAT
    internal = gl.RGBA16F
    linear = true // half-float textures filter linearly in WebGL2
  } else {
    const hf = gl.getExtension('OES_texture_half_float')
    if (!hf) return null
    type = hf.HALF_FLOAT_OES
    internal = gl.RGBA
    linear = !!gl.getExtension('OES_texture_half_float_linear')
  }
  const filter = linear ? gl.LINEAR : gl.NEAREST
  const par = gl.getExtension('KHR_parallel_shader_compile')

  // ---- programs (compiled in the background where the browser allows it)
  const shader = (kind, src) => {
    const s = gl.createShader(kind)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const vert = shader(gl.VERTEX_SHADER, BASE_VERT)
  const progs = {}
  for (const [name, src] of Object.entries(FRAGS)) {
    const p = gl.createProgram()
    gl.attachShader(p, vert)
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, (name === 'advection' && !linear ? '#define MANUAL_FILTERING\n' : '') + src))
    gl.bindAttribLocation(p, 0, 'aPosition')
    gl.linkProgram(p)
    progs[name] = { p, u: null }
  }
  let state = 'compiling' // compiling | ready | broken
  const ready = () => {
    if (state !== 'compiling') return state === 'ready'
    const all = Object.values(progs)
    if (par && !all.every((o) => gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR))) return false
    for (const o of all) {
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) {
        state = 'broken'
        return false
      }
      o.u = {}
      const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS)
      for (let i = 0; i < n; i++) {
        const name = gl.getActiveUniform(o.p, i).name
        o.u[name] = gl.getUniformLocation(o.p, name)
      }
    }
    state = 'ready'
    return true
  }

  // ---- full-screen quad
  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  const idx = gl.createBuffer()
  const blit = (target) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(0)
    gl.viewport(0, 0, target.w, target.h)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)

  // ---- render targets
  const fbo = (w, h) => {
    gl.activeTexture(gl.TEXTURE7)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, null)
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return { tex, fbo: fb, w, h, ok, attach: (unit) => (gl.activeTexture(gl.TEXTURE0 + unit), gl.bindTexture(gl.TEXTURE_2D, tex), unit) }
  }
  const double = (w, h) => {
    let a = fbo(w, h)
    let b = fbo(w, h)
    return { w, h, get read() { return a }, get write() { return b }, swap() { [a, b] = [b, a] }, ok: a.ok && b.ok }
  }

  let velocity, divergence, curl, pressure, aspect = 1
  const size = (cw, ch) => {
    aspect = cw / ch
    const r = cfg.simResolution
    const w = Math.round(aspect >= 1 ? r * aspect : r)
    const h = Math.round(aspect >= 1 ? r : r / aspect)
    if (velocity && velocity.w === w && velocity.h === h) return
    for (const t of [velocity?.read, velocity?.write, divergence, curl, pressure?.read, pressure?.write]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo) }
    velocity = double(w, h)
    divergence = fbo(w, h)
    curl = fbo(w, h)
    pressure = double(w, h)
    if (!velocity.ok) state = 'broken'
  }

  const use = (name) => {
    const o = progs[name]
    gl.useProgram(o.p)
    return o.u
  }

  const api = {
    get ready() { return ready() },
    get velocity() { return velocity },
    resize: size,
    // x, y in 0..1 with y up; dx, dy in simulation units (thousands for a quick flick)
    splat(x, y, dx, dy, radius = cfg.splatRadius) {
      if (!ready() || !velocity) return
      gl.disable(gl.BLEND)
      const u = use('splat')
      gl.uniform1i(u.uTarget, velocity.read.attach(0))
      gl.uniform1f(u.aspectRatio, aspect)
      gl.uniform2f(u.point, x, y)
      gl.uniform3f(u.color, dx, dy, 0)
      gl.uniform1f(u.radius, aspect > 1 ? radius * aspect : radius)
      blit(velocity.write)
      velocity.swap()
    },
    step(dt) {
      if (!ready() || !velocity) return false
      gl.disable(gl.BLEND)
      const tx = 1 / velocity.w, ty = 1 / velocity.h
      let u = use('curl')
      gl.uniform2f(u.texelSize, tx, ty)
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      blit(curl)

      u = use('vorticity')
      gl.uniform2f(u.texelSize, tx, ty)
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      gl.uniform1i(u.uCurl, curl.attach(1))
      gl.uniform1f(u.curl, cfg.curl)
      gl.uniform1f(u.dt, dt)
      blit(velocity.write)
      velocity.swap()

      u = use('divergence')
      gl.uniform2f(u.texelSize, tx, ty)
      gl.uniform1i(u.uVelocity, velocity.read.attach(0))
      blit(divergence)

      u = use('clear')
      gl.uniform1i(u.uTexture, pressure.read.attach(0))
      gl.uniform1f(u.value, cfg.pressure)
      blit(pressure.write)
      pressure.swap()

      u = use('pressure')
      gl.uniform2f(u.texelSize, tx, ty)
      gl.uniform1i(u.uDivergence, divergence.attach(0))
      for (let i = 0; i < cfg.pressureIterations; i++) {
        gl.uniform1i(u.uPressure, pressure.read.attach(1))
        blit(pressure.write)
        pressure.swap()
      }

      u = use('gradient')
      gl.uniform2f(u.texelSize, tx, ty)
      gl.uniform1i(u.uPressure, pressure.read.attach(0))
      gl.uniform1i(u.uVelocity, velocity.read.attach(1))
      blit(velocity.write)
      velocity.swap()

      u = use('advection')
      gl.uniform2f(u.texelSize, tx, ty)
      const v = velocity.read.attach(0)
      gl.uniform1i(u.uVelocity, v)
      gl.uniform1i(u.uSource, v)
      gl.uniform1f(u.dt, dt)
      gl.uniform1f(u.dissipation, cfg.velocityDissipation)
      blit(velocity.write)
      velocity.swap()
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      return true
    },
  }
  return api
}
