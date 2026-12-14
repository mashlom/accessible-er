import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { lockBodyScroll } from '../../../lib/scrollLock'
import { useI18n } from '../../../hooks/useI18n'
import { worldText, type WorldLang } from '../../../data/child/worlds'
import type { QuestTheme } from '../themes'
import css from '../quest.module.css'

/** "Who is who" for the parent: the world's characters in one picture, a number under each, and below it who each
 *  one stands for in the ER. The texts are the app's (not in the picture), so one picture serves every language.
 *  On a phone the boxes of Yonatan's mockup would be ~47px wide, so the words go in a list under numbered figures. */
export function WhoIsWho({ theme, onClose }: { theme: QuestTheme; onClose: () => void }) {
  const { t, lang, dir } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const unlock = lockBodyScroll()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  const cast = theme.cast
  if (!cast) return null
  // how much of the picture's top to cut: down to 9% above the highest head
  const cut = Math.max(0, Math.min(...cast.slots.map((s) => s.head ?? 30)) - 9)
  // numbered right to left (the Hebrew reading order), and the list from 1 down (Maria 14.12)
  const order = [...cast.slots].reverse()
  // the label follows the figure: a man or a woman in this picture (Maria 14.12); a language without the form uses the one it has
  const label = (s: { role: string; g?: string }, k: 'role' | 'description') => {
    const roles = t<Record<string, Record<string, Record<string, string>>>>('ui.cast.roles')
    const forms = roles?.[s.role] ?? {}
    return (forms[s.g ?? 'm'] ?? forms.m ?? forms.f)?.[k] ?? ''
  }
  const names = worldText(theme.id, lang as WorldLang)?.cast ?? {}
  return createPortal(
    <div className={css.sheetBackdrop} onClick={onClose}>
      <div className={css.castDialog} dir={dir} lang={lang} role="dialog" aria-modal="true" aria-labelledby="cast-title"
        style={{ '--cast-accent': cast.accent } as React.CSSProperties} onClick={(e) => e.stopPropagation()}>
        <div className={css.castHead}>
          <h2 id="cast-title">{t('ui.cast.title')}</h2>
          <button ref={closeRef} type="button" className={css.castClose} onClick={onClose} aria-label={t('ui.buttons.close')}>✕</button>
        </div>
        <p className={css.castIntro}>{t('ui.cast.intro')}</p>
        {/* the picture's empty top (kept there for the mockup's text boxes) is cut off down to a little above the
            highest head; each number sits right above its figure's head. Left to right in every language. */}
        <div className={css.castPicture} dir="ltr">
          <img src={cast.picture} alt="" style={{ aspectRatio: `${cast.width} / ${Math.round(cast.height * (1 - cut / 100))}` }} />
          {order.map((s, i) => (
            <span key={s.role} className={css.castPin} aria-hidden
              style={{ left: `${s.x}%`, top: `${(((s.head ?? cut + 8) - cut) / (100 - cut)) * 100}%` }}>{i + 1}</span>
          ))}
        </div>
        <ol className={css.castList}>
          {order.map((s, i) => (
            <li key={s.role}>
              <span className={css.castNum} aria-hidden>{i + 1}</span>
              <span>
                {names[s.role] && names[s.role] !== label(s, 'role') && <b>{names[s.role]}</b>}
                <span className={css.castRole}>{label(s, 'role')}</span>
                <span className={css.castDesc}>{label(s, 'description')}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>,
    document.body,
  )
}
