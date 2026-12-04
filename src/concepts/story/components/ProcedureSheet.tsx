import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../../hooks/useI18n'
import { keyed } from '../../../lib/keyed'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { parentProcedure } from '../../../data/parent'
import { ProcedurePanel } from '../../quest/components/ParentInfo'
import { LineIcon } from '../../../components/LineIcon'
import i18nUi from '../../../data/i18n/ui.json'
import { Note } from './kit'
import styles from '../pages.module.css'

/**
 * A procedure opened from a trail station, as in Shevi's "בדיקת דם/השביל שלנו": a sheet over the dimmed trail
 * (at the side on a wide screen), not a page of its own. Closing: the back arrow, Escape, or a tap outside.
 */
export function ProcedureSheet({ pid, onClose }: { pid: string; onClose: () => void }) {
  const { t, lang, dir } = useI18n()
  const proc = parentProcedure(lang, pid)
  const note = keyed((i18nUi as unknown as Record<'he' | 'en' | 'ru', { procedurePage: Record<string, string> }>)[lang], 'i18n/ui').procedurePage.note

  useEffect(() => {
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { unlock(); window.removeEventListener('keydown', onKey) }
  }, [onClose])

  if (!proc) return null
  const back = t('ui.buttons.back').replace(/[←→]/g, '').trim()

  return createPortal(
    <div className={styles.procSheetVeil} onClick={onClose}>
      <div
        className={`${styles.procSheet} ${styles.trailLook}`}
        dir={dir}
        lang={lang}
        role="dialog"
        aria-modal="true"
        aria-label={proc.title}
        onClick={(e) => e.stopPropagation()}
      >
        {/* the same bar as the children's worlds' sheets: a tap closes the sheet */}
        <button type="button" className={styles.procSheetHandle} onClick={onClose} aria-label={t('ui.buttons.close')}>
          <span />
        </button>
        <header className={styles.procSheetHead}>
          <h2 className={styles.procSheetTitle}>
            {/* in its own box, so the gap holds also when the icon falls back to an emoji (the weight's scales) */}
            <span className={styles.procSheetIcon} aria-hidden><LineIcon id={proc.id} emoji={proc.emoji} size={22} /></span>
            {proc.title}
          </h2>
          <button type="button" className={styles.procSheetBack} onClick={onClose} aria-label={back}>
            <span aria-hidden>{dir === 'rtl' ? '←' : '→'}</span>
          </button>
        </header>
        <div className={styles.procSheetBody}>
          <ProcedurePanel pid={proc.id} withHead={false} look="home" chips />
          <Note>{note}</Note>
        </div>
      </div>
    </div>,
    document.body,
  )
}
