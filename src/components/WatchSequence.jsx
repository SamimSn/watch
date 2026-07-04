import { useEffect, useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from 'framer-motion'
import { useFrameSequence } from '../hooks/useFrameSequence'

const TOTAL = 240

/* Place the frame on the canvas.
   - Wide screens: cover (fills the viewport, cinematic).
   - Narrow screens: fit to width and sit the watch in the upper area, leaving a
     clean band below for copy. The page background matches the studio frame
     background exactly, so the letterbox is invisible. */
function drawFrame(ctx, img, cw, ch) {
  if (!img || !img.width) return
  const ir = img.width / img.height
  let dw, dh, dx, dy
  if (cw < 768) {
    dw = cw
    dh = cw / ir
    dx = 0
    dy = ch * 0.4 - dh / 2
    ctx.drawImage(img, dx, dy, dw, dh)
    // Feather the strip's top & bottom edges into the matching page background
    // so the letterbox is seamless.
    const FADE = 48
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    let g = ctx.createLinearGradient(0, dy - 1, 0, dy + FADE)
    g.addColorStop(0, 'rgba(0,0,0,1)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, dy - 1, cw, FADE + 1)
    const by = dy + dh
    g = ctx.createLinearGradient(0, by - FADE, 0, by + 1)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,1)')
    ctx.fillStyle = g
    ctx.fillRect(0, by - FADE, cw, FADE + 1)
    ctx.restore()
    return
  }
  const cr = cw / ch
  if (ir > cr) {
    dh = ch
    dw = ch * ir
  } else {
    dw = cw
    dh = cw / ir
  }
  // Pull back from a tight cover so the watch isn't cropped/oversized. The page
  // background matches the studio frame, so the small inset stays seamless.
  const ZOOM = 0.86
  dw *= ZOOM
  dh *= ZOOM
  dx = (cw - dw) / 2
  dy = (ch - dh) / 2
  ctx.drawImage(img, dx, dy, dw, dh)
}

/* A timed content overlay that fades + drifts in and out across scroll. */
function Act({ scroll, enter, exit, y = 36, children, className = '' }) {
  const [a, b] = enter
  const [c, d] = exit
  const opacity = useTransform(scroll, [a, b, c, d], [0, 1, 1, 0])
  const translateY = useTransform(scroll, [a, b, c, d], [y, 0, 0, -y])
  return (
    <motion.div
      style={{ opacity, y: translateY }}
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {children}
    </motion.div>
  )
}

/* Annotation chip that points to a spot on the exploded watch. */
function Annotation({ scroll, at, x, y, align = 'left', label, value }) {
  const opacity = useTransform(scroll, [at - 0.05, at, 0.82, 0.85], [0, 1, 1, 0])
  const scale = useTransform(scroll, [at - 0.05, at], [0.85, 1])
  return (
    <motion.div
      style={{ opacity, scale, left: `${x}%`, top: `${y}%` }}
      className={`absolute hidden md:block ${align === 'right' ? '-translate-x-full text-right' : ''}`}
    >
      <div className={`flex items-center gap-2 ${align === 'right' ? 'flex-row-reverse' : ''}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-[--color-gold] shadow-[0_0_0_4px_rgba(154,123,65,0.18)]" />
        <span className="h-px w-10 bg-gradient-to-r from-[--color-gold] to-transparent" />
      </div>
      <div className="mt-1.5 drop-shadow-[0_1px_12px_rgba(233,233,236,0.95)]">
        <div className="eyebrow !tracking-[0.3em] !text-[0.58rem]">{label}</div>
        <div className="font-serif text-2xl font-medium leading-tight text-ink">{value}</div>
      </div>
    </motion.div>
  )
}

export default function WatchSequence({ onReady }) {
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const { imagesRef, progress, ready } = useFrameSequence({
    total: TOTAL,
    path: '/frames',
  })

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  // Hold on frame 0 during the hero, race through, hold on the last frame at the end.
  const frame = useTransform(scrollYProgress, [0.05, 0.95], [0, TOTAL - 1], {
    clamp: true,
  })

  const lastDrawn = useRef(-1)
  const rafRef = useRef(0)

  const render = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const idx = Math.min(TOTAL - 1, Math.max(0, Math.round(frame.get())))
    const imgs = imagesRef.current
    let img = imgs[idx]
    // Fallback to nearest loaded frame while others stream in.
    if (!img) {
      for (let d = 1; d < TOTAL; d++) {
        if (imgs[idx - d]) { img = imgs[idx - d]; break }
        if (imgs[idx + d]) { img = imgs[idx + d]; break }
      }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cw = canvas.clientWidth
    const ch = canvas.clientHeight
    if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
      canvas.width = cw * dpr
      canvas.height = ch * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, cw, ch)
    drawFrame(ctx, img, cw, ch)
    lastDrawn.current = idx
  }

  const scheduleRender = () => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      render()
    })
  }

  useMotionValueEvent(frame, 'change', scheduleRender)

  // First paint + resize handling
  useEffect(() => {
    if (ready) {
      onReady?.()
      render()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  useEffect(() => {
    const onResize = () => scheduleRender()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // HUD chapter progress
  const chapters = ['Origin', 'Form', 'Anatomy', 'Union']
  const chapterIndex = useTransform(scrollYProgress, (v) => {
    if (v < 0.16) return 0
    if (v < 0.5) return 1
    if (v < 0.84) return 2
    return 3
  })

  return (
    <section ref={containerRef} className="relative h-[600vh]">
      {/* Sticky cinematic stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* film grain (all screens) */}
        <div className="grain pointer-events-none absolute inset-0" />
        {/* cinematic vignette — only on wide screens where the frame is full-bleed;
            on mobile the frame is a strip, so a vignette would reveal its edges */}
        <div className="pointer-events-none absolute inset-0 hidden md:block" style={{
          background:
            'radial-gradient(120% 100% at 50% 42%, transparent 55%, rgba(60,58,66,0.20) 100%)',
        }} />

        {/* ===================== ACT: ORIGIN (hero) ===================== */}
        <Act scroll={scrollYProgress} enter={[-0.02, -0.01]} exit={[0.06, 0.1]}>
          <div className="relative flex h-full items-end px-6 pb-[7vh] md:items-center md:px-[6vw] md:pb-0">
            {/* giant heritage year, floating behind the watch */}
            <div className="pointer-events-none absolute left-1/2 top-[42%] hidden -translate-x-1/2 -translate-y-1/2 select-none md:block">
              <span className="display block text-center text-[20vw] leading-none text-white/40 mix-blend-soft-light">
                1853
              </span>
            </div>

            {/* left-aligned hero column, clear of the centred watch */}
            <div className="act-copy relative w-full max-w-[36rem] text-center md:text-left">
              <motion.p
                className="eyebrow mb-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1 }}
              >
                Maison Chronos · Genève
              </motion.p>
              <motion.h1
                className="display text-ink"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="block text-[19vw] leading-[0.86] md:text-[8vw]">The</span>
                <span className="block text-[19vw] leading-[0.86] md:text-[8vw]">
                  PR<span className="gold-text">100</span>
                </span>
              </motion.h1>
              <motion.p
                className="mx-auto mt-7 max-w-sm text-balance text-sm leading-relaxed text-ink-soft md:mx-0 md:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 1 }}
              >
                A dress watch reduced to its essence — then rebuilt, part by part,
                before your eyes.
              </motion.p>
              <motion.div
                className="pointer-events-auto mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4 md:justify-start"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 1 }}
              >
                <a href="#collection" className="btn-gold justify-center">
                  Reserve — $1,850
                </a>
                <a href="#movement" className="btn-ghost justify-center">The movement</a>
              </motion.div>
            </div>

            <motion.div
              className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1, duration: 1 }}
            >
              <span className="eyebrow !text-[0.55rem] text-ink-faint">Scroll to reveal</span>
              <span className="relative block h-10 w-px overflow-hidden bg-black/15">
                <motion.span
                  className="absolute left-0 top-0 h-3.5 w-full bg-[--color-gold]"
                  animate={{ y: [-14, 40] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                />
              </span>
            </motion.div>
          </div>
        </Act>

        {/* ===================== ACT: FORM (rotation) ===================== */}
        <Act scroll={scrollYProgress} enter={[0.17, 0.23]} exit={[0.34, 0.4]}>
          <div className="flex h-full items-end justify-center pb-[7vh] md:items-center md:justify-start md:pb-0">
            <div className="act-copy mx-6 max-w-sm text-center md:ml-[10vw] md:mr-0 md:text-left">
              <p className="eyebrow mb-4">01 — Form</p>
              <h2 className="display text-5xl text-ink md:text-7xl">
                Every angle,<br />considered.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft md:text-base">
                A 39&nbsp;mm brushed-and-polished case turns in the light. Domed
                sapphire, a slim 8.9&nbsp;mm profile, and lugs shaped by hand to
                sit flush against the wrist.
              </p>
            </div>
          </div>
        </Act>

        {/* ===================== ACT: FORM detail (profile) ===================== */}
        <Act scroll={scrollYProgress} enter={[0.44, 0.5]} exit={[0.55, 0.6]}>
          <div className="flex h-full items-end justify-center pb-[12vh]">
            <div className="act-copy mx-6 max-w-lg text-center">
              <p className="eyebrow mb-4">The Strap</p>
              <h2 className="display text-4xl text-ink md:text-6xl">
                Louisiana alligator, hand-stitched.
              </h2>
            </div>
          </div>
        </Act>

        {/* ===================== ACT: ANATOMY (explosion) ===================== */}
        <Act scroll={scrollYProgress} enter={[0.57, 0.62]} exit={[0.7, 0.73]}>
          <div className="act-copy mx-auto flex h-full max-w-xl flex-col items-center justify-end pb-[7vh] text-center drop-shadow-[0_2px_18px_rgba(233,233,236,0.7)] md:justify-start md:pb-0 md:pt-[12vh]">
            <p className="eyebrow mb-4">02 — Anatomy</p>
            <h2 className="display text-6xl leading-none md:text-8xl">
              <span className="gold-text">187 components.</span>
            </h2>
            <p className="display mt-2 text-3xl text-ink md:text-5xl">
              One obsession.
            </p>
          </div>
        </Act>

        {/* floating annotations over the exploded movement (peak explosion) */}
        <Annotation scroll={scrollYProgress} at={0.74} x={40} y={24} align="right"
          label="Regulator" value="Anti-magnetic hairspring" />
        <Annotation scroll={scrollYProgress} at={0.75} x={58} y={28}
          label="Calibre C-100" value="In-house automatic" />
        <Annotation scroll={scrollYProgress} at={0.76} x={62} y={64}
          label="Complication" value="Instant-change date" />
        <Annotation scroll={scrollYProgress} at={0.77} x={34} y={70} align="right"
          label="Bearings" value="21 rubies" />

        {/* ===================== ACT: UNION (reassemble) ===================== */}
        <Act scroll={scrollYProgress} enter={[0.86, 0.9]} exit={[0.96, 0.99]}>
          <div className="flex h-full items-end justify-center pb-[7vh] md:items-center md:justify-end md:pb-0">
            <div className="act-copy mx-6 max-w-sm text-center md:mr-[10vw] md:ml-0 md:text-right">
              <p className="eyebrow mb-4">03 — Union</p>
              <h2 className="display text-5xl text-ink md:text-7xl">
                Precision is<br />a discipline.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-ink-soft md:text-base">
                Reassembled by a single watchmaker, then held to a tolerance of
                ±4 seconds a day. Each PR100 is signed on the movement bridge.
              </p>
            </div>
          </div>
        </Act>

        {/* right-side chapter HUD */}
        <div className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col gap-4 md:flex">
          {chapters.map((c, i) => (
            <ChapterDot key={c} label={c} index={i} active={chapterIndex} />
          ))}
        </div>

        {/* progress rail */}
        <motion.div
          className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[--color-gold] to-[--color-gold-bright]"
          style={{ width: useTransform(scrollYProgress, [0, 1], ['0%', '100%']) }}
        />
      </div>

      {/* loading overlay lives outside sticky so it can cover initial view */}
      {!ready && <SequenceLoader progress={progress} />}
    </section>
  )
}

function ChapterDot({ label, index, active }) {
  const opacity = useTransform(active, (v) => (v === index ? 1 : 0.4))
  const dotScale = useTransform(active, (v) => (v === index ? 1 : 0.6))
  return (
    <motion.div style={{ opacity }} className="flex items-center justify-end gap-2">
      <span className="eyebrow !text-[0.55rem] text-ink">{label}</span>
      <motion.span
        style={{ scale: dotScale }}
        className="block h-1.5 w-1.5 rounded-full bg-[--color-gold]"
      />
    </motion.div>
  )
}

function SequenceLoader({ progress }) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[--bg-studio]">
      <p className="eyebrow mb-8">Maison Chronos</p>
      <div className="font-serif text-6xl text-ink md:text-7xl">
        {Math.round(progress * 100)}
        <span className="text-2xl align-top text-ink-faint">%</span>
      </div>
      <div className="mt-8 h-px w-56 overflow-hidden bg-black/10">
        <motion.div
          className="h-full bg-[--color-gold]"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="mt-6 text-xs tracking-[0.3em] text-ink-faint uppercase">
        Preparing 240 frames
      </p>
    </div>
  )
}
