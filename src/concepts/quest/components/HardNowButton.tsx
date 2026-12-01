import { Link } from '../../nav'
import { useI18n } from '../../../hooks/useI18n'
import { withoutEmoji } from './ButtonIcon'
import css from '../quest.module.css'

/**
 * "It's hard for us right now": one button for the whole world (the meeting of 30.11), a heart with its words in the
 * screen's bottom right corner, in the top row's pill look (the accessibility button has the left one). It opens the calm page, and back
 * returns to this map.
 */
export function HardNowButton({ inSheet }: { inSheet?: boolean } = {}) {
  const { t } = useI18n()
  const here = window.location.hash.replace(/^#/, '').split('?')[0]
  return (
    <Link to="/calm" state={{ from: '/map', fromWorld: true, back: here }} className={[css.worldPill, css.hardNow, inSheet ? css.hardNowInSheet : ''].join(' ')}>
      {/* the same pill as the top row's buttons ("דף הבית"), a drawn heart in place of the house */}
      <svg viewBox="0 0 24 24" aria-hidden className={css.worldPillIcon}>
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
      {withoutEmoji(t('ui.buttons.oceanHardNow'))}
    </Link>
  )
}
