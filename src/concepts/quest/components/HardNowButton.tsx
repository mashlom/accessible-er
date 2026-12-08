import { Link as RouterLink, useLocation } from 'react-router-dom'
import { Link } from '../../nav'
import { useI18n } from '../../../hooks/useI18n'
import { withoutEmoji } from './ButtonIcon'
import css from '../quest.module.css'
import homePill from '../../../components/HomePill.module.css'

const Heart = ({ className = css.worldPillIcon }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
)

/** In a world's parent sheet: «קשה לנו כרגע» beside «סגירה», in its outlined look */
export function HardNowButton({ inSheet }: { inSheet?: boolean } = {}) {
  const { t } = useI18n()
  const here = window.location.hash.replace(/^#/, '').split('?')[0]
  return (
    <Link to="/calm" state={{ from: '/map', fromWorld: true, back: here }} className={inSheet ? `${css.worldBtn} ${css.worldBtnBack} ${css.hardNowInSheet}` : `${css.worldPill} ${css.hardNow}`}>
      <Heart />
      {withoutEmoji(t('ui.buttons.oceanHardNow'))}
    </Link>
  )
}

/** Where the corner heart is not shown: the calm page itself, the staff's screens, and a world's sheets (they have their own) */
const HIDDEN = [/^\/calm$/, /^\/hard$/, /^\/card\/view$/, /^\/settings$/, /^\/quest\/[^/]+\/(stage|procedure|procedures|celebrate|shop|hard)\b/]

/**
 * "It's hard for us right now" on every screen, in the same place: the bottom right corner (the accessibility button
 * has the left one), in the worlds' top-row pill look. From a world it opens the calm page in the world's colours;
 * back returns to the screen it came from.
 */
export function CornerHardNow() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  if (HIDDEN.some((re) => re.test(pathname))) return null
  const worldBase = pathname.match(/^\/quest\/[^/]+/)?.[0]
  const world = !!worldBase
  return (
    // the same look as each screen's «דף הבית»: the worlds' dark pill, the parents' pages' white pill
    // inside a world it is the child's own «קשה לי» page; elsewhere the parent's «קשה לנו כרגע»
    <RouterLink to={worldBase ? `${worldBase}/hard` : '/calm'} state={{ from: pathname, fromWorld: world, back: pathname }} className={world ? `${css.worldPill} ${css.hardNow}` : `${homePill.pill} ${css.hardNow}`}>
      <Heart className={world ? css.worldPillIcon : homePill.icon} />
      {world ? t('ui.childHard.title') : withoutEmoji(t('ui.buttons.oceanHardNow'))}
    </RouterLink>
  )
}
