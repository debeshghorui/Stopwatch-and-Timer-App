import { useCallback, useEffect, useRef, useState } from 'react'
import Controls from './Controls'
import TimeDisplay from './TimeDisplay'

function Stopwatch() {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [isRunning, setIsRunning] = useState(false)

  const startTimeRef = useRef(0)
  const elapsedBeforeStartRef = useRef(0)
  const frameRef = useRef(null)

  const stopAnimation = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!isRunning) {
      return undefined
    }

    const updateElapsedTime = () => {
      const nextElapsed =
        elapsedBeforeStartRef.current + (performance.now() - startTimeRef.current)
      setElapsedMs(nextElapsed)
      frameRef.current = requestAnimationFrame(updateElapsedTime)
    }

    frameRef.current = requestAnimationFrame(updateElapsedTime)
    return stopAnimation
  }, [isRunning, stopAnimation])

  useEffect(() => () => stopAnimation(), [stopAnimation])

  const handleStart = () => {
    if (isRunning) {
      return
    }

    startTimeRef.current = performance.now()
    setIsRunning(true)
  }

  const handlePause = () => {
    if (!isRunning) {
      return
    }

    const nextElapsed =
      elapsedBeforeStartRef.current + (performance.now() - startTimeRef.current)

    elapsedBeforeStartRef.current = nextElapsed
    setElapsedMs(nextElapsed)
    setIsRunning(false)
    stopAnimation()
  }

  const handleReset = () => {
    stopAnimation()
    setIsRunning(false)
    elapsedBeforeStartRef.current = 0
    startTimeRef.current = 0
    setElapsedMs(0)
  }

  const statusText = isRunning ? 'Running' : elapsedMs > 0 ? 'Paused' : 'Ready'

  return (
    <article className="panel">
      <h2 className="panel-title">Stopwatch</h2>

      <TimeDisplay time={elapsedMs} showMilliseconds />

      <Controls
        onStart={handleStart}
        onPause={handlePause}
        onReset={handleReset}
        canStart={!isRunning}
        canPause={isRunning}
        canReset={isRunning || elapsedMs > 0}
      />

      <p className="panel-status">{statusText}</p>
    </article>
  )
}

export default Stopwatch
