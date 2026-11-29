import { lockBodyScroll } from '../../../lib/scrollLock'
import { useEffect, useRef } from 'react'
import { useGoBackTo } from '../../nav'
import { useQuestTheme } from '../useQuestTheme'
import { OPTIONAL_STAGES, type StageId } from '../useQuestProgress'
import { useI18n } from '../../../hooks/useI18n'
import { StageIcon } from '../../../components/StageIcon'
import { WorldMapPage, stationPicture } from '../pages/WorldMapPage'
import { useMoreBelow } from '../useMoreBelow'
import css from '../quest.module.css'

/**
 * The plain words under a station on the doctor's decision sheet, so the parent knows what to press
 * ("another doctor comes to check"): the shared ones (ui.labels.adult.choiceHints), unless the world's texts
 * give their own; an empty one means the station's name already says it, and nothing is shown.
 */
export function choiceHint(stage: { choiceHint?: string } | undefined, id: string, t: (key: string) => string): string {
  return stage?.choiceHint ?? t(`ui.labels.adult.choiceHints.${id}`)
}

interface Props {
  selected: Set<StageId>
  onToggle: (id: StageId) => void
  onContinue: () => void
  onSkip: () => void
}

/** Designed world: the procedure choice (which extra stations were prescribed) as a sheet over the map. */
export function WorldProcedureSheet({ selected, onToggle, onContinue, onSkip }: Props) {
  const { theme } = useQuestTheme()
  const { t } = useI18n()
  const goBackTo = useGoBackTo()
  const handleRef = useRef<HTMLButtonElement>(null)
  const moreRef = useMoreBelow<HTMLDivElement>()
  const design = theme.design!

  const close = () => goBackTo('/map')

  useEffect(() => {
    handleRef.current?.focus()
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Texts are the app's own (not the mockup's wording)
  const title = theme.ui?.decisionTitle ?? t('ui.labels.adult.nextStep')
  const prompt = theme.procedurePrompt ?? t('ui.labels.adult.procedurePrompt')

  return (
    <>
      <WorldMapPage underSheet />
      <div className={css.sheetBackdrop} onClick={close}>
        <div
          className={`${css.sheet} ${css.pickSheet} ${css.worldSheet}`}
          ref={moreRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
        >
          <button ref={handleRef} type="button" className={css.sheetHandle} onClick={close} aria-label={t('ui.buttons.close')}>
            <span aria-hidden />
          </button>

          <h1 className={css.pickTitle}>{title}</h1>
          <p className={css.pickSub}>{prompt}</p>
          <p className={css.pickNote}>{t('ui.labels.adult.staffNote')}</p>

          <div className={css.pickGrid}>
            {OPTIONAL_STAGES.map((id) => {
              const skin = theme.stages[id]
              const picture = stationPicture(design, id, 'choice')
              const isSelected = selected.has(id)
              return (
                <button
                  key={id}
                  type="button"
                  className={isSelected ? `${css.pickCard} ${css.pickCardOn}` : css.pickCard}
                  aria-pressed={isSelected}
                  onClick={() => onToggle(id)}
                >
                  <span className={css.pickPic}>
                    {picture ? (
                      <img src={picture} alt="" />
                    ) : (
                      <StageIcon icon={skin?.icon ?? '❓'} />
                    )}
                  </span>
                  <span className={css.pickLabel}>{skin?.label ?? id}</span>
                  {choiceHint(skin, id, t) && <span className={css.pickHint}>{choiceHint(skin, id, t)}</span>}
                </button>
              )
            })}
          </div>

          {selected.size > 0 ? (
            <button type="button" className={css.pickBtn} onClick={onContinue}>
              {t('ui.buttons.continue')}
            </button>
          ) : (
            <button type="button" className={css.pickBtn} onClick={onSkip}>
              {t('ui.buttons.finish')}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
