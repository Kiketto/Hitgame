import { useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES } from '../game/config'
import type { CategoryId, GameConfig, Team } from '../game/config'

interface GameSetupProps {
  initialConfig?: GameConfig | null
  onConfirm: (config: GameConfig) => void
}

const TEAM_COLORS = [
  '#a78bfa',
  '#2dd4bf',
  '#f472b6',
  '#60a5fa',
  '#fbbf24',
  '#fb923c',
]

const panelClass = 'rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6'

const inputClass =
  'min-h-12 w-full rounded-xl border border-white/20 bg-slate-950 px-4 py-3 text-base text-white'

function createTeams(): Team[] {
  return TEAM_COLORS.map((color, index) => ({
    id: `team-${index + 1}`,
    name: `Equipo ${index + 1}`,
    color,
  }))
}

// Devuelve un equipo aleatorio de la lista de equipos proporcionada para que empiece la partida.
function pickStartingTeam(teams: Team[]): Team {
  return teams[Math.floor(Math.random() * teams.length)]
}

export default function GameSetup({
  initialConfig,
  onConfirm,
}: GameSetupProps) {
  const [teams, setTeams] = useState<Team[]>(() =>
    createTeams().map(
      (fallback, index) => initialConfig?.teams[index] ?? fallback,
    ),
  )

  const [teamCount, setTeamCount] = useState(initialConfig?.teams.length ?? 2)

  const [targetChoice, setTargetChoice] = useState(() => {
    if (!initialConfig) {
      return '15'
    }

    return [10, 15, 20, 30].includes(initialConfig.targetScore)
      ? String(initialConfig.targetScore)
      : 'custom'
  })

  const [customTarget, setCustomTarget] = useState(
    String(initialConfig?.targetScore ?? 25),
  )

  const [timeChoice, setTimeChoice] = useState(() =>
    initialConfig
      ? initialConfig.timeLimitSeconds === null
        ? 'none'
        : String(initialConfig.timeLimitSeconds)
      : '30',
  )

  const [categoryIds, setCategoryIds] = useState<CategoryId[]>(() =>
    initialConfig
      ? [...initialConfig.categoryIds]
      : CATEGORIES.map((category) => category.id),
  )

  const [reboundEnabled, setReboundEnabled] = useState(
    initialConfig?.reboundEnabled ?? true,
  )

  const [error, setError] = useState('')

  const activeTeams = teams.slice(0, teamCount)

  function updateTeam(id: string, changes: Partial<Team>) {
    setTeams((current) =>
      current.map((team) => (team.id === id ? { ...team, ...changes } : team)),
    )
  }

  function toggleCategory(id: CategoryId) {
    setCategoryIds((current) =>
      current.includes(id)
        ? current.filter((categoryId) => categoryId !== id)
        : [...current, id],
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const preparedTeams = activeTeams.map((team) => ({
      ...team,
      name: team.name.trim(),
    }))

    if (preparedTeams.some((team) => team.name.length === 0)) {
      setError('Escribe un nombre para cada equipo.')
      return
    }

    const uniqueNames = new Set(
      preparedTeams.map((team) => team.name.toLocaleLowerCase('es')),
    )

    if (uniqueNames.size !== preparedTeams.length) {
      setError('Cada equipo debe tener un nombre diferente.')
      return
    }

    const targetScore = Number(
      targetChoice === 'custom' ? customTarget : targetChoice,
    )

    if (!Number.isSafeInteger(targetScore) || targetScore < 1) {
      setError(
        'La puntuación objetivo debe ser un número entero mayor que cero.',
      )
      return
    }

    if (categoryIds.length === 0) {
      setError('Activa al menos una categoría.')
      return
    }

    const startingTeam = pickStartingTeam(preparedTeams)

    setError('')

    onConfirm({
      teams: preparedTeams,
      targetScore,
      timeLimitSeconds: timeChoice === 'none' ? null : Number(timeChoice),
      categoryIds: [...categoryIds],
      reboundEnabled,
      startingTeamId: startingTeam.id,
    })
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <section
        className={panelClass}
        aria-labelledby="teams-heading"
      >
        <h2
          id="teams-heading"
          className="text-2xl font-bold"
        >
          Los equipos
        </h2>

        <label className="mt-5 block">
          <span className="mb-2 block text-slate-300">
            ¿Cuántos vais a jugar?
          </span>

          <select
            className={inputClass}
            value={teamCount}
            onChange={(event) => setTeamCount(Number(event.target.value))}
          >
            {[2, 3, 4, 5, 6].map((count) => (
              <option
                key={count}
                value={count}
              >
                {count} equipos
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5 space-y-4">
          {activeTeams.map((team, index) => (
            <div
              key={team.id}
              className="flex items-end gap-3"
            >
              <label className="min-w-0 flex-1">
                <span className="mb-2 block text-sm text-slate-300">
                  Equipo {index + 1}
                </span>

                <input
                  className={inputClass}
                  type="text"
                  maxLength={30}
                  autoComplete="off"
                  value={team.name}
                  onChange={(event) =>
                    updateTeam(team.id, { name: event.target.value })
                  }
                />
              </label>

              <label className="shrink-0">
                <span className="mb-2 block text-sm text-slate-300">Color</span>

                <input
                  aria-label={`Color del equipo ${index + 1}`}
                  className="h-12 w-14 cursor-pointer rounded-xl border border-white/20 bg-slate-950 p-1"
                  type="color"
                  value={team.color}
                  onChange={(event) =>
                    updateTeam(team.id, { color: event.target.value })
                  }
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section
        className={panelClass}
        aria-labelledby="rules-heading"
      >
        <h2
          id="rules-heading"
          className="text-2xl font-bold"
        >
          Las reglas
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label>
            <span className="mb-2 block text-slate-300">Puntos para ganar</span>

            <select
              className={inputClass}
              value={targetChoice}
              onChange={(event) => setTargetChoice(event.target.value)}
            >
              {[10, 15, 20, 30].map((score) => (
                <option
                  key={score}
                  value={score}
                >
                  {score} puntos
                </option>
              ))}
              <option value="custom">Personalizado</option>
            </select>
          </label>

          <label>
            <span className="mb-2 block text-slate-300">Tiempo por prueba</span>

            <select
              className={inputClass}
              value={timeChoice}
              onChange={(event) => setTimeChoice(event.target.value)}
            >
              {[15, 30, 45, 60].map((seconds) => (
                <option
                  key={seconds}
                  value={seconds}
                >
                  {seconds} segundos
                </option>
              ))}
              <option value="none">Sin límite</option>
            </select>
          </label>

          {targetChoice === 'custom' && (
            <label>
              <span className="mb-2 block text-slate-300">
                Puntuación personalizada
              </span>

              <input
                className={inputClass}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={customTarget}
                onChange={(event) => setCustomTarget(event.target.value)}
              />
            </label>
          )}
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl bg-white/5 p-4">
          <input
            className="mt-1 h-5 w-5 shrink-0 accent-teal-400"
            type="checkbox"
            checked={reboundEnabled}
            onChange={(event) => setReboundEnabled(event.target.checked)}
          />

          <span>
            <span className="block font-semibold">Permitir rebotes</span>
            <span className="mt-1 block text-sm text-slate-300">
              Si un equipo falla, otro podrá intentar resolver la prueba.
            </span>
          </span>
        </label>
      </section>

      <section
        className={panelClass}
        aria-labelledby="categories-heading"
      >
        <h2
          id="categories-heading"
          className="text-2xl font-bold"
        >
          Las pruebas
        </h2>

        <p className="mt-2 text-slate-300">
          Desactiva las que prefiráis evitar.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            className="min-h-12 rounded-xl border border-white/20 px-4 hover:bg-white/10"
            type="button"
            onClick={() =>
              setCategoryIds(CATEGORIES.map((category) => category.id))
            }
          >
            Activar todas
          </button>

          <button
            className="min-h-12 rounded-xl border border-white/20 px-4 hover:bg-white/10"
            type="button"
            onClick={() => setCategoryIds([])}
          >
            Desactivar todas
          </button>

          <span
            className="text-sm text-teal-300"
            aria-live="polite"
          >
            {categoryIds.length} de {CATEGORIES.length} activadas
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map((category) => {
            const selected = categoryIds.includes(category.id)

            return (
              <label
                key={category.id}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${
                  selected
                    ? 'border-purple-400/60 bg-purple-400/10'
                    : 'border-white/10 bg-slate-950/40'
                }`}
              >
                <input
                  className="mt-1 h-5 w-5 shrink-0 accent-purple-400"
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleCategory(category.id)}
                />

                <span className="min-w-0">
                  <span className="block font-bold">
                    <span aria-hidden="true">{category.icon} </span>
                    {category.name}
                  </span>

                  <span className="mt-1 block text-sm leading-relaxed text-slate-300">
                    {category.description}
                  </span>

                  <span className="mt-2 block text-xs text-purple-200">
                    Máximo: {category.maxPoints}{' '}
                    {category.maxPoints === 1 ? 'punto' : 'puntos'}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </section>

      <p className="text-center text-sm text-slate-300">
        El equipo inicial se elegirá al azar al confirmar.
      </p>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-400/40 bg-rose-400/10 p-4 text-rose-200"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        className="min-h-14 w-full rounded-2xl bg-teal-300 px-6 py-4 text-lg font-bold text-slate-950 transition hover:bg-teal-200"
      >
        Confirmar configuración
      </button>
    </form>
  )
}
