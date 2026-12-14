// Record one nav-link transition (CDP screencast) and report the gaps between painted frames.
//   node scripts/qa-nav-rec.mjs <outDir> <sectionId> [startY] [WxHxDPR]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [out, id, from = '0', size = '1440x900x1'] = process.argv.slice(2)
const [w, h, dpr] = size.split('x').map(Number)
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr })
await p.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 120000 }); await new Promise((r) => setTimeout(r, 4000))
await p.evaluate((y) => scrollTo(0, Number(y)), from); await new Promise((r) => setTimeout(r, 1500))
await p.evaluate(() => { window.__fd = []; const v = document.getElementById('nav-veil'); let last = performance.now(); window.__on = true; (function f(t) { window.__fd.push([t - last, +getComputedStyle(v).opacity, scrollY]); last = t; if (window.__on) requestAnimationFrame(f) })(last) })
const cdp = await p.createCDPSession(); const frames = []
cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, data: f.data }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 50, maxWidth: 480 })
await new Promise((r) => setTimeout(r, 300))
await p.evaluate((id) => document.querySelector(`a[href="#${id}"]`).click(), id); await new Promise((r) => setTimeout(r, 3400))
await cdp.send('Page.stopScreencast')
const raf = await p.evaluate(() => {
  window.__on = false; const d = window.__fd.slice(1)
  // a frame is 'visible motion' if the veil is see-through or the page is scrolling with the veil off
  const vis = d.filter(([, o], i) => o < 0.98 && (o > 0.02 || (i > 0 && d[i - 1][2] !== d[i][2])))
  const hid = d.filter(([, o]) => o >= 0.98)
  const slow = (a) => a.filter(([x]) => x > 33)
  const y0 = d[0][2]; const where = d.filter(([x, o]) => x > 33 && o < 0.98).map(([x, o, y]) => `${Math.round(x)}ms@${y === y0 ? 'in' : 'out'}:${o.toFixed(2)}`).join(' ')
  return `[${where}] visible: ${vis.length} frames, ${slow(vis).length} slow (worst ${Math.round(Math.max(0, ...vis.map(([x]) => x)))}ms) | under veil: ${hid.length} frames, ${slow(hid).length} slow | veil held ${Math.round(hid.reduce((a, [x]) => a + x, 0))}ms`
})
const t0 = frames[0].t
frames.forEach((f, i) => fs.writeFileSync(`${out}/${id}_${String(i).padStart(3, '0')}_${Math.round((f.t - t0) * 1000)}.jpg`, Buffer.from(f.data, 'base64')))
const gaps = frames.slice(1).map((f, i) => Math.round((f.t - frames[i].t) * 1000))
console.log(id, size, raf, `| painted ${frames.length} frames, biggest paint gaps: ${[...gaps].sort((a, b) => b - a).slice(0, 4).join(', ')}ms`)
await b.close()
