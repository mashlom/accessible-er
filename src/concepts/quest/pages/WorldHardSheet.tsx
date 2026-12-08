import { useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { useGoBackTo } from '../../nav'
import { useQuestTheme } from '../useQuestTheme'
import { designVars } from '../themes'
import { useI18n } from '../../../hooks/useI18n'
import { usePageTitle } from '../../../lib/pageTitle'
import { WorldMapPage } from './WorldMapPage'
import { HardCards } from './ChildHardPage'
import { MapPage } from './MapPage'
import css from '../quest.module.css'

/** «קשה לי» inside a world: the same bottom sheet as a station's, over the world's map */
export function WorldHardSheet() {
  const { theme } = useQuestTheme()
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const goBackTo = useGoBackTo()
  const handleRef = useRef<HTMLButtonElement>(null)
  const title = t('ui.childHard.title')
  usePageTitle(title)

  // back: to the screen the corner button was pressed on (in the history), else the map
  const close = () => (window.history.state?.idx > 0 ? navigate(-1) : goBackTo('/map'))

  useEffect(() => {
    handleRef.current?.focus()
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role="dialog"] [role="dialog"], body > [role="dialog"]')) close() }
    window.addEventListener('keydown', onKey)
    return () => { unlock(); window.removeEventListener('keydown', onKey) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!theme.design) return <MapPage />
  const look = { ...designVars(theme.design), '--hard-accent': theme.accent, '--hard-soft': theme.accentSoft } as React.CSSProperties

  return (
    <>
      <WorldMapPage underSheet />
      <div className={css.sheetBackdrop} onClick={close}>
        <div className={`${css.sheet} ${css.stageSheet} ${css.worldSheet} ${css.hardInSheet}`} style={look} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
          <button ref={handleRef} type="button" className={css.sheetHandle} onClick={close} aria-label={t('ui.buttons.close')}>
            <span aria-hidden />
          </button>
          <h1 className={css.stageSheetTitle} style={{ color: theme.accent }}>{title}</h1>
          <p className={css.stageSheetHint}>{t('ui.childHard.hint')}</p>
          <HardCards look={look} />
          <div className={css.sheetFooter}>
            <div className={css.stageSheetActions}>
              <RouterLink to="/calm" replace state={{ fromWorld: true, back: location.pathname.replace(/\/hard$/, '/map') }} className={`${css.worldBtn} ${css.worldBtnBack}`}>
                {t('ui.buttons.oceanHardNow')}
              </RouterLink>
              <button type="button" className={`${css.worldBtn} ${css.worldBtnBack}`} onClick={close}>
                {t('ui.buttons.backToMap')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
