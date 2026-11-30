import type { KeyboardEvent } from 'react'

/**
 * One choice out of several, drawn as buttons, behaving as a radio group (WAI-ARIA radio pattern, WCAG 4.1.2):
 * each button is role="radio" with aria-checked; only the chosen one (or the first, when none is) is in the Tab
 * order; the arrow keys move to the next/previous option and choose it (left/right follow the reading direction);
 * Space chooses the focused one (the button's own click). The container needs role="radiogroup" and a name
 * (aria-labelledby the question).
 */
export function useRadioGroup<T>(options: readonly T[], value: T | null, choose: (v: T) => void, dir: 'rtl' | 'ltr') {
  const checked = value === null ? -1 : options.indexOf(value)
  const inTabOrder = checked === -1 ? 0 : checked
  return (i: number) => ({
    role: 'radio' as const,
    'aria-checked': i === checked,
    tabIndex: i === inTabOrder ? 0 : -1,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
      const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
      let next = -1
      if (e.key === 'ArrowDown' || e.key === forward) next = (i + 1) % options.length
      else if (e.key === 'ArrowUp' || e.key === back) next = (i - 1 + options.length) % options.length
      if (next === -1) return
      e.preventDefault()
      choose(options[next])
      const radios = e.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]')
      radios?.[next]?.focus()
    },
  })
}
