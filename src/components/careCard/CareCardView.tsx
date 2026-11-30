import { LineIcon } from '../LineIcon'
import { withoutEmoji } from '../../concepts/quest/components/ButtonIcon'
import { keyed } from '../../lib/keyed'
import { usePersistentState } from '../../hooks/usePersistentState'
import { DAY_MS } from '../../lib/storage'
import careI18n from '../../data/i18n/careCard.json'
import i18nUi from '../../data/i18n/ui.json'
import { askTexts, emptyCard, emptyCustom, suggestedAdaptations, type CareCard } from '../../data/careCard'
import css from './CareCardView.module.css'

type Lang = 'he' | 'en' | 'ru'
type CardTexts = {
  viewTitle: string
  age: string
  suggestionsTitle: string
  rows: Record<string, string>
}

/** The title and the age line of the card, in the chosen language. */
export function careCardHeading(card: CareCard, lang: Lang) {
  const ui = keyed((i18nUi as unknown as Record<Lang, { card: CardTexts; tiles: { card: { title: string } } }>)[lang], 'i18n/ui')
  const tx = ui.card
  const name = card.nickname.trim()
  return {
    // without a name the card has the same title as its tile
    title: name ? tx.viewTitle.replace('{name}', name) : ui.tiles.card.title,
    age: card.age.trim() ? tx.age.replace('{age}', card.age.trim()) : '',
  }
}

/**
 * The care card as it is shown and printed. The same on every screen: the
 * labels follow the language, the values and the requests stay in Hebrew (the staff reads them).
 */
/** The requests the card suggests, in the language of the card (Hebrew): the staff reads them. */
export function suggestionsFor(card: CareCard, lang: Lang): string[] {
  return suggestedAdaptations(card, { asks: askTexts(lang) }, (careI18n as unknown as { askFor: Record<string, string[]> }).askFor)
}

/** Extra classes for the parts of the card, for a screen that shows it its own way. */
export type CareCardViewClasses = Partial<Record<'rows' | 'row' | 'label' | 'value', string>>

/** The card as plain Hebrew text, as the staff reads it on the screen (for the mail to the ER) */
export function careCardText(card: CareCard): string {
  const heTexts = keyed((i18nUi as unknown as Record<'he', { card: CardTexts }>).he, 'i18n/ui').card
  const rowsHe = heTexts.rows
  const asks = askTexts('he')
  const c = card.custom ?? emptyCustom
  const join = (...parts: (string | undefined)[]) => parts.map((p) => (p ?? '').trim()).filter(Boolean).join(' · ')
  const heading = careCardHeading(card, 'he')
  const rows: [string, string][] = [
    [rowsHe.communication, join(...card.communication, c.communication)],
    [rowsHe.sensitivities, join(...card.sensitivities, c.sensitivities)],
    [rowsHe.calming, join(...card.calming, c.calming)],
    [rowsHe.avoid, join(...card.escalators, ...card.avoid, c.escalators, c.avoid)],
    [rowsHe.hardMoments, join(...card.hardMoments, c.hardMoments)],
    [rowsHe.pain, join(...card.pain, c.pain)],
    [rowsHe.freeNote, card.freeNote.trim()],
  ]
  const lines = [heading.title, heading.age, '']
  for (const [label, value] of rows) if (value) lines.push(`${withoutEmoji(label)}: ${value}`)
  const asked = (card.asks ?? []).map((id) => `• ${asks[id]}`)
  if (asked.length) lines.push('', withoutEmoji(asks.title), ...asked)
  const suggestions = suggestionsFor(card, 'he').map((x) => `• ${x}`)
  if (suggestions.length) lines.push('', withoutEmoji(heTexts.suggestionsTitle), ...suggestions)
  return lines.filter((l, i, all) => l !== '' || (i > 0 && all[i - 1] !== '')).join('\n').trim()
}

export function CareCardView({ classes = {}, lineIcons }: { classes?: CareCardViewClasses; /** Shevi's line icons instead of the emoji (the card in the home's look) */ lineIcons?: boolean }) {
  const cls = (part: keyof CareCardViewClasses) => [css[part], classes[part]].filter(Boolean).join(' ')
  const lang: Lang = 'he'
  const [card] = usePersistentState<CareCard>('care-card', emptyCard, DAY_MS)
  // the labels of the card are Hebrew, like its values (the note on screen says so)
  const heTexts = keyed((i18nUi as unknown as Record<'he', { card: CardTexts }>).he, 'i18n/ui').card
  const heRows = heTexts.rows
  const heAsks = askTexts('he')
  const c = card.custom ?? emptyCustom
  const join = (...parts: (string | undefined)[]) => parts.map((p) => (p ?? '').trim()).filter(Boolean).join(' · ')

  const rows = [
    { emoji: '💬', icon: 'card-communication', label: heRows.communication, value: join(...card.communication, c.communication) },
    { emoji: '⚠️', icon: 'card-sensitivities', label: heRows.sensitivities, value: join(...card.sensitivities, c.sensitivities) },
    { emoji: '💛', icon: 'card-calming', label: heRows.calming, value: join(...card.calming, c.calming) },
    { emoji: '🚫', icon: 'card-avoid', label: heRows.avoid, value: join(...card.escalators, ...card.avoid, c.escalators, c.avoid) },
    { emoji: '🩺', icon: 'card-hardMoments', label: heRows.hardMoments, value: join(...card.hardMoments, c.hardMoments) },
    { emoji: '🤕', icon: 'card-pain', label: heRows.pain, value: join(...card.pain, c.pain) },
    { emoji: '✏️', icon: 'card-else', label: heRows.freeNote, value: card.freeNote.trim() },
  ].filter((r) => r.value)

  const suggestions = suggestionsFor(card, lang)

  return (
    <>
      <div className={cls('rows')}>
        {rows.map((row) => (
          <div key={row.label} className={cls('row')}>
            <span className={cls('label')}>
              <span aria-hidden>{lineIcons ? <LineIcon id={row.icon} size={22} /> : row.emoji}</span> {row.label}
            </span>
            <span className={cls('value')}>{row.value}</span>
          </div>
        ))}
      </div>

      {(card.asks ?? []).length > 0 && (
        <section>
          <h2>{lineIcons && <span aria-hidden><LineIcon id="card-asks" size={22} /> </span>}{heAsks.title}</h2>
          <ul style={{ paddingInlineStart: '1.2em', lineHeight: 1.7 }}>
            {(card.asks ?? []).map((id) => <li key={id}>{heAsks[id]}</li>)}
          </ul>
        </section>
      )}

      {suggestions.length > 0 && (
        <section className="app-no-print">
          <h2>{lineIcons ? <><span aria-hidden><LineIcon id="card-suggestions" size={22} /> </span>{withoutEmoji(heTexts.suggestionsTitle)}</> : heTexts.suggestionsTitle}</h2>
          <ul style={{ paddingInlineStart: '1.2em', lineHeight: 1.7 }}>
            {suggestions.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>
      )}

    </>
  )
}
