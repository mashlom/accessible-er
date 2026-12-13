import { lockBodyScroll } from '../../../lib/scrollLock'
import { useEffect, useRef, useState } from 'react'
import { useGoBackTo } from '../../nav'
import { parentJourney, parentProcedure, childProcedureTitle } from '../../../data/parent'
import { OPTIONAL_STAGES, useQuestProgress } from '../useQuestProgress'
import { useQuestTheme } from '../useQuestTheme'
import { useI18n } from '../../../hooks/useI18n'
import { WorldMapPage } from '../pages/WorldMapPage'
import { WorldNightMapPage } from '../pages/WorldNightMapPage'
import { SheetInfo, ProcBookInfo, procBookInfo } from './EncyclopediaInfo'
import { Bubbles, useWorldButtons } from './WorldStageSheet'
import { ProcedureLineIcon } from './ProcedureLineIcon'
import { useMoreBelow } from '../useMoreBelow'
import css from '../quest.module.css'

/** Route of a station's own (child) sheet */
export const stageRoute = (stageId: string) => (stageId === 'wait-before-triage' ? '/wait-times' : `/stage/${stageId}`)

/**
 * Designed world, child side: one procedure as a sheet over the map. Both buttons (and closing the sheet)
 * lead back to the station's child sheet; the parent's details open only from the parent pill.
 */
export function WorldProcedureDetailSheet({ id }: { id: string }) {
  const { theme } = useQuestTheme()
  const { t, lang } = useI18n()
  const { completeProcedure, doneProcedures, active, visibleOptionals } = useQuestProgress()
  const goBackTo = useGoBackTo()
  const buttons = useWorldButtons()
  const handleRef = useRef<HTMLButtonElement>(null)
  const moreRef = useMoreBelow<HTMLDivElement>()
  const [variant, setVariant] = useState(0)
  useEffect(() => setVariant(0), [id])

  const parentStage = parentJourney(lang).find((s) => s.procedureIds?.includes(id))
  const stageId = parentStage?.id ?? 'triage'
  const stageActive = parentStage
    ? active?.id === stageId || visibleOptionals.some((s) => s.id === stageId && s.status === 'active')
    : true
  const isDone = doneProcedures.has(id)
  const procedure = parentProcedure(lang, id)
  const night = (OPTIONAL_STAGES as readonly string[]).includes(stageId)

  const back = () => goBackTo(stageRoute(stageId))

  useEffect(() => {
    handleRef.current?.focus()
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => {
      // the parent sheet, if open, takes the Escape itself
      if (e.key !== 'Escape' || document.querySelectorAll('[role="dialog"]').length > 1) return
      back()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!procedure) return null
  const title = childProcedureTitle(lang, id) ?? procedure.title

  const themedSteps = theme.procedureSteps?.[id]
  // the variants (the methods) come first; a world without them shows its own steps, else the shared story
  const variants = theme.procedureVariants?.[id] ?? procedure.storyVariants
  const steps = variants ? (variants[variant] ?? variants[0]).steps : (themedSteps ?? procedure.story)
  const narrative = theme.procedureNarratives?.[id]
  // the hospital tells a procedure with the book's child texts in place of the story's steps
  const bookInfo = theme.encyclopedia ? procBookInfo(id, lang) : undefined

  return (
    <>
      {night ? <WorldNightMapPage underSheet /> : <WorldMapPage underSheet />}
      <div className={css.sheetBackdrop} onClick={back}>
        <div
          className={`${css.sheet} ${css.stageSheet} ${css.worldSheet} ${css.parentBelow}`}
          ref={moreRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
        >
          <button ref={handleRef} type="button" className={css.sheetHandle} onClick={back} aria-label={t('ui.buttons.close')}>
            <span aria-hidden />
          </button>

          {/* the procedure's picture stands on the same sea floor panel with bubbles as the stations' pictures */}
          <div className={`${css.stageSheetPicWrap} ${css.procBigIcon}`} aria-hidden>
            <Bubbles />
            <span className={css.procBigEmoji}><ProcedureLineIcon id={id} emoji={procedure.emoji} /></span>
          </div>
          <h1 className={css.stageSheetTitle} style={{ color: theme.accent }}>{title}</h1>
          {narrative && <p className={css.stageSheetHint}>{narrative}</p>}
          {bookInfo && <ProcBookInfo info={bookInfo} />}

          {!bookInfo && steps && steps.length > 0 && (
            <div className={css.procBody}>
              {variants && variants.length > 1 && (
                <div className={css.variantToggle} style={{ '--n': variants.length } as React.CSSProperties}>
                  {variants.map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`${css.variantBtn} ${i === variant ? css.variantBtnActive : ''}`}
                      style={i === variant
                        ? { background: theme.accent, color: theme.accentText, borderColor: theme.accent }
                        : { borderColor: theme.accent, color: theme.accent }}
                      onClick={() => setVariant(i)}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              )}
              <ol className={css.procedureSteps} style={{ color: theme.accent }}>
                {steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {/* the bottom of the sheet, always in view, tinted: the child's buttons and the parent's, close together */}
          <div className={css.sheetFooter}>
            <SheetInfo stageId={stageId} procId={id} />

            <div className={css.stageSheetActions}>
              {stageActive && (
                <button
                  type="button"
                  className={`${css.worldBtn} ${css.worldBtnDone}`}
                  onClick={() => {
                    completeProcedure(id)
                    back()
                  }}
                >
                  {isDone ? <span className={css.worldCoin}>{theme.doneEmoji ?? '✓'}</span> : buttons.done}
                </button>
              )}
              {(!isDone || !stageActive) && (
                <button type="button" className={`${css.worldBtn} ${css.worldBtnBack}`} onClick={back}>
                  {t('ui.buttons.backToStation')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
