import { useMemo } from 'react'

const pad = (value, size = 2) => String(value).padStart(size, '0')

function TimeDisplay({ time, showMilliseconds = true }) {
  const formatted = useMemo(() => {
    const totalMs = Math.max(0, Math.floor(time))
    const hours = Math.floor(totalMs / 3600000)
    const minutes = Math.floor((totalMs % 3600000) / 60000)
    const seconds = Math.floor((totalMs % 60000) / 1000)
    const milliseconds = totalMs % 1000

    return {
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      milliseconds: pad(milliseconds, 3),
    }
  }, [time])

  return (
    <div className="time-display" aria-live="polite">
      <p className="time-display__value">
        {formatted.hours}:{formatted.minutes}:{formatted.seconds}
        {showMilliseconds ? `:${formatted.milliseconds}` : ''}
      </p>
      <p className="time-display__hint">
        {showMilliseconds ? 'HH : MM : SS : MS' : 'HH : MM : SS'}
      </p>
    </div>
  )
}

export default TimeDisplay
