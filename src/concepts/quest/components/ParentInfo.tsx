import { lockBodyScroll } from '../../../lib/scrollLock'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from '../../nav'
import { SensoryBar } from '../../../components/SensoryBar'
import { parentJourney, parentProcedure } from '../../../data/parent'
import { useQuestProgress, REQUIRED_STAGES } from '../useQuestProgress'
import { useI18n } from '../../../hooks/useI18n'
import { PARENT_WORLD, useParentTheme as useQuestTheme } from '../useQuestTheme'
import { designVars, getTheme, themes } from '../themes'
import { worldText, type WorldLang } from '../../../data/child/worlds'
import { ProcedureLineIcon } from './ProcedureLineIcon'
import { keyed } from '../../../lib/keyed'
import homeTexts from '../../../data/parent/home.json'
import { useMoreBelow } from '../useMoreBelow'
import { LineIcon } from '../../../components/LineIcon'
import { withoutEmoji } from './ButtonIcon'
import css from '../quest.module.css'
import { HardNowButton } from './HardNowButton'
import { WhoIsWho } from './WhoIsWho'
import { useQuestTheme as useWorldTheme } from '../useQuestTheme'

/** Open-book icon from the ocean mockup (drawn inside a 24×24 circle at 33,888 in the frame) */
const BOOK_PATH = 'M40.75 903C41.3553 903 41.9445 903.066 42.5176 903.197C43.0907 903.328 43.6606 903.525 44.2273 903.788V896.4C43.6992 896.1 43.139 895.875 42.5466 895.725C41.9542 895.575 41.3553 895.5 40.75 895.5C40.2864 895.5 39.8259 895.544 39.3688 895.631C38.9116 895.719 38.4705 895.85 38.0455 896.025V903.45C38.4962 903.3 38.9437 903.188 39.3881 903.113C39.8324 903.038 40.2864 903 40.75 903ZM45.7727 903.788C46.3394 903.525 46.9093 903.328 47.4824 903.197C48.0555 903.066 48.6447 903 49.25 903C49.7136 903 50.1676 903.038 50.6119 903.113C51.0563 903.188 51.5038 903.3 51.9545 903.45V896.025C51.5295 895.85 51.0884 895.719 50.6312 895.631C50.1741 895.544 49.7136 895.5 49.25 895.5C48.6447 895.5 48.0458 895.575 47.4534 895.725C46.861 895.875 46.3008 896.1 45.7727 896.4V903.788ZM45 906C44.3818 905.525 43.7121 905.156 42.9909 904.894C42.2697 904.631 41.5227 904.5 40.75 904.5C40.2091 904.5 39.6778 904.569 39.1562 904.706C38.6347 904.844 38.1356 905.038 37.6591 905.288C37.3886 905.425 37.1278 905.419 36.8767 905.269C36.6256 905.119 36.5 904.9 36.5 904.613V895.575C36.5 895.438 36.5354 895.306 36.6063 895.181C36.6771 895.056 36.7833 894.963 36.925 894.9C37.5174 894.6 38.1356 894.375 38.7795 894.225C39.4235 894.075 40.0803 894 40.75 894C41.497 894 42.2278 894.094 42.9426 894.281C43.6574 894.469 44.3432 894.75 45 895.125C45.6568 894.75 46.3426 894.469 47.0574 894.281C47.7722 894.094 48.503 894 49.25 894C49.9197 894 50.5765 894.075 51.2205 894.225C51.8644 894.375 52.4826 894.6 53.075 894.9C53.2167 894.963 53.3229 895.056 53.3938 895.181C53.4646 895.306 53.5 895.438 53.5 895.575V904.613C53.5 904.9 53.3744 905.119 53.1233 905.269C52.8722 905.419 52.6114 905.425 52.3409 905.288C51.8644 905.038 51.3653 904.844 50.8438 904.706C50.3222 904.569 49.7909 904.5 49.25 904.5C48.4773 904.5 47.7303 904.631 47.0091 904.894C46.2879 905.156 45.6182 905.525 45 906Z'

const WAIT_PROCS = ['weight', 'temperature', 'saturation', 'blood-pressure']

/** Floating pill on the map that opens the parent-facing details of the current stage in a bottom sheet. */
interface ParentInfoProps {
  stageId?: string
  inline?: boolean
  /** Open straight on this procedure's details (from the procedure's own child page) */
  initialProc?: string
  /** A screen that isn't a stage (the world choice): its own sheet instead of the stage's */
  sheet?: (onClose: () => void) => ReactNode
  className?: string
}

