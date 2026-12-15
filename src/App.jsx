import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  ArrowUpRight,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Building,
  FingerprintPattern,
  Calculator,
  KeyRound,
  BadgeCheck,
  ScrollText,
  Landmark,
  CircleCheck,
  MessageCircle,
  Menu,
  X,
  Lock,
  Check,
} from 'lucide-react'

import { createFramePlayer } from './lib/framePlayer.js'
import { createFluidTitles } from './lib/fluidTitles.js'
import { createSketchReveal } from './lib/sketchReveal.js'

gsap.registerPlugin(ScrollTrigger)

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const img = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

const IMAGES = {
  hero: img('photo-1591604129939-f1efa4d9f7fa', 2400),
  marble: img('photo-1788449220303-8733a809c185', 1600),
  umbrellas: img('photo-1768054582993-d60392cab0d9', 1400),
  minaretSky: img('photo-1788449220295-7292f1eb8089', 1800),
  laptop: img('photo-1594873604892-b599f847e859', 1200),
  keys: img('photo-1741156386380-0236c72eb6f9', 1200),
  alAlyaa: img('photo-1682184805271-11671b7ecf4c', 1600),
  majdiah: img('photo-1628592102751-ba83b0314276', 1600),
  villas: img('photo-1757524492552-d47a66a2b63e', 1600),
}

const PHONE_DISPLAY = '+44 7466 430704'
const PHONE_TEL = '+447466430704'
const WHATSAPP = 'https://wa.me/447466430704'
const EMAIL = 'salam@haramain-properties.com'

