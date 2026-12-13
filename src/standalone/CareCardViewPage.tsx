import { keyed } from '../lib/keyed'
import { Link, useBack } from '../concepts/nav'
import { usePersistentState } from '../hooks/usePersistentState'
import i18nUi from '../data/i18n/ui.json'
import { DAY_MS } from '../lib/storage'
import { emptyCard, isCardEmpty, type CareCard } from '../data/careCard'
import { useState } from 'react'
import { CareCardView, careCardHeading, careCardMailHtml } from '../components/careCard/CareCardView'
import { sendHtmlToEr } from '../lib/mail'
import { LineIcon } from '../components/LineIcon'
import styles from './CareCardViewPage.module.css'

type Lang = 'he' | 'en' | 'ru'

/** The card as the staff reads it: Hebrew, on black. */
export function CareCardViewPage() {
  const lang: Lang = 'he'
  const [card] = usePersistentState<CareCard>('care-card', emptyCard, DAY_MS)
  const back = useBack()
  // the card to the ER's mail, only when the parent presses the button
  const [mail, setMail] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const ui = keyed((i18nUi as unknown as Record<Lang, { cardView: Record<string, string>; buttons: { back: string } }>)[lang], 'i18n/ui')
  const cv = ui.cardView
  // "sending…": the same word as the feedback page's
  const sendingText = keyed((i18nUi as unknown as Record<Lang, { storyFeedback: { sending: string } }>)[lang], 'i18n/ui').storyFeedback.sending
  const emptyTitle = keyed((i18nUi as unknown as Record<Lang, { card: { empty: { title: string; hint: string } } }>)[lang], 'i18n/ui').card.empty
  if (isCardEmpty(card)) {
    return (
      <div className={styles.empty}>
        <h1>{emptyTitle.title}</h1>
        <p>{emptyTitle.hint}</p>
        <Link to="/card" className={styles.emptyBtn}>
          {cv.fill}
        </Link>
      </div>
    )
  }

  const heading = careCardHeading(card, lang)
  const sendMail = async () => {
    setMail('sending')
    try {
      const pad = (n: number) => String(n).padStart(2, '0')
      const now = new Date()
      const date = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`
      const logo = new URL(`${import.meta.env.BASE_URL}mail/laniado-logo.png`, window.location.origin).href
      await sendHtmlToEr(cv.emailTopic, careCardMailHtml(card, cv.emailFooter.replace('{date}', date), logo))
      setMail('sent')
    } catch (error) {
      console.warn(error)
      setMail('failed')
    }
  }

  return (
    <div className={styles.staffScreen}>
      <div className="app-container">
        <div className={`${styles.card} app-print-area`}>
          <div className={styles.cardHead}>
            <span className={styles.cardHeadIcon} aria-hidden>
              <LineIcon id="card-about" size={28} />
            </span>
            <div>
              <div className={styles.cardTitle}>{heading.title}</div>
              {heading.age && <div className={styles.cardAge}>{heading.age}</div>}
            </div>
            {/* the Laniado ER heart: the card is for this ER's staff */}
            <img className={styles.cardLogo} src="/logos/laniado-heart.webp" alt="" />
          </div>
          <CareCardView lineIcons classes={{ rows: styles.rows, row: styles.row, label: styles.label, value: styles.value }} />
        </div>
        {/* the parent's way out of the card, once the staff has read it */}
        <p className={`${styles.emailHint} app-no-print`}>{cv.emailHint}</p>
        <div className={`${styles.actions} app-no-print`}>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.actionMain}`}
            onClick={sendMail}
            disabled={mail === 'sending' || mail === 'sent'}
            aria-busy={mail === 'sending'}
          >
            {mail === 'sending' ? sendingText : mail === 'sent' ? cv.emailSent : cv.email}
          </button>
          <button type="button" className={styles.actionBtn} onClick={() => back('/card')}>
            {ui.buttons.back}
          </button>
        </div>
        <p className={`${styles.emailStatus} app-no-print`} role="status">{mail === 'failed' && cv.emailFailed}</p>
      </div>
    </div>
  )
}
