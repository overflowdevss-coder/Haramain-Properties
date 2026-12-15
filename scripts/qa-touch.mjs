// Phone film test: emulated Pixel-size phone, 4x CPU throttle. Flicks into the film and reports whether the
// phone video plays, dropped video frames, page frame times, and that it rewinds at the top.
// usage: BASE=http://localhost:4174 node scripts/qa-touch.mjs   (screenshots: qa-touch-*.jpg, gitignored)

import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] })
const p = await b.newPage()
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
const cdp = await p.createCDPSession()
await p.goto((process.env.BASE || 'http://localhost:5173') + '/', { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 3000))
const bytes = await p.evaluate(() => performance.getEntriesByType('resource').filter((e) => /film/.test(e.name)).map((e) => e.name.split('/').slice(-2).join('/') + ' ' + Math.round(e.transferSize / 1024) + 'KB'))
console.log('film requests:', bytes.length, bytes.slice(0, 4))
await p.screenshot({ path: `qa-touch-0.jpg`, type: 'jpeg', quality: 70 })
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
// real touch drag (a user gesture) then a flick
await p.touchscreen.touchStart(200, 600); for (let i = 1; i <= 8; i++) await p.touchscreen.touchMove(200, 600 - i * 30); await p.touchscreen.touchEnd()
await p.evaluate(() => { window.__fd = []; let l = performance.now(); (function f(t) { window.__fd.push(t - l); l = t; if (window.__fd.length < 2000) requestAnimationFrame(f) })(l) })
await p.evaluate(() => new Promise((res) => { const t0 = performance.now(), y0 = scrollY; const st = (t) => { const s = (t - t0) / 1000; scrollTo(0, y0 + 2500 * 0.325 * (1 - Math.exp(-s / 0.325))); s < 1.4 ? requestAnimationFrame(st) : res() }; requestAnimationFrame(st) }))
const log = []
for (let i = 0; i < 9; i++) { await new Promise((r) => setTimeout(r, 1000)); log.push(await p.evaluate(() => { const v = document.querySelector('video'); const q = v.getVideoPlaybackQuality(); return `t=${v.currentTime.toFixed(2)} rate=${v.playbackRate} paused=${v.paused} dropped=${q.droppedVideoFrames}/${q.totalVideoFrames} y=${scrollY}` })) ; if (i === 2) await p.screenshot({ path: `qa-touch-1.jpg`, type: 'jpeg', quality: 70 }) }
console.log(log.join('\n'))
await p.screenshot({ path: `qa-touch-2.jpg`, type: 'jpeg', quality: 70 })
console.log(await p.evaluate(() => { const d = window.__fd.slice(2); const s = [...d].sort((a, b) => a - b); return `rAF frames=${d.length} >33ms=${d.filter((x) => x > 33).length} p95=${s[Math.floor(d.length * 0.95)].toFixed(1)} max=${s[s.length - 1].toFixed(0)}` }))
console.log(await p.evaluate(() => JSON.stringify(window.__filmVideo)))
// scroll to bottom of film and back to top
await p.evaluate(() => scrollTo(0, 0)); await new Promise((r) => setTimeout(r, 800))
console.log('back at top:', await p.evaluate(() => { const v = document.querySelector('video'); return `t=${v.currentTime} paused=${v.paused}` }))
console.log('errors', errs)
await b.close()