const NAV_LINKS = [
  { label: 'Zones', href: '#zones' },
  { label: 'Projects', href: '#projects' },
  { label: 'Process', href: '#process' },
  { label: 'Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
]

const MADINAH_ZONES = [
  { name: 'Rua Al Madinah', note: 'East of the Prophet’s Mosque' },
  { name: 'Knowledge Economic City', note: 'About 17 minutes’ drive east' },
  { name: 'Downtown Madinah', note: 'South-west development zone' },
  { name: 'Dar Al Hijrah', note: 'South-west development zone' },
  { name: 'Madinah Zone 1', note: 'Designated residential zone' },
  { name: 'Madinah Zone 2', note: 'Designated residential zone' },
  { name: 'Al-Ghurrah', note: 'Designated zone' },
  { name: 'Al-Mahwa', note: 'Designated zone' },
  { name: 'Diyar Al-Muqarr', note: 'Designated zone' },
  { name: 'Mishraf', note: 'Home of the Majdiah launch' },
]

const SERVICES = [
  { icon: ShieldCheck, title: 'Eligibility check', text: 'Three short questions, an indicative answer, and a clear next step before you commit to anything.' },
  { icon: MapPin, title: 'Zone guidance', text: 'What each of the ten Madinah zones allows, who is building there, and how close each sits to the Haram.' },
  { icon: Building, title: 'Project sourcing', text: 'Shortlists of approved developments, from Al Alyaa in Knowledge Economic City to Majdiah in Mishraf.' },
  { icon: FingerprintPattern, title: 'Digital readiness', text: 'Saudi Digital ID, Absher and Nafath, set up in the right order so your application does not stall.' },
  { icon: Calculator, title: 'Full cost planning', text: 'Transfer tax, the non-Saudi fee and service charges, mapped against current rules before you reserve.' },
  { icon: KeyRound, title: 'Reservation to title', text: 'Support from reservation through contract to title registration on the official Saudi Properties portal.' },
]

/* ----------------------------------------------------------------
   Brand mark: eight-point star (khatam)
---------------------------------------------------------------- */
/* Two stacked arrows: the first slips out, the second slides in on hover (styles in index.css) */
function ArrowSwap() {
  return (
    <span className="btn-icon" aria-hidden="true">
      <ArrowUpRight />
      <ArrowUpRight />
    </span>
  )
}

function Khatam({ className = '', strokeWidth = 1.5, style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" />
      <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function Logo({ light = false }) {
  return (
    <a href="#home" className="-my-1 flex items-center gap-3 py-1 group" aria-label="Haramain Properties home">
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${light ? 'bg-white/10 text-primary-light' : 'bg-deep text-primary-light'}`}>
        <Khatam className="h-5 w-5 transition-transform duration-700 group-hover:rotate-45" />
      </span>
      <span className="leading-none">
        <span className={`block font-display text-[17px] font-medium tracking-tight ${light ? 'text-white' : 'text-ink'}`}>Haramain</span>
        <span className={`block whitespace-nowrap font-label text-[12px] uppercase tracking-[0.3em] mt-1 ${light ? 'text-white/60' : 'text-muted'}`}>Properties</span>
      </span>
    </a>
  )
}

/* An interval that only runs while its element is on screen (sections off screen carry data-idle, set in App).
   Off-screen timers used to re-render and restart transitions on every tick while the film was scrolling. */
function useLiveInterval(fn, ms) {
  const ref = useRef(null)
  const cb = useRef(fn)
  useEffect(() => {
    cb.current = fn
  })
  useEffect(() => {
    const id = setInterval(() => {
      if (ref.current && !ref.current.closest('[data-idle]')) cb.current()
    }, ms)
    return () => clearInterval(id)
  }, [ms])
  return ref
}

/* ----------------------------------------------------------------
   Scroll progress (thin brass line)
---------------------------------------------------------------- */
function ScrollProgress() {
  const ref = useRef(null)
  useEffect(() => {
    // ScrollTrigger caches the page height, so this never forces a layout mid-scroll.
    const set = gsap.quickSetter(ref.current, 'scaleX')
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => set(self.progress) })
    return () => st.kill()
  }, [])
  return <div ref={ref} className="fixed top-0 left-0 right-0 h-[2px] z-[70] origin-left bg-gradient-to-r from-primary-dark via-primary to-primary-light" style={{ transform: 'scaleX(0)' }} />
}

/* ----------------------------------------------------------------
   1. Navbar
---------------------------------------------------------------- */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <>
      <header
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl rounded-full px-4 sm:px-6 py-2.5`}
      >
        {/* The bar's background fades in by opacity alone (composited), so the switch never repaints mid-scroll */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 rounded-full glass-solid shadow-[0_10px_40px_-12px_rgba(16,39,31,0.25)] transition-opacity duration-500 will-change-[opacity] ${scrolled ? 'opacity-100' : 'opacity-0'}`}
        />
        <nav className="flex items-center justify-between gap-6">
          <Logo light={!scrolled} />
          <ul className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`relative -mx-1.5 -my-3 inline-block px-1.5 py-3 text-sm font-medium transition-colors duration-300 after:absolute after:bottom-2 after:left-1.5 after:h-px after:w-[calc(100%-0.75rem)] after:origin-right after:scale-x-0 after:bg-primary after:transition-transform after:duration-500 hover:after:origin-left hover:after:scale-x-100 ${
                    scrolled ? 'text-ink/80 hover:text-ink' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className={`btn btn-sm btn-lead btn-noblur hidden sm:inline-flex ${scrolled ? 'btn-ink' : 'btn-glass btn-film'}`}
            >
              Book a consultation <ArrowSwap />
            </a>
            <button
              onClick={() => setOpen(true)}
              className={`lg:hidden grid h-10 w-10 place-items-center rounded-full transition-colors ${scrolled ? 'text-ink hover:bg-ink/5' : 'text-white hover:bg-white/10'}`}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      <div
        className={`fixed inset-0 z-[80] bg-deep/[0.97] khatam-bg transition-[opacity,transform,visibility] duration-500 lg:hidden ${
          open ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 -translate-y-6 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <Logo light />
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul className="mt-16 px-8 space-y-6">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: open ? `${120 + i * 60}ms` : '0ms' }} className={`transition-all duration-500 ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <a href={l.href} onClick={() => setOpen(false)} className="font-display text-4xl text-white hover:text-primary-light transition-colors">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="absolute bottom-10 left-8 right-8 space-y-3">
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-glass btn-lead w-full">
            Book a consultation <ArrowSwap />
          </a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-glass w-full">
            <MessageCircle className="h-4 w-4" /> WhatsApp {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    </>
  )
}

/* ----------------------------------------------------------------
   2. Hero (cinematic reveal, scroll parallax, cursor light)
---------------------------------------------------------------- */
function Hero() {
  const ref = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.fromTo('.hero-frame', { clipPath: 'inset(12% 10% 12% 10% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.8, ease: 'expo.inOut' })
          .fromTo('.hero-img', { scale: 1.35 }, { scale: 1.08, duration: 2.6, ease: 'expo.out' }, 0)
          .from('.hero-arabic', { opacity: 0, y: 60, duration: 1.6 }, 0.6)
          .from('.hero-line-1', { y: 40, opacity: 0, duration: 1 }, 1.0)
          .from('.hero-line-2', { y: 60, opacity: 0, duration: 1.2 }, 1.2)
          .from('.hero-cta, .hero-meta', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, 1.4)
          .from('.hero-stat', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 1.6)

        gsap.to('.hero-img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to('.hero-arabic', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to('.hero-content', { y: -120, opacity: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: '80% top', scrub: true } })
      }
    }, ref)
    return () => ctx.revert()
  }, [])


  const stars = [
    { top: '18%', right: '12%', size: 18, delay: '0s' },
    { top: '27%', right: '22%', size: 10, delay: '1.2s' },
    { top: '12%', right: '30%', size: 12, delay: '2.1s' },
    { top: '34%', right: '8%', size: 8, delay: '0.6s' },
    { top: '22%', right: '40%', size: 7, delay: '3s' },
  ]

  const glowRef = useRef(null)
  const onMove = (e) => {
    const el = glowRef.current
    if (!el) return
    const r = e.currentTarget.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
    el.style.opacity = '1'
  }
  const onLeave = () => { if (glowRef.current) glowRef.current.style.opacity = '0' }

  return (
    <section id="home" ref={ref} className="relative h-[100dvh] min-h-[640px] overflow-hidden bg-deep" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={glowRef} className="hero-glow pointer-events-none absolute inset-0 z-[1] hidden [@media(pointer:fine)]:block" aria-hidden="true" />
      <div className="hero-frame absolute inset-0 overflow-hidden">
        <img src={IMAGES.hero} alt="The Prophet’s Mosque in Madinah in warm evening light" className="hero-img absolute inset-0 h-full w-full object-cover brightness-[0.6] will-change-transform" />
        <div className="absolute inset-0 bg-gradient-to-br from-deep/85 via-deep/35 to-deep/75" />
        <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-deep to-transparent" />
      </div>

      <div className="hero-arabic pointer-events-none absolute -right-[4vw] top-[14%] select-none font-arabic text-[26vw] lg:text-[19vw] leading-none text-white/[0.06]" dir="rtl" aria-hidden="true">
        المدينة
      </div>

      {stars.map((s, i) => (
        <div key={i} className="absolute text-primary-light/70 animate-float" style={{ top: s.top, right: s.right, animationDelay: s.delay, animationDuration: `${6 + i}s` }} aria-hidden="true">
          <Khatam className="animate-spin-slow" strokeWidth={1.2} style={{ width: s.size, height: s.size }} />
        </div>
      ))}

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="hero-content relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-10 sm:pb-24 h-full flex flex-col [justify-content:safe_flex-end] [@media(max-height:560px)]:pt-20 [@media(max-height:560px)]:pb-6 [@media(max-height:700px)]:sm:pb-12">
        <p className="hero-meta eyebrow text-primary-light mb-6 [@media(max-height:560px)]:mb-3 flex items-center gap-3">
          <span className="h-px w-10 bg-primary-light/60" /> Madinah · Foreign ownership · In force since January 2026
        </p>
        <h1 className="font-display text-step-3 min-[400px]:text-step-4 sm:text-step-5 lg:text-step-6 [@media(max-height:560px)]:text-step-3 [@media(max-height:760px)]:lg:text-step-5 font-medium text-white tracking-[-0.035em] leading-[0.95] max-w-5xl">
          <span className="hero-line-1 block">Your home in Madinah,</span>
          <span className="hero-line-2 block text-primary-light">made clear.</span>
        </h1>
        <div className="mt-6 sm:mt-8 [@media(max-height:560px)]:mt-4 flex flex-col xl:flex-row xl:items-end xl:justify-between gap-7 sm:gap-10 [@media(max-height:560px)]:gap-4">
          <div className="xl:w-[34rem] xl:shrink-0">
            <p className="hero-meta max-w-xl text-white/70 text-base sm:text-lg leading-relaxed [@media(max-height:700px)]:max-sm:hidden [@media(max-height:560px)]:hidden">
              Muslims living outside Saudi Arabia can now own property in ten zones of the Prophet’s city. Our independent team guides you from the first eligibility check to your title deed.
            </p>
            <div className="hero-cta mt-7 sm:mt-9 [@media(max-height:560px)]:mt-0 [@media(max-height:700px)]:max-sm:mt-0 flex flex-wrap gap-3">
              <a href="#contact" className="btn btn-glass btn-lead">
                Check your eligibility <ArrowSwap />
              </a>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-glass">
                <MessageCircle className="h-4 w-4" /> WhatsApp us
              </a>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-4 min-[360px]:gap-5 sm:gap-10 xl:pb-2 max-w-xl xl:max-w-none [@media(max-height:560px)]:hidden">
            {[
              ['10', 'Zones in Madinah'],
              ['22', 'Zones in both Holy Cities'],
              ['1.65m', 'SAR entry price'],
            ].map(([n, l]) => (
              <div key={l} className="hero-stat">
                <dt className="whitespace-nowrap font-display text-[1.3rem] min-[360px]:text-2xl sm:text-[clamp(1.75rem,3.6vw,2.52rem)] font-medium text-white">{n}</dt>
                <dd className="mt-1.5 font-label text-[11.5px] sm:text-[12px] uppercase tracking-[0.16em] sm:tracking-[0.2em] leading-snug text-white/50">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden xl:flex [@media(max-height:820px)]:hidden flex-col items-center gap-2">
        <span className="font-label text-[12px] uppercase tracking-[0.3em] text-white/60">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-4 bg-primary-light" style={{ animation: 'scroll-line 2s ease-in-out infinite' }} />
        </span>
        <style>{`@keyframes scroll-line{0%{transform:translateY(-100%)}100%{transform:translateY(250%)}}`}</style>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   Opening film: one scroll-driven flight from a Madinah apartment
   to the Green Dome. Scroll picks the frame, so scrolling up plays
   it backwards. Hero copy first, "Why this moment" over the end.
---------------------------------------------------------------- */
const FILM_COUNT = 175
const filmCount = () => FILM_COUNT
const filmFrame = (i, set) => `/film/${set}/f_${String(i + 1).padStart(4, '0')}.jpg`
// Portrait phones (the screen shows at most 34% of the frame's width) get no film: two sharp stills, the first
// and last frame (public/film/phone, scripts/make-phone-stills.py), crossfading with a slow zoom as the page
// scrolls. Scroll only fades and scales two pictures already in memory, which every phone does on its
// compositor at full frame rate. A scrubbed film on a phone either lagged or, cut small enough to keep up,
// looked soft. Everything else scrubs the image sequence. ?film=still forces the stills, ?film=hd|md a frame set.
const PHONE_SLICE = [0.45, 0.88] // the stills are this slice of the 16:9 frame, 1570x2048
const filmMode = () => {
  const q = new URLSearchParams(location.search).get('film')
  if (q) return q === 'still' ? 'still' : 'frames'
  return window.innerWidth / ((window.innerHeight * 16) / 9) <= 0.34 ? 'still' : 'frames'
}
// Turning a phone sideways can switch between stills and frames: the film section is rebuilt for the new mode.
function OpeningFilmSwitch() {
  const [mode, setMode] = useState(filmMode)
  useEffect(() => {
    let w = window.innerWidth
    const onResize = () => {
      if (window.innerWidth === w) return // height alone changes when a phone's address bar slides away
      w = window.innerWidth
      setMode(filmMode())
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [mode])
  return <OpeningFilm key={mode} mode={mode} />
}
const MANIFESTO =
  'For the first time, Muslims from anywhere in the world can own a home in the city of the Prophet ﷺ. The law took effect in January 2026 and covers ten zones of Madinah. We help you find the one that suits you.'

function OpeningFilm({ mode }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const stillImg = useRef(null)
  const sketchCanvas = useRef(null)
  const poster = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    // Frame sets: hd 2560px for retina or very large screens, md 1920px for everything else.
    // Portrait phones show one HD photo that turns from a pencil drawing into colour instead (mode 'still').
    // Sizes come from the film's own box (100svh), never window.innerHeight: on phones that grows when the
    // address bar slides away on the first scroll, which re-aimed the camera and made it jump.
    const box = () => [wrap.current.firstElementChild.clientWidth || window.innerWidth, wrap.current.firstElementChild.clientHeight || window.innerHeight]
    const pickSet = () => {
      const q = new URLSearchParams(location.search).get('film')
      if (q === 'hd' || q === 'md') return q
      const [W, H] = box()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      return Math.max(W, (H * 16) / 9) * dpr > 1920 ? 'hd' : 'md'
    }
    const set = pickSet()
    // focus(f) centres frame-fraction f (of the full 16:9 frame) on screen: the open doors and the Masjid in
    // the hero, the Green Dome at the end.
    const focus = (f) => {
      const [W, H] = box()
      const k = Math.max(1, (H * 16) / 9 / W)
      return { cover: 1, cx: k > 1.3 ? 0.5 + (0.5 - f) * k : 0.5, cy: 0.5 }
    }
    // The poster (shown until the first frame is decoded) is aimed at the same spot as the film's first
    // frame, so the hand-over from poster to film doesn't shift the picture. On phones the drawing shown
    // until the shader is ready is aimed the same way: the doors and the Masjid, mid-screen.
    const aimStill = (img, f) => {
      const [W, H] = box()
      const w = (H * 1570) / 2048
      if (w <= W) return
      const g = (f - PHONE_SLICE[0]) / (PHONE_SLICE[1] - PHONE_SLICE[0])
      const x = Math.min(1, Math.max(0, (W / 2 - g * w) / (W - w)))
      img.style.objectPosition = `${(x * 100).toFixed(2)}% 50%`
    }
    const aimPoster = () => {
      if (mode === 'still') {
        aimStill(stillImg.current, 0.63)
        return
      }
      const [W, H] = box()
      const w = (H * 16) / 9
      if (w <= W) return
      const left = focus(0.63).cx * W - w / 2 // where the film puts the frame's left edge
      const x = Math.min(1, Math.max(0, left / (W - w)))
      poster.current.style.objectPosition = `${(x * 100).toFixed(2)}% 50%`
    }
    aimPoster()
    const stages = () => [focus(0.63), focus(0.7)]
    let playhead = 0
    let stagePos = 0
    const onFirstDraw = () => gsap.to(poster.current, { autoAlpha: 0, duration: 0.4 })
    const makePlayer = () => {
      const pl = createFramePlayer(canvas.current, {
        count: filmCount(set),
        src: (i) => filmFrame(i, set),
        stages: stages(),
        background: '#10271F',
        onFirstDraw,
      })
      pl.seek(playhead * (filmCount(set) - 1))
      pl.setStage(stagePos)
      return pl
    }
    // Phones have no frame player: one HD photo and its pencil drawing, blended by a small shader as the reader
    // scrolls (colour washes in from the Green Dome outward while the view pushes gently in). Nothing is decoded
    // while scrolling; each scroll step is one cheap draw.
    const player = mode === 'still' ? null : makePlayer()
    const g = (f) => (f - PHONE_SLICE[0]) / (PHONE_SLICE[1] - PHONE_SLICE[0])
    const reveal = mode === 'still'
      ? createSketchReveal(sketchCanvas.current, {
        sketch: '/film/phone/sketch.webp',
        photo: '/film/phone/photo.webp',
        aspect: 1570 / 2048,
        origin: [0.63, 0.49], // the Green Dome, as fractions of the photo
        aimFrom: [g(0.63), 0.5],
        aimTo: [0.6, 0.47],
        onReady: () => gsap.to(sketchCanvas.current, { autoAlpha: 1, duration: 0.35 }),
      })
      : null
    let revealTarget = 0
    let revealAt = 0
    const revealTick = () => {
      if (!reveal || revealAt === revealTarget) return
      // eases toward the scroll position, so a fast flick still reads as a smooth wash
      revealAt = Math.abs(revealTarget - revealAt) < 5e-4 ? revealTarget : revealAt + (revealTarget - revealAt) * 0.2
      reveal.set(revealAt)
    }
    // Touch screens (tablets; phones get the stills): the film moves at most 1.5 frames per screen refresh. If
    // the device ever hiccups (a busy frame, a late image), the film glides on instead of leaping.
    const touch = window.matchMedia('(pointer: coarse)').matches
    let target = 0
    const tick = () => {
      if (!player) return
      if (playhead !== target) {
        const n = filmCount(set) - 1
        const step = touch ? Math.max(-1.5, Math.min(1.5, (target - playhead) * n)) / n : target - playhead
        playhead = Math.abs(target - playhead) < 1e-4 ? target : playhead + step
        stagePos = playhead
        player.seek(playhead * n)
        player.setStage(stagePos)
      }
      player.tick()
    }
    let lastBox = box().join()
    const onLayout = () => {
      if (box().join() === lastBox) return // only the address bar moved
      lastBox = box().join()
      aimPoster()
      player?.setStages(stages())
      reveal?.resize()
    }
    // Only work while the film is on screen (with a one-screen margin so it is ready before it appears)
    const io = new IntersectionObserver(([e]) => player?.setActive(e.isIntersecting), { rootMargin: '100% 0px' })
    io.observe(wrap.current)
    window.addEventListener('resize', onLayout)
    if (player) gsap.ticker.add(tick)
    if (reveal) gsap.ticker.add(revealTick)

    const state = { p: 0 }
    const cssScroll = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()')
    wrap.current.classList.toggle('opening-still', mode === 'still' && cssScroll)
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro.from('.hero-arabic', { opacity: 0, y: 60, duration: 1.6 }, 0.2)
        .from('.hero-line-1', { y: 40, opacity: 0, duration: 1 }, 0.3)
        .from('.hero-line-2', { y: 60, opacity: 0, duration: 1.2 }, 0.5)
        .from('.hero-cta, .hero-meta', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.7)
        .from('.hero-stat', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.9)

      // Wheel scrolling is already smoothed by Lenis, so the film follows it exactly. Touch scrolling bypasses
      // Lenis: a flick moves the page hundreds of pixels a frame, which made the film skip whole runs of frames.
      // On touch screens the film eases toward the scroll position instead (about a quarter second behind), and
      // the speed cap in tick() keeps every step under 1.5 frames.
      // Phones on browsers with CSS scroll-driven animations (Chrome/Android 115+, Safari 26+): the whole
      // opening runs from index.css (.opening-still) on the compositor, with no JavaScript per frame, so a busy
      // page can't make it stutter. Older browsers fall back to the timeline below.
      if (reveal) {
        ScrollTrigger.create({ trigger: wrap.current, start: 'top top', end: 'bottom bottom', onUpdate: (st) => { revealTarget = st.progress } })
      }
      if (mode === 'still' && cssScroll) return
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: wrap.current, start: 'top top', end: 'bottom bottom', scrub: touch && player ? 0.35 : true },
      })
      // The flight runs for most of the scroll, then holds on the Green Dome for the manifesto.
      tl.to(state, {
        p: 1,
        duration: 0.84,
        onUpdate: () => {
          target = state.p
        },
      }, 0)
      tl.to('.hero-content', { autoAlpha: 0, y: -80, duration: 0.08, ease: 'power1.in' }, 0.02)
      tl.to('.hero-scrim', { opacity: 0, duration: 0.12 }, 0.04)
      tl.to('.hero-cue', { autoAlpha: 0, duration: 0.04 }, 0.01)
      tl.fromTo('.film-scrim', { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.7)
      tl.fromTo('.film-manifesto', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power2.out' }, 0.74)
      tl.fromTo('.film-word', { opacity: 0.15 }, { opacity: 1, duration: 0.2, stagger: { amount: 0.18 } }, 0.78)
      tl.fromTo('.film-note', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.1)
    }, wrap)

    return () => {
      ctx.revert()
      window.removeEventListener('resize', onLayout)
      gsap.ticker.remove(tick)
      gsap.ticker.remove(revealTick)
      reveal?.destroy()
      io.disconnect()
      player?.destroy()
    }
  }, [mode])

  const onMove = (e) => {
    const el = glowRef.current
    if (!el) return
    const r = e.currentTarget.getBoundingClientRect()
    el.style.transform = `translate3d(${e.clientX - r.left - 520}px, ${e.clientY - r.top - 520}px, 0)`
    el.style.opacity = '1'
  }
  const onLeave = () => { if (glowRef.current) glowRef.current.style.opacity = '0' }

  return (
    <section id="home" ref={wrap} className="relative bg-deep" style={{ height: mode === 'still' ? '300vh' : '520vh' }}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden" onPointerMove={onMove} onPointerLeave={onLeave}>
        {mode === 'still' ? (
          <>
            <img ref={stillImg} src="/film/phone/sketch.webp" alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
            <canvas ref={sketchCanvas} className="invisible absolute inset-0 h-full w-full opacity-0" aria-hidden="true" />
          </>
        ) : (
          <>
            <canvas ref={canvas} className="absolute inset-0 h-full w-full [transform:translateZ(0)]" aria-hidden="true" />
            <img ref={poster} src="/film/poster.webp" alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
          </>
        )}
        <div ref={glowRef} className="hero-glow on-film pointer-events-none absolute left-0 top-0 z-[1] h-[1040px] w-[1040px] hidden will-change-transform [@media(pointer:fine)]:block" aria-hidden="true" />

        {/* Legibility: a soft shade where the hero copy sits, faded out once the flight starts */}
        <div className="hero-scrim will-change-[opacity] pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/95 via-deep/70 to-deep/20 sm:bg-gradient-to-tr sm:from-deep/85 sm:via-deep/40 sm:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-deep/60 to-transparent" />
        {/* Shade for the manifesto over the final view */}
        <div className="film-scrim will-change-[opacity] pointer-events-none absolute inset-0 opacity-0 bg-gradient-to-b from-deep/95 via-deep/45 to-transparent sm:bg-gradient-to-r sm:from-deep/90 sm:via-deep/45 sm:to-transparent" />

        {/* ───────── Hero ───────── */}
        <div className="hero-content relative z-10 will-change-[transform,opacity] max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pt-28 pb-10 sm:pb-24 h-full flex flex-col [justify-content:safe_flex-end] [@media(max-height:560px)]:pt-20 [@media(max-height:560px)]:pb-6 [@media(max-height:700px)]:sm:pb-12">
          <div className="hero-arabic pointer-events-none absolute -left-[2vw] top-[14%] select-none font-arabic text-[26vw] lg:text-[17vw] leading-none text-white/[0.07] hidden sm:block" dir="rtl" aria-hidden="true">
            المدينة
          </div>
          <p className="hero-meta eyebrow text-primary-light mb-6 [@media(max-height:560px)]:mb-3 flex items-center gap-3">
            <span className="h-px w-10 bg-primary-light/60" /> Madinah · Foreign ownership · In force since January 2026
          </p>
          <h1 className="font-display text-step-3 min-[400px]:text-step-4 sm:text-step-5 lg:text-step-6 [@media(max-height:560px)]:text-step-3 [@media(max-height:760px)]:lg:text-step-5 font-medium text-white tracking-[-0.035em] leading-[0.95] max-w-5xl [text-shadow:0_2px_40px_rgba(16,39,31,0.45)]">
            <span className="hero-line-1 block">Your home in Madinah,</span>
            <span className="hero-line-2 block text-primary-light">made clear.</span>
          </h1>
          <div className="mt-6 sm:mt-8 [@media(max-height:560px)]:mt-4 flex flex-col xl:flex-row xl:items-end xl:justify-between gap-7 sm:gap-10 [@media(max-height:560px)]:gap-4">
            <div className="xl:w-[34rem] xl:shrink-0">
              <p className="hero-meta max-w-xl text-white/80 text-base sm:text-lg leading-relaxed [@media(max-height:700px)]:max-sm:hidden [@media(max-height:560px)]:hidden">
                Muslims living outside Saudi Arabia can now own property in ten zones of the Prophet’s city. Our independent team guides you from the first eligibility check to your title deed.
              </p>
              <div className="hero-cta mt-7 sm:mt-9 [@media(max-height:560px)]:mt-0 [@media(max-height:700px)]:max-sm:mt-0 flex flex-wrap gap-3">
                <a href="#contact" className="btn btn-glass btn-film btn-lead">
                  Check your eligibility <ArrowSwap />
                </a>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-glass btn-film">
                  <MessageCircle className="h-4 w-4" /> WhatsApp us
                </a>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-4 min-[360px]:gap-5 sm:gap-10 xl:pb-2 max-w-xl xl:max-w-none [@media(max-height:560px)]:hidden">
              {[
                ['10', 'Zones in Madinah'],
                ['22', 'Zones in both Holy Cities'],
                ['1.65m', 'SAR entry price'],
              ].map(([n, l]) => (
                <div key={l} className="hero-stat">
                  <dt className="whitespace-nowrap font-display text-[1.3rem] min-[360px]:text-2xl sm:text-[clamp(1.75rem,3.6vw,2.52rem)] font-medium text-white [text-shadow:0_1px_12px_rgba(16,39,31,0.6)]">{n}</dt>
                  <dd className="mt-1.5 font-label text-[11.5px] sm:text-[12px] uppercase tracking-[0.16em] sm:tracking-[0.2em] leading-snug text-white/80 [text-shadow:0_1px_8px_rgba(16,39,31,0.75)]">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="hero-cue absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden xl:flex [@media(max-height:820px)]:hidden flex-col items-center gap-2">
          <span className="font-label text-[12px] uppercase tracking-[0.3em] text-white/60">Scroll</span>
          <span className="relative h-10 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-4 bg-primary-light" style={{ animation: 'scroll-line 2s ease-in-out infinite' }} />
          </span>
          <style>{`@keyframes scroll-line{0%{transform:translateY(-100%)}100%{transform:translateY(250%)}}`}</style>
        </div>

        {/* ───────── Why this moment (over the Green Dome) ───────── */}
        <div className="film-manifesto will-change-[transform,opacity] invisible absolute inset-0 z-10 flex items-start pt-28 sm:items-end sm:pt-0 sm:pb-20">
          <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
           <div className="max-w-[36rem] sm:max-w-[min(40rem,48vw)]">
            <p className="eyebrow text-primary-light mb-6 sm:mb-8 flex items-center gap-3"><Khatam className="h-4 w-4" /> Why this moment</p>
            <p className="font-display text-step-1 lg:text-step-2 font-medium leading-[1.18] tracking-[-0.02em] text-white text-balance [text-shadow:0_1px_2px_rgba(16,39,31,0.55)]">
              {MANIFESTO.split(' ').map((w, i) =>
                w.replace(/[.,]/g, '') === 'ﷺ' ? (
                  <span key={i} style={{ '--w': i / (MANIFESTO.split(' ').length - 1) }} className="film-word inline-block mr-[0.25em] font-arabic text-[0.6em] align-middle text-primary-light">{w}</span>
                ) : (
                  <span key={i} style={{ '--w': i / (MANIFESTO.split(' ').length - 1) }} className={`film-word inline-block mr-[0.25em] ${w.startsWith('Prophet') ? 'text-primary-light' : ''}`}>{w}</span>
                ),
              )}
            </p>
           </div>
          </div>
        </div>

        <p className="film-note invisible absolute bottom-3 right-4 z-10 font-label text-[12px] uppercase tracking-[0.2em] text-white/55 [text-shadow:0_1px_2px_rgba(16,39,31,0.6)]">Illustrative</p>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   Manifesto: words illuminate as you scroll
   (shown on its own only when reduced motion is on)
---------------------------------------------------------------- */
function Manifesto() {
  const ref = useRef(null)
  const text =
    'For the first time, Muslims from anywhere in the world can own a home in the city of the Prophet ﷺ. The law took effect in January 2026 and covers ten zones of Madinah. We help you find the one that suits you.'
  const highlight = new Set(['Prophet', 'homeowners', 'every', 'detail'])

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return
      gsap.fromTo('.m-word', { opacity: 0.12 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'bottom 45%', scrub: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="relative bg-background section-y-lg overflow-hidden">
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative max-w-5xl mx-auto px-6 sm:px-10">
        <p className="eyebrow text-primary-dark mb-10 flex items-center gap-3"><Khatam className="h-4 w-4" /> Why this moment</p>
        <p className="font-display text-step-2 sm:text-step-3 lg:text-step-4 font-medium leading-[1.12] tracking-[-0.025em] text-ink text-balance">
          {text.split(' ').map((w, i) => {
            const clean = w.replace(/[.,]/g, '')
            if (clean === 'ﷺ') {
              return <span key={i} className="m-word inline-block mr-[0.25em] font-arabic text-[0.55em] align-middle text-primary-dark">{w}</span>
            }
            return (
              <span key={i} className={`m-word inline-block mr-[0.25em] ${highlight.has(clean) ? 'text-primary-dark' : ''}`}>
                {w}
              </span>
            )
          })}
        </p>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   3a. Eligibility shuffler
---------------------------------------------------------------- */
function EligibilityShuffler() {
  const items = [
    { tag: 'Faith', label: 'Individual ownership is reserved for Muslim buyers', value: 'Required' },
    { tag: 'Location', label: 'Only within the ten approved Madinah zones', value: 'Zoned' },
    { tag: 'Residency', label: 'You do not need to live in Saudi Arabia', value: 'Not needed' },
  ]
  const [stack, setStack] = useState(items)

  const live = useLiveInterval(() => {
    setStack((prev) => {
      const next = [...prev]
      next.unshift(next.pop())
      return next
    })
  }, 3000)

  return (
    <div ref={live} className="relative h-44 w-full">
      {stack.map((item, i) => (
        <div
          key={item.tag}
          style={{
            transform: `translate(${i * 14}px, ${i * 14}px) scale(${1 - i * 0.05})`,
            zIndex: stack.length - i,
            opacity: 1 - i * 0.25,
            transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease-out',
          }}
          className="absolute inset-0 right-7 bottom-7 rounded-card border border-divider bg-surface p-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-label text-[11.5px] uppercase tracking-widest text-primary-dark bg-primary/10 px-2 py-1 rounded-full">{item.tag}</span>
            <span className="flex items-center gap-1 font-label text-[11.5px] uppercase tracking-wider text-accent">
              <Check className="h-3 w-3" /> {item.value}
            </span>
          </div>
          <div className="mt-4 font-display text-[17px] leading-snug text-ink">{item.label}</div>
          <div className="mt-3 flex items-center gap-1.5">
            {Array.from({ length: 22 }).map((_, idx) => (
              <span key={idx} className="h-1 w-1 rounded-full" style={{ background: idx < 22 - i * 6 ? '#AD5838' : '#DDE1DD' }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------------
   3b. Signature: pins dropping on Madinah zones
---------------------------------------------------------------- */
function ZonePins() {
  const [statusIdx, setStatusIdx] = useState(0)
  const statuses = [
    { text: 'Rua Al Madinah · east of the Haram', label: 'Hospitality', tone: 'accent' },
    { text: 'Knowledge Economic City · 17 min drive', label: 'Residential', tone: 'primary' },
    { text: 'Mishraf · Majdiah now launching', label: 'New launch', tone: 'emerald' },
    { text: 'Dar Al Hijrah · south-west', label: 'Development', tone: 'primary' },
  ]

  const live = useLiveInterval(() => setStatusIdx((i) => (i + 1) % statuses.length), 2300)

  const pins = [
    { left: '12%', delay: '0.0s', dur: '2.6s', size: 15 },
    { left: '24%', delay: '1.3s', dur: '3.0s', size: 12 },
    { left: '37%', delay: '0.6s', dur: '2.8s', size: 18 },
    { left: '50%', delay: '1.8s', dur: '2.4s', size: 13 },
    { left: '63%', delay: '0.9s', dur: '3.1s', size: 16 },
    { left: '75%', delay: '2.0s', dur: '2.7s', size: 12 },
    { left: '87%', delay: '0.4s', dur: '2.9s', size: 15 },
  ]
  const ripples = [
    { left: '24%', delay: '0.2s' },
    { left: '50%', delay: '1.0s' },
    { left: '75%', delay: '1.8s' },
  ]

  const status = statuses[statusIdx]
  const toneText = status.tone === 'emerald' ? 'text-emerald-700' : status.tone === 'accent' ? 'text-accent' : 'text-primary-dark'
  const toneDot = status.tone === 'emerald' ? 'bg-emerald-600' : status.tone === 'accent' ? 'bg-accent' : 'bg-primary'

  return (
    <div ref={live} className="relative h-44 w-full overflow-hidden rounded-card border border-primary/20" style={{ background: 'linear-gradient(180deg, #F8F9F7 0%, #EEF1ED 70%, #E4E9E4 100%)' }}>
      {/* atmosphere */}
      <div className="absolute -top-8 -left-6 h-20 w-32 rounded-full bg-white/70 blur-2xl" />
      <div className="absolute top-3 right-10 h-14 w-24 rounded-full bg-white/60 blur-xl" />
      {/* faint street grid */}
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'linear-gradient(rgba(147,71,44,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(147,71,44,0.08) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />

      {/* header */}
      <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-primary-dark" />
          <span className="font-label text-[11.5px] uppercase tracking-[0.18em] text-primary-dark">Zone map · Madinah</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-sm font-semibold text-ink tabular-nums">10</span>
          <span className="font-label text-[12px] uppercase tracking-widest text-muted">zones</span>
        </div>
      </div>

      {/* source: dashed ring road with zone markers */}
      <svg className="absolute left-3 right-3 top-9 h-5" viewBox="0 0 400 20" preserveAspectRatio="none">
        <line x1="0" y1="10" x2="400" y2="10" stroke="#AD5838" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="6 5" />
        {[48, 140, 232, 324].map((x) => (
          <g key={x}>
            <rect x={x - 4} y="6" width="8" height="8" fill="#AD5838" fillOpacity="0.75" transform={`rotate(45 ${x} 10)`} />
          </g>
        ))}
      </svg>

      {/* falling pins */}
      <div className="absolute inset-x-0 top-14 bottom-11 overflow-hidden">
        {pins.map((p, i) => (
          <svg
            key={i}
            className="absolute top-0"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${Math.round(p.size * 1.35)}px`,
              animation: `pin-fall ${p.dur} cubic-bezier(0.55,0.05,0.7,0.45) ${p.delay} infinite`,
              filter: 'drop-shadow(0 2px 2px rgba(147,71,44,0.35))',
              transform: 'translateX(-50%)',
            }}
            viewBox="0 0 24 32"
          >
            <defs>
              <linearGradient id={`pin-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EDB69C" />
                <stop offset="50%" stopColor="#AD5838" />
                <stop offset="100%" stopColor="#93472C" />
              </linearGradient>
            </defs>
            <path d="M12 1.5a9 9 0 0 0-9 9c0 6.6 9 19 9 19s9-12.4 9-19a9 9 0 0 0-9-9z" fill={`url(#pin-${i})`} />
            <circle cx="12" cy="10.5" r="3.4" fill="#FBFBFA" />
          </svg>
        ))}
      </div>

      {/* ground contour */}
      <svg className="absolute bottom-9 left-3 right-3 h-3" viewBox="0 0 200 12" preserveAspectRatio="none">
        <path d="M 0,6 Q 12.5,2 25,6 T 50,6 T 75,6 T 100,6 T 125,6 T 150,6 T 175,6 T 200,6" fill="none" stroke="#1D5B48" strokeOpacity="0.4" strokeWidth="1.2" />
        <path d="M 0,8 Q 12.5,5 25,8 T 50,8 T 75,8 T 100,8 T 125,8 T 150,8 T 175,8 T 200,8" fill="none" stroke="#AD5838" strokeOpacity="0.3" strokeWidth="0.8" />
      </svg>

      {/* landing ripples */}
      <div className="absolute bottom-[34px] left-3 right-3 h-2">
        {ripples.map((r, i) => (
          <span key={i} className="absolute top-0 -translate-x-1/2 rounded-full border border-accent/50" style={{ left: r.left, width: '4px', height: '4px', animation: `pin-ripple 2.4s ease-out ${r.delay} infinite` }} />
        ))}
      </div>

      {/* status */}
      <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <span className={`relative h-2 w-2 shrink-0 rounded-full ${toneDot}`}>
            {status.tone === 'emerald' && <span className={`absolute inset-0 rounded-full ${toneDot} animate-ping`} />}
          </span>
          <span key={status.text} className={`truncate font-label text-[11.5px] ${toneText}`} style={{ animation: 'pin-fadein 0.35s ease-out' }}>
            {status.text}
          </span>
        </div>
        <span className={`whitespace-nowrap pl-2 font-label text-[12px] uppercase tracking-[0.2em] ${toneText}`}>{status.label}</span>
      </div>

      <style>{`
        @keyframes pin-fall {
          0%   { transform: translate(-50%, -14px); opacity: 0; }
          12%  { opacity: 1; }
          78%  { transform: translate(-50%, 66px); opacity: 1; }
          84%  { transform: translate(-50%, 60px); }
          90%  { transform: translate(-50%, 66px); opacity: 1; }
          100% { transform: translate(-50%, 66px); opacity: 0; }
        }
        @keyframes pin-ripple {
          0%   { transform: translateX(-50%) scale(0.4); opacity: 0.9; }
          80%  { transform: translateX(-50%) scale(3.5); opacity: 0; }
          100% { transform: translateX(-50%) scale(3.5); opacity: 0; }
        }
        @keyframes pin-fadein {
          from { opacity: 0; transform: translateY(2px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

/* ----------------------------------------------------------------
   3c. Consultation scheduler
---------------------------------------------------------------- */
function ConsultScheduler() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const [step, setStep] = useState(0)
  const activeDay = 2

  const live = useLiveInterval(() => setStep((s) => (s + 1) % 5), 1400)

  const pos = [
    { x: 8, y: 110, o: 0 },
    { x: 60, y: 60, o: 1 },
    { x: 60 + activeDay * 36, y: 60, o: 1 },
    { x: 60 + activeDay * 36, y: 60, o: 1 },
    { x: 130, y: 128, o: 1 },
  ][step]

  return (
    <div ref={live} className="relative h-44 w-full overflow-hidden rounded-card border border-divider bg-surface p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-label text-[11.5px] uppercase tracking-widest text-muted">Consultation · London time</span>
        <span className="rounded-full bg-accent/10 px-2 py-0.5 font-label text-[11.5px] uppercase tracking-widest text-accent">Booking</span>
      </div>
      <div className="mb-4 grid grid-cols-7 gap-2">
        {days.map((d, idx) => (
          <div
            key={idx}
            className={`flex h-9 flex-col items-center justify-center rounded-xl text-xs font-medium transition-all duration-300 ${
              step >= 3 && idx === activeDay ? 'scale-110 bg-accent text-white shadow-lg shadow-accent/30' : 'bg-background text-ink'
            }`}
          >
            <span className={`font-label text-[12px] ${step >= 3 && idx === activeDay ? 'text-white/70' : 'text-muted'}`}>{d}</span>
            <span className="font-display text-sm font-semibold">{idx + 12}</span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className={`w-full rounded-md py-2.5 text-center text-xs font-medium transition-all duration-300 ${step === 4 ? 'scale-[1.02] bg-primary text-white shadow-md shadow-primary/30' : 'bg-divider/50 text-muted'}`}>
        {step >= 3 ? '✓ Call booked · Wednesday 14:00' : 'Choose a day'}
      </div>
      <div className="pointer-events-none absolute transition-all duration-500 ease-out" style={{ left: pos.x, top: pos.y, opacity: pos.o, transform: step === 3 ? 'scale(0.85)' : 'scale(1)' }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M5 3L19 12L12 13L9 20L5 3Z" fill="#0E1C17" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------
   3. Features
---------------------------------------------------------------- */
function Features() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return
      gsap.from('.feature-card', { scrollTrigger: { trigger: ref.current, start: 'top 80%', once: true }, y: 60, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out' })
    }, ref)
    return () => ctx.revert()
  }, [])

  const cards = [
    {
      eyebrow: '01 · Eligibility',
      title: 'Can I buy?',
      demo: <EligibilityShuffler />,
      text: 'Answer three short questions and get an early indication before you spend anything.',
      bullets: ['Faith and zone rules in plain English', 'No Saudi residency required', 'Indicative guidance, not legal advice'],
    },
    {
      eyebrow: '02 · Zones',
      title: 'Where can I buy?',
      demo: <ZonePins />,
      text: 'Ten Madinah zones are open to foreign Muslim buyers. We show you what each one allows and what is being built there.',
      bullets: ['Rua Al Madinah to Mishraf', 'Distances to the Haram', 'Live project launches'],
    },
    {
      eyebrow: '03 · Guidance',
      title: 'Who walks me through it?',
      demo: <ConsultScheduler />,
      text: 'Book a call with our London team and we will set out each step you need to take on the official Saudi Properties portal.',
      bullets: ['One-to-one consultation', 'WhatsApp follow-up', 'Every stage mapped in writing'],
    },
  ]

  return (
    <section id="zones" ref={ref} className="relative bg-background section-y">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="section-head flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-6">
          <div>
            <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] text-ink max-w-2xl leading-[1.05]">
              Three questions every <span className="text-primary-dark">buyer</span> asks.
            </h2>
          </div>
          <p className="max-w-sm text-muted leading-relaxed">Most buyers ask these before anything else. Here is how we answer them.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {cards.map((c) => (
            <article key={c.title} className="feature-card will-change-[transform,opacity] rounded-card border border-divider bg-surface p-6 sm:p-8 transition-colors duration-300 hover:border-[#C5CCC7]">
              <p className="eyebrow text-primary-dark">{c.eyebrow}</p>
              <h3 className="mt-3 mb-6 font-display text-2xl text-ink">{c.title}</h3>
              {c.demo}
              <p className="mt-7 text-muted leading-relaxed">{c.text}</p>
              <ul className="mt-5 space-y-2">
                {c.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-sm text-ink/80">
                    <span className="h-1.5 w-1.5 rotate-45 bg-primary" /> {b}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   CountUp
---------------------------------------------------------------- */
function CountUp({ end, suffix = '', duration = 2000 }) {
  const [value, setValue] = useState(prefersReducedMotion ? end : 0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const t0 = performance.now()
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / duration)
          setValue(Math.round(end * (1 - Math.pow(1 - t, 3))))
          if (t < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }
    }, { threshold: 0.4 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [end, duration])

  return <span ref={ref} className="tabular-nums">{value}{suffix}</span>
}

/* ----------------------------------------------------------------
   4. Pillars
---------------------------------------------------------------- */
function Pillars() {
  const pillars = [
    { label: 'Zones in Madinah', end: 10, text: 'Designated areas where foreign Muslim buyers can own, from Rua Al Madinah to Mishraf.' },
    { label: 'Zones across both cities', end: 22, text: 'Twelve in Makkah and ten in Madinah, officially listed under the 2026 ownership law.' },
    { label: 'Stages to your deed', end: 6, text: 'Application, zone selection, cost planning, reservation, contract and title registration.' },
  ]
  return (
    <section className="relative overflow-hidden bg-surface section-y border-y border-divider">
      <div className="absolute -top-24 right-0 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto grid gap-12 sm:gap-14 px-6 sm:px-10 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-divider lg:px-16">
        {pillars.map((p, i) => (
          <div key={p.label} className="lg:px-12 first:lg:pl-0 last:lg:pr-0">
            <p className="eyebrow text-muted">{p.label}</p>
            <div className="mt-4 whitespace-nowrap font-display text-step-6 sm:text-[7.95rem] lg:text-[clamp(5rem,8.6vw,7.95rem)] font-medium leading-none tracking-[-0.05em] text-ink">
              <CountUp end={p.end} duration={1800 + i * 300} />
            </div>
            <div className="relative mt-5 h-px w-full overflow-hidden bg-divider">
              <span className="absolute inset-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" style={{ animation: `pillar-sweep 3s ease-in-out ${i * 0.4}s infinite` }} />
            </div>
            <p className="mt-5 max-w-xs text-muted leading-relaxed">{p.text}</p>
          </div>
        ))}
      </div>
      <style>{`@keyframes pillar-sweep{0%{transform:translateX(-100%)}50%{transform:translateX(100%)}100%{transform:translateX(100%)}}`}</style>
    </section>
  )
}

/* ----------------------------------------------------------------
   Why now: a 22-second silent film (haramain-why-now-film, built with cinetic) with every figure sourced on
   screen and listed below it. Loads nothing until it is near the screen, plays muted only while visible.
---------------------------------------------------------------- */
const WHY_NOW_SOURCES = [
  ['Law of Real Estate Ownership by Non-Saudis, full text', 'https://saudigazette.com.sa/article/653851'],
  ['White & Case: Royal Decree M/14', 'https://www.whitecase.com/insight-alert/saudi-arabia-approves-landmark-real-estate-ownership-law-non-saudis'],
  ['Pilgrim Experience Program (2019 baseline, 2030 target)', 'https://pep.gov.sa/en/about'],
  ['Vision 2030 Annual Report 2025 (18 million)', 'https://saudigazette.com.sa/article/660839/saudi-arabia/saudi-vision-2030-enters-final-phase-as-93-of-kpis-meet-2025-targets'],
  ['Rua Al Madinah, 47,000 hotel rooms by 2030', 'https://www.thenationalnews.com/business/property/2022/08/25/saudi-arabia-launches-rua-al-madinah-development-that-will-add-47000-hotel-rooms/'],
]

function WhyNow() {
  const ref = useRef(null)
  const video = useRef(null)
  useEffect(() => {
    const v = video.current
    // Plays muted while most of it is on screen. On touch screens it waits until the reader stops scrolling on
    // it, so flicking past never decodes video while the page is moving.
    const touch = window.matchMedia('(pointer: coarse)').matches
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false
    let lastScroll = 0
    let timer = 0
    const tryPlay = () => {
      if (!seen || still) return
      if (touch && performance.now() - lastScroll < 300) { clearTimeout(timer); timer = setTimeout(tryPlay, 320); return }
      if (!v.src) v.src = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400 ? '/video/why-now-1080.mp4' : '/video/why-now-720.mp4'
      v.play().catch(() => {})
    }
    const onScroll = () => { lastScroll = performance.now() }
    if (touch) window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      if (seen) tryPlay()
      else { clearTimeout(timer); v.pause() }
    }, { threshold: 0.6 })
    io.observe(v)
    return () => { io.disconnect(); clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [])
  return (
    <section id="why-now" ref={ref} className="relative bg-background section-y">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="section-head flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-6">
          <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] text-ink max-w-2xl leading-[1.05]">
            Why <span className="text-primary-dark">now</span>, in 22 seconds.
          </h2>
          <p className="max-w-sm text-muted leading-relaxed">The law, the visitors and the building, in published figures. Every number is sourced below.</p>
        </div>
        <div className="overflow-hidden rounded-card border border-divider bg-deep shadow-[0_30px_80px_-40px_rgba(16,39,31,0.55)]">
          <video
            ref={video}
            className="block aspect-video w-full"
            poster="/video/why-now-poster.webp"
            muted
            loop
            playsInline
            controls
            preload="none"
            aria-label="Why now: the 2026 ownership law, 18 million international Umrah pilgrims in 2025, a 30 million target for 2030, and 47,000 new hotel rooms planned beside the Prophet's Mosque."
          />
        </div>
        <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <ul className="grid gap-1.5 text-sm text-muted sm:grid-cols-2 lg:max-w-3xl">
            {WHY_NOW_SOURCES.map(([label, href]) => (
              <li key={href}><a className="underline decoration-divider underline-offset-4 transition-colors hover:text-ink hover:decoration-primary" href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
            ))}
          </ul>
          <a href="#contact" className="btn btn-smoke btn-lead shrink-0 pl-6">Check your eligibility <ArrowSwap /></a>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   Projects: a still frame that switches (desktop), stacked cards (mobile)
   Nothing with an edge moves while scrolling. The section is CSS-sticky;
   scroll progress only picks which project is shown, and the change is a
   short crossfade inside a stationary frame. This stays steady at any
   Windows display scaling, where sliding edges always shimmer.
---------------------------------------------------------------- */
const PROJECTS = [
  {
    name: 'Al Alyaa',
    zone: 'Knowledge Economic City',
    note: 'Within the Haram boundary',
    image: IMAGES.alAlyaa,
    tag: 'Latest release',
    specs: ['2 to 4 bedrooms', 'Off-plan apartments', 'Handover August 2028'],
    price: 'From SAR 1.65m',
    detail: 'Building 149 is the newest release: freehold apartments in Knowledge Economic City.',
  },
  {
    name: 'Majdiah Residences',
    zone: 'Mishraf',
    note: '3 minutes (2.7 km) to Haramain station',
    image: IMAGES.majdiah,
    tag: 'Now launching',
    specs: ['1 to 3 bedroom apartments', 'Villas also available', 'Rail link to Makkah'],
    price: 'Pricing on enquiry',
    detail: 'A new development near the high-speed Haramain railway, which links Madinah to Makkah.',
  },
  {
    name: 'Majdiah Villas',
    zone: 'Mishraf',
    note: 'A quarter reserved before launch',
    image: IMAGES.villas,
    tag: 'Freehold villas',
    specs: ['4-bedroom detached villas', 'Freehold ownership', 'Limited release'],
    price: 'From SAR 2.1m',
    detail: 'Detached family villas in Mishraf, alongside the Majdiah apartments.',
  },
]

const SLIDES = [...PROJECTS.map((p) => ({ label: p.name, sub: p.zone })), { label: 'All ten zones', sub: 'Where foreigners can buy' }]

function ProjectBody({ p, shown = true }) {
  const rise = (d) => ({
    className: `transition-[opacity,transform] duration-700 ease-out ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`,
    style: { transitionDelay: shown ? `${d}ms` : '0ms' },
  })
  return (
    <div className="relative flex h-full flex-col justify-end p-7 sm:p-10 lg:max-w-[80%] xl:max-w-[58%] [@media(max-height:820px)]:lg:p-8">
      <span {...rise(80)} className={`${rise(80).className} mb-auto hidden lg:inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-deep/50 px-3 py-1 font-label text-[11.5px] uppercase tracking-widest text-primary-light`}>
        {p.tag}
      </span>
      <p {...rise(120)} className={`${rise(120).className} eyebrow text-primary-light`}>{p.zone}</p>
      <h3 {...rise(180)} className={`${rise(180).className} mt-3 font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em]`}>{p.name}</h3>
      <p {...rise(240)} className={`${rise(240).className} mt-2 text-lg text-white/75`}>{p.note}</p>
      <p {...rise(300)} className={`${rise(300).className} mt-5 text-white/65 leading-relaxed lg:[@media(max-height:820px)]:hidden`}>{p.detail}</p>
      <ul {...rise(360)} className={`${rise(360).className} mt-6 flex flex-wrap gap-2`}>
        {p.specs.map((s) => (
          <li key={s} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80">{s}</li>
        ))}
      </ul>
      <div {...rise(420)} className={`${rise(420).className} mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6`}>
        <span className="whitespace-nowrap font-display text-2xl text-primary-light">{p.price}</span>
        <a href="#contact" className="btn btn-glass btn-sm btn-lead shrink-0">Enquire <ArrowSwap /></a>
      </div>
    </div>
  )
}

function ZonesBody({ shown = true }) {
  return (
    <div className="relative flex h-full flex-col p-7 sm:p-10">
      <p className="eyebrow text-primary-light">The ten Madinah zones</p>
      <ol className="mt-6 grid flex-1 content-start gap-x-10 sm:grid-cols-2">
        {MADINAH_ZONES.map((z, i) => (
          <li
            key={z.name}
            className={`flex items-baseline gap-4 border-b border-white/10 py-3 transition-[opacity,transform] duration-500 ease-out ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
            style={{ transitionDelay: shown ? `${120 + i * 40}ms` : '0ms' }}
          >
            <span className="font-label text-[11.5px] text-primary-light/80">{String(i + 1).padStart(2, '0')}</span>
            <span>
              <span className="block font-display text-lg">{z.name}</span>
              <span className="block text-xs text-white/50">{z.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Projects() {
  const sectionRef = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const imgs = [...(sectionRef.current?.querySelectorAll('img') || [])]
    const warm = () => imgs.forEach((im) => im.decode?.().catch(() => {}))
    const id = 'requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 3000 }) : setTimeout(warm, 1500)
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setActive(Math.min(SLIDES.length - 1, Math.floor(self.progress * SLIDES.length))),
      })
      return () => st.kill()
    })
    return () => mm.revert()
  }, [])

  const goTo = (i) => {
    const el = sectionRef.current
    const top = el.getBoundingClientRect().top + window.scrollY
    const step = (el.offsetHeight - window.innerHeight) / SLIDES.length
    const y = Math.round(top + step * i + step / 2)
    // Through Lenis: the browser's own smooth scroll fought Lenis and stuttered
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 })
    else window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  const intro = (
    <>
      <p className="eyebrow text-primary-light mb-5">Featured in Madinah</p>
      <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] leading-[1.05]">
        Projects open to <span className="text-primary-light">international</span> buyers.
      </h2>
      <p className="mt-6 max-w-md text-white/60 leading-relaxed">Approved developments inside the designated zones, each one checked against the zone rules before we put it in front of you.</p>
    </>
  )

  const introPinned = (
    <>
      <p className="eyebrow text-primary-light mb-5">Featured in Madinah</p>
      <h2 className="text-balance font-display text-step-3 font-medium tracking-[-0.03em] leading-[1.05]">
        Projects open to <span className="text-primary-light">international</span> buyers.
      </h2>
      <p className="mt-5 max-w-sm text-white/60 leading-relaxed [@media(max-height:820px)]:hidden">Approved developments inside the designated zones, each one checked against the zone rules before we put it in front of you.</p>
    </>
  )

  return (
    <section id="projects" ref={sectionRef} className="relative bg-deep text-white khatam-bg lg:h-[400vh]">
      {/* Desktop: sticky still frame */}
      <div className="hidden lg:block sticky top-0 h-screen">
        <div className="mx-auto flex h-full max-w-7xl items-center px-16 pt-28 pb-12 [@media(max-height:820px)]:pt-24 [@media(max-height:820px)]:pb-10">
         <div className="grid h-full max-h-[50rem] w-full grid-cols-12 items-stretch gap-12 xl:gap-16">
          <div className="col-span-5 flex flex-col justify-center xl:col-span-4">
            {introPinned}
            <ol className="mt-10 [@media(max-height:820px)]:mt-8 border-t border-white/10">
              {SLIDES.map((s, i) => (
                <li key={s.label}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={active === i ? 'step' : undefined}
                    className="group flex w-full items-baseline gap-5 border-b border-white/10 py-3.5 [@media(max-height:820px)]:py-2.5 text-left"
                  >
                    <span className={`w-5 font-label text-[12px] tabular-nums transition-colors duration-300 ${active === i ? 'text-primary-light' : 'text-white/50'}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1">
                      <span className={`block font-display text-xl transition-colors duration-300 ${active === i ? 'text-white' : 'text-white/60 group-hover:text-white/85'}`}>{s.label}</span>
                      <span className={`block text-xs transition-colors duration-300 [@media(max-height:820px)]:hidden ${active === i ? 'text-white/70' : 'text-white/50'}`}>{s.sub}</span>
                    </span>
                    <span className={`h-1.5 w-1.5 self-center rounded-full bg-primary-light transition-opacity duration-300 ${active === i ? 'opacity-100' : 'opacity-0'}`} />
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="col-span-7 flex flex-col xl:col-span-8">
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-card border border-white/10 bg-deep">
              {PROJECTS.map((p, i) => (
                <article key={p.name} aria-hidden={active !== i} className={`absolute inset-0 transition-opacity duration-700 ease-out ${active === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
                  <img src={p.image} alt={`Interior representative of ${p.name}`} className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out ${active === i ? 'scale-100' : 'scale-[1.04]'}`} />
                  <div className="absolute inset-0 bg-gradient-to-r from-deep/95 via-deep/55 to-transparent" />
                  <ProjectBody p={p} shown={active === i} />
                </article>
              ))}
              <article aria-hidden={active !== PROJECTS.length} className={`absolute inset-0 transition-opacity duration-700 ease-out ${active === PROJECTS.length ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
                <img src={IMAGES.marble} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-b from-deep/70 to-deep/95" />
                <ZonesBody shown={active === PROJECTS.length} />
              </article>
            </div>
            <p className="mt-5 flex items-center justify-between max-[1359px]:pr-[4.5rem] font-label text-[12px] uppercase tracking-[0.25em] text-white/55">
              <span>Scroll to browse</span>
              <span><span className="text-primary-light">{String(active + 1).padStart(2, '0')}</span> / {String(SLIDES.length).padStart(2, '0')}</span>
            </p>
          </div>
         </div>
        </div>
      </div>

      {/* Mobile and tablet: simple stacked cards */}
      <div className="lg:hidden px-6 section-y sm:px-10">
        {intro}
        <div className="mt-12 space-y-8">
          {PROJECTS.map((p) => (
            <article key={p.name} className="relative overflow-hidden rounded-card border border-white/10">
              <div className="relative h-72 sm:h-96">
                <img src={p.image} alt={`Interior representative of ${p.name}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/30 to-transparent" />
              </div>
              <ProjectBody p={p} />
            </article>
          ))}
          <article className="relative overflow-hidden rounded-card border border-white/10">
            <ZonesBody />
          </article>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   5. Protocol: sticky stacking process
---------------------------------------------------------------- */
function Protocol() {
  const ref = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return
      const cards = gsap.utils.toArray('.protocol-card')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        gsap.to(card.querySelector('.protocol-dim'), {
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top+=120', scrub: true },
          opacity: 1,
          ease: 'none',
        })
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  const steps = [
    {
      n: '01',
      eyebrow: 'Stage one',
      title: 'Get digitally ready',
      text: 'Before anything else you need a Saudi Digital ID, plus access to Absher and Nafath. We show you the route that fits your situation, in the right order.',
      bullets: ['Saudi Digital ID', 'Absher and Nafath access', 'Eligibility confirmed'],
      image: IMAGES.laptop,
    },
    {
      n: '02',
      eyebrow: 'Stages two to four',
      title: 'Apply, choose your zone, plan every cost',
      text: 'Register and apply on the Saudi Properties portal, then choose from the ten Madinah zones. Before you commit, we work out every cost against the current rules.',
      bullets: ['Portal registration and application', 'Zone and project shortlist', 'Full cost plan'],
      image: IMAGES.umbrellas,
    },
    {
      n: '03',
      eyebrow: 'Stages five and six',
      title: 'Reserve, sign and register your title',
      text: 'Reserve your home, sign your contract, then register your title through the official portal. You hear from us at every step until the deed is yours.',
      bullets: ['Reservation', 'Contract', 'Title registration'],
      image: IMAGES.keys,
    },
  ]

  return (
    <section id="process" ref={ref} className="relative bg-background section-y">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="section-head max-w-3xl">
          <p className="eyebrow text-primary-dark mb-5">How buying works</p>
          <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] leading-[1.05] text-ink">
            From first question to <span className="text-primary-dark">title deed.</span>
          </h2>
        </div>
        <div className="relative">
          {steps.map((s, i) => (
            <div key={s.n} className="protocol-card sticky top-24 mb-6 sm:mb-10 last:mb-0 origin-top" style={{ zIndex: i + 1 }}>
              <div className="protocol-dim pointer-events-none absolute inset-0 z-10 rounded-card bg-background/70 opacity-0" />
              <div className="grid overflow-hidden rounded-card border border-divider bg-surface lg:grid-cols-5 lg:min-h-[68vh]">
                <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-12 lg:col-span-3">
                  <div>
                    <div className="flex items-center gap-4">
                      <span className="font-display text-6xl sm:text-7xl font-medium text-primary/75 leading-none" aria-hidden="true">{s.n}</span>
                      <span className="eyebrow text-primary-dark">{s.eyebrow}</span>
                    </div>
                    <h3 className="mt-6 sm:mt-8 font-display text-step-2 sm:text-step-3 font-medium tracking-[-0.025em] text-ink leading-[1.08]">{s.title}</h3>
                    <p className="mt-6 max-w-lg text-muted leading-relaxed sm:text-lg">{s.text}</p>
                  </div>
                  <ul className="mt-8 sm:mt-10 grid gap-3 sm:grid-cols-3">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 rounded-md border border-divider bg-background px-4 py-3 text-sm text-ink/80">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative min-h-[260px] lg:col-span-2">
                  <img src={s.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep/50 to-transparent" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   6. Services grid
---------------------------------------------------------------- */
function ServicesGrid() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return
      gsap.from('.svc-tile', { scrollTrigger: { trigger: ref.current, start: 'top 75%', once: true }, y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section id="services" ref={ref} className="relative overflow-hidden bg-deep section-y text-white">
      <img src={IMAGES.minaretSky} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-[0.12]" />
      <div className="absolute inset-0 bg-gradient-to-b from-deep via-deep/90 to-deep" />
      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="section-head flex flex-col gap-5 lg:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-primary-light mb-5">Our services</p>
            <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] leading-[1.05] max-w-2xl">
              Everything between you and the <span className="text-primary-light">keys.</span>
            </h2>
          </div>
          <a href="#contact" className="btn btn-glass btn-lead w-fit shrink-0">
            Register your interest <ArrowSwap />
          </a>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="svc-tile group relative bg-deep p-6 sm:p-8 lg:p-10 transition-colors duration-500 hover:bg-[#143127]">
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-md border border-primary/30 bg-primary/10 text-primary-light">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-label text-[12px] tabular-nums text-white/50" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-6 sm:mt-8 font-display text-2xl font-medium">{title}</h3>
              <p className="mt-3 text-white/70 leading-relaxed">{text}</p>
              <span className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-primary to-transparent transition-all duration-700 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   7. Trust signals
---------------------------------------------------------------- */
function TrustSignals() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const badges = [
    { icon: Landmark, title: 'UK-based and independent', text: 'Registered in England and Wales. Our team works from London and only handles property in Makkah and Madinah.' },
    { icon: BadgeCheck, title: 'Fact-checked guidance', text: 'Every guide is checked against REGA and law firm briefings. Facts last reviewed July 2026.' },
    { icon: ScrollText, title: 'Official process only', text: 'Every purchase runs through the Saudi Properties portal, exactly as the 2026 ownership law requires.' },
  ]

  return (
    <section ref={ref} className="relative bg-background section-y">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <p className="eyebrow text-primary-dark section-head text-center">Why buyers trust us</p>
        <div className="grid gap-6 lg:grid-cols-3">
          {badges.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className={`rounded-card border border-divider bg-surface p-6 sm:p-8 transition-[opacity,transform] duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl text-ink">{title}</h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-2xl text-center text-xs text-muted leading-relaxed">
          Haramain Properties is an advisory and marketing business, not a law firm, and does not give legal, tax or investment advice. Always confirm current rules and fees on the official Saudi Properties portal.
        </p>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   8. Contact form
---------------------------------------------------------------- */
function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block font-label text-[11.5px] uppercase tracking-[0.2em] text-muted">{label}</span>
      {children}
    </label>
  )
}

const inputCls =
  'w-full rounded-md border border-divider bg-background px-4 py-3.5 text-ink placeholder:text-muted/80 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15'

function ContactForm() {
  const [status, setStatus] = useState('idle')
  const [purposes, setPurposes] = useState(['Family home'])
  const toggle = (p) => setPurposes((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))

  const onSubmit = (e) => {
    e.preventDefault()
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 1200)
  }

  const contacts = [
    { icon: MessageCircle, label: 'Phone and WhatsApp', value: PHONE_DISPLAY, href: WHATSAPP },
    { icon: Mail, label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
    { icon: MapPin, label: 'Office', value: 'London, United Kingdom' },
  ]

  return (
    <section id="contact" className="relative overflow-hidden bg-surface section-y border-t border-divider">
      <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto grid gap-12 sm:gap-14 lg:gap-16 px-6 sm:px-10 lg:grid-cols-12 lg:px-16">
        <div className="min-w-0 lg:col-span-5">
          <p className="eyebrow text-primary-dark mb-5">Book a consultation</p>
          <h2 className="text-balance font-display text-step-3 sm:text-step-4 font-medium tracking-[-0.03em] leading-[1.05] text-ink">
            Begin with a <span className="text-primary-dark">conversation.</span>
          </h2>
          <p className="mt-6 max-w-md text-muted leading-relaxed">Tell us what you are looking for. We will reply, usually on WhatsApp, with an early view on eligibility, suitable zones and current projects.</p>
          <div className="mt-10 space-y-3">
            {contacts.map(({ icon: Icon, label, value, href }) => {
              const Tag = href ? 'a' : 'div'
              return (
                <Tag key={label} {...(href ? { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noreferrer' } : {})} className="group flex items-center gap-4 rounded-md border border-divider bg-background p-4 transition hover:border-primary/50">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-deep text-primary-light"><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-label text-[11.5px] uppercase tracking-[0.2em] text-muted">{label}</span>
                    <span className="block font-medium text-ink [overflow-wrap:anywhere]">{value}</span>
                  </span>
                  {href && <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted transition group-hover:text-primary-dark" />}
                </Tag>
              )
            })}
          </div>
          <p className="mt-8 flex items-start gap-2.5 text-xs text-muted leading-relaxed">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> We only use your details to reply to your enquiry. We never ask for passwords, Absher or Nafath codes.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <div className="rounded-card border border-divider bg-background p-6 max-[359px]:px-4 sm:p-10">
            {status === 'sent' ? (
              <div className="flex min-h-[460px] flex-col items-center justify-center text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent ring-pulse"><CircleCheck className="h-8 w-8" /></span>
                <h3 className="mt-6 font-display text-3xl text-ink">Thanks, we have your enquiry.</h3>
                <p className="mt-3 max-w-sm text-muted">Our London team will message you with next steps, usually on WhatsApp.</p>
                <button onClick={() => setStatus('idle')} className="mt-8 text-sm font-semibold text-primary-dark underline underline-offset-4">Send another enquiry</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name"><input required className={inputCls} placeholder="Your name" autoComplete="name" /></Field>
                  <Field label="Email"><input required type="email" className={inputCls} placeholder="you@example.com" autoComplete="email" /></Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Phone or WhatsApp"><input type="tel" className={inputCls} placeholder="+44 7700 900000" autoComplete="tel" /></Field>
                  <Field label="Country of residence"><input className={inputCls} placeholder="United Kingdom" autoComplete="country-name" /></Field>
                </div>
                <div>
                  <span className="mb-2 block font-label text-[11.5px] uppercase tracking-[0.2em] text-muted">I am buying for</span>
                  <div className="flex flex-wrap gap-2">
                    {['Family home', 'Investment', 'Holiday home', 'Company'].map((p) => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => toggle(p)}
                        aria-pressed={purposes.includes(p)}
                        className={`min-h-11 rounded-full border px-4 py-2 text-sm transition ${purposes.includes(p) ? 'border-accent bg-accent text-white' : 'border-divider bg-surface text-ink/80 hover:border-primary/50'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="Budget">
                  <select className={inputCls} defaultValue="">
                    <option value="" disabled>Choose a budget band</option>
                    <option>Under SAR 1.5m</option>
                    <option>SAR 1.5m to 2.5m</option>
                    <option>SAR 2.5m to 5m</option>
                    <option>Above SAR 5m</option>
                    <option>Not sure yet</option>
                  </select>
                </Field>
                <Field label="Anything else?">
                  <textarea rows={4} className={`${inputCls} resize-none`} placeholder="Zones or projects you are curious about, your timeline, questions on eligibility..." />
                </Field>
                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn btn-smoke btn-lead w-full min-h-[56px] justify-between pl-6 max-[400px]:pl-5 max-[400px]:pr-2.5 max-[400px]:text-[15px] max-[400px]:gap-2 max-[339px]:pl-4 max-[339px]:text-[14px]"
                >
                  {status === 'sending' ? (
                    <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Sending</>
                  ) : (
                    <>Request my consultation <ArrowSwap /></>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------
   9. Footer
---------------------------------------------------------------- */
function Footer() {
  return (
    <footer className="relative overflow-hidden bg-deep text-white khatam-bg">
      <div className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-arabic text-[22vw] leading-none text-white/[0.035]" dir="rtl" aria-hidden="true">
        المدينة المنورة
      </div>
      <div className="relative max-w-7xl mx-auto px-6 pt-20 sm:pt-24 lg:pt-28 pb-10 sm:px-10 lg:px-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-6">
          <div className="sm:col-span-2">
            <Logo light />
            <p className="mt-6 max-w-sm font-display text-2xl font-medium leading-snug text-white/85">Independent property guidance for Makkah and Madinah.</p>
            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/10 px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="font-label text-[11.5px] uppercase tracking-[0.2em] text-white/60">Portal open to foreign applicants</span>
            </div>
          </div>
          <div>
            <p className="eyebrow text-primary-light">Explore</p>
            <ul className="mt-5 space-y-3 text-white/60">
              {NAV_LINKS.slice(0, 4).map((l) => <li key={l.href}><a href={l.href} className="hover:text-white transition-colors">{l.label}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-primary-light">Company</p>
            <ul className="mt-5 space-y-3 text-white/60">
              <li><a href="#contact" className="hover:text-white transition-colors">Book a consultation</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Partner with us</a></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms</Link></li>
            </ul>
          </div>
          <div className="sm:col-span-2">
            <p className="eyebrow text-primary-light">Contact</p>
            <ul className="mt-5 space-y-3 text-white/60">
              <li><a href={`tel:${PHONE_TEL}`} className="flex items-center gap-2 hover:text-white"><Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}</a></li>
              <li><a href={`mailto:${EMAIL}`} className="flex items-center gap-2 hover:text-white"><Mail className="h-3.5 w-3.5 shrink-0" /> {EMAIL}</a></li>
              <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> London, United Kingdom</li>
            </ul>
          </div>
        </div>
        <div className="mt-20 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Haramain Properties. Registered in England & Wales.</p>
          <p className="max-w-xl sm:text-right">Advisory and marketing services only. Not legal, tax or investment advice.</p>
        </div>
      </div>
    </footer>
  )
}

/* ----------------------------------------------------------------
   Floating WhatsApp
---------------------------------------------------------------- */
function FloatingWhatsApp() {
  // Steps aside where WhatsApp is already on screen: the first screen (the hero has its own WhatsApp button,
  // and on phones this one would cover the hero figures) and the contact section and footer (it would sit on
  // the form and the footer links).
  const [overContact, setOverContact] = useState(false)
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const seen = new Set()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target)
        else seen.delete(e.target)
      }
      setOverContact(seen.size > 0)
    }, { rootMargin: '0px 0px -15% 0px' })
    document.querySelectorAll('#contact, footer').forEach((el) => io.observe(el))
    const onScroll = () => setAtTop(window.scrollY < window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  const hidden = overContact || atTop
  return (
    <a
      href={WHATSAPP}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Haramain Properties on WhatsApp"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={`fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full border border-white/15 bg-deep/90 text-primary-light shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_-8px_rgba(16,39,31,0.45)] transition-[background-color,opacity,transform] duration-300 hover:bg-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 ${hidden ? 'pointer-events-none translate-y-3 opacity-0' : 'opacity-100'}`}
    >
      <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
    </a>
  )
}

/* Liquid titles (src/lib/fluidTitles.js): each section title arrives on a soft current the first time it
   scrolls into view. Desktop: moving the pointer across a title stirs it. Touch: a tap sends a ripple.
   Created after first paint, never with reduced motion; nothing runs between effects. */
function useLiquidTitles() {
  const liquid = useRef(null)
  useEffect(() => {
    if (prefersReducedMotion) return
    let io = null
    const offs = []
    const start = () => {
      const lt = createFluidTitles({ small: window.innerWidth < 768 })
      if (!lt) return
      liquid.current = lt
      const titles = [...document.querySelectorAll('main h2')]
      const seen = new WeakSet()
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target)) continue
          seen.add(e.target)
          io.unobserve(e.target)
          lt.reveal(e.target)
        }
      }, { rootMargin: '0px 0px -18% 0px', threshold: 0.6 })
      const fine = window.matchMedia('(pointer: fine)').matches
      for (const h of titles) {
        io.observe(h)
        let px = null
        let py = null
        const move = (e) => {
          if (e.pointerType !== 'mouse') return
          const r = h.getBoundingClientRect()
          const x = e.clientX - r.left
          const y = e.clientY - r.top
          if (px != null && !lt.isBusy(h)) lt.stir(h, x, y, x - px, y - py)
          px = x
          py = y
        }
        const leave = () => { px = py = null }
        const down = (e) => {
          if (e.pointerType === 'mouse' || lt.isBusy(h)) return
          const r = h.getBoundingClientRect()
          lt.ripple(h, e.clientX - r.left, e.clientY - r.top)
        }
        if (fine) h.addEventListener('pointermove', move)
        h.addEventListener('pointerleave', leave)
        h.addEventListener('pointerdown', down)
        offs.push(() => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerleave', leave); h.removeEventListener('pointerdown', down) })
      }
    }
    // after first paint and the fonts (the titles are drawn from the real typeface)
    let idle = 0
    const ric = window.requestIdleCallback || ((f) => setTimeout(f, 300))
    document.fonts.ready.then(() => { idle = ric(start, { timeout: 1500 }) })
    return () => {
      ;(window.cancelIdleCallback || clearTimeout)(idle)
      io?.disconnect()
      offs.forEach((f) => f())
      liquid.current?.destroy()
      liquid.current = null
    }
  }, [])
  return liquid
}

export default function App() {
  const liquid = useLiquidTitles()
  // Smooth scroll (Lenis), prioritised in the GSAP ticker so the film reads the same scroll position it draws with.
  // Each wheel notch becomes a glide instead of a 100px jump, so the film plays frame by frame instead of skipping.
  useEffect(() => {
    if (prefersReducedMotion) return
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.85 })
    lenis.on('scroll', ScrollTrigger.update)
    window.__lenis = lenis
    const raf = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(raf, false, true)
    gsap.ticker.lagSmoothing(0)
    // Sections off screen are marked data-idle: their CSS animations pause (index.css) and their timers skip.
    // Nine looping animations below the film otherwise restyled the page every frame while the film played.
    const idleIo = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute('data-idle', !e.isIntersecting)
    }, { rootMargin: '25% 0px' })
    document.querySelectorAll('main > section:not(#home), main > div, footer').forEach((el) => idleIo.observe(el))
    // In-page links. Short hops glide (eased, length scaled to distance). Long jumps pass under a brief veil:
    // fade in, move instantly, fade out. A long glide used to drag the page past the whole film and several
    // sections in 1.6 s, firing every animation on the way, which is what made those jumps feel rough.
    const veil = document.getElementById('nav-veil')
    const veilLabel = veil?.querySelector('[data-veil-label]')
    const easeInOutQuart = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)
    let busy = false
    // Resolves once the page renders smoothly again: 10 frames in a row under 22 ms (min 200 ms, max 1.8 s).
    // The first paint of a far-away section costs a burst of one-time image and GPU work; lifting the veil
    // on a fixed timer let that burst stutter the fade-out.
    const settled = () => new Promise((resolve) => {
      const start = performance.now(); let last = start; let calm = 0
      const step = (t) => {
        calm = t - last < 22 ? calm + 1 : 0
        last = t
        if ((calm >= 10 && t - start > 200) || t - start > 1800) resolve()
        else requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      const href = a?.getAttribute('href')
      if (!href || href.length < 2) return
      const target = document.querySelector(href)
      if (!target) return
      e.preventDefault()
      if (busy) return
      const dest = target.getBoundingClientRect().top + window.scrollY
      const distance = Math.abs(dest - window.scrollY)
      const vh = window.innerHeight
      if (!veil || distance <= vh * 1.6) {
        lenis.scrollTo(dest, { duration: Math.min(1.4, 0.8 + (0.35 * distance) / vh), easing: easeInOutQuart })
        return
      }
      busy = true
      if (veilLabel) veilLabel.textContent = a.dataset.label || a.textContent.trim()
      // the destination's name arrives on a liquid current (useLiquidTitles), once the veil is up
      if (veilLabel) gsap.delayedCall(0.14, () => liquid.current?.reveal(veilLabel))
      const tl = gsap.timeline({ onComplete: () => { busy = false } })
      tl
        // The veil is always present (transparent, click-through) so fading it in costs nothing to set up
        .set(veil, { pointerEvents: 'auto' })
        .set(veilLabel, { y: 14, opacity: 0 })
        .to(veil, { opacity: 1, duration: 0.38, ease: 'power2.in' })
        .to(veilLabel, { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' }, 0.12)
        .add(() => {
          lenis.scrollTo(dest, { immediate: true, force: true })
          ScrollTrigger.update()
          tl.pause()
          settled().then(() => tl.resume())
        })
        .to(veilLabel, { y: -10, opacity: 0, duration: 0.3, ease: 'power2.in' })
        .to(veil, { opacity: 0, duration: 0.6, ease: 'power2.out' }, '<0.1')
        .set(veil, { pointerEvents: 'none' })
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      idleIo.disconnect()
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [liquid])

  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 200)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="relative">
      <div className="noise-overlay" />
      <ScrollProgress />
      <Navbar />
      <main>
        {prefersReducedMotion ? (
          <>
            <Hero />
            <Manifesto />
          </>
        ) : (
          <OpeningFilmSwitch />
        )}
        <Features />
        <Pillars />
        <WhyNow />
        <Projects />
        <Protocol />
        <ServicesGrid />
        <TrustSignals />
        <ContactForm />
      </main>
      <Footer />
      <FloatingWhatsApp />
      {/* Veil for long in-page jumps (see App): composited opacity only */}
      <div id="nav-veil" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] grid place-items-center bg-deep opacity-0 will-change-[opacity]">
        <p data-veil-label className="font-display text-step-2 sm:text-step-3 font-medium tracking-[-0.02em] text-white/90" />
      </div>
    </div>
  )
}
