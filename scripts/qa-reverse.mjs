// Scroll down past the film at reading speed, then back up through it (the film plays in reverse).
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
for (const arg of process.argv.slice(2)) {
  const [sz, q = ''] = arg.split('?')
  const [w, h, dpr] = sz.split('x').map(Number)
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr })
  await p.goto('http://localhost:5173/' + (q ? '?' + q : ''), { waitUntil: 'networkidle0', timeout: 120000 })
  await new Promise((r) => setTimeout(r, 4000))
  const r = await p.evaluate(async () => {
    const end = document.querySelector('#home').offsetHeight - innerHeight
    const go = (from, to, ms) => new Promise((res) => { const d = []; let last = performance.now(); const t0 = last; function step(t) { d.push(t - last); last = t; const k = Math.min(1, (t - t0) / ms); window.scrollTo(0, from + (to - from) * k); k < 1 ? requestAnimationFrame(step) : res(d.slice(1)) } requestAnimationFrame(step) })
    const st = (d) => `over33=${d.filter((x) => x > 33).length} max=${Math.round(Math.max(...d))} at=${d.map((x, i) => (x > 33 ? Math.round((i / d.length) * 100) : null)).filter((x) => x !== null).join(',')}%`
    window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 1000))
    const down = await go(0, end + 1500, 8000)
    await new Promise((r) => setTimeout(r, 1500))
    const up = await go(end + 1500, 0, 8000)
    const upFast = await go(0, end, 2500).then(() => go(end, 0, 2500))
    return { down: st(down), up: st(up), flickUp: st(upFast) }
  })
  console.log(arg, JSON.stringify(r).replace(/ at=[0-9,]*%/g, ''))
  await p.close()
}
await b.close()
