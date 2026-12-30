import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from '../game/config'
import type { CategoryId } from '../game/config'
import { randomIndex } from '../game/random'
import ChallengeTimer from './ChallengeTimer'

interface MusicWheelProps {
  categoryIds: CategoryId[]
  timeLimitSeconds: number | null
}

const COLORS = [
  '#7c3aed',
  '#be185d',
  '#0369a1',
  '#0f766e',
  '#a21caf',
  '#4338ca',
  '#b45309',
]

export default function MusicWheel({
  categoryIds,
  timeLimitSeconds,
}: MusicWheelProps) {
  const [rotation, setRotation] = useState(0)
  const [duration, setDuration] = useState(4000)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [spinning, setSpinning] = useState(false)
  const [selectedId, setSelectedId] = useState<CategoryId | null>(null)
  const timeoutRef = useRef<number | null>(null)

  const categories = CATEGORIES.filter((category) =>
    categoryIds.includes(category.id),
  )

  const selected = categories.find((category) => category.id === selectedId)
  const segmentAngle = categories.length > 0 ? 360 / categories.length : 360

  const background = `conic-gradient(${categories
    .map(
      (_, index) =>
        `${COLORS[index % COLORS.length]} ${
          index * segmentAngle
        }deg ${(index + 1) * segmentAngle}deg`,
    )
    .join(', ')})`

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  function handleSpin() {
    if (spinning || categories.length === 0) {
      return
    }

    const index = randomIndex(categories.length)
    const category = categories[index]

    // El indicador apunta arriba. Llevamos allí el centro del sector.
    const sectorCenter = (index + 0.5) * segmentAngle
    const targetAngle = (360 - sectorCenter) % 360
    const currentAngle = ((rotation % 360) + 360) % 360
    const extraAngle = (targetAngle - currentAngle + 360) % 360

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const spinDuration = reducedMotion ? 0 : 4000

    setDuration(spinDuration)
    setSelectedId(null)
    setRotation(rotation + 5 * 360 + extraAngle)

    if (reducedMotion) {
      setSelectedId(category.id)
      return
    }

    setSpinning(true)

    timeoutRef.current = window.setTimeout(() => {
      setSelectedId(category.id)
      setSpinning(false)
      timeoutRef.current = null
    }, spinDuration + 80)
  }

  if (categories.length === 0) {
    return (
      <p
        role="alert"
        className="rounded-2xl bg-rose-400/10 p-4 text-rose-200"
      >
        Activa al menos una categoría en la configuración.
      </p>
    )
  }

  return (
    <section
      aria-labelledby="wheel-heading"
      className="space-y-6"
    >
      <div className="text-center">
        <h2
          id="wheel-heading"
          className="text-2xl font-bold"
        >
          ¿Qué reto os toca?
        </h2>

        <p className="mt-2 text-slate-300">
          Girad la ruleta para descubrir la prueba.
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-sm pt-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2 text-4xl leading-none text-white drop-shadow-lg"
        >
          ▼
        </span>

        <div
          aria-hidden="true"
          className="relative aspect-square w-full rounded-full border-4 border-white/60 shadow-2xl"
          style={{
            background,
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${duration}ms cubic-bezier(0.12, 0.8, 0.16, 1)`,
          }}
        >
          {categories.map((category, index) => {
            const angle = ((index + 0.5) * segmentAngle * Math.PI) / 180

            return (
              <span
                key={category.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl"
                style={{
                  left: `${50 + Math.sin(angle) * 38}%`,
                  top: `${50 - Math.cos(angle) * 38}%`,
                }}
              >
                {category.icon}
              </span>
            )
          })}

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/60 bg-slate-950 text-3xl shadow-lg">
              🎵
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={handleSpin}
        disabled={spinning}
        className="min-h-14 w-full rounded-2xl bg-teal-300 px-6 py-4 text-lg font-bold text-slate-950 transition hover:bg-teal-200 disabled:cursor-wait disabled:opacity-50"
      >
        {spinning ? 'Girando…' : selected ? 'Volver a girar' : 'Girar ruleta'}
      </button>
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {selected ? (
          <div className="rounded-3xl border border-purple-400/40 bg-purple-400/10 p-6 text-center">
            <span
              aria-hidden="true"
              className="text-5xl"
            >
              {selected.icon}
            </span>

            <h3 className="mt-4 text-3xl font-bold">{selected.name}</h3>

            <p className="mt-3 text-lg leading-relaxed text-slate-200">
              {selected.description}
            </p>

            <p className="mt-4 font-semibold text-teal-300">
              Hasta {selected.maxPoints}{' '}
              {selected.maxPoints === 1 ? 'punto' : 'puntos'}
            </p>

            <p className="mt-4 text-sm text-slate-300">
              Coged una carta y preparad la canción.
            </p>
          </div>
        ) : (
          <p className="text-center text-slate-300">
            {spinning
              ? 'La ruleta está eligiendo vuestro reto…'
              : 'Todas las categorías activadas tienen la misma probabilidad.'}
          </p>
        )}
      </div>

      {/* Temporizador */}

      {selected && (
        <ChallengeTimer
          key={rotation}
          seconds={timeLimitSeconds}
          soundEnabled={soundEnabled}
          onSoundChange={setSoundEnabled}
        />
      )}

      {/* Lista de categorías */}

      <details className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <summary className="cursor-pointer py-2 font-semibold">
          Ver las {categories.length} categorías de la ruleta
        </summary>

        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {categories.map((category) => (
            <li
              key={category.id}
              className="text-slate-300"
            >
              <span aria-hidden="true">{category.icon} </span>
              {category.name}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
