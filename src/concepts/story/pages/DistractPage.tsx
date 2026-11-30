import { useLocation } from 'react-router-dom'
import { keyed } from '../../../lib/keyed'
import { useState } from 'react'
import { Link } from '../../nav'
import { AnimatedIcon } from '../../../components/AnimatedIcon'
import { Scene, Bubble, Note } from '../components/kit'
import styles from '../pages.module.css'
import { useI18n } from '../../../hooks/useI18n'
import i18nUi from '../../../data/i18n/ui.json'

type StoryDistractTexts = {
  subtitle: string
  bubble: string
  aria: string
  note: string
  cross: string
}

/**
 * "Distraction corner" — the distraction the spec keeps listing as an adaptation
 * ("distraction: video, bubbles, counting"). Something calm and looping to look at
 * during a needle, a cast or a long wait, with the choice of *what* to watch
 * left to the child: another small piece of control at a moment with very
 * little of it.
 *
 * Only emoji that actually have an animation are offered here — a static
 * glyph would defeat the point.
 */
const watchEmojis = ['🌈', '💧', '🌟', '💗', '🌀', '⭐']

/** Slow-rising bubbles, offset so they never pulse together. */
const bubbles = [
  { size: 46, left: '8%', delay: '0s', duration: '18s' },
  { size: 26, left: '24%', delay: '5s', duration: '22s' },
  { size: 60, left: '44%', delay: '2s', duration: '15s' },
  { size: 32, left: '64%', delay: '7s', duration: '21s' },
  { size: 40, left: '82%', delay: '3.5s', duration: '25s' },
  { size: 20, left: '92%', delay: '9s', duration: '17s' },
]

/** The picture plays slower than its own pace: calmer to watch during a test */
const WATCH_SPEED = 0.6

export function DistractPage() {
  const { lang, dir, t } = useI18n()
  // opened from another page (not a home tile): a \"back\" to it
  const from = (useLocation().state as { from?: string } | null)?.from
  const cameFrom = from && from !== '/' ? from : undefined
  const tx = keyed((i18nUi as unknown as Record<'he' | 'en' | 'ru', { storyDistract: StoryDistractTexts }>)[lang], 'i18n/ui').storyDistract
  const watchables = watchEmojis.map((emoji, i) => ({ emoji, label: t(`ui.text.distractLabels.${i}`) }))
  const [pick, setPick] = useState(watchEmojis[0])
  const current = watchables.find((w) => w.emoji === pick) ?? watchables[0]

  return (
    <div dir={dir} lang={lang} className={styles.trailLook} style={{ textAlign: 'start' }}>
    <Scene back={cameFrom} title={t('ui.tiles.distract.title')} subtitle={tx.subtitle}>
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Bubble>{tx.bubble}</Bubble>
      </div>

      <div className={styles.watchStage}>
        <div className={styles.bubbleField} aria-hidden>
          {bubbles.map((b, i) => (
            <span
              key={i}
              className={styles.bubble}
              style={{
                width: b.size,
                height: b.size,
                insetInlineStart: b.left,
                animationDelay: b.delay,
                animationDuration: b.duration,
              }}
            />
          ))}
        </div>
        <AnimatedIcon
          emoji={current.emoji}
          size={200}
          speed={WATCH_SPEED}
          className={styles.watchArt}
        />
      </div>

      <div className={styles.watchPicker} role="group" aria-label={tx.aria}>
        {watchables.map((w) => (
          <button
            key={w.emoji}
            type="button"
            className={`${styles.watchOpt} ${current.emoji === w.emoji ? styles.watchOptOn : ''}`}
            onClick={() => setPick(w.emoji)}
            aria-pressed={current.emoji === w.emoji}
          >
            <span aria-hidden>{w.emoji}</span>
            {w.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 'var(--space-4)' }}>
        <Note>{tx.note}</Note>
      </div>

      <Link to="/calm" className={styles.crossLink}>
        {tx.cross}
      </Link>
    </Scene>
    </div>
  )
}
