import { HomePill } from './HomePill'
import { useLayoutEffect, type ReactNode } from 'react'
import { setI18nEnabled } from '../hooks/useI18n'
import { LanguagePicker } from './LanguagePicker'
import styles from '../concepts/story/story.module.css'

/**
 * Wraps the care-card pages when they're reached from the home screen,
 * before picking a concept (issue #8, item 4). They get the same top bar as
 * the rest of the app: a way back, the language choice and a way home.
 */
export function StandaloneCardShell({ children }: { children: ReactNode }) {
  // the card pages are translated like the rest of the app
  useLayoutEffect(() => {
    setI18nEnabled(true)
    return () => setI18nEnabled(false)
  }, [])
  return (
    <div className={`${styles.theme} ${styles.shellHome}`}>
      <header className={`${styles.topbar} app-no-print`}>
        <div className={styles.topbarInner}>
          {/* the home page on the other side from the language */}
            <HomePill />
          <span className={styles.topTitle} aria-hidden />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'flex-end' }}>
            <LanguagePicker />
          </div>
        </div>
      </header>
      {/* the card pages sit in the parent centre's column, as wide as the home's tiles */}
      <main id="main" tabIndex={-1} className={`${styles.column} app-float-clear`}>{children}</main>
    </div>
  )
}
