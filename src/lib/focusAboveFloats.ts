/**
 * Keyboard focus never stays under the floating buttons in the bottom corners (WCAG 2.4.11).
 *
 * The page keeps room for them (index.css: html's scroll-padding-bottom, .app-float-clear), but Chrome scrolls a
 * focused element only when it is out of the window: one still in it, behind the buttons, stays there. scrollIntoView
 * does keep the scroll-padding, so an element reached by keyboard that ends in that strip is scrolled just above it.
 */
export function keepFocusAboveFloats() {
  document.addEventListener('focusin', (e) => {
    const el = e.target
    // only the keyboard's focus (a tap needs no help), and not a whole region focused from code (#main)
    if (!(el instanceof HTMLElement) || !el.matches(':focus-visible')) return
    const clear = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0
    const box = el.getBoundingClientRect()
    if (box.bottom <= window.innerHeight - clear || box.height > window.innerHeight / 2) return
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
}
