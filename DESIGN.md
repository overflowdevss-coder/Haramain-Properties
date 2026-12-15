# DESIGN.md · Haramain Properties (Madinah landing)

Source of truth for the visual system. If the code drifts from this file, this file wins.

## Discovery

- **Artifact:** marketing landing page, single primary action: book a consultation (WhatsApp as the secondary route).
- **Audience:** Muslims living abroad (UK-first) considering a home or investment in Madinah's designated zones.
- **Positioning:** luxury-minimal advisory, independent, UK-based.
- **Adjectives:** reverent, calm, precise, grounded.
- **Aesthetic essence:** quiet, rooted, exact.

## Colour system (committed 2026-12-13)

Direction: **Green dome & Uhud.** The brand colour is the green of the Prophet's Mosque dome, set on cool marble white. The accent is the rust-red granite of Mount Uhud, which replaced the earlier brass/gold accent the client found cliché. No metallics, no cream.

Distribution: 60% marble neutrals, 30% dome green (dark sections, ink), 10% Uhud rust (primary CTAs, emphasis words, markers).

| Role | Token | Hex | Notes |
| --- | --- | --- | --- |
| bg | `background` | `#F2F3F1` | cool marble, slight green tint |
| surface | `surface` | `#FBFBFA` | cards and raised panels |
| fg | `ink` | `#0E1C17` | night-green ink, never pure black |
| muted | `muted` | `#5F6762` | secondary text; 5.2:1 on `background`, 4.7:1 on the darkest marble (was `#6F7772`, 4.1–4.45:1, under AA) |
| border | `divider` | `#DDE1DD` | hairlines |
| brand dark | `deep` | `#10271F` | dark sections (hero overlay, projects, services, footer) |
| brand | `accent` | `#1D5B48` | dome green: checks, selected chips, booked state |
| brand dark-2 | `accent-dark` | `#123B2F` | |
| CTA accent | `primary` | `#AD5838` | Uhud rust; white text on it is 4.97:1 (AA) |
| accent text on light | `primary-dark` | `#93472C` | 5.9:1 on `background` |
| accent on dark | `primary-light` | `#E3A285` | 7.3:1 on `deep` |

The pin-map card uses a marble ramp: `#F8F9F7` → `#EEF1ED` → `#E4E9E4`.

## Rules

- Primary buttons: `bg-primary` with white text. Dark buttons: `bg-deep` with white text.
- No gradient text. Emphasis words use solid `primary-dark` on light and `primary-light` on dark.
- No decorative glows, and no pulsing on content that is not live.

## Typography (committed 2026-12-13)

- Display and labels: **Cabinet Grotesk** 500 (Fontshare), tight tracking on headlines.
- Body and buttons: **Sentient** 400 (Fontshare), 17px, line-height 1.65. Buttons use it too, so they read lighter and calmer than a bold sans.
- Arabic: Amiri.
- Scale: perfect fourth (1.333) from 17px, tokens `text-step-1` to `text-step-6`.
- Emphasis comes from colour, never an italic serif flourish.
- Fontshare serves the wrong family when one URL asks for two, so each family loads from its own link.

## Components

- **Radius:** 6px for inputs, 14px (`rounded-card`) for surfaces, full pill for buttons and tags. Previously 6px buttons and 14px (`rounded-card`) for every surface. Pills stay only for tags.
- **Elevation:** defined edge. Cards use a 1px border and no drop shadow; hover darkens the border.
- **Buttons: clean glass.** Pill, hairline edge, lit top rim, 14px backdrop blur, Sentient 400. Variants: `btn-glass` (dark sections and photos), `btn-ink` (light sections), `btn-smoke` (form submit). Lead buttons (`btn-lead`) carry the only accent: a soft-rust disc behind the arrow. No solid rust fills. Hover: the glass brightens, one sheen passes across, the arrow swaps. Focus: 3px box-shadow ring.
- **Glass is the button language**, chosen by the client. Glass stays off cards and sections.
- **Scroll stability rule:** nothing with a visible edge may move continuously with the scroll. Sliding bordered cards shimmer at Windows display scaling (125%, 150%) whatever the CSS rounding, because a whole CSS pixel is a fractional device pixel. Scroll may only pick a state; changes are short crossfades inside stationary frames.

## Signature moves

- Falling pins on the zone map.
- A soft rust lamp that follows the cursor across the hero (desktop pointers only, off under reduced motion). The skill lists spotlight glows as a tell; it stays because the client asked for it.

## Spacing rhythm

