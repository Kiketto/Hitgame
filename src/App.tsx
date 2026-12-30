import { useState } from 'react'
import GameSetup from './components/GameSetup'
import MusicWheel from './components/MusicWheel'
import type { GameConfig } from './game/config'

function App() {
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [showWheel, setShowWheel] = useState(false)

  const startingTeam = config?.teams.find(
    (team) => team.id === config.startingTeamId,
  )

  return (
    <main className="min-h-svh bg-linear-to-br from-purple-950 via-slate-950 to-slate-950 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8 text-center">
          <p className="text-sm font-bold tracking-widest text-teal-300">
            RETOS MUSICALES EN FAMILIA
          </p>

          <h1 className="mt-3 text-5xl font-black">HitGame</h1>

          <p className="mt-3 text-lg text-slate-300">
            {config
              ? 'Todo preparado para el primer reto.'
              : 'Prepara vuestra partida.'}
          </p>
        </header>

        {/* Conservamos el formulario al volver desde el resumen. */}
        <div hidden={config !== null}>
          <GameSetup onConfirm={setConfig} />
        </div>

        {config && startingTeam && !showWheel && (
          <section
            aria-labelledby="summary-heading"
            className="space-y-6 rounded-3xl border border-teal-300/30 bg-white/5 p-6 sm:p-8"
          >
            <h2
              id="summary-heading"
              className="text-2xl font-bold"
            >
              Configuración lista
            </h2>

            <ul className="space-y-3">
              {config.teams.map((team) => (
                <li
                  key={team.id}
                  className="flex items-center gap-3 rounded-xl bg-slate-950/60 p-4"
                >
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 rounded-full"
                    style={{ backgroundColor: team.color }}
                  />

                  <span className="min-w-0 flex-1 wrap-anywhere font-semibold">
                    {team.name}
                  </span>

                  {team.id === config.startingTeamId && (
                    <span className="shrink-0 text-sm text-teal-300">
                      Empieza
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <dl className="grid gap-4 text-slate-300 sm:grid-cols-2">
              <div>
                <dt className="text-sm">Objetivo</dt>
                <dd className="mt-1 font-bold text-white">
                  {config.targetScore} puntos
                </dd>
              </div>

              <div>
                <dt className="text-sm">Tiempo por prueba</dt>
                <dd className="mt-1 font-bold text-white">
                  {config.timeLimitSeconds === null
                    ? 'Sin límite'
                    : `${config.timeLimitSeconds} segundos`}
                </dd>
              </div>

              <div>
                <dt className="text-sm">Categorías activadas</dt>
                <dd className="mt-1 font-bold text-white">
                  {config.categoryIds.length}
                </dd>
              </div>

              <div>
                <dt className="text-sm">Rebotes</dt>
                <dd className="mt-1 font-bold text-white">
                  {config.reboundEnabled ? 'Activados' : 'Desactivados'}
                </dd>
              </div>
            </dl>

            <p className="rounded-xl bg-teal-300/10 p-4 text-teal-200">
              El sorteo ha elegido a {startingTeam.name} para comenzar.
            </p>

            <button
              type="button"
              onClick={() => setShowWheel(true)}
              className="min-h-14 w-full rounded-2xl bg-teal-300 px-6 py-4 text-lg font-bold text-slate-950 hover:bg-teal-200"
            >
              Ir a la ruleta
            </button>

            <button
              type="button"
              onClick={() => setConfig(null)}
              className="min-h-12 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold hover:bg-white/10"
            >
              Editar configuración
            </button>
          </section>
        )}

        {config && startingTeam && showWheel && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
              <p className="text-sm text-slate-300">Equipo inicial</p>

              <p className="mt-2 flex items-center justify-center gap-3 text-xl font-bold">
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full"
                  style={{ backgroundColor: startingTeam.color }}
                />
                <span className="min-w-0 wrap-anywhere">
                  {startingTeam.name}
                </span>
              </p>
            </div>

            {/* Ruleta de retos musicales */}

            <MusicWheel
              categoryIds={config.categoryIds}
              timeLimitSeconds={config.timeLimitSeconds}
            />

            <button
              type="button"
              onClick={() => setShowWheel(false)}
              className="min-h-12 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold hover:bg-white/10"
            >
              Volver al resumen
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

export default App
