// Testing mode: the app runs on sample data held in this browser tab, with no PocketBase instance at all.
// It is switched on only by the test menu (/test/), lives in sessionStorage, and ends when the tab closes.
// Nothing here ever touches a real instance or the device's real sessions.

const FLAG = 'spms:demo'

export function isDemo(): boolean {
  try {
    return sessionStorage.getItem(FLAG) === '1'
  } catch {
    return false
  }
}

export function setDemo(on: boolean): void {
  try {
    if (on) sessionStorage.setItem(FLAG, '1')
    else {
      for (const k of Object.keys(sessionStorage)) if (k.startsWith('spms:demo')) sessionStorage.removeItem(k)
    }
  } catch {
    /* no storage: testing mode can't run */
  }
}

/** The pretend instance address used in testing mode. Never resolves; nothing is sent to it. */
export const DEMO_URL = 'https://test-mode.spms.invalid'

/** Adds a small fixed bar to every page in testing mode, with a way back to the test menu and out. */
export function mountDemoBar(menuHref: string): void {
  if (!isDemo() || document.getElementById('demo-bar')) return
  const bar = document.createElement('div')
  bar.id = 'demo-bar'
  bar.setAttribute('role', 'status')
  bar.style.cssText =
    'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9999;display:flex;gap:12px;align-items:center;' +
    'background:#2a2113;color:#f5d9a8;border:1px solid #6b5326;border-radius:999px;padding:6px 8px 6px 14px;font:500 13px/1.2 Inter,system-ui,sans-serif;' +
    'box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap;max-width:calc(100vw - 24px)'
  const link = (text: string, href: string) => {
    const a = document.createElement('a')
    a.textContent = text
    a.href = href
    a.style.cssText = 'color:#f5d9a8;background:#3a2d17;border-radius:999px;padding:5px 10px;text-decoration:none'
    return a
  }
  const label = document.createElement('span')
  label.textContent = 'Test mode · sample data'
  const exit = link('Exit', menuHref)
  exit.addEventListener('click', () => setDemo(false))
  bar.append(label, link('Test menu', menuHref), exit)
  document.body.appendChild(bar)
}
