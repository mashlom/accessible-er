import texts from './texts.json'
import { keyed } from '../../lib/keyed'
import i18nUi from '../i18n/ui.json'
import { TIMES } from './times'

/** Parent texts for the stations and procedures (src/data/parent/texts.json), one file with all languages. */
export type ParentLang = 'he' | 'en' | 'ru'

export interface ParentStageText {
  title: string
  meaning: string
  whatHappens: string
  challenge: string
  canAsk: string[]
  waitRange: string
}

export interface ParentProcedureText {
  title: string
  duration: string
  who: string
  what: string
  feel: string
  prepare: string
  adaptations: string[]
}

type ParentTexts = {
  stages: Record<string, ParentStageText>
  procedures: Record<string, ParentProcedureText>
}

/**
 * The same request in several lists is written once, under a name in `phrases`, and the lists say "@name"
 * (e.g. "@onePerson"): one text and one key (parent/texts:phrases.onePerson) wherever it shows.
 */
type RawParentTexts = ParentTexts & { phrases?: Record<string, string> }

function withPhrases(raw: string[] | undefined, shown: string[] | undefined, phrases: Record<string, string> | undefined): string[] {
  return (shown ?? []).map((text, i) => {
    const r = raw?.[i]
    return r?.startsWith('@') ? phrases?.[r.slice(1)] ?? r : text
  })
}

export function parentTexts(lang: ParentLang): ParentTexts {
  const raw = (texts as unknown as Record<ParentLang, RawParentTexts>)[lang]
  const shown = keyed(raw, 'parent/texts')
  const mapValues = <T,>(o: Record<string, T>, f: (k: string, v: T) => T) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(k, v)])) as Record<string, T>
  return {
    stages: mapValues(shown.stages, (k, v) => ({ ...v, canAsk: withPhrases(raw.stages[k]?.canAsk, v.canAsk, shown.phrases) })),
    procedures: mapValues(shown.procedures, (k, v) =>
      v.adaptations ? { ...v, adaptations: withPhrases(raw.procedures[k]?.adaptations, v.adaptations, shown.phrases) } : v,
    ),
  }
}

import { journeyStages } from '../journey'
import { getProcedure } from '../procedures'
import { procedureSteps } from '../child/procedures'
import type { JourneyStage, Procedure } from '../types'

/** A time code from the data ("t10-20") as its number ("10–20") and the unit of the language ("minutes"); other texts ("about a minute") as they are. */
function withUnit(lang: ParentLang, text: string | undefined): string | undefined {
  if (!text) return text
  const number = TIMES[text]
  return number ? `${number} ${keyed((i18nUi as unknown as Record<ParentLang, { labels: { adult: { minutes: string } } }>)[lang], 'i18n/ui').labels.adult.minutes}` : text
}

/** The stations as shown to the parent: the code's station data with the parent texts of the language on top */
export function parentJourney(lang: ParentLang): JourneyStage[] {
  return journeyStages.map((s) => {
    const tx = parentTexts(lang).stages[s.id]
    return { ...s, ...tx, ...(tx?.waitRange ? { waitRange: withUnit(lang, tx.waitRange) } : {}) } as JourneyStage
  })
}

/** A procedure as shown to the parent: the code's procedure (id, emoji, story steps) with the parent texts on top */
/** The title a child reads: the child's own word when there is one, otherwise the parent's title. */
export function childProcedureTitle(lang: ParentLang, id: string): string | undefined {
  return procedureSteps(lang, id)?.title ?? parentProcedure(lang, id)?.title
}

export function parentProcedure(lang: ParentLang, id: string): Procedure | undefined {
  const base = getProcedure(id)
  const tx = parentTexts(lang).procedures[id]
  // the steps a child hears are shared by all worlds: their own file (src/data/child/procedures)
  // the child's title stays on the child's screens (childProcedureTitle)
  const steps = { ...procedureSteps(lang, id) }
  delete steps.title
  // the waiting for results has the station's title
  // these two procedures have their station's title
  const STATION_TITLE: Record<string, string> = { 'waiting-results': 'wait-results', 'doctor-exam': 'doctor' }
  const title = STATION_TITLE[id] ? parentTexts(lang).stages[STATION_TITLE[id]].title : undefined
  // a nurse does these: the same words for each of them (one key)
  const NURSE_PROCEDURES = ['weight', 'temperature', 'saturation', 'blood-pressure', 'iv', 'medication', 'inhalation']
  const who = NURSE_PROCEDURES.includes(id) ? keyed((i18nUi as unknown as Record<ParentLang, { labels: { adult: { whoNurse: string } } }>)[lang], 'i18n/ui').labels.adult.whoNurse : undefined
  // about a minute: the same words for these four (one key)
  // the doctor exam lasts as long as the doctor station (one time)
  const DOCTOR_TIME = id === 'doctor-exam' ? parentTexts(lang).stages.doctor.waitRange : undefined
  const MINUTE_PROCEDURES = ['weight', 'temperature', 'saturation', 'blood-pressure']
  const duration = MINUTE_PROCEDURES.includes(id) ? keyed((i18nUi as unknown as Record<ParentLang, { labels: { adult: { durationMinute: string } } }>)[lang], 'i18n/ui').labels.adult.durationMinute : undefined
  return base && tx ? ({ ...base, ...tx, ...(title ? { title } : {}), ...(who ? { who } : {}), ...(duration ? { duration } : { duration: withUnit(lang, DOCTOR_TIME ?? tx.duration) }), ...steps } as Procedure) : undefined
}
