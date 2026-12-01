import { Link } from '../../nav'
import { useI18n } from '../../../hooks/useI18n'
import { LineIcon } from '../../../components/LineIcon'
import { withoutEmoji } from './ButtonIcon'
import css from '../quest.module.css'

/**
 * "It's hard for us right now": one button for the whole world (the meeting of 30.11), a heart with its words in the
 * screen's bottom right corner (the accessibility button has the left one). It opens the calm page, and back
 * returns to this map.
 */
export function HardNowButton({ inSheet }: { inSheet?: boolean } = {}) {
  const { t } = useI18n()
  const here = window.location.hash.replace(/^#/, '').split('?')[0]
  return (
    <Link to="/calm" state={{ from: '/map', fromWorld: true, back: here }} className={inSheet ? `${css.hardNow} ${css.hardNowInSheet}` : css.hardNow}>
      <span className={css.hardNowHeart} aria-hidden><LineIcon id="calm" emoji="💜" size={22} /></span>
      {withoutEmoji(t('ui.buttons.oceanHardNow'))}
    </Link>
  )
}
