import { useEffect, useRef, useCallback } from 'react'

const AUTO_HIDE_DELAY = 3000

export function useAutoHide(enabled: boolean): {
  resetTimer: () => void
  onMouseEnter: () => void
  onMouseLeave: () => void
} {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mouseInsideRef = useRef(false)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    clearTimer()
    if (!enabled || mouseInsideRef.current) return
    timerRef.current = setTimeout(() => {
      window.calBot.hideWindow()
    }, AUTO_HIDE_DELAY)
  }, [enabled, clearTimer])

  const resetTimer = useCallback(() => {
    if (enabled) startTimer()
  }, [enabled, startTimer])

  const onMouseEnter = useCallback(() => {
    mouseInsideRef.current = true
    clearTimer()
  }, [clearTimer])

  const onMouseLeave = useCallback(() => {
    mouseInsideRef.current = false
    if (enabled) startTimer()
  }, [enabled, startTimer])

  useEffect(() => {
    if (enabled) startTimer()
    return clearTimer
  }, [enabled, startTimer, clearTimer])

  return { resetTimer, onMouseEnter, onMouseLeave }
}
