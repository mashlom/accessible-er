import { keyed } from '../../../lib/keyed'
import { InstallButton } from '../components/InstallButton'
import { isTestMode } from '../../../lib/testMode'
import { useState, type CSSProperties } from 'react'
import { Link } from '../../nav'
import { openHelper } from '../../../components/helper/helperStore'
import { LanguagePicker } from '../../../components/LanguagePicker'
import { useI18n } from '../../../hooks/useI18n'
import { useVisitReason } from '../../../hooks/useVisitReason'
import { parentPaths } from '../../../data/parent/paths'
import homeTexts from '../../../data/parent/home.json'
import i18nUi from '../../../data/i18n/ui.json'
import shell from '../story.module.css'
import styles from '../pages.module.css'
import { themes } from '../../quest/themes'
import { LineIcon } from '../../../components/LineIcon'
import { TitleRow } from '../components/kit'

/** The stages of the home, in the design's order; the names and descriptions come from parent/home.json */
const destinations = [
  { to: '/trail', id: 'trail', emoji: '🛤️', tint: 'var(--s-mint-soft)' },
  { to: '/show', id: 'show', emoji: '🎭', tint: 'var(--s-lilac-soft)' },
  // the map instead of "when it's hard": that one is the floating "קשה לנו כרגע" on every screen
  { to: '/map', id: 'map', emoji: '🗺️', tint: 'var(--s-coral-soft)' },
  { to: '/distract', id: 'distract', emoji: '🫧', tint: 'var(--s-sea-soft)' },
  { to: '/requests', id: 'requests', emoji: '🙋', tint: 'var(--s-grass-soft)' },
  { to: '/going-home', id: 'going-home', emoji: '🏠', tint: 'var(--s-sun-soft)' },
]

type HomeLang = keyof typeof homeTexts

/** The same destination in the calm concept: its title and line come from i18n/ui.json, so the wording is one for the whole app */
const calmTileOf: Record<string, string> = {
  trail: 'journey',
  'wait-times': 'wait-times',
  show: 'procedures',
  card: 'card',
  map: 'map',
  calm: 'calm',
  requests: 'requests',
  'going-home': 'discharge',
  feedback: 'feedback',
  distract: 'distract',
}
type Tile = { name: string; desc: string }
const calmTiles = i18nUi as unknown as Record<HomeLang, { tiles: Record<string, { title: string; desc: string }> }>

/** The home tiles: their names and lines are the app's wording in i18n/ui.json (tiles), in every language */
function tileText(lang: HomeLang, id: string): Tile {
  // staying in the hospital: the words of the last sheet's answer in the worlds (no line under it yet)
  const c = calmTiles[lang].tiles[calmTileOf[id]]
  return { name: c?.title ?? '', desc: c?.desc ?? '' }
}

/**
 * The app's home (the parent side, as in the design): a header with the
 * language choice, the child's world (one big start button, two shared
 * activities), then the parent's centre with the tiles of every stage.
 */
/**
 * The welcome shows once per opening of the app, and only when the app opens on the home: coming back to the home
 * ("דף הבית", back) never shows it, and neither does a home reached after opening the app on another page.
 */
const isHomeHash = () => /^#?\/?(story\/?)?$/.test(window.location.hash)
let welcomedThisLoad = !isHomeHash()
// leaving the home in any way (the floating "קשה לנו כרגע" too) means the welcome is done
window.addEventListener('hashchange', () => { if (!isHomeHash()) welcomedThisLoad = true })

/** a line with [label](/path) links into the app */
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    return m ? <Link key={i} to={m[2]} state={{ from: '/' }} className={styles.aboutLink}>{m[1]}</Link> : part
  })
}

/** under «מה שלומי?»: what the app offers, one line and «עוד…» that opens the rest */
function About({ a }: { a: { lead: string; more: string; less: string; childHead: string; child: string[]; parentHead: string; parent: string[] } }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={styles.about}>
      <p className={styles.aboutLead}>
        {a.lead}{' '}
        {!open && <button type="button" className={styles.aboutToggle} aria-expanded={false} onClick={() => setOpen(true)}>{a.more}</button>}
      </p>
      {open && (
        <>
          <p className={styles.aboutHead}>{a.childHead}</p>
          <ul className={styles.aboutList}>{a.child.map((x, i) => <li key={i}>{withLinks(x)}</li>)}</ul>
          <p className={styles.aboutHead}>{a.parentHead}</p>
          <ul className={styles.aboutList}>{a.parent.map((x, i) => <li key={i}>{withLinks(x)}</li>)}</ul>
          <button type="button" className={styles.aboutToggle} aria-expanded onClick={() => setOpen(false)}>{a.less}</button>
        </>
      )}
    </div>
  )
}

