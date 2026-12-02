import { useEffect, useState } from 'preact/hooks'
import { hasShortAiLink } from '../data/store'

/** Whether to show the short AI link: false until the instance confirms it serves it (see aiLink in the store). */
export function useShortAiLink(): boolean {
  const [short, setShort] = useState(false)
  useEffect(() => {
    let live = true
    void hasShortAiLink().then((ok) => { if (live) setShort(ok) })
    return () => { live = false }
  }, [])
  return short
}