- Sections: `.section-y` = 88 / 112 / 144 px top and bottom (phone / tablet / desktop). The statement section uses `.section-y-lg` (104 / 136 / 176).
- Heading block to content: `.section-head` = 44 / 56 / 64 px. Eyebrow to headline 20 px; headline to intro 24 px.
- Gutters: 24 / 40 / 64 px, every section on the same `max-w-7xl` grid.
- Cards: 24 px padding on phones, 32 px from tablet up (process cards 40 / 48, service tiles 40 on desktop).
- Headlines use `text-balance` so no word sits alone on a line.
- Text contrast: every text colour passes WCAG AA (4.5:1, or 3:1 at 24px and up). On dark sections secondary text is `white/50` at the lowest (5:1 on `deep`); nothing smaller than 12px. Text over the film (hero figures, "Illustrative") carries a soft dark text-shadow.
- Floating WhatsApp button: 48px on phones, 56px from `sm`. Hidden on the first screen (the hero has its own WhatsApp button) and while the contact section or footer is on screen.
- Audit: `node scripts/qa-spacing.mjs` prints every section's padding, gaps and gutter at 375 / 768 / 1440.

## Opening film

- One scroll-scrubbed dolly, 2K (175 JPEG frames: `public/film/hd` 2560px for retina, `public/film/md` 1920px for the rest, phones get one HD photo and its pencil drawing in `public/film/phone`; sources in `film/`): from deep inside a Madinah apartment, through the room, to the open doors overlooking the Masjid an-Nabawi. It stops at the threshold; flying out made distant hotels smear. Scrolling up plays it backwards. No audio anywhere.
- Hero copy sits on the apartment's calm wall; "Why this moment" appears over the final view, left column on desktop and top on phones, never over the dome.
- Rule: nothing static may fade, morph or appear. Every shot is checked frame by frame; both ends of a shot must show the same buildings (shot 2's end frame is a crop of its start frame for exactly this reason).
- Smoothness: frames decode with plain `createImageBitmap(blob)`; a resize option there stalls rendering ~100 ms, so sizing is done ahead of time per frame set.
- Scroll: Lenis smooth scroll, prioritised in the GSAP ticker, film timeline on `scrub: true` (no double smoothing). Wheel notches glide instead of skipping frames.
- Frames are JPEG (q5, same sharpness as the old WebP), because a 2560px JPEG decodes about twice as fast. With WebP, half the draws on a retina screen (and almost all when scrolling up) showed a frame that wasn't decoded yet, then jumped 4–5 frames to catch up. Now 0 stale draws.
- Decode window is about 19 frames, 4 decodes in parallel (6 started stealing CPU from drawing). The canvas never renders above the frames' own resolution. Retina and very large screens get 2560px frames (`hd`), other wide screens 1920px (`md`).
- Portrait phones (screens showing at most 34% of the frame's width) get no film: one HD photo, the film's first frame (doors and Masjid) cut to the upright slice x 45%..88% and enlarged to 1570x2048, plus a coloured-pencil drawing derived from that same photo (`npm run film:phone`, `scripts/make-phone-stills.py`, the recipe of the invest-haramain-partners film). As the reader scrolls, a small shader (`src/lib/sketchReveal.js`) washes the colour in from the Green Dome outward with soft noisy edges while the view pushes gently toward the dome; it eases toward the scroll position so a flick still reads as a smooth wash. Nothing is decoded while scrolling: two textures, one cheap draw per scroll step. The drawing shows as a plain image until the shader is ready, and stays if WebGL is missing. Hero and manifesto overlays run from `index.css` (`.opening-still`) on the compositor where CSS scroll-driven animations exist, else from the GSAP timeline. Section is 300vh on phones. Turning the phone sideways rebuilds the section with the film. `?film=still` forces the phone opening anywhere.
- Touch screens that get frames (tablets) ease the film toward the scroll position (`scrub: 0.35`) and cap it at 1.5 frames per screen refresh, so a flick or a hiccup glides instead of leaping. Wheel scrolling follows exactly (`scrub: true`), since Lenis already smooths it.
- Camera aim and frame-set choice read the film's own box (100svh), never `window.innerHeight`: that grows when a phone's address bar slides away on the first scroll, and used to nudge the camera sideways. The poster is aimed at the same spot as frame 1, so the hand-over from poster to film doesn't shift the picture.
- Sections off screen get `data-idle` (App): their looping CSS animations pause and their timers (`useLiveInterval`) skip, so nothing below the film restyles the page while it plays.
- Phone test: `BASE=http://localhost:4174 node scripts/qa-touch.mjs` (emulated phones, 4x CPU throttle): checks only the phone photo and drawing load, page frame times during flicks, screenshots.

## Liquid titles

- Section titles (`main h2`) arrive on a soft liquid current the first time they scroll into view, then settle into the crisp HTML text in under a second. Desktop: moving the pointer across a title stirs it. Touch: a tap sends a ripple. The section-jump veil's destination name arrives the same way.
- One shared WebGL layer (`src/lib/fluidTitles.js`, solver `src/lib/fluid.js`, MIT, Pavel Dobryakov) lends itself to one title at a time: it draws the title's words where the browser laid them out, bends them with the current, and steps away when still. Nothing runs between effects; created after first paint; never with reduced motion; without WebGL the titles simply stay as they are. The HTML title stays in place throughout (`.fluid-live` hides only its paint).
- Strength is deliberately quiet: offsets up to 10 px, a wide current (no torn letters), a faint brass light where it runs strongest. Tune in `fluidTitles.js` (flow scale in the shader, `gain` for the arrival sweep).
- `npm run qa:film` drives real mouse-wheel scrolling through Lenis and reports stale draws and frame jumps from `window.__film`; `?dec=N` overrides the decode concurrency for A/B tests. Measure on a quiet machine: Defender scanning new frame files skews every number.
- Anything that fades over the film is its own GPU layer (`will-change`), and nothing fading carries a large blurred text-shadow. The navbar's background fades by opacity alone.
- Measured with `npm run qa:perf` and `npm run qa:reverse` (headless Chrome; dev server on :5173).
- Over the canvas: no backdrop-filter (`.btn-film`), no blend modes (`.hero-glow.on-film`). Reduced motion falls back to the static hero and manifesto.
- Marked "Illustrative". Built with gpt_image_2_6 stills and MiniMax at 2K.

## Changelog

- Spacing pass: one section rhythm, one heading gap, aligned containers, balanced headlines; "Where to start" removed.

- Last 5%: frames to JPEG, decode concurrency tuned; stale frames 0 in both directions.

- Smoothness pass: Lenis, blur removed from everything over the film, smaller decode window, layered fades; reverse playback measured clean.

- Film re-shot at 2K: starts deeper in the apartment, ends on the view from the doors; decode stall removed.

- Opening replaced by the scroll film (apartment → courtyard → Green Dome); manifesto moved over the final view.

- 2026-12-13: Copy pass (humanizer). Voice: calm, precise London advisory. Slogans and inflated phrases replaced with plain statements; all facts, figures, names and contact details unchanged. Hero and services headlines kept as "Your home in Madinah, made clear." and "Everything between you and the keys." at the client's request.

- 2026-12-13: Projects redesigned from a sideways scroll strip into a sticky still frame with a clickable index (Al Alyaa, Majdiah Residences, Majdiah Villas, All ten zones). Scroll steps through them with crossfades; the frame never moves. This removes the edge shimmer for good.

- 2026-12-13: Projects strip jitter fixed: pinned section, card sizes and photo parallax all snapped to whole pixels.

- 2026-12-13: Buttons rebuilt as clean glass; rust is now only the arrow disc. Card flicker fixed at root (no scroll-time scaling, whole-pixel strip movement, removed mask hack).

- 2026-12-13: Type changed to Cabinet Grotesk + Sentient. New button system with a rising-fill hover. Cards cut to one radius with border-only elevation. Fixed scroll flicker on card edges. Hero cursor light restored at the client's request.

- 2026-12-13: Replaced brass/cream palette with Green dome & Uhud. Removed gradient text, the hero cursor glow, and two decorative pulses.

## In-page navigation (nav links, footer links)
- Short hops (under 1.6 screens) glide through Lenis with an ease-in-out-quart, 0.8–1.4 s scaled to distance.
- Long jumps pass under a veil: a full-screen deep-green layer fades in (0.38 s) with the section name, the page moves instantly underneath, and the veil lifts (0.6 s) only once rendering is smooth again (10 calm frames, capped at 1.8 s). A long glide used to drag the page past the whole film in 1.6 s, decoding film frames and firing every section's animations on the way; that was the stutter, worst on Projects.
- The veil (`#nav-veil`) is always mounted, transparent and click-through, and animates opacity only.
- The film player pauses (no decoding, no drawing) while the film is more than a screen away, and frees its decoded frames.
- Projects: its side list scrolls through Lenis (not the browser's smooth scroll, which fought Lenis) and its photos are decoded in the background after load.
- QA: `mkdir .qa; node scripts/qa-nav-rec.mjs .qa <sectionId> 0 1440x900x1` records one transition and splits slow frames into visible vs hidden under the veil.

### Changelog
- 2026-12-13: veil transition for long in-page jumps, distance-scaled glide for short ones, film pauses off screen, Projects side list via Lenis, project photos pre-decoded.

## Why now (video)

- A 22.5 s silent film after the key-numbers band (`#why-now`): one numeral holds the centre and keeps becoming the next fact (2000 to 2026, 8.5M then 18M international Umrah pilgrims, the 30M target for 2030, 47,000 hotel rooms east of the Prophet's Mosque), each sourced on screen, ending on the Green Dome with "Check your eligibility". No music, no sound.
- Sources (linked under the video): Saudi Gazette full text of the Law of Real Estate Ownership by Non-Saudis; White & Case on Royal Decree M/14; Pilgrim Experience Program (2019 baseline, 2030 target); Vision 2030 Annual Report 2025; Rua Al Madinah launch (The National, Aug 2022).
- Built with the cinetic skill (Remotion) in `../haramain-why-now-film` (`src/films/main/Film.tsx`; `node scripts/frames.mjs render --final --muted --out out/main.mp4`). Web files in `public/video`: 1080p 3.1 MB, 720p 1.3 MB, poster. Nothing loads until it is 60% on screen; it pauses off screen; on touch screens it starts only once scrolling stops on it.

