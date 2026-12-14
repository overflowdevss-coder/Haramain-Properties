// Real-input film test: mouse-wheel notches (through Lenis), down through the film, past it, and back up.
// Reports dropped frames plus what the film showed: stale draws (wanted frame not decoded yet),
// draws without a crossfade partner, and jumps (picture moved > 1.5 frames between two draws).
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
const sizes = (process.argv[2] || '1440x900x2,1440x900x1,390x844x3').split(',')
const gap = Number(process.argv[3] || 60) // ms between wheel notches (60 ≈ brisk, 120 ≈ relaxed)
for (const arg of sizes) {
  const [sz, q = ''] = arg.split('?')
  const [w, h, dpr] = sz.split('x').map(Number)
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr })
  await p.goto('http://localhost:5173/' + (q ? '?' + q : ''), { waitUntil: 'networkidle0', timeout: 120000 })
  await new Promise((r) => setTimeout(r, 4000))
  await p.mouse.move(w / 2, h / 2)
  const end = await p.evaluate(() => document.querySelector('#home').offsetHeight)
  const phase = async (dir, until) => {
    await p.evaluate(() => { const s = window.__film; Object.assign(s, { draws: 0, stale: 0, noBlend: 0, maxJump: 0, jumps: 0, decodes: 0, decodeMs: 0 }); window.__fd = []; let last = performance.now(); window.__fdOn = true; (function f(t) { window.__fd.push(t - last); last = t; if (window.__fdOn) requestAnimationFrame(f) })(last) })
    for (let i = 0; i < 400; i++) {
      const y = await p.evaluate(() => scrollY)
      if (dir > 0 ? y >= until : y <= until) break
      await p.mouse.wheel({ deltaY: 100 * dir })
      await new Promise((r) => setTimeout(r, gap))
    }
    await new Promise((r) => setTimeout(r, 1500))
    return p.evaluate(() => { window.__fdOn = false; const d = window.__fd.slice(2); const s = window.__film; return `drops=${d.filter((x) => x > 33).length} p95=${[...d].sort((a, b) => a - b)[Math.floor(d.length * 0.95)].toFixed(1)} draws=${s.draws} stale=${s.stale} noBlend=${s.noBlend} jumps=${s.jumps} maxJump=${s.maxJump.toFixed(1)} decodes=${s.decodes} avgDecode=${(s.decodeMs / Math.max(1, s.decodes)).toFixed(0)}ms ready=${s.ready} set=${performance.getEntriesByType('resource').find((e) => /film\/(hd|md)/.test(e.name))?.name.match(/film\/(\w+)/)[1]}` })
  }
  const down = await phase(1, end + 800)
  const up = await phase(-1, 0)
  console.log(arg, `gap=${gap}ms`, '\n  down:', down, '\n  up:  ', up)
  await p.close()
}
await b.close()
