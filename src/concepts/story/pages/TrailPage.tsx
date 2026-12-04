import { stationType } from '../stationTypes'
import { useLocation } from 'react-router-dom'
import { keyed } from '../../../lib/keyed'
import { useI18n } from '../../../hooks/useI18n'
import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGoBackTo } from '../../nav'
import { ProcedureSheet } from '../components/ProcedureSheet'
import { Link } from '../../nav'
import { getStageIndex } from '../../../data/journey'
import { parentJourney, parentProcedure } from '../../../data/parent'
import { parentPaths } from '../../../data/parent/paths'
import homeTexts from '../../../data/parent/home.json'
import { useVisitReason } from '../../../hooks/useVisitReason'
import { usePersistentState } from '../../../hooks/usePersistentState'
import { DAY_MS } from '../../../lib/storage'
import shell from '../story.module.css'
import styles from '../pages.module.css'
import { TitleRow } from '../components/kit'
import { LineIcon } from '../../../components/LineIcon'
import { SensoryBar } from '../../../components/SensoryBar'

/**
 * "Our trail" — the visit as a winding trail of stops. The child's own
 * figure stands on the current stop, passed stops get a star. Opening a
 * stop tells what it means, what may be hard, and what can be asked for
 * (the spec's status + meaning + action, not status alone).
 *
 * Shares `journey-stage` with the calm concept, so a family that switches
 * concepts mid-visit keeps their place.
 */
