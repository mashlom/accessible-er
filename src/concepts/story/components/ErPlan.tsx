import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { PLAN_VIEW, planFloor, planRooms, type PlanRoom } from '../../../data/erPlan'
import styles from './ErPlan.module.css'

/** label size in plan units: at the smallest width of the plan (960px) this is 15px */
const HALL = 'M830,360 L960,360 Q1060,365 1150,385 L1150,640 L830,640 Z'
const FS = 26

/** Words of a label broken into lines that fit the room. A word too long for
    the room breaks at its soft hyphens (U+00AD in the text), with a "-". */
const SHY = '\u00ad'
const fits = (t: string, width: number) => t.length * FS * 0.62 <= width - 16
function lines(text: string, width: number): string[] {
  const words: string[] = []
  for (const word of text.split(' ')) {
    const bare = word.split(SHY).join('')
    if (fits(bare, width) || !word.includes(SHY)) {
      words.push(bare)
      continue
    }
    let cur = ''
    const parts = word.split(SHY)
    parts.forEach((part, i) => {
      const last = i === parts.length - 1
      if (cur && !fits(`${cur}${part}${last ? '' : '-'}`, width)) {
        words.push(`${cur}-`)
        cur = part
      } else cur += part
    })
    words.push(cur)
  }
  const out: string[] = []
  let cur = ''
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word
    if (cur && (cur.endsWith('-') || !fits(next, width))) {
      out.push(cur)
      cur = word
    } else cur = next
  }
  if (cur) out.push(cur)
  return out
}

function Label({ x, y, w, h, text, className }: { x: number; y: number; w: number; h: number; text: string; className?: string }) {
  const ls = lines(text, w)
  const top = y + h / 2 - ((ls.length - 1) * FS * 1.2) / 2
  return (
    <>
      {ls.map((l, i) => (
        <text key={i} x={x + w / 2} y={top + i * FS * 1.2} className={className} fontSize={FS} textAnchor="middle" dominantBaseline="middle">
          {l}
        </text>
      ))}
    </>
  )
}

interface Props {
  /** the plan's own words (`plan.labels` in parent/map.json) */
  labels: Record<string, string>
  /** the names of the map areas, for rooms that belong to one */
  areaNames: Record<string, string>
  /** the number of each area, the same as on its card below */
  areaNums: Record<string, number>
  onSelect: (area: string) => void
  title: string
  /** a sensory layer: each area's level (0–5) of the chosen channel, the rooms tinted by it */
  levels?: Record<string, number>
}

/** the layer's tints: soft, so the names stay readable (the sensory bar's green, yellow and red) */
export const layerTint = (n: number) => (n <= 1 ? '#cfe8d5' : n <= 3 ? '#f8e3b5' : '#f4c6c6')

/**
 * The plan of the ER: rooms and corridors from src/data/erPlan.ts. A room
 * that belongs to a map area is a button: it opens that area's card.
 */
