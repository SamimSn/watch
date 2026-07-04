import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Reveal from './Reveal'

/* ------------------------------------------------------------------ */
/* Stats band — the transition out of the cinematic into the document */
/* ------------------------------------------------------------------ */
const STATS = [
  { n: '187', l: 'Components' },
  { n: '21', l: 'Ruby jewels' },
  { n: '±4s', l: 'Per day' },
  { n: '80h', l: 'Power reserve' },
]

export function StatsBand() {
  return (
    <section className="relative z-10 border-y border-[--color-line] bg-[rgba(244,243,241,0.6)] backdrop-blur-sm">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 md:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal
            key={s.l}
            delay={i * 0.08}
            className={`flex flex-col items-center gap-1 px-6 py-12 text-center ${
              i !== STATS.length - 1 ? 'md:border-r border-[--color-line]' : ''
            } ${i < 2 ? 'border-b border-[--color-line] md:border-b-0' : ''} ${
              i % 2 === 0 ? 'border-r border-[--color-line] md:border-r' : ''
            }`}
          >
            <span className="font-serif text-6xl leading-none text-ink md:text-7xl">
              {s.n}
            </span>
            <span className="eyebrow mt-3 !text-[0.6rem] text-ink-faint">{s.l}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Anatomy — bento grid                                                */
/* ------------------------------------------------------------------ */
export function Anatomy() {
  return (
    <section id="anatomy" className="relative z-10 mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <Reveal className="mx-auto mb-16 max-w-2xl text-center">
        <p className="eyebrow mb-5">The Anatomy</p>
        <h2 className="display text-5xl text-ink md:text-7xl">
          Beauty is what<br />you don't see.
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-ink-soft md:text-base">
          Beneath a deceptively simple dial lies an architecture refined over
          a decade — every bridge chamfered, every wheel poised.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2">
        {/* big feature — exploded frame */}
        <BentoCard className="md:col-span-2 md:row-span-2" image="/frames/0170.webp">
          <p className="eyebrow mb-3 !text-white/70">Calibre C-100</p>
          <h3 className="font-serif text-4xl text-white md:text-5xl">
            A movement built to be witnessed.
          </h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">
            Automatic winding, 28,800 vibrations per hour, and an exhibition
            geometry that turns mechanics into motion you can feel.
          </p>
        </BentoCard>

        <BentoCard tint="light">
          <div>
            <p className="eyebrow mb-3">Sapphire</p>
            <h3 className="font-serif text-3xl text-ink">
              Double-domed, anti-reflective crystal.
            </h3>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-ink-soft">
            9H hardness. Effectively unscratchable, optically invisible.
          </p>
        </BentoCard>

        <BentoCard tint="gold">
          <div>
            <p className="eyebrow mb-3 !text-[#3a2f18]">Finish</p>
            <h3 className="font-serif text-3xl text-[#2a2210]">
              Côtes de Genève, applied by hand.
            </h3>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-[#4a3c1f]">
            Twelve hours of hand-finishing on surfaces the wearer rarely sees.
          </p>
        </BentoCard>
      </div>
    </section>
  )
}

function BentoCard({ children, className = '', image, tint = 'dark' }) {
  const bg =
    tint === 'light'
      ? 'bg-[--color-porcelain] border border-[--color-line]'
      : tint === 'gold'
      ? 'border border-[#d8bd7e]'
      : 'bg-[#1a1920]'
  const goldStyle =
    tint === 'gold'
      ? { background: 'linear-gradient(150deg,#e6cf97,#d1ac63 60%,#c49f57)' }
      : undefined
  return (
    <Reveal className={className}>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        style={goldStyle}
        className={`group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden rounded-xl p-7 md:p-9 ${bg}`}
      >
        {image && (
          <>
            <img
              src={image}
              alt=""
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-90 transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
          </>
        )}
        <div className="relative flex h-full flex-col justify-end">{children}</div>
      </motion.div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* Movement — parallax split                                           */
/* ------------------------------------------------------------------ */
export function Movement() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const imgY = useTransform(scrollYProgress, [0, 1], ['12%', '-12%'])

  return (
    <section id="movement" ref={ref} className="relative z-10 overflow-hidden bg-[#16151a] text-white">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 py-28 md:grid-cols-2 md:px-10 md:py-44">
        <motion.div style={{ y }}>
          <p className="eyebrow mb-5">The Movement</p>
          <h2 className="display text-5xl md:text-7xl">
            Time you can<br /><span className="gold-text">hear breathing.</span>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-white/70 md:text-base">
            The Calibre C-100 is a self-winding mechanical movement developed
            entirely in-house. A free-sprung balance, a silicon escapement, and
            a full 80-hour reserve — engineered to be handed down.
          </p>
          <ul className="mt-10 space-y-4">
            {[
              ['Frequency', '28,800 vph / 4 Hz'],
              ['Reserve', '80 hours, twin barrels'],
              ['Precision', 'Chronometer-certified, ±4s/day'],
              ['Finishing', 'Perlage, anglage & blued screws'],
            ].map(([k, v]) => (
              <li
                key={k}
                className="flex items-baseline justify-between border-b border-white/10 pb-3"
              >
                <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                  {k}
                </span>
                <span className="font-serif text-xl text-white">{v}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <div className="relative h-[420px] overflow-hidden rounded-2xl md:h-[560px]">
          <motion.img
            src="/frames/0160.webp"
            alt="Exploded view of the Calibre C-100 movement"
            style={{ y: imgY }}
            className="absolute inset-0 h-[130%] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
          <div className="absolute bottom-5 left-5 rounded-full bg-black/50 px-4 py-2 text-[0.65rem] uppercase tracking-[0.25em] text-white/80 backdrop-blur">
            187 parts · exploded
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const MATERIALS = [
  {
    k: 'Case',
    t: '316L Surgical Steel',
    d: 'Cold-forged, then brushed and mirror-polished across nine distinct surfaces.',
    img: '/frames/0120.webp',
  },
  {
    k: 'Dial',
    t: 'Grand Feu Silver',
    d: 'A lacquered silver-white dial with applied indices and a sunray brush.',
    img: '/frames/0001.webp',
  },
  {
    k: 'Strap',
    t: 'Louisiana Alligator',
    d: 'Hand-cut, hand-stitched, and finished with a steel pin buckle.',
    img: '/frames/0110.webp',
  },
]

export function Materials() {
  return (
    <section id="materials" className="relative z-10 mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <Reveal className="mb-16 flex flex-col items-end justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-5">The Materials</p>
          <h2 className="display max-w-xl text-5xl text-ink md:text-7xl">
            Chosen once.<br />Worn for life.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
          Nothing on the PR100 is there to reduce cost. Every material is the
          best version of itself — and ages with grace.
        </p>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-3">
        {MATERIALS.map((m, i) => (
          <Reveal key={m.k} delay={i * 0.1}>
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              className="group overflow-hidden rounded-xl border border-[--color-line] bg-[--color-porcelain]"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={m.img}
                  alt={m.t}
                  className="h-full w-full scale-105 object-cover transition-transform duration-[900ms] group-hover:scale-110"
                />
              </div>
              <div className="p-7">
                <p className="eyebrow mb-3 !text-[0.6rem]">{m.k}</p>
                <h3 className="font-serif text-3xl text-ink">{m.t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{m.d}</p>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Press / testimonial                                                 */
/* ------------------------------------------------------------------ */
export function Press() {
  return (
    <section className="relative z-10 border-y border-[--color-line] bg-[rgba(244,243,241,0.5)]">
      <div className="mx-auto max-w-4xl px-5 py-28 text-center md:py-40">
        <Reveal>
          <div className="mb-8 text-[--color-gold]">
            {'★★★★★'.split('').map((s, i) => (
              <span key={i} className="text-xl">{s}</span>
            ))}
          </div>
          <blockquote className="display text-4xl leading-tight text-ink md:text-6xl">
            “The most honest watch under $2,000 — it hides nothing and apologises
            for less.”
          </blockquote>
          <div className="mt-10 flex items-center justify-center gap-8 opacity-60">
            {['HODINKEE', 'MONOCHROME', 'GQ', 'FRATELLO'].map((p) => (
              <span
                key={p}
                className="text-xs font-semibold uppercase tracking-[0.3em] text-ink"
              >
                {p}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Collection / Reserve CTA                                            */
/* ------------------------------------------------------------------ */
export function Collection() {
  return (
    <section id="collection" className="relative z-10 mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <div className="grid items-center gap-12 overflow-hidden rounded-3xl border border-[--color-line] bg-[--color-porcelain] md:grid-cols-2">
        <div className="relative h-[380px] md:h-[640px]">
          <img
            src="/frames/0240.webp"
            alt="CHRONOS PR100"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="px-8 py-10 md:px-14 md:py-16">
          <Reveal>
            <p className="eyebrow mb-5">The Collection</p>
            <h2 className="display text-5xl text-ink md:text-7xl">
              The PR100<br />Automatic.
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft md:text-base">
              Released in a numbered series of 1,853. Delivered in a walnut
              presentation case with a five-year international warranty.
            </p>

            <div className="mt-10 flex items-end gap-4">
              <span className="font-serif text-6xl text-ink">$1,850</span>
              <span className="mb-2 text-sm text-ink-faint line-through">$2,400</span>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[--color-gold]">
              Founder's release · or 4 × $462
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button className="btn-gold">
                Reserve yours
                <span aria-hidden>→</span>
              </button>
              <button className="btn-ghost">Book a viewing</button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-xs text-ink-faint">
              <span>✓ Free worldwide shipping</span>
              <span>✓ 30-day return</span>
              <span>✓ Lifetime servicing</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[--color-line] bg-[#16151a] text-white/70">
      <div className="mx-auto max-w-[1400px] px-5 py-20 md:px-10">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="font-serif text-3xl text-white">CHRONOS</span>
              <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-gold">
                1853
              </span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-white/50">
              Independent Swiss watchmaking. Designed in Geneva, assembled by
              hand, sold direct — without the multiplier.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
            {[
              ['Watch', ['PR100 Automatic', 'The Calibre', 'Straps', 'Servicing']],
              ['Maison', ['Our story', 'Craft', 'Boutiques', 'Journal']],
              ['Support', ['Contact', 'Warranty', 'Shipping', 'Returns']],
            ].map(([h, items]) => (
              <div key={h}>
                <p className="eyebrow mb-4 !text-[0.6rem] text-white/40">{h}</p>
                <ul className="space-y-2.5">
                  {items.map((it) => (
                    <li key={it}>
                      <a
                        href="#"
                        className="text-sm text-white/70 transition-colors hover:text-white"
                      >
                        {it}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="hairline my-12 !bg-white/10" />
        <div className="flex flex-col items-center justify-between gap-4 text-xs text-white/40 md:flex-row">
          <span>© 1853–2026 Maison Chronos SA. All rights reserved.</span>
          <span>Crafted in Genève · Swiss Made</span>
        </div>
      </div>
    </footer>
  )
}
