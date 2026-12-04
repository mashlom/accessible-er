import { keyed } from '../../../lib/keyed'
import { Link } from '../../nav'
import { useLocation, useSearchParams } from 'react-router-dom'
import { withoutEmoji } from '../../quest/components/ButtonIcon'
import { blocksFor } from '../../quest/pages/CelebratePage'
import { useI18n } from '../../../hooks/useI18n'
import homeTexts from '../../../data/parent/home.json'
import { Scene } from '../components/kit'
import shell from '../story.module.css'
import { LineIcon } from '../../../components/LineIcon'
import styles from '../pages.module.css'

/**
 * Discharge as its own scene (Keren & Rotem's feedback): going home is a
 * transition too, and the reaction to the visit often arrives only later,
 * at home. The texts are in parent/home.json.
 */
const emojis = ['📝', '🚪', '🏠', '🧰', '🩺']

/** Staying in the hospital: the same texts as the last sheet's "continue hospitalization" in the worlds */
function StayTips() {
  const { lang } = useI18n()
  const blocks = blocksFor(lang, 'admission')
  return (
    <div className={styles.tips}>
      {blocks.map((b, i) => (
        <div key={b.title} className={styles.tip}>
          <span className={styles.tipEmoji} aria-hidden><LineIcon id={`end-admission-${i}`} emoji={b.emoji} size={22} /></span>
          <div>
            {b.title && <h2 className={styles.tipTitle}>{b.title}</h2>}
            <p className={styles.tipBody}>{b.body}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export function GoingHomePage() {
  const { lang, dir, t } = useI18n()
  // opened from another page (not a home tile): a "back" to it
  const from = (useLocation().state as { from?: string } | null)?.from
  const cameFrom = from && from !== '/' ? from : undefined
  const tx = keyed(homeTexts[lang], 'parent/home').goingHome
  const [params, setParams] = useSearchParams()
  const stay = params.has('stay')
  // the two ends of the visit are two equal tabs; the choice is in the address (?stay=1), replaced, not pushed
  const pick = (toStay: boolean) => setParams(toStay ? { stay: '1' } : {}, { replace: true, state: { from } })
  return (
    <div dir={dir} lang={lang} className={styles.trailLook} style={{ textAlign: 'start' }}>
    <Scene back={cameFrom} title={t('ui.tiles.discharge.title')}>
      <div className={styles.endTabs} role="tablist">
        {([false, true] as const).map((isStay) => (
          <button
            key={String(isStay)}
            type="button"
            role="tab"
            aria-selected={stay === isStay}
            className={styles.endTab}
            onClick={() => pick(isStay)}
          >
            <LineIcon id={isStay ? 'tile-admission' : 'going-home'} size={22} />
            {withoutEmoji(t(isStay ? 'ui.buttons.admission' : 'ui.buttons.discharge'))}
          </button>
        ))}
      </div>

      {stay ? <StayTips /> : (<>
      <p className={styles.trailSub}>{tx.subtitle}</p>
      <div className={styles.tips}>
        {tx.blocks.map(([rawTitle, body], i) => {
          // the first title is the same as the celebration's first title (one key)
          const title = rawTitle ?? t('ui.celebrate.discharge.0.title')
          return (
          <div key={title} className={styles.tip}>
            <span className={styles.tipEmoji} aria-hidden>
              <LineIcon id={`end-discharge-${i}`} emoji={emojis[i]} size={22} />
            </span>
            <div>
              <h2 className={styles.tipTitle}>{title}</h2>
              <p className={styles.tipBody}>{body}</p>
            </div>
          </div>
          )
        })}
        {/* the sixth card: Laniado's own discharge leaflets (one PDF, its contents page links each topic; in Hebrew) */}
        <a
          href={`${import.meta.env.BASE_URL}discharge/laniado-leaflets.pdf`}
          target="_blank"
          rel="noopener"
          className={`${styles.tip} ${styles.tipLink}`}
        >
          <span className={styles.tipEmoji} aria-hidden><LineIcon id="tile-card" emoji="📄" size={22} /></span>
          <div>
            <h2 className={styles.tipTitle}>{tx.leaflets} (PDF)</h2>
            {tx.leafletsNote && <p className={styles.tipBody}>{tx.leafletsNote}</p>}
          </div>
        </a>
      </div>

      <div className={styles.center} style={{ marginTop: 'var(--space-5)' }}>
        <p style={{ fontWeight: 700, fontSize: 16, color: '#0f0341', fontFamily: 'Rubik, var(--font)' }}>
          {tx.closing}
        </p>
      </div>

      <div className={`${styles.actions} ${styles.actionsSingle}`}>
        <Link to="/feedback" className={shell.bigBtn}>
          {tx.feedback}
        </Link>
      </div>

      </>)}
    </Scene>
    </div>
  )
}
