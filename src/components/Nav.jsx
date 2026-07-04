import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = ['Anatomy', 'Movement', 'Materials', 'Collection']

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2, duration: 1 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        className={`transition-all duration-500 ${
          solid
            ? 'border-b border-[--color-line] bg-[rgba(232,232,235,0.72)] backdrop-blur-xl'
            : 'border-b border-transparent'
        }`}
      >
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10">
          <a href="#" className="group flex items-center gap-2">
            <span className="font-serif text-2xl font-medium tracking-wide text-ink">
              CHRONOS
            </span>
            <span className="mt-1 hidden text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-gold sm:inline">
              1853
            </span>
          </a>

          <div className="hidden items-center gap-9 md:flex">
            {links.map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="group relative text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
              >
                {l}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-[--color-gold] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          <a href="#collection" className="btn-ghost !px-5 !py-2.5 !text-[0.7rem]">
            Reserve
          </a>
        </nav>
      </div>
    </motion.header>
  )
}
