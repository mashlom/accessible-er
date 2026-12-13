import { useEffect, useRef, useState } from 'react'
import { LineIcon } from '../../../components/LineIcon'
import styles from '../pages.module.css'

type Texts = { button: string; iosTitle: string; iosStep1: string; iosStep2: string; iosNote: string; ok: string }
type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const installed = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true
// iPads report themselves as a Mac, but with touch
const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/**
 * "Install on your phone" on the parent's home (the app is a PWA). Android: the browser's own install window;
 * iPhone has none, so two steps in a dialog. Hidden once installed, and where the browser cannot install.
 */
export function InstallButton({ tx, className }: { tx: Texts; className: string }) {
  const [prompt, setPrompt] = useState<PromptEvent | null>(null)
  const [done, setDone] = useState(installed)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as PromptEvent) }
    const onInstalled = () => setDone(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const ios = isIos()
  if (done || (!prompt && !ios)) return null

  const onClick = async () => {
    if (prompt) {
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      setPrompt(null)
      if (outcome === 'accepted') setDone(true)
    } else dialog.current?.showModal()
  }

  return (
    <>
      <button type="button" className={className} onClick={onClick}>
        <span className={styles.reasonStripEmoji} aria-hidden><LineIcon id="install" emoji="📲" size={22} /></span>
        <span className={styles.reasonStripText}>{tx.button}</span>
      </button>
      {ios && (
        <dialog ref={dialog} className={styles.installDialog} aria-labelledby="install-title">
          <h2 id="install-title">{tx.iosTitle}</h2>
          <ol>
            <li>{tx.iosStep1} <span aria-hidden className={styles.installShare}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg>
            </span></li>
            <li>{tx.iosStep2} <span aria-hidden className={styles.installShare}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M12 8v8M8 12h8" /></svg>
            </span></li>
          </ol>
          <p>{tx.iosNote}</p>
          <button type="button" className={styles.installOk} onClick={() => dialog.current?.close()}>{tx.ok}</button>
        </dialog>
      )}
    </>
  )
}
