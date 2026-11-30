/** Moves the focus to the screen's main content (#main), without scrolling. False when the screen has none. */
export function focusMain(): boolean {
  const main = document.getElementById('main') ?? document.querySelector<HTMLElement>('main')
  if (!main) return false
  // a container is focusable only from code (tabindex -1), never by Tab
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
  main.focus({ preventScroll: true })
  return true
}
