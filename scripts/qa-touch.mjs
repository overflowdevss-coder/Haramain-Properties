// Phone film test: touch flings (CDP synthesizeScrollGesture) on an emulated phone with CPU throttling.
// Reports dropped frames, stale draws (wanted frame not decoded), jumps (>1.5 frames between draws),
// avg decode time, and which frame set loaded. usage: node scripts/qa-touch.mjs [cpu throttle, default 4] [query]  (BASE=http://localhost:4174 for vite preview)
import puppeteer from 'puppeteer-core'
const BASE = process.env.BASE || 'http://localhost:5173'
const throttle = Number(process.argv[2] || 4)
const q = process.argv[3] || ''
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
for (const [w, h, dpr] of (process.env.ONE ? [[390, 844, 3]] : [[390, 844, 3], [360, 780, 3]])) {
  const p = await b.newPage()
  await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: true, hasTouch: true })
  const cdp = await p.createCDPSession()
  await p.goto(`${BASE}/${q ? '?' + q : ''}`, { waitUntil: 'networkidle0', timeout: 120000 })
  await new Promise((r) => setTimeout(r, 4000))
  if (process.env.SETUP) await p.evaluate(process.env.SETUP)
  await new Promise((r) => setTimeout(r, 500))
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle })
  const end = await p.evaluate(() => document.querySelector('#home').offsetHeight)
  const run = async (dir) => {
    await p.evaluate(() => { const s = window.__film; Object.assign(s, { draws: 0, stale: 0, noBlend: 0, maxJump: 0, jumps: 0, decodes: 0, decodeMs: 0 }); window.__fd = []; let last = performance.now(); window.__fdOn = true; (function f(t) { window.__fd.push(t - last); last = t; if (window.__fdOn) requestAnimationFrame(f) })(last) })
    for (let i = 0; i < 60; i++) {
      const y = await p.evaluate(() => scrollY)
      if (dir > 0 ? y >= end - h : y <= 0) break
      // a thumb flick as a phone scrolls it: native scroll (touch bypasses Lenis), starting at 2500 px/s and
      // decaying like iOS momentum (time constant 325 ms), position set once per animation frame
      await p.evaluate((dir) => new Promise((res) => {
        const t0 = performance.now(); const y0 = scrollY; const v0 = 2500; const tau = 0.325
        const step = (t) => {
          const s = (t - t0) / 1000
          window.scrollTo(0, y0 + dir * v0 * tau * (1 - Math.exp(-s / tau)))
          if (s < 1.4) requestAnimationFrame(step); else res()
        }
        requestAnimationFrame(step)
      }), dir)
      await new Promise((r) => setTimeout(r, 120))
    }
    await new Promise((r) => setTimeout(r, 1500))
    return p.evaluate(() => { window.__fdOn = false; const d = window.__fd.slice(2); const s = window.__film; const sorted = [...d].sort((a, b) => a - b); return `frames=${d.length} drops>33ms=${d.filter((x) => x > 33).length} p95=${sorted[Math.floor(d.length * 0.95)].toFixed(1)}ms draws=${s.draws} stale=${s.stale} (${(100 * s.stale / Math.max(1, s.draws)).toFixed(0)}%) jumps=${s.jumps} maxJump=${s.maxJump.toFixed(1)} avgDecode=${(s.decodeMs / Math.max(1, s.decodes)).toFixed(0)}ms set=${performance.getEntriesByType('resource').find((e) => /film\/\w+\/f_/.test(e.name))?.name.match(/film\/(\w+)\//)[1]}` })
  }
  const down = await run(1)
  const up = await run(-1)
  console.log(`${w}x${h}x${dpr} cpu/${throttle}\n  down: ${down}\n  up:   ${up}`)
  await p.close()
}
await b.close()
