# Stopwatch and Timer App

A polished **React + Vite** stopwatch and countdown timer with a modern dark, Vite-inspired UI.

## Features

- Stopwatch: Start, Pause, Reset
- Stopwatch format: `HH:MM:SS:MS`
- Stopwatch drift reduction using `performance.now()` + `requestAnimationFrame`
- Timer: custom Hours / Minutes / Seconds input
- Timer controls: Start, Pause, Reset
- Timer auto-stop at `00:00:00`
- Completion state: **"Time's Up!"**
- Input validation and negative-time prevention
- Responsive two-card layout (Stopwatch + Timer)
- Glassmorphism panels with subtle neon glow
- Smooth transitions and hover states
- Circular timer progress ring
- Completion sound notification

## Tech Stack

- React (functional components + hooks)
- Vite
- Plain CSS (no Tailwind)

## Project Structure

```txt
src/
├── components/
│   ├── Controls.jsx
│   ├── Stopwatch.jsx
│   ├── Timer.jsx
│   └── TimeDisplay.jsx
├── styles/
│   └── app.css
├── App.jsx
├── index.css
└── main.jsx
```

## Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Run development server

```bash
npm run dev
```

### 3) Build for production

```bash
npm run build
```

### 4) Lint

```bash
npm run lint
```

## How to Use

### Stopwatch

1. Click **Start** to begin timing.
2. Click **Pause** to freeze elapsed time.
3. Click **Reset** to return to `00:00:00:000`.

### Timer

1. Enter a duration in **Hours / Minutes / Seconds**.
2. Click **Start** to begin countdown.
3. Click **Pause** to stop temporarily.
4. Click **Reset** to return to the last set duration.
5. When finished, the timer shows **"Time's Up!"**.

## Notes

- Timer logic prevents invalid and negative values.
- Editing timer inputs creates a fresh timer configuration.
- Animation frames are cleaned up properly to avoid memory leaks.
