import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Controls from './Controls'
import TimeDisplay from './TimeDisplay'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const parseUnit = (value, max) => {
  const parsed = Number.parseInt(value || '0', 10)
  return clamp(Number.isNaN(parsed) ? 0 : parsed, 0, max)
}

const durationFromInputs = (inputs) => {
  const hours = parseUnit(inputs.hours, 99)
  const minutes = parseUnit(inputs.minutes, 59)
  const seconds = parseUnit(inputs.seconds, 59)
  return hours * 3600000 + minutes * 60000 + seconds * 1000
}

const inputsFromDuration = (durationMs) => {
  const safeMs = Math.max(0, Math.floor(durationMs))
  const hours = Math.floor(safeMs / 3600000)
  const minutes = Math.floor((safeMs % 3600000) / 60000)
  const seconds = Math.floor((safeMs % 60000) / 1000)

  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

const RING_RADIUS = 56
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function Timer() {
  const [inputs, setInputs] = useState({
    hours: '00',
    minutes: '00',
    seconds: '00',
  })
  const [remainingMs, setRemainingMs] = useState(0)
  const [initialDurationMs, setInitialDurationMs] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const endTimeRef = useRef(0)
  const frameRef = useRef(null)

  const inputDurationMs = useMemo(() => durationFromInputs(inputs), [inputs])

  const stopAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }, [])

  const playCompletionTone = useCallback(() => {
    if (typeof window === 'undefined') {
      return
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) {
      return
    }

    try {
      const context = new AudioContextClass()
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      const now = context.currentTime

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(880, now)
      gainNode.gain.setValueAtTime(0.001, now)

      oscillator.connect(gainNode)
      gainNode.connect(context.destination)

      gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.03)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)

      oscillator.start(now)
      oscillator.stop(now + 0.35)
      oscillator.onended = () => {
        context.close().catch(() => null)
      }
    } catch {
      // Ignore audio errors silently so timer logic never fails.
    }
  }, [])

  useEffect(() => {
    if (!isRunning) {
      return undefined
    }

    const updateRemainingTime = () => {
      const nextRemaining = Math.max(0, endTimeRef.current - performance.now())
      setRemainingMs(nextRemaining)

      if (nextRemaining <= 0) {
        stopAnimation()
        setIsRunning(false)
        setIsComplete(true)
        playCompletionTone()
        return
      }

      frameRef.current = requestAnimationFrame(updateRemainingTime)
    }

    frameRef.current = requestAnimationFrame(updateRemainingTime)
    return stopAnimation
  }, [isRunning, playCompletionTone, stopAnimation])

  useEffect(() => () => stopAnimation(), [stopAnimation])

  const handleInputChange = (field, max) => (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 2)

    // Any manual edit means the user is configuring a brand-new timer.
    setRemainingMs(0)
    setInitialDurationMs(0)
    setIsComplete(false)

    if (digitsOnly === '') {
      setInputs((prev) => ({ ...prev, [field]: '' }))
      return
    }

    const clamped = clamp(Number.parseInt(digitsOnly, 10), 0, max)
    setInputs((prev) => ({ ...prev, [field]: String(clamped) }))
  }

  const handleInputBlur = (field, max) => () => {
    setInputs((prev) => {
      const padded = String(parseUnit(prev[field], max)).padStart(2, '0')
      return { ...prev, [field]: padded }
    })
  }

  const handleStart = () => {
    if (isRunning) {
      return
    }

    let durationToUse = remainingMs

    if (durationToUse <= 0) {
      durationToUse = inputDurationMs
      if (durationToUse <= 0) {
        return
      }

      setInitialDurationMs(durationToUse)
      setRemainingMs(durationToUse)
    }

    endTimeRef.current = performance.now() + durationToUse
    setIsComplete(false)
    setIsRunning(true)
  }

  const handlePause = () => {
    if (!isRunning) {
      return
    }

    const nextRemaining = Math.max(0, endTimeRef.current - performance.now())
    setRemainingMs(nextRemaining)
    setIsRunning(false)
    stopAnimation()
  }

  const handleReset = () => {
    stopAnimation()
    setIsRunning(false)
    setIsComplete(false)

    if (initialDurationMs > 0) {
      setRemainingMs(initialDurationMs)
      setInputs(inputsFromDuration(initialDurationMs))
      return
    }

    setRemainingMs(inputDurationMs)
  }

  const displayMs =
    isRunning || remainingMs > 0 || isComplete ? remainingMs : inputDurationMs
  const referenceDurationMs =
    initialDurationMs > 0 ? initialDurationMs : inputDurationMs

  const progressRatio =
    referenceDurationMs > 0 ? displayMs / referenceDurationMs : 0
  const clampedProgress = clamp(progressRatio, 0, 1)
  const dashOffset = RING_CIRCUMFERENCE * (1 - clampedProgress)

  const canStart = !isRunning && (remainingMs > 0 || inputDurationMs > 0)
  const canPause = isRunning
  const canReset =
    isRunning || remainingMs > 0 || initialDurationMs > 0 || inputDurationMs > 0

  const statusText = isComplete
    ? "Time's Up!"
    : isRunning
      ? 'Counting Down'
      : remainingMs > 0
        ? 'Paused'
        : inputDurationMs > 0
          ? 'Ready'
          : 'Set a Time'

  return (
    <article className="panel">
      <h2 className="panel-title">Timer</h2>

      <div className="timer-inputs">
        <label className="timer-input">
          <span>Hours</span>
          <input
            type="text"
            inputMode="numeric"
            value={inputs.hours}
            onChange={handleInputChange('hours', 99)}
            onBlur={handleInputBlur('hours', 99)}
            disabled={isRunning}
            maxLength={2}
          />
        </label>

        <label className="timer-input">
          <span>Minutes</span>
          <input
            type="text"
            inputMode="numeric"
            value={inputs.minutes}
            onChange={handleInputChange('minutes', 59)}
            onBlur={handleInputBlur('minutes', 59)}
            disabled={isRunning}
            maxLength={2}
          />
        </label>

        <label className="timer-input">
          <span>Seconds</span>
          <input
            type="text"
            inputMode="numeric"
            value={inputs.seconds}
            onChange={handleInputChange('seconds', 59)}
            onBlur={handleInputBlur('seconds', 59)}
            disabled={isRunning}
            maxLength={2}
          />
        </label>
      </div>

      <div className="timer-visual">
        <svg viewBox="0 0 140 140" aria-hidden="true">
          <defs>
            <linearGradient id="timer-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7a82ff" />
              <stop offset="100%" stopColor="#7de7ff" />
            </linearGradient>
          </defs>
          <circle
            className="timer-ring timer-ring--track"
            cx="70"
            cy="70"
            r={RING_RADIUS}
          />
          <circle
            className="timer-ring timer-ring--progress"
            cx="70"
            cy="70"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="timer-visual__content">
          <TimeDisplay time={displayMs} showMilliseconds={false} />
        </div>
      </div>

      <Controls
        onStart={handleStart}
        onPause={handlePause}
        onReset={handleReset}
        canStart={canStart}
        canPause={canPause}
        canReset={canReset}
      />

      <p className={`panel-status ${isComplete ? 'panel-status--done' : ''}`}>
        {statusText}
      </p>
    </article>
  )
}

export default Timer
