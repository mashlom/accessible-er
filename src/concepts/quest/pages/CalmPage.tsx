import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link, useGoBackTo } from '../../nav'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { useParentTheme, useQuestTheme } from '../useQuestTheme'
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom'
import { useReturnTo } from '../useReturnTo'
import { distressTips, readySentences } from '../../../data/support'
import { AnimatedIcon } from '../../../components/AnimatedIcon'
import { useI18n } from '../../../hooks/useI18n'
import { LineIcon } from '../../../components/LineIcon'
import css from '../quest.module.css'
import { TitleRow } from '../../story/components/kit'

// the tip that links to the distraction page: found by its place in the data, so it works in every language
const REDUCE_STIMULATION_TIP = distressTips.findIndex((tip) => tip.id === 'less-stimuli')

/** The design's colours on the parent's own page (from the home), as the home: one purple, a lilac tint */
const HOME_LOOK = { accent: '#6f4691', accentSoft: '#efe7f6' }

/** `look="home"`: opened from the home's tile, in the home's look and without "back" (the top bar goes home); the smile stays */
export function CalmPage({ look }: { look?: 'home' } = {}) {
  // opened from a world: that world's colours; otherwise the parent's turquoise
  const location = useLocation()
  const goBackTo = useGoBackTo()
  const from = location.state as { fromWorld?: boolean; back?: string } | null
  const fromWorld = from?.fromWorld === true
  // the home's look only from the home: from a world it keeps the world's look and its "back" to the world
  const home = look === 'home' && !fromWorld
  // opened from another page than the home (the parent's page, the corner heart): a back arrow to it
  const cameFrom = (location.state as { from?: string } | null)?.from
  // from a world: back to that world, where the parent was
  const world = useQuestTheme().theme
  const parent = useParentTheme().theme
  const theme = fromWorld ? world : home ? { ...parent, ...HOME_LOOK } : parent
  const { t, dir } = useI18n()
  const { goBack, leaveState } = useReturnTo('/map')
  // a sentence shown big on the whole screen, to hold the phone up to the staff. Its number is in the address
  // (?say=2), so the browser's back closes it and returns to the list (Yonatan)
  const navigate = useNavigate()
  const sayIndex = Number(new URLSearchParams(location.search).get('say'))
  const shown = location.search.includes('say=') && readySentences[sayIndex] ? readySentences[sayIndex] : null
  const setShown = (s: string | null) => {
    if (s) navigate({ search: `?say=${readySentences.indexOf(s)}` }, { state: location.state })
    else if (window.history.state?.idx > 0) navigate(-1)
    else navigate({ search: '' }, { replace: true, state: location.state })
  }
  useEffect(() => {
    if (!shown) return
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShown(null) }
    window.addEventListener('keydown', onKey)
    return () => { unlock(); window.removeEventListener('keydown', onKey) }
  }, [shown])

  return (
    <div className={home ? `${css.stagePage} ${css.cardPageHome}` : css.stagePage}>
      {/* opened from another page (home look): a back arrow to it */}
      {home && cameFrom && cameFrom !== '/' && (
        <TitleRow fallback={cameFrom}><span /></TitleRow>
      )}
      {/* ── Child zone ── */}
      <div className={css.stageHero} style={{ background: home ? 'transparent' : theme.accentSoft }}>
        <AnimatedIcon emoji="😌" size={200} className={`${css.stageHeroImg} ${css.calmBreath}`} />
        {(theme.calmLines ?? [t('ui.labels.adult.calmDefault')]).map((line, i) => (
          <p key={i} className={i === 0 ? css.calmChildMain : css.calmChildLine} style={{ color: theme.accent }}>
            {line}
          </p>
        ))}
        {!home && (
          <div className={css.stageBack}>
            <button
              className={css.backBtn}
              style={{ borderColor: theme.accent, color: theme.accent }}
              onClick={from?.back ? () => goBackTo(from.back as string, { absolute: true }) : goBack}
            >
              {t('ui.buttons.back')}
            </button>
          </div>
        )}
      </div>

      {/* ── Parent zone ── */}
      <div className={css.stageBody}>
        <p className={css.parentZoneLabel}>{t('ui.labels.adult.whenHard')}</p>

        {t('support.distressTips', distressTips).map((tip, i) => (
          <section key={i} className={home ? css.cardSectionHome : undefined}>
            {home ? (
              <h2 className={css.cardHeadingIcon}>
                <span className={css.cardHeadingIconBox} aria-hidden><LineIcon id={`tip-${distressTips[i].id}`} emoji={distressTips[i].emoji} size={20} /></span>
                {tip.title}
              </h2>
            ) : (
              <h2>{distressTips[i].emoji} {tip.title}</h2>
            )}
            <p>{tip.body}</p>
            {i === REDUCE_STIMULATION_TIP && (
              <Link to="/distract" state={leaveState('/calm')} className={css.calmLink} style={{ marginTop: '0.5rem' }}>
                {t('ui.buttons.distractAnimations')}
              </Link>
            )}
          </section>
        ))}

        {/* the child's own cards («קשה לי»), in place of this page: back from there returns where this page would */}
        <RouterLink to="/hard" replace state={location.state} className={css.calmLink}>
          {t('ui.childHard.childCards')}
        </RouterLink>

        {/* what the parents can ask the staff for: the staff read them, so a tap shows one big to hold up */}
        <p className={css.parentZoneLabel}>{t('ui.tiles.requests.title')}</p>
        <section className={home ? css.cardSectionHome : undefined}>
          <ul className={css.calmSentences}>
            {readySentences.map((s, i) => {
              // the parent reads it in their language; the staff read it big, in Hebrew (the source text)
              const text = t(`support.readySentences.${i}`, s)
              return (
                <li key={s}>
                  <button type="button" className={css.calmSentence} style={{ borderColor: theme.accent, color: theme.accent }} onClick={() => setShown(s)}>
                    {text}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {shown && createPortal(
        // a tap anywhere still closes it; a visible "back" at the top says so
        <div className={css.calmBig} style={{ color: theme.accent }} onClick={() => setShown(null)} role="dialog" aria-modal="true">
          <button type="button" className={css.calmBigBack} onClick={(e) => { e.stopPropagation(); setShown(null) }} aria-label={t('ui.buttons.back')}>
            <span aria-hidden>{dir === 'rtl' ? '→' : '←'}</span>
          </button>
          <span className={css.calmBigText} dir="rtl" lang="he">{shown}</span>
          {/* a big «חזרה» under the words too: the arrow at the top is small (Yonatan) */}
          <button type="button" className={css.calmBigBackBig} style={{ borderColor: theme.accent, color: theme.accent }} onClick={(e) => { e.stopPropagation(); setShown(null) }}>
            {t('ui.buttons.back').replace(/[←→]/g, '').trim()}
          </button>
        </div>,
        document.body,
      )}
    </div>
  )
}
