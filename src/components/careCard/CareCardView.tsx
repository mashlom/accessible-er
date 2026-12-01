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

/** The card's parts in Hebrew, as the staff reads them: the title, the age, the rows, the requests and the suggestions */
function careCardParts(card: CareCard) {
  const heTexts = keyed((i18nUi as unknown as Record<'he', { card: CardTexts }>).he, 'i18n/ui').card
  const rowsHe = heTexts.rows
  const asks = askTexts('he')
  const c = card.custom ?? emptyCustom
  const join = (...parts: (string | undefined)[]) => parts.map((p) => (p ?? '').trim()).filter(Boolean).join(' · ')
  const heading = careCardHeading(card, 'he')
  const rows = ([
    [rowsHe.communication, join(...card.communication, c.communication)],
    [rowsHe.sensitivities, join(...card.sensitivities, c.sensitivities)],
    [rowsHe.calming, join(...card.calming, c.calming)],
    [rowsHe.avoid, join(...card.escalators, ...card.avoid, c.escalators, c.avoid)],
    [rowsHe.hardMoments, join(...card.hardMoments, c.hardMoments)],
    [rowsHe.pain, join(...card.pain, c.pain)],
    [rowsHe.freeNote, card.freeNote.trim()],
  ] as [string, string][]).filter(([, v]) => v).map(([l, v]) => [withoutEmoji(l), v] as [string, string])
  return {
    title: heading.title,
    age: heading.age,
    rows,
    asks: { title: withoutEmoji(asks.title), items: (card.asks ?? []).map((id) => asks[id]) },
    suggestions: { title: withoutEmoji(heTexts.suggestionsTitle), items: suggestionsFor(card, 'he') },
  }
}

/** The card as plain Hebrew text, as the staff reads it on the screen */
export function careCardText(card: CareCard): string {
  const p = careCardParts(card)
  const lines = [p.title, p.age, '']
  for (const [label, value] of p.rows) lines.push(`${label}: ${value}`)
  if (p.asks.items.length) lines.push('', p.asks.title, ...p.asks.items.map((x) => `• ${x}`))
  if (p.suggestions.items.length) lines.push('', p.suggestions.title, ...p.suggestions.items.map((x) => `• ${x}`))
  return lines.filter((l, i, all) => l !== '' || (i > 0 && all[i - 1] !== '')).join('\n').trim()
}

/**
 * The card as a mail for the ER (Hebrew, right to left): Laniado's logo, a purple head with the title and the age,
 * the rows with their names in bold, the requests, and a grey line saying where it came from. Tables and inline
 * styles only, so Outlook and Gmail show it the same.
 */
export function careCardMailHtml(card: CareCard, footer: string, logoUrl: string): string {
  const p = careCardParts(card)
  const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const font = "font-family:Rubik,Arial,'Helvetica Neue',sans-serif;"
  const rows = p.rows
    .map(([l, v]) => `<tr><td style="${font}padding:10px 0;border-bottom:1px solid #e4dbef;vertical-align:top;width:34%;font-weight:700;color:#0f0341;font-size:15px;">${e(l)}</td><td style="${font}padding:10px 12px 10px 0;border-bottom:1px solid #e4dbef;vertical-align:top;color:#0f0341;font-size:15px;line-height:1.5;">${e(v)}</td></tr>`)
    .join('')
  const list = (block: { title: string; items: string[] }) =>
    block.items.length
      ? `<tr><td style="${font}padding:20px 24px 0;"><div style="font-weight:700;color:#6f4691;font-size:16px;margin:0 0 6px;">${e(block.title)}</div><ul style="margin:0;padding:0 20px 0 0;color:#0f0341;font-size:15px;line-height:1.6;">${block.items.map((x) => `<li>${e(x)}</li>`).join('')}</ul></td></tr>`
      : ''
  return `<div dir="rtl" style="background:#f4eff8;padding:24px 12px;">
<table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;border-collapse:separate;overflow:hidden;">
<tr><td style="padding:20px 24px 12px;text-align:center;"><img src="${e(logoUrl)}" width="200" alt="לניאדו — מלר&quot;ד ילדים" style="display:inline-block;width:200px;height:auto;border:0;"></td></tr>
<tr><td style="${font}background:#6f4691;color:#ffffff;padding:16px 24px;text-align:right;"><div style="font-size:20px;font-weight:700;">${e(p.title)}</div>${p.age ? `<div style="font-size:15px;margin-top:4px;">${e(p.age)}</div>` : ''}</td></tr>
<tr><td style="padding:8px 24px 0;"><table role="presentation" dir="rtl" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;text-align:right;">${rows}</table></td></tr>
${list(p.asks)}${list(p.suggestions)}
<tr><td style="${font}padding:24px;color:#6f6573;font-size:12px;line-height:1.5;text-align:right;">${e(footer)}</td></tr>
</table></div>`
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
