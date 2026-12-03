import { useEffect, useState } from 'preact/hooks'
import { aiHookVersion, SHORT_AI_LINK_HOOK } from '../data/store'

/** This instance's ai hook version, '' until it answers (or if it has none). */
export function useAiHookVersion(): string {
  const [version, setVersion] = useState('')
  useEffect(() => {
    let live = true
    void aiHookVersion().then((v) => { if (live) setVersion(v) })
    return () => { live = false }
  }, [])
  return version
}

/** Whether to show the short AI link: false until the instance confirms it serves it (see aiLink in the store). */
export function useShortAiLink(): boolean {
  return useAiHookVersion() >= SHORT_AI_LINK_HOOK
}
