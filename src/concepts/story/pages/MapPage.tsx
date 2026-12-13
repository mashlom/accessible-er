import { useLocation } from 'react-router-dom'
import { keyed } from '../../../lib/keyed'
import { useState, type CSSProperties } from 'react'
import { Scene, Bubble } from '../components/kit'
import { loadLabels } from '../../../data/map'
import { parentMapAreas, parentLoadLabel } from '../../../data/parent/map'
import { SensoryBar } from '../../../components/SensoryBar'
import homeTexts from '../../../data/parent/home.json'
import { useI18n } from '../../../hooks/useI18n'
import type { MapArea } from '../../../data/types'
import { LineIcon } from '../../../components/LineIcon'
import { ErPlan } from '../components/ErPlan'
import mapTexts from '../../../data/parent/map.json'
import styles from '../pages.module.css'

const roomTint: Record<MapArea['load'], string> = {
  calm: 'var(--s-grass-soft)',
  medium: 'var(--s-sun-soft)',
  busy: 'var(--s-coral-soft)',
}


/**
 * The orientation map as a row of little rooms. On top of "where is it",
 * every room carries the sensory layer the spec asks for — how loud, how
 * bright, how smelly, how crowded — and where you usually go next.
 */
export function MapPage() {
  const { lang, dir, t } = useI18n()
  // opened from another page (not a home tile): a \"back\" to it
  const from = (useLocation().state as { from?: string } | null)?.from
  const cameFrom = from && from !== '/' ? from : undefined
  const tx = keyed(homeTexts[lang], 'parent/home').mapPage
  const areas = parentMapAreas(lang)
  // the plan's words: Hebrew until the other languages are translated
  type PlanTexts = { title: string; hint: string; disclaimer: string; labels: Record<string, string> }
  const planAll = mapTexts as unknown as Record<string, { plan?: PlanTexts }>
  const plan = keyed((planAll[lang].plan ?? planAll.he.plan) as PlanTexts, 'parent/map')
  const [chosen, setChosen] = useState<string>()
  const choose = (id: string) => {
    setChosen(id)
    document.getElementById(`area-${id}`)?.scrollIntoView({ block: 'center' })
  }
  return (
    <div dir={dir} lang={lang} className={styles.trailLook} style={{ textAlign: 'start' }}>
    <Scene back={cameFrom} title={t('ui.tiles.map.title')} subtitle={tx.subtitle}>
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Bubble>{tx.bubble}</Bubble>
      </div>

      <section aria-labelledby="er-plan-title" style={{ marginBottom: 'var(--space-5)' }}>
        <div className={styles.planHead}>
          <h2 id="er-plan-title" className={styles.roomName}>{plan.title}</h2>
          {/* the Laniado ER heart: this is their ER's plan */}
          <img className={styles.planLogo} src="/logos/laniado-heart.webp" alt="" />
        </div>
        <p className={styles.planHint}>{plan.hint}</p>
        <ErPlan
          title={plan.title}
          labels={plan.labels}
          areaNames={Object.fromEntries(areas.map((a) => [a.id, a.name]))}
          areaNums={Object.fromEntries(areas.map((a, i) => [a.id, i + 1]))}
          onSelect={choose}
        />
        <p className={styles.planHint}>{plan.disclaimer}</p>
      </section>

      <div className={styles.rooms}>
        {areas.map((area, i) => {
          const load = loadLabels[area.load]
          return (
            <article
              key={area.id}
              id={`area-${area.id}`}
              className={styles.room}
              data-chosen={chosen === area.id || undefined}
              style={{ '--roomTint': roomTint[area.load] } as CSSProperties}
            >
              <div className={styles.roomTop}>
                <span className={styles.roomEmoji} aria-hidden>
                  <LineIcon id={`area-${area.id}`} emoji={area.emoji} size={22} />
                </span>
                <div>
                  <h2 className={styles.roomName}><span className={styles.roomNum} aria-hidden>{i + 1}</span>{area.name}</h2>
                  <span className={styles.loadBadge} style={{ color: load.color }}>
                    <span aria-hidden style={{ display: 'inline-flex' }}><LineIcon id={`load-${area.load}`} size={16} /></span>
                    {parentLoadLabel(lang, area.load)}
                  </span>
                </div>
              </div>

              <div className={styles.roomBody}>
                <p>{area.note}</p>

                <div className={styles.roomSense}>
                  <SensoryBar sensory={area.sensory} lineIcons />
                </div>

              </div>
            </article>
          )
        })}
      </div>
    </Scene>
    </div>
  )
}
