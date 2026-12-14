// Responsive audit: horizontal overflow, tiny text, small touch targets, clipped text, overlaps with the fixed nav.
import puppeteer from 'puppeteer-core'
const ROUTE = process.env.ROUTE || '/'
const SIZES = [[320, 640], [360, 780], [390, 844], [430, 932], [600, 900], [666, 734], [844, 390], [768, 1024], [834, 1194], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' })
for (const [w, h] of SIZES) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, hasTouch: w < 900, isMobile: w < 900 })
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(`http://localhost:5173${ROUTE}`, { waitUntil: 'networkidle0', timeout: 120000 })
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.__lenis.scrollTo(y, { immediate: true, force: true }); await new Promise((r) => setTimeout(r, 30)) } window.__lenis.scrollTo(0, { immediate: true, force: true }) })
  await new Promise((r) => setTimeout(r, 3500)) // let CountUps reach their final values before measuring
  const r = await p.evaluate(() => {
    const out = { overflowX: document.documentElement.scrollWidth - innerWidth, wide: [], tiny: [], targets: [], clipped: [] }
    const label = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' "' + (e.innerText || e.getAttribute('aria-label') || e.alt || '').trim().slice(0, 32).replace(/\s+/g, ' ') + '"'
    for (const e of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const rc = e.getBoundingClientRect(); if (!rc.width || !rc.height) continue
      if (e.closest('#nav-veil, svg, canvas, [aria-hidden="true"], .sr-only')) continue
      if (rc.right > innerWidth + 1 && !e.closest('[class*="overflow-hidden"], [class*="overflow-x"]')) out.wide.push(label(e) + ' r=' + Math.round(rc.right))
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
      if (own && parseFloat(cs.fontSize) < 11.5 && parseFloat(cs.opacity) > 0.05) out.tiny.push(label(e) + ' ' + cs.fontSize)
      if (own && e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' && cs.textOverflow !== 'ellipsis' && !['SELECT','INPUT','TEXTAREA'].includes(e.tagName)) out.clipped.push(label(e))
      if (e.matches('a, button, select, input, textarea, [role=button]')) { if ((rc.height < 40 || rc.width < 40) && !e.closest('footer')) out.targets.push(label(e) + ` ${Math.round(rc.width)}x${Math.round(rc.height)}`) }
    }
    // text cut by the screen edge, even inside overflow-hidden sections (those hide it from scrollWidth)
    for (const e of document.querySelectorAll('h1, h2, h3, h4, p, li, a, button, dt, dd, span, label')) {
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue
      if (e.closest('[aria-hidden="true"], svg, #nav-veil, .marquee')) continue
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!own) continue
      const rc = e.getBoundingClientRect(); if (!rc.width || rc.bottom < 0 || rc.top > document.documentElement.scrollHeight) continue
      if (rc.right > innerWidth + 0.5 || rc.left < -0.5) out.wide.push('TEXT-OFFSCREEN ' + label(e) + ` l=${Math.round(rc.left)} r=${Math.round(rc.right)}`)
    }
    // figures: final text must fit its own box and its column
    for (const e of document.querySelectorAll('dt, .tabular-nums')) { const rc = e.getBoundingClientRect(); if (!rc.width) continue; const pr = e.parentElement.getBoundingClientRect(); const cs = getComputedStyle(e.parentElement); if (e.scrollWidth > e.clientWidth + 1 || rc.right > pr.right - parseFloat(cs.paddingRight) + 1) out.clipped.push(label(e) + ` sw=${e.scrollWidth} cw=${e.clientWidth}`) }
    for (const k of ['wide', 'tiny', 'targets', 'clipped']) out[k] = [...new Set(out[k])]
    return out
  })
  console.log(`\n== ${w}x${h}  overflowX=${r.overflowX} errors=${errs.length}`)
  for (const k of ['wide', 'tiny', 'targets', 'clipped']) if (r[k].length) console.log(`  ${k} (${r[k].length}): ${r[k].slice(0, 12).join(' | ')}`)
  await p.close()
}
await b.close()
