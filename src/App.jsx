import Stopwatch from './components/Stopwatch'
import Timer from './components/Timer'
import './styles/app.css'

function App() {
  return (
    <div className="app-shell">
      <div className="ambient ambient--purple" />
      <div className="ambient ambient--cyan" />
      <div className="ambient ambient--blue" />

      <main className="app">
        <header className="app-header">
          <p className="app-kicker">React Utility Suite</p>
          <h1>Stopwatch and Timer</h1>
          <p className="app-subtitle">
            Precise timing controls with a clean Vite-inspired interface.
          </p>
        </header>

        <section className="card-grid">
          <Stopwatch />
          <Timer />
        </section>
      </main>
    </div>
  )
}

export default App
