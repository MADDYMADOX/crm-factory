import { useEffect, useRef, useState, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

/** Open overlays, newest last. Only the top one reacts to the keyboard. */
const stack: symbol[] = []

/** Focus trap, Escape to close, scroll lock and focus restore for dialogs and panels. */
export function useOverlay(open: boolean, container: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const token = Symbol('overlay')
    const previous = document.activeElement
    stack.push(token)
    document.body.style.overflow = 'hidden'

    const items = () => [...(container.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
    const first = container.current?.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0]
    first?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (stack.at(-1) !== token) return
      if (event.key === 'Escape') {
        event.preventDefault()
        close.current()
      } else if (event.key === 'Tab') {
        const list = items()
        if (list.length === 0) return
        const inside = container.current?.contains(document.activeElement)
        const edge = event.shiftKey ? list[0] : list[list.length - 1]
        if (!inside || document.activeElement === edge) {
          event.preventDefault()
          ;(event.shiftKey ? list[list.length - 1] : list[0]).focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      stack.splice(stack.indexOf(token), 1)
      if (stack.length === 0) document.body.style.overflow = ''
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [open, container])
}

/** Keeps an element mounted for `ms` after closing so its exit animation can play. */
export function usePresence(open: boolean, ms = 200): boolean {
  const [lingering, setLingering] = useState(open)
  useEffect(() => {
    if (open) {
      setLingering(true)
      return
    }
    const timer = setTimeout(() => setLingering(false), ms)
    return () => clearTimeout(timer)
  }, [open, ms])
  return open || lingering
}

/** Returns the latest value seen while open, so content stays put during the exit animation. */
export function useFrozen<T>(value: T, open: boolean): T {
  const frozen = useRef(value)
  if (open) frozen.current = value
  return frozen.current
}