export function ParentInfo({ stageId: stageOverride, inline, initialProc, sheet, className }: ParentInfoProps) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()
  const { active } = useQuestProgress()
  const triggerRef = useRef<HTMLButtonElement>(null)

  const stageId = stageOverride ?? active?.id ?? REQUIRED_STAGES[REQUIRED_STAGES.length - 1]

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <>
      {/* the same pill with the book icon in every world (the ocean's design) */}
      <button
        ref={triggerRef}
        type="button"
        className={[css.parentBtnOcean, inline ? css.parentBtnOceanInline : '', className ?? ''].join(' ')}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <span className={css.parentBtnOceanPill}>
          {t('ui.buttons.parentInfo')}
          <svg viewBox="33 888 24 24" className={css.parentBtnOceanIcon} aria-hidden>
            <rect x="33" y="888" width="24" height="24" rx="12" />
            <path d={BOOK_PATH} />
          </svg>
        </span>
      </button>
      {/* a screen's own sheet goes to the page body: the top bar it is opened from would clip it */}
      {open && (sheet ? createPortal(sheet(close), document.body) : <ParentSheet stageId={stageId} onClose={close} initialProc={initialProc} />)}
    </>
  )
}

/** The parent's sheet on the world choice: what this part of the app is, and the way to the home page */
export function WorldChoiceParentSheet({ onClose }: { onClose: () => void }) {
  const { t, lang, dir } = useI18n()
  const home = keyed(homeTexts[lang as keyof typeof homeTexts] ?? homeTexts.he, 'parent/home')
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

  return (
    <div className={css.sheetBackdrop} onClick={onClose}>
      <div
        className={`${css.sheet} ${css.worldSheet}`}
        style={designVars(getTheme(PARENT_WORLD).design)}
        // the sheet is drawn outside the shell (in the page body), so it takes the language's direction itself
        dir={dir}
        lang={lang}
        role="dialog"
        aria-modal="true"
        aria-label={t('ui.buttons.parentInfo')}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className={css.sheetHandle} onClick={onClose} aria-label={t('ui.buttons.close')}>
          <span aria-hidden />
        </button>
        <section className={css.sheetCard}>
          {/* the label is the home page's own words: the child's world / games in the ER */}
          <p className={css.sheetHint}>{home.childLabel} / {home.start.title}</p>
          <h2>{t('ui.worldChoiceParent.title')}</h2>
          <p>{t('ui.worldChoiceParent.text')}</p>
          <a href="#/" className={css.calmLink}>{t('ui.worldChoiceParent.about')}</a>
        </section>
        {/* every world follows the same route: what each one is, in one line */}
        <section className={css.sheetCard}>
          {themes.map((w) => (
            <p key={w.id}>
              <strong>{worldText(w.id, lang as WorldLang)?.name ?? w.name}:</strong> {t(`ui.worldChoiceParent.worlds.${w.id}`)}
            </p>
          ))}
        </section>
      </div>
    </div>
  )
}

