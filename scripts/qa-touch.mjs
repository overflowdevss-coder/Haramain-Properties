// Phone opening test: emulated phones (4x CPU throttle) flick down through the opening and back up.
// Phones show two stills (no film); this checks that only the stills load (no film frames), page frame
// times during the flicks, and takes screenshots along the way (qa-touch-*.jpg, gitignored).
// usage: BASE=http://localhost:4174 node scripts/qa-touch.mjs
import puppeteer from 'puppeteer-core'
const BASE = process.env.BASE || 'http://localhost:5173'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
for (const [w, h] of [[390, 844], [360, 780], [430, 932]]) {
  const p = await b.newPage()
  await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const cdp = await p.createCDPSession()
  await p.goto(BASE + '/', { waitUntil: 'networkidle0', timeout: 120000 })
  await new Promise((r) => setTimeout(r, 2500))
  const film = await p.evaluate(() => performance.getEntriesByType('resource').filter((e) => /\/film\//.test(e.name)).map((e) => e.name.split('/film/')[1]))
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await p.evaluate(() => { window.__fd = []; let l = performance.now(); window.__on = true; (function f(t) { window.__fd.push(t - l); l = t; if (window.__on) requestAnimationFrame(f) })(l) })
  const end = await p.evaluate(() => document.querySelector('#home').offsetHeight + innerHeight)
  let shot = 0
  for (const dir of [1, -1]) {
    for (let i = 0; i < 12; i++) {
      const y = await p.evaluate(() => scrollY)
      if (dir > 0 ? y >= end : y <= 0) break
      // a thumb flick with iOS-style momentum (2500 px/s, 325 ms time constant), set once per frame
      await p.evaluate((dir) => new Promise((res) => { const t0 = performance.now(); const y0 = scrollY; const st = (t) => { const s = (t - t0) / 1000; scrollTo(0, y0 + dir * 2500 * 0.325 * (1 - Math.exp(-s / 0.325))); s < 1.2 ? requestAnimationFrame(st) : res() }; requestAnimationFrame(st) }), dir)
      if (dir > 0 && w === 390 && shot < 4) await p.screenshot({ path: `qa-touch-${shot++}.jpg`, type: 'jpeg', quality: 70 })
    }
  }
  const r = await p.evaluate(() => { window.__on = false; const d = window.__fd.slice(3); const s = [...d].sort((a, b) => a - b); return `frames=${d.length} >20ms=${d.filter((x) => x > 20).length} >33ms=${d.filter((x) => x > 33).length} p95=${s[Math.floor(d.length * 0.95)].toFixed(1)}ms worst=${s[s.length - 1].toFixed(0)}ms` })
  console.log(`${w}x${h}  film files: ${film.join(', ')}\n  ${r}  errors=${errs.length}${errs.length ? ' ' + errs[0] : ''}`)
  await p.close()
}
await b.close()
