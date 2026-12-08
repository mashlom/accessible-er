import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom'
import { useGoBackTo } from '../../nav'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { useParentTheme, useQuestTheme } from '../useQuestTheme'
import { designVars } from '../themes'
import { useI18n } from '../../../hooks/useI18n'
import ui from '../../../data/i18n/ui.json'
import css from '../quest.module.css'
import { usePageTitle } from '../../../lib/pageTitle'

/** the cards' pictures, in the order of ui.childHard.cards (AI-generated, see public/hard-cards/NOTICE.txt) */
const PICS = ['hurts', 'break', 'whats-next', 'stop', 'home'].map((n) => `/hard-cards/${n}.webp`)

/**
 * «קשה לי»: the child's own page, opened from the corner button inside a world (Rotem #250, students: the child
 * marks "it hurts", "a break", "what's next" himself). Big cards; a tap shows one on the whole screen to hold up to
 * a parent or the staff. Under the cards, the parent's «קשה לנו כרגע» (and that page links back here).
 */
export function ChildHardPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const goBackTo = useGoBackTo()
  const state = location.state as { fromWorld?: boolean; back?: string; from?: string } | null
  const world = useQuestTheme().theme
  const parent = useParentTheme().theme
  const theme = state?.fromWorld ? world : parent
  const { t, lang } = useI18n()
  const tx = ui[lang].childHard
  usePageTitle(tx.title)


  // back: to the screen the corner button was pressed on; without one, the browser's history (or the home)
  const back = () => state?.back ? goBackTo(state.back, { absolute: true }) : window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true })

  // in Shevi's look of the world's sheets: the world's picture above, a white sheet with the cards, the world's buttons
  const look = { ...designVars(theme.design), '--hard-accent': theme.accent, '--hard-soft': theme.accentSoft } as React.CSSProperties

  return (
    <div className={css.hardPage} style={look}>
      <div className={css.hardTop} aria-hidden />
      <div className={css.hardSheet}>
        <h1 className={css.hardTitle}>{tx.title}</h1>
        <p className={css.hardHint}>{tx.hint}</p>

        <HardCards look={look} />

        <div className={css.hardFoot}>
          <button type="button" className={css.hardBack} onClick={back}>
            {t('ui.buttons.back')}
          </button>
          {/* the parent's side, under the child's (as everywhere in the worlds) */}
          <RouterLink to="/calm" replace state={location.state} className={css.hardParent}>
            {t('ui.buttons.oceanHardNow')}
          </RouterLink>
        </div>
      </div>

    </div>
  )
}

/** the five cards; a tap shows one on the whole screen (its number in the address, so the browser's back closes it) */
export function HardCards({ look }: { look: React.CSSProperties }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { t, lang, dir } = useI18n()
  const tx = ui[lang].childHard
  const he = ui.he.childHard
  // the shown card's number is in the address (?show=2), so the browser's back closes it
  const showParam = new URLSearchParams(location.search).get('show')
  const shownIndex = showParam !== null && tx.cards[Number(showParam)] ? Number(showParam) : null
  const show = (i: number | null) => {
    if (i !== null) navigate({ search: `?show=${i}` }, { state: location.state })
    else if (window.history.state?.idx > 0) navigate(-1)
    else navigate({ search: '' }, { replace: true, state: location.state })
  }
  useEffect(() => {
    if (shownIndex === null) return
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') show(null) }
    window.addEventListener('keydown', onKey)
    return () => { unlock(); window.removeEventListener('keydown', onKey) }
  }, [shownIndex])

  return (
    <>
      <ul className={css.hardCards}>
          {tx.cards.map((text, i) => (
            <li key={i}>
              <button type="button" className={css.hardCard} onClick={() => show(i)}>
                <img className={css.hardCardPic} src={PICS[i]} alt="" aria-hidden />
                {text}
              </button>
            </li>
          ))}
        </ul>
      {shownIndex !== null && createPortal(
        <div className={`${css.calmBig} ${css.hardBig}`} style={look} onClick={() => show(null)} role="dialog" aria-modal="true">
          <button type="button" className={css.calmBigBack} onClick={(e) => { e.stopPropagation(); show(null) }} aria-label={t('ui.buttons.back')}>
            <span aria-hidden>{dir === 'rtl' ? '→' : '←'}</span>
          </button>
          <img className={css.hardBigPic} src={PICS[shownIndex]} alt="" aria-hidden />
          <span className={css.calmBigText}>{tx.cards[shownIndex]}</span>
          {/* the staff read Hebrew: under another language, the Hebrew too */}
          {lang !== 'he' && <span className={css.hardBigHe} dir="rtl" lang="he">{he.cards[shownIndex]}</span>}
          <button type="button" className={`${css.calmBigBackBig} ${css.hardBack}`} onClick={(e) => { e.stopPropagation(); show(null) }}>
            {t('ui.buttons.back').replace(/[←→]/g, '').trim()}
          </button>
        </div>,
        document.body,
      )}
    </>
  )
}