export function WorldPage() {
  const { lang, dir } = useI18n()
  const tx = keyed(homeTexts[lang as HomeLang], 'parent/home') ?? keyed(homeTexts.he, 'parent/home')
  const [welcome, setWelcome] = useState(!welcomedThisLoad)

  if (welcome) {
    return (
      <div className={`${shell.page} ${styles.home} ${styles.welcome}`} dir={dir} lang={lang}>
        <div className={styles.homeTopLine}>
          <div className={styles.homeLang}>
            <LanguagePicker align="start" />
          </div>
        </div>
        <img src={`${import.meta.env.BASE_URL}welcome/hospital.png`} alt="" className={styles.welcomeArt} />
        <div className={styles.welcomeBody}>
        <h1 className={styles.welcomeTitle}>{tx.welcome.title}</h1>
        <p className={styles.welcomeText}>{tx.welcome.text}</p>
        <button
          type="button"
          className={styles.welcomeStart}
          onClick={() => { welcomedThisLoad = true; setWelcome(false); window.scrollTo(0, 0) }}
        >
          {tx.welcome.start}
        </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`${shell.page} ${styles.home}`} dir={dir} lang={lang}>
      <header className={styles.homeHead}>
        {/* the language on the same line as the place's name, at the left edge; the name in the middle */}
        <div className={styles.homeTopLine}>
          <div className={styles.homeLang}>
            <LanguagePicker align="start" />
          </div>
          <span className={styles.homeEyebrow} dir={dir}>{tx.eyebrow}</span>
          {/* the Laniado pediatric ER logo at the right edge: the whole logo on a wide screen, the heart on a phone */}
          <picture className={styles.homeLogo}>
            <source media="(min-width: 600px)" srcSet="/logos/laniado-er.webp" />
            <img src="/logos/laniado-heart.webp" alt={tx.logoAlt} />
          </picture>
        </div>
        <h1 className={styles.homeTitle}>{tx.title}</h1>
        <About a={tx.about} />
      </header>

      <section className={styles.homeSection}>
        <div className={styles.childCards}>
          {/* one big button: its title and line (the same level as the parent's button below), then the six worlds */}
          <a href="#/quest" className={`${styles.childCard} ${styles.childCardWorlds}`}>
            <span className={styles.homeBtnTitle}>
              {tx.childLabel}
            </span>
            <span className={styles.childCardJourney}>{tx.start.journey}</span>
            <span className={styles.childWorldThumbs} aria-hidden>
              {themes.filter((theme) => theme.id !== 'knight').map((theme) => (
                theme.thumbnailOverlay ? (
                  <span
                    key={theme.id}
                    className={styles.childWorldThumb}
                    style={{
                      backgroundImage: `url(${theme.thumbnail ?? theme.bg})`,
                      backgroundSize: theme.thumbnailPiece?.size ?? (theme.thumbnail ? '280%' : 'cover'),
                      backgroundPosition: theme.thumbnailPiece?.position ?? (theme.thumbnail ? 'center 17%' : 'center'),
                    }}
                  >
                    <img src={theme.thumbnailOverlay} alt="" className={styles.childWorldThumbOverlay} />
                  </span>
                ) : (
                  <img key={theme.id} src={theme.thumbnail ?? theme.bg} alt="" className={styles.childWorldThumb} />
                )
              ))}
            </span>
          </a>
          {/* "Reading in the ER" (the books, #/book) shows only in the test mode (?test=true); the books themselves stay */}
          {isTestMode() && (
            // under the worlds, the whole row: the book, its line and where it leads, no title and no arrow
            <a href="#/book" className={`${styles.childCard} ${styles.childCardBook}`}>
              {/* the words at the start side, the book at the end side, as the worlds' card */}
              <span className={styles.childCardBookText}>
                <span className={styles.childCardJourney}>{tx.read.desc}</span>
              </span>
              <span className={styles.childCardIcon} aria-hidden>📖</span>
            </a>
          )}
        </div>
      </section>

      {/* the parent's area is one big button to its own page (the meeting of 30.11, Yonatan); the card and the chat beside it */}
      <Link to="/parent" state={{ from: '/' }} className={`${styles.reasonStrip} ${styles.homeBanner} ${styles.homeBannerAsReason} ${styles.homeParentBtn}`}>
        <span className={`${styles.reasonStripText} ${styles.homeBtnTitle}`}>
          {tx.parentLabel}
          <span className={`${styles.reasonStripDesc} ${styles.homeBtnDesc}`}>{tx.parentDesc}</span>
        </span>
      </Link>

      {/* two buttons in one row: the card for the staff and the chat */}
      <div className={styles.homePair}>
        <Link to="/card" state={{ from: '/' }} className={`${styles.reasonStrip} ${styles.homeBanner} ${styles.homePairBtn}`}>
          <span className={styles.reasonStripEmoji} aria-hidden><LineIcon id="card" emoji="🪪" size={22} /></span>
          <span className={styles.reasonStripText}>
            {tileText(lang as HomeLang, 'card').name}
            <span className={styles.reasonStripDesc}>{tileText(lang as HomeLang, 'card').desc}</span>
          </span>
        </Link>
        <button type="button" className={`${styles.reasonStrip} ${styles.homeBanner} ${styles.homePairBtn}`} onClick={openHelper}>
          <span className={styles.reasonStripEmoji} aria-hidden><LineIcon id="talk" emoji="💬" size={22} /></span>
          <span className={styles.reasonStripText}>
            {tx.talk.title}
            <span className={styles.reasonStripDesc}>{tx.talk.desc}</span>
          </span>
        </button>
      </div>

      {/* the app can be installed (PWA): only where the browser can, and not once installed */}
      <InstallButton tx={tx.install} className={`${styles.reasonStrip} ${styles.homeBanner}`} />

      {/* the credits of the animations and the pictures (CC BY 4.0 and the AI disclosure) */}
      <footer className={styles.footNote}>
        <p>{tx.credits.disclaimer}</p>
        <details className={styles.footCredits}>
          <summary>{tx.credits.short}</summary>
          <p>{tx.credits.animations}</p>
        </details>
      </footer>
    </div>
  )
}

