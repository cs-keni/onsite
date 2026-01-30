import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Countdown timer for interview sessions. Returns remaining seconds and whether time is up.
 */
export function useTimer(initialSeconds, running = true) {
  const [remaining, setRemaining] = useState(initialSeconds)
  const [isExpired, setIsExpired] = useState(false)
  const intervalRef = useRef(null)

  const tick = useCallback(() => {
    setRemaining((prev) => {
      if (prev <= 1) {
        setIsExpired(true)
        return 0
      }
      return prev - 1
    })
  }, [])

  useEffect(() => {
    if (!running || remaining <= 0) return
    intervalRef.current = setInterval(tick, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running, remaining, tick])

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return { remaining, formatted, isExpired }
}
