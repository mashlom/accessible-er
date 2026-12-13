import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import encyclopedia from '../../../data/child/book/encyclopedia.json'
import { useI18n } from '../../../hooks/useI18n'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { useQuestTheme } from '../useQuestTheme'
import { ParentInfo } from './ParentInfo'
import css from '../quest.module.css'

interface Article { title: string; text: string; more?: string }

/** A procedure's article in the encyclopedia (its key there is the old book's: stage, then the procedure) */
const PROC_KEY: Record<string, string> = {
  temperature: 'triage-temperature', saturation: 'triage-oxygen', 'blood-pressure': 'triage-pressure',
  'blood-test': 'tests-blood-test', urine: 'tests-urine', xray: 'tests-xray', ultrasound: 'tests-ultrasound', ct: 'tests-ct',
  iv: 'treatment-iv', medication: 'treatment-medication', inhalation: 'treatment-inhalation',
  bandage: 'treatment-bandage', cast: 'treatment-cast', stitches: 'treatment-stitches',
}

/**
 * The bottom button of a sheet: in a world with `encyclopedia` (the hospital), the encyclopedia's "🔎 Interesting"
 * with the article of this station or procedure; elsewhere, and where there is no article, the parent's button.
 */
export function SheetInfo({ stageId, procId }: { stageId: string; procId?: string }) {
  const { theme } = useQuestTheme()
  const { lang } = useI18n()
  const key = procId ? PROC_KEY[procId] : stageId
  const all = encyclopedia as unknown as Record<string, Record<string, Article>>
  const article = theme.encyclopedia && key ? (all[lang] ?? all.he)[key] ?? all.he[key] : undefined
  if (!article) return <ParentInfo stageId={stageId} inline initialProc={procId} />
  return <EncyclopediaButton article={article} />
}

function EncyclopediaButton({ article }: { article: Article }) {
  const { t, lang, dir } = useI18n()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const close = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button ref={triggerRef} type="button" className={`${css.parentBtnOcean} ${css.parentBtnOceanInline}`} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className={css.parentBtnOceanPill}>🔎 {t('ui.buttons.interesting')}</span>
      </button>
      {open && createPortal(
        <div className={css.sheetBackdrop} onClick={close}>
          <div className={`${css.sheet} ${css.worldSheet}`} dir={dir} lang={lang} role="dialog" aria-modal="true" aria-label={article.title} onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} type="button" className={css.sheetHandle} onClick={close} aria-label={t('ui.buttons.close')}>
              <span aria-hidden />
            </button>
            <section className={css.sheetCard}>
              <h2>{article.title}</h2>
              <p>{article.text}</p>
              {/* the details (names, numbers, history) wait under their own heading, so the short text reads first */}
              {article.more && (
                <details className={css.encyclopediaMore}>
                  <summary>{t('ui.labels.book.more')}</summary>
                  <p>{article.more}</p>
                </details>
              )}
            </section>
            <div className={css.stageSheetActions}>
              <button type="button" className={`${css.worldBtn} ${css.worldBtnBack}`} onClick={close}>
                {t('ui.buttons.close')}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