export function ErPlan({ labels, areaNames, areaNums, onSelect, title, levels }: Props) {
  const tint = (area?: string) => (levels && area && levels[area] !== undefined ? { fill: layerTint(levels[area]) } : undefined)
  // the room tapped on the plan (one area can be several rooms: only the tapped one is outlined)
  const [picked, setPicked] = useState<string>()
  const nameOf = (r: PlanRoom) => (r.label ? labels[r.label] : r.area ? areaNames[r.area] : undefined)
  const pick = (key: string, area: string) => {
    setPicked(key)
    onSelect(area)
  }
  const areaProps = (key: string, area: string, name: string) => ({
    role: 'button',
    tabIndex: 0,
    'aria-label': name,
    'aria-pressed': picked === key,
    'data-on': picked === key || undefined,
    className: styles.tap,
    onClick: () => pick(key, area),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        pick(key, area)
      }
    },
  })

  // on a narrow screen the plan scrolls sideways: open it with the entrance in the middle
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scroller.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    const entrance = (990 / PLAN_VIEW.w) * el.scrollWidth - el.clientWidth / 2
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.scrollLeft = rtl ? entrance - (el.scrollWidth - el.clientWidth) : entrance
  }, [])

  return (
    <div className={styles.frame}>
    {/* the Laniado ER heart in the plan's top right corner; it stays there while the plan scrolls */}
    <img className={styles.logo} src="/logos/laniado-heart.webp" alt="" />
    <div className={styles.scroll} ref={scroller}>
      <svg viewBox={`0 ${PLAN_VIEW.top} ${PLAN_VIEW.w} ${PLAN_VIEW.h}`} className={styles.plan} role="group" aria-label={title}>
        {planFloor.map((f, i) => (
          <rect key={i} x={f.x} y={f.y} width={f.w} height={f.h} className={styles.floor} />
        ))}

        {/* the entrance hall with the glass arc, the reception desk, and the guard
            on the left of whoever comes in (on the right of the drawing) */}
        <g {...areaProps('entrance', 'entrance', areaNames.entrance)}>
          <path d={HALL} className={`${styles.hall} ${styles.shape}`} style={tint('entrance')} />
          <rect x={1048} y={400} width={100} height={40} rx={5} className={styles.other} />
          <text x={1098} y={421} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.textOther}>
            {labels.guard}
          </text>
          <path d="M838,540 L962,540 Q980,540 980,558 L980,577 L838,577 Z" className={styles.counter} />
          {[853, 880, 925, 952].map((cx) => (
            <circle key={cx} cx={cx} cy={522} r={10} className={styles.seatGuest} />
          ))}
          {[875, 937].map((cx) => (
            <circle key={cx} cx={cx} cy={594} r={10} className={styles.seat} />
          ))}
          <Label x={830} y={448} w={320} h={60} text={areaNames.entrance} className={styles.textMain} />
        </g>
        {/* above the doors, as on the floor plan */}
        <text x={1000} y={345} fontSize={FS + 6} textAnchor="middle" className={styles.entrance}>
          {labels.entrance} ↓
        </text>

        {/* the clinics' desk: a long counter, chairs for visitors in front and
            for the staff behind, as on the floor plan */}
        <rect x={95} y={597} width={230} height={38} rx={5} className={styles.counter} />
        {[118, 148, 186, 216, 256, 286].map((cx) => (
          <circle key={cx} cx={cx} cy={582} r={10} className={styles.seatGuest} />
        ))}
        {[112, 178, 250].map((cx) => (
          <circle key={cx} cx={cx} cy={652} r={10} className={styles.seat} />
        ))}
        <text x={180} y={700} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.textMain}>
          {labels.clinicsDesk}
        </text>

        {/* cardiology: a room of its own along the glass, beside the hall */}
        <path d="M1150,385 Q1270,420 1350,600 L1350,640 L1150,640 Z" className={styles.other} />
        <text x={1240} y={560} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.textOther}>
          {labels.cardiology}
        </text>

        {/* the clinics' corridor at the bottom, towards the hospital's reception */}
        <text x={900} y={1532} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.corridor}>
          {labels.clinicsCorridor}
        </text>
        <text x={1480} y={1532} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.entrance}>
          {labels.toReception} →
        </text>

        {planRooms.map((r, i) => {
          const name = nameOf(r)
          const box = (
            <>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} className={`${styles[r.kind]} ${styles.shape}`} style={tint(r.area)} />
              {name && (r.kind === 'wc' && r.w < 90 ? (
                <text x={r.x + r.w / 2} y={r.y + r.h / 2} fontSize={FS} textAnchor="middle" dominantBaseline="middle" aria-hidden>
                  🚻
                </text>
              ) : (
                <Label x={r.x} y={r.y} w={r.w} h={r.label === 'clinicsWaiting' ? r.h - FS * 1.4 : r.h} text={name} className={r.kind === 'main' || r.kind === 'special' ? styles.textMain : r.kind === 'wc' ? styles.textWc : styles.textOther} />
              ))}
              {r.label === 'clinicsWaiting' && (
                <text x={r.x + r.w / 2} y={r.y + (r.h - FS * 1.4) / 2 + (lines(name ?? "", r.w).length * FS * 1.2) / 2 + FS * 0.9} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.textOther}>
                  {labels.clinicsWaitingNote}
                </text>
              )}
            </>
          )
          return r.area ? (
            <g key={i} {...areaProps(`room${i}`, r.area, name ?? areaNames[r.area])}>
              {box}
            </g>
          ) : (
            <g key={i}>{box}</g>
          )
        })}

        {/* the nurses' station: an open counter with chairs */}
        <path d="M1117,885 L1151,885 L1151,1040 L1117,1040 Z" className={styles.counter} />
        {[915, 962, 1009].map((cy) => (
          <circle key={cy} cx={1175} cy={cy} r={11} className={styles.seat} />
        ))}
        {/* narrow on purpose: the name in two lines under the counter */}
        <Label x={1065} y={1050} w={140} h={60} text={labels.nurses} className={styles.textMain} />

        {/* the mobile X-ray parks in the corridor */}
        <rect x={1460} y={1132} width={44} height={44} rx={8} className={styles.xray} />
        <text x={1482} y={1155} fontSize={FS} textAnchor="middle" dominantBaseline="middle" aria-hidden>
          🩻
        </text>
        {/* ends just before the icon, whatever the language */}
        <text x={1448} y={1158} fontSize={FS} textAnchor="end" direction="ltr" dominantBaseline="middle" className={styles.textMain}>
          {labels.mobileXray}
        </text>
        <text x={870} y={1130} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.corridor}>
          {labels.corridor}
        </text>

        {/* the chosen room's bold edge, drawn last so no neighbour's wall covers it */}
        {picked === 'entrance' && <path d={HALL} className={styles.pickedEdge} aria-hidden />}
        {picked?.startsWith('room') && (() => {
          const r = planRooms[Number(picked.slice(4))]
          return <rect x={r.x} y={r.y} width={r.w} height={r.h} className={styles.pickedEdge} aria-hidden />
        })()}
        {[...planRooms.filter((r) => r.area).map((r) => ({ x: r.x + r.w / 2, y: r.y, area: r.area! })), { x: 880, y: 360, area: 'entrance' }].map((b) => (
          <g key={`${b.x},${b.y}`} aria-hidden>
            <circle cx={b.x} cy={b.y} r={22} className={styles.badge} />
            <text x={b.x} y={b.y + 1} fontSize={FS} textAnchor="middle" dominantBaseline="middle" className={styles.badgeText}>
              {areaNums[b.area]}
            </text>
          </g>
        ))}
      </svg>
    </div>
    </div>
  )
}