/** The sheet itself is exported for the books: the picture book opens it under its child pages. */
export function ParentSheet({
  stageId,
  onClose,
  initialProc,
  questLinks = true,
}: {
  stageId: string
  onClose: () => void
  initialProc?: string
  /** the reason/card links lead into the quest, so the books hide them */
  questLinks?: boolean
}) {
  const { t, lang, dir } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)
  // a procedure's details slide in inside this same sheet
  const [proc, setProc] = useState<string | null>(initialProc ?? null)
  const procRef = useRef(proc)
  procRef.current = proc
  const { theme: world } = useWorldTheme()
  const [cast, setCast] = useState(false)
  const castRef = useRef(cast)
  castRef.current = cast

  useEffect(() => {
    closeRef.current?.focus()
    const unlock = lockBodyScroll()
    // Escape first steps back from a procedure to the overview, then closes the sheet
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || castRef.current) return
      if (procRef.current && !initialProc) setProc(null)
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      unlock()
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const data = parentJourney(lang).find((j) => j.id === stageId)
  if (!data) return null

  // the shadow over the footer while there is more to scroll, as on the child's sheets
  const moreRef = useMoreBelow<HTMLDivElement>()
  const singleProcId = data.procedureIds?.length === 1 ? data.procedureIds[0] : undefined
  const singleProc = singleProcId ? parentProcedure(lang, singleProcId) : undefined

  return (
    <div className={css.sheetBackdrop} onClick={onClose}>
      <div
        ref={moreRef}
        className={`${css.sheet} ${css.worldSheet}`}
        // the parent's sheet keeps the parent's colours in every world
        style={designVars(getTheme(PARENT_WORLD).design)}
        role="dialog"
        aria-modal="true"
        aria-label={t('ui.buttons.parentInfo')}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className={css.sheetHandle}
          onClick={onClose}
          aria-label={t('ui.buttons.close')}
        >
          <span aria-hidden />
        </button>

        {proc ? (
          <ProcedurePanel pid={proc} onBack={initialProc ? undefined : () => setProc(null)} />
        ) : (
          <>
        {data.sensory && <SensoryBar sensory={data.sensory} ocean />}
        {(singleProc?.who || data.waitRange) && (
          <p className={css.sheetWait}>
            {singleProc?.who && <span>👤 {singleProc.who}</span>}
            {singleProc?.who && data.waitRange && <span> · </span>}
            {data.waitRange && <span>{t('ui.labels.adult.estimated')} {data.waitRange}</span>}
          </p>
        )}

        {data.meaning && (
          <section className={css.sheetCard}>
            <h2>{t('ui.labels.adult.weAreHere')}</h2>
            <p>{data.meaning}</p>
          </section>
        )}

        {singleProc ? (
          <>
            <section className={css.sheetCard}>
              <h2>{t('ui.labels.adult.whatActuallyHappens')}</h2>
              <p>{singleProc.what}</p>
            </section>
            <section className={css.sheetCard}>
              <h2>{t('ui.labels.adult.childMayFeel')}</h2>
              <p>{singleProc.feel}</p>
            </section>
          </>
        ) : (
          data.whatHappens && (
            <section className={css.sheetCard}>
              <h2>
                {t('ui.labels.adult.whatHappens')}
              </h2>
              <p>{data.whatHappens}</p>
            </section>
          )
        )}

        {data.challenge && (
          <section className={css.sheetCard}>
            <h2>{t('ui.labels.adult.challenge')}</h2>
            <p>{data.challenge}</p>
            {stageId === 'reception' && (
              <>
                <p className={css.sheetHint}>{t('ui.labels.adult.cardHint')}</p>
                {/* the card is the parent's on every page: the quest opens its own card screen, the books open the shared one */}
                {questLinks ? (
                  <Link to="/card" state={{ from: `/stage/${stageId}` }} className={css.calmLink}>{t('ui.buttons.cardForStaff')}</Link>
                ) : (
                  <a href="#/card" className={css.calmLink}>{t('ui.buttons.cardForStaff')}</a>
                )}
              </>
            )}
          </section>
        )}

        {stageId === 'wait-before-triage' && (
          <section className={css.sheetCard}>
            <h2>{t('ui.labels.adult.prepareMeasurements')}</h2>
            {data.nextStagePrepare && <p>{data.nextStagePrepare}</p>}
            {WAIT_PROCS.map((pid) => {
              const proc = parentProcedure(lang, pid)
              if (!proc) return null
              return (
                <div key={pid} className={css.sheetProc}>
                  <strong>{proc.emoji} {proc.title}</strong>
                  <p>{proc.what} {proc.feel}</p>
                  <p>💡 {proc.prepare}</p>
                </div>
              )
            })}
          </section>
        )}

        {stageId !== 'wait-before-triage' && data.nextStagePrepare && (
          <section className={css.sheetCard}>
            <h2>{t('ui.tiles.procedures.title')}</h2>
            <p>{data.nextStagePrepare}</p>
          </section>
        )}

        {(() => {
          const asks = singleProc?.adaptations?.length ? singleProc.adaptations : data.canAsk
          return asks && asks.length > 0 ? (
            <section className={css.sheetCard}>
              <h2>{t('ui.tiles.requests.title')}</h2>
              <ul>
                {asks.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          ) : null
        })()}

        {!singleProc && data.procedureIds && data.procedureIds.length > 0 && stageId !== 'wait-before-triage' && (
          <section className={css.sheetCard}>
            <h2>{t('ui.labels.adult.stageProcedures')}</h2>
            <ul className={css.sheetLinks}>
              {data.procedureIds.map((pid) => {
                const proc = parentProcedure(lang, pid)
                return (
                  <li key={pid}>
                    <button type="button" className={css.sheetProcBtn} onClick={() => setProc(pid)}>
                      <span>{proc?.emoji} {proc?.title ?? pid}</span>
                      <span aria-hidden>{dir === 'rtl' ? '‹' : '›'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* who is who: the world's characters and who each stands for in the ER */}
        {world.cast && (
          <section className={css.sheetCard}>
            <button type="button" className={css.calmLink} onClick={() => setCast(true)} aria-haspopup="dialog">
              👥 {t('ui.cast.title')}
            </button>
          </section>
        )}
          </>
        )}
        {cast && <WhoIsWho theme={world} onClose={() => setCast(false)} />}

        {/* Parent side: close. "It's hard for us" is the heart in the bottom right corner (HardNowButton), as on the map. */}
        {(
          <div className={css.sheetFooter}>
            {/* the heart first (at the right in Hebrew), on the same line as «סגירה» */}
            <HardNowButton inSheet />
            <button type="button" className={`${css.worldBtn} ${css.worldBtnBack}`} onClick={onClose}>
              {t('ui.buttons.close')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/** One procedure's details for the parent, shown inside the parent sheet (slides in from the "forward" side) */
/** withHead: false where the page above already titles the procedure */
export function ProcedurePanel({ pid, onBack, withHead = true, look, chips, white }: { pid: string; onBack?: () => void; withHead?: boolean; /** the parent's own procedure page (from the home): white cards with line icons */ look?: 'home'; /** the who and the time as pills in one row (the trail's procedure sheet, Shevi) */ chips?: boolean; /** white cards with the icons in lilac circles (the procedure page, Shevi) */ white?: boolean }) {
  const home = look === 'home'
  const card = home ? `${css.sheetCard} ${css.cardSectionHome} ${white ? css.cardSectionWhite : ''}` : css.sheetCard
  // a part's heading, with its line icon in the home's look
  const head = (icon: string, text: string) =>
    home ? (
      <h2 className={css.cardHeadingIcon}>
        <span className={css.cardHeadingIconBox} aria-hidden><LineIcon id={icon} size={20} /></span>
        {text}
      </h2>
    ) : (
      <h2>{text}</h2>
    )
  const { t, lang, dir } = useI18n()
  const { theme } = useQuestTheme()
  const proc = parentProcedure(lang, pid)
  const narrative = theme.procedureNarratives?.[pid]
  if (!proc) return null

  return (
    <div className={css.procPanel} style={{ '--slide': dir === 'rtl' ? -1 : 1 } as React.CSSProperties}>
      {onBack && (
        <button type="button" className={css.procBack} onClick={onBack} aria-label={t('ui.buttons.back')}>
          <span aria-hidden>{dir === 'rtl' ? '→' : '←'}</span>
        </button>
      )}

      {withHead && (
        <header className={css.procHead}>
          <span className={css.procIcon} aria-hidden><ProcedureLineIcon id={pid} emoji={proc.emoji} /></span>
          <div className={css.procHeadText}>
            <h2>{proc.title}</h2>
            {narrative && <p>{narrative}</p>}
          </div>
        </header>
      )}

      {(proc.who || proc.duration) && (
        <p className={home ? `${css.sheetWait} ${css.sheetWaitIcons} ${chips ? css.sheetWaitChips : ''}` : css.sheetWait}>
          {proc.who && <span>{home ? <LineIcon id="request-1" size={16} /> : '👤'} {proc.who}</span>}
          {!home && proc.who && proc.duration && <span> · </span>}
          {proc.duration && <span>{home ? <><LineIcon id="wait-times" size={16} /> {withoutEmoji(t('ui.labels.adult.estimated'))}</> : t('ui.labels.adult.estimated')} {proc.duration}</span>}
        </p>
      )}

      {proc.what && (
        <section className={card}>
          {head('proc-what', t('ui.labels.adult.whatActuallyHappens'))}
          <p>{proc.what}</p>
        </section>
      )}
      {proc.feel && (
        <section className={card}>
          {head('card-calming', t('ui.labels.adult.childMayFeel'))}
          <p>{proc.feel}</p>
        </section>
      )}
      {proc.prepare && (
        <section className={card}>
          {head('show', t('ui.tiles.procedures.title'))}
          <p>{proc.prepare}</p>
        </section>
      )}
      {proc.adaptations && proc.adaptations.length > 0 && (
        <section className={card}>
          {head('card-asks', t('ui.tiles.requests.title'))}
          <ul>
            {proc.adaptations.map((item: string, i: number) => <li key={i}>{item}</li>)}
          </ul>
        </section>
      )}

    </div>
  )
}
