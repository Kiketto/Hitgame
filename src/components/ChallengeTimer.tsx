import { useEffect, useRef, useState } from 'react'
import { currentTimeMs, playTimerAlert } from '../game/timer.ts'

interface ChallengeTimerProps {
  seconds: number | null
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
}

export default function ChallengeTimer({
  seconds,
  soundEnabled,
  onSoundChange,
}: ChallengeTimerProps) {
  const initialMs = (seconds ?? 0) * 1000

  const [remainingMs, setRemainingMs] = useState(initialMs)
  const [running, setRunning] = useState(false)

  const remainingRef = useRef(initialMs)
  const deadlineRef = useRef<number | null>(null)
  const audioRef = useRef<AudioContext | null>(null)

  const remainingSeconds = Math.ceil(remainingMs / 1000)
  const finished = seconds !== null && remainingMs === 0
  const urgent = seconds !== null && remainingSeconds <= 5

  // Al desmontar el temporizador, liberamos el recurso de audio.
  useEffect(() => {
    return () => {
      const context = audioRef.current

      if (context && context.state !== 'closed') {
        void context.close().catch(() => undefined)
      }
    }
  }, [])

  useEffect(() => {
    if (!running || seconds === null) {
      return
    }

    function tick() {
      const deadline = deadlineRef.current

      if (deadline === null) {
        return
      }

      // Calculamos el tiempo real para evitar acumular retrasos.
      const nextRemaining = Math.max(0, deadline - currentTimeMs())

      remainingRef.current = nextRemaining
      setRemainingMs(nextRemaining)

      if (nextRemaining === 0) {
        deadlineRef.current = null
        setRunning(false)

        if (soundEnabled) {
          playTimerAlert(audioRef.current)
        }
      }
    }

    const intervalId = window.setInterval(tick, 100)

    // Actualizamos también al cambiar la visibilidad de la página.
    document.addEventListener('visibilitychange', tick)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [running, seconds, soundEnabled])

  function prepareAudio() {
    try {
      if (!audioRef.current || audioRef.current.state === 'closed') {
        audioRef.current = new AudioContext()
      }

      void audioRef.current.resume().catch(() => undefined)
    } catch {
      // El temporizador visual funciona aunque no haya audio disponible.
    }
  }

  function handleStart() {
    if (running || seconds === null || remainingRef.current <= 0) {
      return
    }

    if (soundEnabled) {
      prepareAudio()
    }

    deadlineRef.current = currentTimeMs() + remainingRef.current
    setRunning(true)
  }

  function handlePause() {
    const deadline = deadlineRef.current

    if (deadline === null) {
      return
    }

    const nextRemaining = Math.max(0, deadline - currentTimeMs())

    deadlineRef.current = null
    remainingRef.current = nextRemaining

    setRemainingMs(nextRemaining)
    setRunning(false)

    if (nextRemaining === 0 && soundEnabled) {
      playTimerAlert(audioRef.current)
    }
  }

  function handleReset() {
    deadlineRef.current = null
    remainingRef.current = initialMs

    setRunning(false)
    setRemainingMs(initialMs)
  }

  function handleSoundChange(enabled: boolean) {
    if (enabled) {
      prepareAudio()
    }

    onSoundChange(enabled)
  }

  if (seconds === null) {
    return (
      <section
        aria-label="Temporizador"
        className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center"
      >
        <p className="text-4xl font-black text-teal-300">Sin límite</p>

        <p className="mt-3 text-slate-300">
          Podéis resolver esta prueba sin cuenta atrás.
        </p>
      </section>
    )
  }

  const statusText = finished
    ? '¡Tiempo terminado!'
    : running
      ? 'Prueba en marcha'
      : remainingMs < initialMs
        ? 'Temporizador en pausa'
        : 'Preparad la canción antes de iniciar el tiempo'

  return (
    <section
      aria-label="Temporizador"
      className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6 text-center"
    >
      <p className="text-sm font-bold tracking-widest text-slate-300">
        TIEMPO RESTANTE
      </p>

      <p
        aria-live="off"
        className={`text-7xl font-black tabular-nums sm:text-8xl ${
          urgent ? 'text-rose-300' : 'text-teal-300'
        }`}
      >
        {remainingSeconds}
        <span className="ml-2 text-2xl">s</span>
      </p>

      <div
        role="progressbar"
        aria-label="Tiempo restante"
        aria-valuemin={0}
        aria-valuemax={seconds}
        aria-valuenow={remainingSeconds}
        aria-valuetext={`${remainingSeconds} segundos`}
        className="h-4 overflow-hidden rounded-full bg-slate-800"
      >
        <div
          className={`h-full rounded-full ${
            urgent ? 'bg-rose-400' : 'bg-teal-300'
          }`}
          style={{
            width: `${Math.max(0, Math.min(100, (remainingMs / initialMs) * 100))}%`,
          }}
        />
      </div>

      <p
        role="status"
        className="min-h-12 text-lg text-slate-200"
      >
        {statusText}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {running ? (
          <button
            type="button"
            onClick={handlePause}
            className="min-h-14 rounded-2xl bg-amber-300 px-5 py-3 font-bold text-slate-950 hover:bg-amber-200"
          >
            Pausar
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStart}
            disabled={finished}
            className="min-h-14 rounded-2xl bg-teal-300 px-5 py-3 font-bold text-slate-950 hover:bg-teal-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {remainingMs < initialMs ? 'Reanudar' : 'Iniciar tiempo'}
          </button>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="min-h-14 rounded-2xl border border-white/20 px-5 py-3 font-bold hover:bg-white/10"
        >
          Reiniciar tiempo
        </button>
      </div>

      <label className="flex min-h-12 cursor-pointer items-center justify-center gap-3 text-slate-300">
        <input
          type="checkbox"
          checked={soundEnabled}
          onChange={(event) => handleSoundChange(event.target.checked)}
          className="h-5 w-5 accent-teal-400"
        />
        Aviso sonoro al terminar
      </label>
    </section>
  )
}
