import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useBack } from '../../nav'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../../../hooks/useI18n'
import styles from '../story.module.css'

/**
 * The screen's heading with a "back" button beside it, at the start side.
 * An invisible copy of the button holds the other side, so the heading stays
 * in the middle. Back goes through the history, or to `fallback` when the
 * screen was opened straight from a link.
 */
/** "back" as a bare arrow without a frame, on every page (Shevi); the label stays for screen readers. iconBack={false}: the old pill with the word */
export function TitleRow({ fallback = '/', iconBack = true, children }: { fallback?: string; iconBack?: boolean; children: ReactNode }) {
  const back = useBack()
  const { t, dir } = useI18n()
  const label = t('ui.buttons.back')
  const cls = iconBack ? `${styles.titleBack} ${styles.titleBackIcon}` : styles.titleBack
  const content = iconBack ? <span aria-hidden>{dir === 'rtl' ? '→' : '←'}</span> : label
  return (
    <div className={styles.titleRow}>
      <button type="button" className={`${cls} app-no-print`} onClick={() => back(fallback)} aria-label={iconBack ? label.replace(/[←→]/g, '').trim() : undefined}>
        {content}
      </button>
      <div className={styles.titleRowMain}>{children}</div>
      <span className={`${cls} ${styles.titleBackSpacer} app-no-print`} aria-hidden>
        {content}
      </span>
    </div>
  )
}

/**
 * Page frame with a big storybook heading. A page opened from a home tile has no "back" beside it (the top bar's
 * home pill does the same); a page opened from another page passes `back`, where back goes without a history.
 */
export function Scene({
  title,
  subtitle,
  back,
  children,
}: {
  title: string
  subtitle?: string
  back?: string
  children: ReactNode
}) {
  const heading = <h1 className={styles.sceneTitle}>{title}</h1>
  // opened from the parent's page: back to it (a page opened from the home has the top bar's home pill instead)
  const from = (useLocation().state as { from?: string } | null)?.from
  back = back ?? (from === '/parent' ? '/parent' : undefined)
  return (
    <div className={styles.page}>
      <header className={styles.sceneHead}>
        {back ? <TitleRow fallback={back}>{heading}</TitleRow> : heading}
        {subtitle && <p className={styles.sceneSub}>{subtitle}</p>}
      </header>
      {children}
    </div>
  )
}

/** A speech bubble with a tail — used wherever Roni or the app "says" something. */
export function Bubble({ children }: { children: ReactNode }) {
  return <div className={`${styles.bubble} ${styles.bubblePlain}`}>{children}</div>
}

export function Panel({
  title,
  emoji,
  icon,
  titleId,
  labelFor,
  children,
}: {
  title?: string
  emoji?: string
  /** a line icon instead of the emoji, in a lilac square */
  icon?: ReactNode
  /** an id on the title, for a group inside that the title names (aria-labelledby) */
  titleId?: string
  /** the id of the one field the panel holds: the title becomes that field's <label> (still a heading) */
  labelFor?: string
  children: ReactNode
}) {
  return (
    <section className={styles.panel}>
      {title && (
        <h2 className={styles.panelTitle} id={titleId}>
          {icon ? <span className={styles.panelIcon} aria-hidden>{icon}</span> : emoji && <span aria-hidden>{emoji}</span>}
          {labelFor ? <label htmlFor={labelFor}>{title}</label> : title}
        </h2>
      )}
      {children}
    </section>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>
}

export function ChipButton({
  on,
  onClick,
  children,
  radio,
}: {
  on: boolean
  onClick: (e: MouseEvent<HTMLButtonElement>) => void
  children: ReactNode
  /** one option of a radio group (useRadioGroup) instead of an on/off toggle */
  radio?: { role: 'radio'; 'aria-checked': boolean; tabIndex: number; onKeyDown: (e: KeyboardEvent<HTMLElement>) => void }
}) {
  return (
    <button
      type="button"
      className={`${styles.pchip} ${on ? styles.pchipOn : ''}`}
      aria-pressed={radio ? undefined : on}
      onClick={onClick}
      {...radio}
    >
      {children}
    </button>
  )
}
