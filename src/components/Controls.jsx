function Controls({
  onStart,
  onPause,
  onReset,
  canStart = true,
  canPause = true,
  canReset = true,
}) {
  return (
    <div className="controls">
      <button
        type="button"
        className="btn btn--start"
        onClick={onStart}
        disabled={!canStart}
      >
        Start
      </button>
      <button
        type="button"
        className="btn btn--pause"
        onClick={onPause}
        disabled={!canPause}
      >
        Pause
      </button>
      <button
        type="button"
        className="btn btn--reset"
        onClick={onReset}
        disabled={!canReset}
      >
        Reset
      </button>
    </div>
  )
}

export default Controls