export function TrailPage() {
  const fromParent = (useLocation().state as { from?: string } | null)?.from === '/parent'
  const { lang, dir, t } = useI18n()
  const tx = keyed(homeTexts[lang], 'parent/home').trail
  const home = keyed(homeTexts[lang], 'parent/home')
  // waiting (until we are called) or duration (of the step itself), as the old times page said (issue #250)
  const kindLabel = (kind?: string) => (kind === 'duration' ? home.wait.duration : home.wait.wait).replace(/^\S+\s/, '')
  const { reasonId } = useVisitReason()
  const path = reasonId ? parentPaths(lang).find((p) => p.id === reasonId) : undefined
  const [currentId, setCurrentId] = usePersistentState<string | null>(
    'journey-stage',
    null,
    DAY_MS,
  )
  // a procedure opened from a station: a sheet over the trail (#/trail/<procedure>), closed back to the trail
  const { pid: sheetPid } = useParams()
  const goBackTo = useGoBackTo()
  const closeSheet = useCallback(() => goBackTo('/trail'), [goBackTo])
  const [openId, setOpenId] = useState<string | null>(currentId ?? parentJourney(lang)[0].id)

  const currentIndex = currentId ? getStageIndex(currentId) : -1

  return (
    <div className={`${shell.page} ${styles.trailLook}`} dir={dir} lang={lang}>
      {/* the reason sits on top and quiet: it is rarely changed */}
      {path ? (
        <div className={`${styles.reasonStrip} ${styles.trailReason}`}>
          <span className={styles.reasonStripEmoji} aria-hidden>
            <LineIcon id={`reason-${path.id}`} emoji={path.emoji} size={22} />
          </span>
          {/* one line, as in Shevi's design: "we came today because of" and the reason in bold */}
          <span className={styles.reasonStripText}>
            <span className={styles.reasonStripLabel}>{home.reasonLabel}</span>{' '}
            <strong>{path.label}</strong>
          </span>
          <Link to="/reason" className={styles.reasonStripChange}>
            {home.reasonChange}
          </Link>
        </div>
      ) : (
        <Link to="/reason" className={`${styles.reasonStrip} ${styles.trailReason}`}>
          <span className={styles.reasonStripText}>
            {home.reason.title}
            <span className={styles.reasonStripDesc}>{home.reason.desc}</span>
          </span>
        </Link>
      )}

      <header className={styles.trailHead}>
        {(() => {
          const title = (
            <h1 className={styles.trailTitle}>
              {t('ui.tiles.journey.title')}
              <span className={styles.trailLead}>{tx.lead}</span>
            </h1>
          )
          // opened from the parent's page: back to it
          return fromParent ? <TitleRow fallback="/parent">{title}</TitleRow> : title
        })()}
        <p className={styles.trailSub}>{tx.together}</p>
        <p className={styles.trailSub}>{tx.subtitle}</p>
      </header>

      {/* where we are: the map is reached from the trail (not from the home) */}
      <Link to="/map" state={{ from: '/trail' }} className={`${styles.crossLink} ${styles.trailMapLink}`}>
        <span className={styles.stopIcon} aria-hidden><LineIcon id="map" size={22} /></span>
        <span className={styles.stopTitleBox}>
          <span className={styles.stopTitle}>{t('ui.tiles.map.title')}</span>
          <span className={styles.stopTimeLine}>{tx.mapSub}</span>
        </span>
      </Link>

      {/* what the circles' colours mean (Rotem's station types) */}
      <ul className={styles.typeLegend}>
        {(['admin', 'assess', 'doctor', 'tests'] as const).map((k) => (
          <li key={k}>
            <span className={styles.typeDot} data-type={k} aria-hidden />
            {tx.types[k]}
          </li>
        ))}
      </ul>
      <ol className={styles.trail}>
        {parentJourney(lang).map((stage, i) => {
          const isHere = stage.id === currentId
          const isDone = currentIndex > -1 && i < currentIndex
          const isOpen = openId === stage.id
          return (
            <li key={stage.id} className={`${styles.stop} ${currentIndex > -1 && i < currentIndex ? styles.stopPassed : ''}`}>
              {/* as in Shevi's design: the station's circle inside its card, beside the icon and the name */}
              <div className={`${styles.stopCard} ${isHere ? styles.stopCardHere : ''}`}>
                <button
                  type="button"
                  className={styles.stopHead}
                  onClick={() => setOpenId(isOpen ? null : stage.id)}
                  aria-expanded={isOpen}
                  aria-label={`${stage.title}${isHere ? tx.hereSuffix : ''}`}
                >
                  <span
                    className={`${styles.stopDot} ${isDone ? styles.stopDone : ''} ${isHere ? styles.stopHere : ''}`}
                    aria-hidden
                  >
                    {isDone ? '✓' : i + 1}
                  </span>
                  <span className={styles.stopIcon} data-type={stationType[stage.id]} aria-hidden>
                    <LineIcon id={`stage-${stage.id}`} emoji={stage.emoji} size={22} />
                  </span>
                  <span className={styles.stopTitleBox}>
                    {/* as in Shevi's "זמנים משוערים": the number in the name, a tick for a passed station */}
                    <span className={styles.stopTitle}>
                      <span className={isDone ? styles.stopNumDone : undefined}>{isDone ? '✓' : `${i + 1}.`}</span> {stage.title}
                    </span>
                    {/* closed, the estimated time sits under the name; opened, it moves to the card's foot */}
                    {!isOpen && stage.waitRange && (
                      <span className={styles.stopTimeLine}>
                        <img src={`${import.meta.env.BASE_URL}icons/hourglass.svg`} alt="" aria-hidden width={16} height={16} /> {kindLabel(stage.waitKind)}: {stage.waitRange}
                      </span>
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className={styles.stopDetail}>
                    <p className={styles.stopMeaning}>{stage.meaning}</p>
                    {/* the same sensory card as the parent's sheet in the worlds (issue #250) */}
                    {stage.sensory && <SensoryBar sensory={stage.sensory} ocean />}
                    <div className={styles.detailBox}>
                      <h3 className={styles.detailLabel}>{t('ui.labels.adult.whatHappens')}</h3>
                      <p>{stage.whatHappens}</p>
                    </div>
                    <div className={styles.detailBox}>
                      <h3 className={styles.detailLabel}>{t('ui.labels.adult.challenge')}</h3>
                      <p>{stage.challenge}</p>
                    </div>
                    <div className={styles.detailBox}>
                      <h3 className={styles.detailLabel}>{t('ui.tiles.requests.title')}</h3>
                      <ul className={styles.askList}>
                        {stage.canAsk.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>

                    {stage.procedureIds && stage.procedureIds.length > 0 && (
                      <div className={styles.prepRow}>
                        {stage.procedureIds.map((pid) => {
                          const p = parentProcedure(lang, pid)
                          if (!p) return null
                          return (
                            <Link key={pid} to={`/trail/${pid}`} className={styles.prepLink}>
                              {p.title}
                            </Link>
                          )
                        })}
                      </div>
                    )}

                    <div className={styles.stopFoot}>
                      {stage.waitRange ? (
                        <span className={styles.stopWait}>
                          <img src={`${import.meta.env.BASE_URL}icons/hourglass.svg`} alt="" aria-hidden width={16} height={16} /> {kindLabel(stage.waitKind)}: {stage.waitRange}
                        </span>
                      ) : <span />}
                      <button
                        type="button"
                        className={`${styles.hereBtn} ${isHere ? styles.hereBtnOn : ''}`}
                        onClick={() => setCurrentId(isHere ? null : stage.id)}
                        aria-pressed={isHere}
                      >
                        {isHere ? tx.hereOn : t('ui.labels.adult.weAreHere')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {/* the note in a peach box, its first sentence bold, as in Shevi's design */}
      <p className={styles.trailNote}>
        <strong>{tx.note.split(/(?<=\.)\s/)[0]}</strong>{' '}
        {tx.note.split(/(?<=\.)\s/).slice(1).join(' ')}
      </p>

      {/* the end of the visit, one button (the meeting of 30.11): going home and staying in the hospital are both inside */}
      <div className={styles.outcomeLinks}>
        <Link to="/going-home" state={{ from: '/trail' }} className={styles.crossLink}>
          <span className={styles.stopIcon} aria-hidden><LineIcon id="going-home" size={22} /></span>
          {t('ui.tiles.discharge.title')}
        </Link>
      </div>
      {sheetPid && <ProcedureSheet pid={sheetPid} onClose={closeSheet} />}
    </div>
  )
}
