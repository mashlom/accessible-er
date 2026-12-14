import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import encyclopedia from '../../../data/child/book/encyclopedia.json'
import realInfo from '../../../data/child/book/real-info.json'
import measureInfo from '../../../data/child/book/measure-info.json'
import testsInfo from '../../../data/child/book/tests-info.json'
import treatmentInfo from '../../../data/child/book/treatment-info.json'
import decisionInfo from '../../../data/child/book/decision-info.json'
import parentTexts from '../../../data/parent/texts.json'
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
  // the hospital has no parent's button: everything is on the child's sheet; without an article, no button at all
  if (theme.encyclopedia && !article) return null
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
          <div className={`${css.sheet} ${css.stageSheet} ${css.worldSheet}`} dir={dir} lang={lang} role="dialog" aria-modal="true" aria-label={article.title} onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} type="button" className={css.sheetHandle} onClick={close} aria-label={t('ui.buttons.close')}>
              <span aria-hidden />
            </button>
            {/* the article in the child's sheet's own look: its title, its text, no card behind */}
            <section className={css.bookInfo}>
              <h1 className={css.stageSheetTitle}>{article.title}</h1>
              <p>{article.text}</p>
              {/* the details (names, numbers, history) under their own heading, open: a closed one was not found */}
              {article.more && (
                <>
                  <h2 className={css.bookInfoLabel}>{t('ui.labels.book.more')}</h2>
                  <p>{article.more}</p>
                </>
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

/* ---- The book's child texts on the hospital's sheets (the old "How it works" book) ---- */

type Way = { label?: string; what?: string; feel?: string; prepare?: string }
type ProcInfo = Way & { hurtTouch?: string; canAsk?: string[]; armpit?: Way; mouth?: Way }
type StageInfo = { meaning?: string; whatHappens?: string; challenge?: string; canAsk?: string[] }

const inLang = <T,>(data: unknown, lang: string): Record<string, T> => {
  const d = data as Record<string, Record<string, T>>
  return d[lang] ?? d.he
}

/** "what we can ask": the book's "you can…" line (how to get ready) opens it, then the list */
function Asks({ items, intro }: { items?: string[]; intro?: string }) {
  const { t } = useI18n()
  if (!items?.length && !intro) return null
  return (
    <>
      <h2 className={css.bookInfoLabel}>{t('ui.tiles.requests.title')}</h2>
      {intro && <p>{intro}</p>}
      {!!items?.length && <ul className={css.bookInfoList}>{items.map((a) => <li key={a}>{a}</li>)}</ul>}
    </>
  )
}

/** A station's sheet: what it means, what happens, what may be hard, what we can ask (the book's texts) */
export function StageBookInfo({ stageId }: { stageId: string }) {
  const { t, lang } = useI18n()
  const info = inLang<StageInfo>(realInfo, lang)[stageId]
  if (!info) return null
  return (
    <div className={css.bookInfo}>
      {info.meaning && <p>{info.meaning}</p>}
      {info.whatHappens && <><h2 className={css.bookInfoLabel}>{t('ui.labels.book.what')}</h2><p>{info.whatHappens}</p></>}
      {info.challenge && <><h2 className={css.bookInfoLabel}>{t('ui.labels.book.feel')}</h2><p>{info.challenge}</p></>}
      <Asks items={info.canAsk} />
    </div>
  )
}

/** A procedure's sheet: what happens, how it feels, how to get ready, what we can ask; null where the book has none */
export function procBookInfo(procId: string, lang: string): ProcInfo | undefined {
  const info = inLang<ProcInfo>(measureInfo, lang)[procId] ?? inLang<ProcInfo>(testsInfo, lang)[procId] ?? inLang<ProcInfo>(treatmentInfo, lang)[procId]
  if (!info) return undefined
  // does it hurt, is there touch: the first two sentences of the parent's text ("Не больно. Прикосновение: …"), one source
  const feel = inLang<{ procedures?: Record<string, { feel?: string }> }>({ he: parentTexts.he, en: parentTexts.en, ru: parentTexts.ru }, lang) as unknown as { procedures?: Record<string, { feel?: string }> }
  const parentFeel = feel.procedures?.[procId]?.feel
  const hurtTouch = parentFeel?.split(/(?<=\.)\s+/).slice(0, 2).join(' ')
  return { ...info, hurtTouch }
}

/** the book's going home / staying in hospital, in the child's words (the hospital world's happy end) */
export function outcomeBookInfo(outcome: 'discharge' | 'admission', lang: string): (ProcInfo & { title: string }) | undefined {
  return inLang<ProcInfo & { title: string }>(decisionInfo, lang)[outcome === 'discharge' ? 'discharge' : 'hospital']
}

export function ProcBookInfo({ info }: { info: ProcInfo }) {
  const { t } = useI18n()
  // the temperature has two ways (under the arm, in the mouth): a tab for each, as in the book
  const ways = [info.armpit, info.mouth].filter((w): w is Way => !!w)
  const [tab, setTab] = useState(0)
  const way: Way = ways.length ? ways[tab] : info
  return (
    <div className={css.bookInfo}>
      {ways.length > 1 && (
        <div className={css.bookTabs} role="tablist">
          {ways.map((w, i) => (
            <button key={i} type="button" role="tab" aria-selected={tab === i} className={css.bookTab} onClick={() => setTab(i)}>
              {w.label}
            </button>
          ))}
        </div>
      )}
      {way.what && <><h2 className={css.bookInfoLabel}>{t('ui.labels.book.what')}</h2><p>{way.what}</p></>}
      {/* does it hurt, is there touch: the first lines of the parent's text, as in the other worlds */}
      {(info.hurtTouch || way.feel) && <h2 className={css.bookInfoLabel}>{t('ui.labels.book.feel')}</h2>}
      {info.hurtTouch && <p><b>{info.hurtTouch}</b></p>}
      {way.feel && <p>{way.feel}</p>}
      <Asks items={info.canAsk} intro={way.prepare} />
    </div>
  )
}