/** The parent's page (from the home's big button): why we came, the six tiles and "how was it?" */
export function ParentPage() {
  const { path } = useVisitReason()
  const { lang, dir } = useI18n()
  const tx = keyed(homeTexts[lang as HomeLang], 'parent/home') ?? keyed(homeTexts.he, 'parent/home')
  const reasonLabel = path ? parentPaths(lang as HomeLang).find((p) => p.id === path.id)?.label ?? '' : ''
  return (
    <div className={`${shell.page} ${styles.home}`} dir={dir} lang={lang}>
      <header className={styles.sectionHead} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <TitleRow fallback="/">
          <h1 className={styles.worldLabel} style={{ margin: 0 }}>{tx.parentLabel}</h1>
        </TitleRow>
      </header>
      <p className={styles.sectionDesc}>{tx.parentDesc}</p>
      {path ? (
        <div className={`${styles.reasonStrip} ${styles.trailReason}`}>
          <span className={styles.reasonStripEmoji} aria-hidden>
            <LineIcon id={`reason-${path.id}`} emoji={path.emoji} size={22} />
          </span>
          {/* the same strip as on "Our trail": one colour for the reason on every screen */}
          <span className={styles.reasonStripText}>
            <span className={styles.reasonStripLabel}>{tx.reasonLabel}</span>{' '}
            <strong>{reasonLabel}</strong>
          </span>
          <Link to="/reason" className={styles.reasonStripChange}>
            {tx.reasonChange}
          </Link>
        </div>
      ) : (
        <Link to="/reason" className={`${styles.reasonStrip} ${styles.trailReason} ${styles.feedbackStrip}`}>
          {/* one line, as "how was it?": the question in bold, its line after it */}
          <span className={styles.reasonStripText}>
            <strong>{tx.reason.title}</strong>{' '}
            <span className={styles.reasonStripDesc}>{tx.reason.desc}</span>
          </span>
        </Link>
      )}

      {/* six tiles; the wait times and the map are inside the trail, staying in the hospital inside the end of the trail */}
      <nav className={styles.destGrid}>
        {destinations.map((d) => {
          const text = tileText(lang as HomeLang, d.id)
          return (
            <Link
              key={d.to}
              to={d.to}
              state={{ from: '/parent' }}
              className={styles.dest}
              style={{ '--tint': d.tint } as CSSProperties}
            >
              <span className={styles.destBadge} aria-hidden>
                <LineIcon id={d.id} emoji={d.emoji} />
              </span>
              <span className={styles.destName}>{text.name}</span>
              {text.desc && <span className={styles.destDesc}>{text.desc}</span>}
            </Link>
          )
        })}
      </nav>

      {/* "how was it?" at the end of the page: it is for the end of the visit */}
      {/* the same look as "why did we come today?": the title and its line, no icon */}
      <Link to="/feedback" state={{ from: '/parent' }} className={`${styles.reasonStrip} ${styles.homeBanner} ${styles.homeBannerAsReason} ${styles.feedbackStrip}`}>
        {/* one line, as the reason strip: the name in bold, its line after it */}
        <span className={styles.reasonStripText}>
          <strong>{tileText(lang as HomeLang, 'feedback').name}</strong>{' '}
          <span className={styles.reasonStripDesc}>{tileText(lang as HomeLang, 'feedback').desc}</span>
        </span>
      </Link>

    </div>
  )
}
