import { useEffect, useRef, useState } from 'react'

/**
 * Preloads a numbered image sequence and reports loading progress.
 * Returns a ref holding the decoded Image[] plus a 0..1 progress value.
 */
export function useFrameSequence({ total, path, ext = 'webp', pad = 4 }) {
  const imagesRef = useRef([])
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let loaded = 0
    const imgs = new Array(total)

    const frameUrl = (i) =>
      `${path}/${String(i + 1).padStart(pad, '0')}.${ext}`

    // Load the very first frame first so we can paint immediately.
    const load = (i) =>
      new Promise((resolve) => {
        const img = new Image()
        img.decoding = 'async'
        img.onload = img.onerror = () => {
          imgs[i] = img
          loaded += 1
          if (!cancelled) setProgress(loaded / total)
          resolve()
        }
        img.src = frameUrl(i)
      })

    async function run() {
      await load(0)
      imagesRef.current = imgs
      if (!cancelled) setReady(true) // allow first paint asap
      // Load the rest with a small concurrency pool to avoid saturating.
      const queue = []
      for (let i = 1; i < total; i++) queue.push(i)
      const CONCURRENCY = 8
      const workers = new Array(CONCURRENCY).fill(0).map(async () => {
        while (queue.length && !cancelled) {
          const i = queue.shift()
          await load(i)
        }
      })
      await Promise.all(workers)
    }
    run()

    return () => {
      cancelled = true
    }
  }, [total, path, ext, pad])

  return { imagesRef, progress, ready }
}
