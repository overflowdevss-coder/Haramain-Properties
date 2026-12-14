// Spacing audit: per section, padding, first-content offset, heading→content gap, side gutter, at each size.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' })
for (const [w, h] of [[375, 812], [768, 1024], [1440, 900]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h })
  await p.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 120000 })
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } scrollTo(0, 0) })
  await new Promise((r) => setTimeout(r, 1500))
  const rows = await p.evaluate(() => [...document.querySelectorAll('main > section, footer')].slice(1).map((s) => {
    const cs = getComputedStyle(s); const r = s.getBoundingClientRect()
    const visible = [...s.querySelectorAll('h2, h3, p, a, li, article, img, dl, form')].filter((e) => { const b = e.getBoundingClientRect(); return b.height > 0 && b.width > 0 && getComputedStyle(e).visibility !== 'hidden' })
    const tops = visible.map((e) => e.getBoundingClientRect().top - r.top); const bots = visible.map((e) => r.bottom - e.getBoundingClientRect().bottom)
    const lefts = visible.map((e) => e.getBoundingClientRect().left)
    const h2 = s.querySelector('h2'); let gap = ''
    if (h2) { const hb = h2.closest('div').getBoundingClientRect().bottom; const next = visible.filter((e) => e.getBoundingClientRect().top > hb + 1 && !h2.closest('div').contains(e)).map((e) => e.getBoundingClientRect().top); if (next.length) gap = Math.round(Math.min(...next) - hb) }
    return `${(s.id || s.tagName.toLowerCase()).padEnd(9)} pad ${cs.paddingTop}/${cs.paddingBottom}  content-top ${Math.round(Math.min(...tops))}  content-bottom ${Math.round(Math.min(...bots))}  head→content ${gap}  gutter ${Math.round(Math.min(...lefts))}`
  }))
  console.log(`\n== ${w}px`); rows.forEach((r) => console.log(r))
  await p.close()
}
await b.close()
