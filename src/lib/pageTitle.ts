import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react'
import { matchPath, useLocation } from 'react-router-dom'
import homeTexts from '../data/parent/home.json'
import { worldText, type WorldLang } from '../data/child/worlds'
import { getTheme, themes } from '../concepts/quest/themes'
import { translate, useI18n, type Language } from '../hooks/useI18n'

/*
 * The document's <title> (WCAG 2.4.2): "<screen> | <site>", in the language on the screen.
 * The screen's name comes from the table below (the texts the screen already shows as its heading), or from the
 * page itself (usePageTitle) when only the page knows it: a station, a procedure.
 */

type HomeTexts = { title: string; reason: { title: string }; talk: { title: string }; read: { title: string } }
const home = (lang: Language) => (homeTexts as unknown as Record<Language, HomeTexts>)[lang] ?? (homeTexts as unknown as Record<Language, HomeTexts>).he
const ui = (lang: Language, key: string) => translate<string>(lang, key)

const worldName = (lang: Language, id: string) =>
  themes.some((w) => w.id === id) ? (worldText(id, lang as WorldLang)?.name ?? getTheme(id).name ?? null) : null

/** Address → the screen's name. The first match wins; null is the home (the site's name alone). */
const SCREENS: [string[], (lang: Language, params: Record<string, string | undefined>) => string | null][] = [
  [['/', '/story'], () => null],
  [['/story/reason', '/quest/:w/reason'], (l) => home(l).reason.title],
  [['/story/trail'], (l) => ui(l, 'ui.tiles.journey.title')],
  [['/story/wait-times', '/quest/:w/wait-times'], (l) => ui(l, 'ui.tiles.wait-times.title')],
  [['/story/show', '/story/show/:id'], (l) => ui(l, 'ui.tiles.procedures.title')],
  [['/story/map'], (l) => ui(l, 'ui.tiles.map.title')],
  [['/story/calm'], (l) => ui(l, 'ui.tiles.calm.title')],
  [['/story/distract', '/quest/:w/distract'], (l) => ui(l, 'ui.tiles.distract.title')],
  [['/story/requests'], (l) => ui(l, 'ui.tiles.requests.title')],
  [['/story/going-home'], (l) => ui(l, 'ui.tiles.discharge.title')],
  [['/story/feedback', '/quest/:w/feedback'], (l) => ui(l, 'ui.tiles.feedback.title')],
  [['/story/settings', '/talk/settings'], (l) => ui(l, 'ui.staffSign.title')],
  [['/card', '/card/view'], (l) => ui(l, 'ui.tiles.card.title')],
  [['/talk'], (l) => home(l).talk.title],
  [['/book/*'], (l) => home(l).read.title],
  [['/quest'], (l) => ui(l, 'ui.shell.chooseWorld')],
  [['/quest/:w/procedures'], (l) => ui(l, 'ui.labels.adult.nextStep')],
  [['/quest/:w/shop'], (l) => ui(l, 'ui.shop.title')],
  [['/quest/:w/celebrate'], (l) => ui(l, 'ui.buttons.happyEnd')],
  // a world's maps and everything else inside it: the world's name
  [['/quest/:w/*', '/quest/:w'], (l, p) => (p.w ? worldName(l, p.w) : null)],
]

function screenName(pathname: string, lang: Language): string | null {
  for (const [patterns, name] of SCREENS) {
    for (const pattern of patterns) {
      const m = matchPath(pattern, pathname)
      if (m) return name(lang, m.params)
    }
  }
  return null
}

// the name a page gave for its own address (a station, a procedure)
let reported: { path: string; name: string } | null = null
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const notify = () => listeners.forEach((l) => l())

/** A page whose name only it knows (a station, a procedure) gives it here; it replaces the table's name. */
export function usePageTitle(name: string | null | undefined) {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (!name) return
    const mine = { path: pathname, name }
    reported = mine
    notify()
    return () => {
      if (reported === mine) {
        reported = null
        notify()
      }
    }
  }, [pathname, name])
}

/** In App: keeps document.title on the current screen and language. */
export function useDocumentTitle() {
  const { pathname } = useLocation()
  const { lang } = useI18n()
  const own = useSyncExternalStore(subscribe, () => reported)
  useEffect(() => {
    const site = home(lang).title
    const screen = own && own.path === pathname ? own.name : screenName(pathname, lang)
    document.title = screen && screen !== site ? `${screen} | ${site}` : site
  }, [pathname, lang, own])
}
