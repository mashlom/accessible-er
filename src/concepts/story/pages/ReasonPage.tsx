import { stationType } from '../stationTypes'
import { keyed } from '../../../lib/keyed'
import { Link } from '../../nav'
import { Scene, Panel, Note } from '../components/kit'
import { parentPaths } from '../../../data/parent/paths'
import homeTexts from '../../../data/parent/home.json'
import { useI18n } from '../../../hooks/useI18n'
import { useVisitReason } from '../../../hooks/useVisitReason'
import shell from '../story.module.css'
import { LineIcon } from '../../../components/LineIcon'
import styles from '../pages.module.css'

/** "Why we came today?" — the answer draws the family's stepping-stone route. */
export function ReasonPage() {
  const { reasonId, setReason, clearReason } = useVisitReason()
  const { lang, dir } = useI18n()
  const tx = keyed(homeTexts[lang], 'parent/home').reason
  const all = parentPaths(lang)
  const path = reasonId ? all.find((p) => p.id === reasonId) : undefined

  return (
    <div dir={dir} lang={lang} className={styles.trailLook}>
    <Scene title={tx.title} subtitle={tx.subtitle} back="/">
      <div className={styles.reasonGrid} role="radiogroup" aria-label={tx.aria}>
        {all.map((p) => {
          const on = p.id === reasonId
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`${styles.reasonBtn} ${on ? styles.reasonBtnOn : ''}`}
              onClick={() => setReason(p.id)}
            >
              <span className={styles.reasonEmoji} aria-hidden>
                <LineIcon id={`reason-${p.id}`} emoji={p.emoji} size={22} />
              </span>
              <span>
                <span className={styles.reasonName}>{p.label}</span>
                <span className={styles.reasonBlurb}>{p.blurb}</span>
              </span>
              <span className={styles.reasonCheck} aria-hidden>
                {on ? '✓' : ''}
              </span>
            </button>
          )
        })}
      </div>

      {path && (
        <div className={shell.stack} style={{ marginTop: 'var(--space-4)' }}>
          <Panel title={tx.routeHeading} emoji={path.emoji} icon={<LineIcon id="trail" size={22} />}>
            {/* the same numbered cards as "Our trail", compact (issue #250: one look in both places) */}
            <ol className={`${styles.trail} ${styles.trailCompact}`}>
              {path.route.map((stop, i) => {
                const icon = stop.stageId ? `stage-${stop.stageId}` : stop.procedureId ? 'stage-tests' : 'stage-decision'
                return (
                  <li key={i} className={styles.stop}>
                    <div className={styles.stopCard}>
                      <div className={styles.stopHead}>
                        <span className={styles.stopDot} aria-hidden>{i + 1}</span>
                        <span className={styles.stopIcon} data-type={stop.stageId ? stationType[stop.stageId] : stop.procedureId ? 'tests' : undefined} aria-hidden><LineIcon id={icon} size={22} /></span>
                        <span className={styles.stopTitleBox}>
                          <span className={styles.stopTitle}>
                            {`${i + 1}. `}{stop.procedureId ? <Link to={`/show/${stop.procedureId}`}>{stop.title}</Link> : stop.title}
                          </span>
                          {stop.optional && <span className={styles.stopTimeLine}>{tx.optional.replace(/^\s*·\s*/, '')}</span>}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
            <div style={{ marginTop: 'var(--space-3)' }}>
              <Note>
                {tx.note}
              </Note>
            </div>
          </Panel>

          <div className={styles.actions}>
            <Link to="/trail" className={shell.bigBtn}>
              {tx.toTrail}
            </Link>
            <button type="button" className={shell.ghostBtn} onClick={clearReason}>
              {tx.clear}
            </button>
          </div>
        </div>
      )}
    </Scene>
    </div>
  )
}
