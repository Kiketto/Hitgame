import { useRef, useState } from 'react'
import GameBoard from './components/GameBoard.tsx'
import GameSetup from './components/GameSetup.tsx'
import type { GameConfig } from './game/config.ts'
import { createMatch, matchReducer } from './game/match.ts'
import type { MatchAction } from './game/match.ts'
import { randomIndex } from './game/random.ts'
import { loadGame, saveGame } from './game/storage.ts'
import type { SavedGame } from './game/storage.ts'

type Screen = 'home' | 'setup' | 'summary' | 'match'

const buttonClass =
  'min-h-14 w-full rounded-2xl border border-white/20 px-5 py-4 font-bold hover:bg-white/10'

function App() {
  const [loaded] = useState(loadGame)
  const [session, setSession] = useState(loaded.game)
  const sessionRef = useRef(loaded.game)

  const [storageError, setStorageError] = useState(loaded.error)
  const [screen, setScreen] = useState<Screen>(() =>
    loaded.game.match ? 'home' : loaded.game.config ? 'summary' : 'setup',
  )

  const config = session.config
  const match = session.match

  // Todas las modificaciones pasan por aquí y se guardan al momento.
  function commitSession(next: SavedGame) {
    sessionRef.current = next
    setSession(next)
    setStorageError(saveGame(next))
  }

  function handleAction(action: MatchAction) {
    const current = sessionRef.current

    if (!current.match) {
      return
    }

    const nextMatch = matchReducer(current.match, action)

    if (nextMatch !== current.match) {
      commitSession({
        ...current,
        match: nextMatch,
      })
    }
  }

  function handleSoundChange(enabled: boolean) {
    commitSession({
      ...sessionRef.current,
      soundEnabled: enabled,
    })
  }

  function confirmConfig(nextConfig: GameConfig) {
    commitSession({
      ...sessionRef.current,
      config: nextConfig,
      match: null,
    })

    setScreen('summary')
  }

  function openSetup() {
    const current = sessionRef.current

    if (
      current.match &&
      !window.confirm(
        '¿Preparar una nueva partida? Se reemplazará la partida guardada.',
      )
    ) {
      return
    }

    if (current.match) {
      commitSession({
        ...current,
        match: null,
      })
    }

    setScreen('setup')
  }

  function startMatch(useNewDraw: boolean) {
    const current = sessionRef.current

    if (!current.config) {
      return
    }

    if (
      current.match &&
      !window.confirm(
        '¿Empezar de nuevo con estos ajustes? Se reemplazará la partida guardada.',
      )
    ) {
      return
    }

    const nextConfig = useNewDraw
      ? {
          ...current.config,
          startingTeamId:
            current.config.teams[randomIndex(current.config.teams.length)].id,
        }
      : current.config

    commitSession({
      ...current,
      config: nextConfig,
      match: createMatch(nextConfig),
    })

    setScreen('match')
  }

  return (
    <main className="min-h-svh bg-linear-to-br from-purple-950 via-slate-950 to-slate-950 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8 text-center">
          <p className="text-sm font-bold tracking-widest text-teal-300">
            RETOS MUSICALES EN FAMILIA
          </p>

          <h1 className="mt-3 text-5xl font-black">HitGame</h1>
        </header>

        {storageError && (
          <p
            role="alert"
            className="mb-6 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-4 text-amber-200"
          >
            {storageError}
          </p>
        )}

        {screen === 'home' && (
          <section className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-2xl font-bold">¿Seguimos jugando?</h2>

            {match && (
              <>
                <p className="text-slate-300">
                  Partida guardada · Ronda{' '}
                  {Math.floor(match.present.turn / match.config.teams.length) +
                    1}
                </p>

                <button
                  type="button"
                  onClick={() => setScreen('match')}
                  className="min-h-14 w-full rounded-2xl bg-teal-300 px-5 py-4 font-bold text-slate-950 hover:bg-teal-200"
                >
                  Continuar partida
                </button>

                <p className="text-sm text-slate-300">
                  Si había una prueba en marcha, su temporizador volverá al
                  tiempo inicial, detenido.
                </p>
              </>
            )}

            {config && (
              <button
                type="button"
                onClick={() => startMatch(true)}
                className={buttonClass}
              >
                Nueva partida con los mismos ajustes
              </button>
            )}

            <button
              type="button"
              onClick={openSetup}
              className={buttonClass}
            >
              Configurar nueva partida
            </button>
          </section>
        )}

        {screen === 'setup' && (
          <div className="space-y-5">
            <GameSetup
              initialConfig={config}
              onConfirm={confirmConfig}
            />

            <button
              type="button"
              onClick={() => setScreen('home')}
              className={buttonClass}
            >
              Volver al inicio
            </button>
          </div>
        )}

        {screen === 'summary' && config && (
          <section className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-2xl font-bold">Configuración lista</h2>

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

                  <span className="min-w-0 flex-1 wrap-anywhere font-bold">
                    {team.name}
                  </span>

                  {team.id === config.startingTeamId && (
                    <span className="text-sm text-teal-300">Empieza</span>
                  )}
                </li>
              ))}
            </ul>

            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-slate-300">Puntos para ganar</dt>
                <dd className="mt-1 font-bold">{config.targetScore}</dd>
              </div>

              <div>
                <dt className="text-sm text-slate-300">Tiempo por prueba</dt>
                <dd className="mt-1 font-bold">
                  {config.timeLimitSeconds === null
                    ? 'Sin límite'
                    : `${config.timeLimitSeconds} segundos`}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-slate-300">Categorías activadas</dt>
                <dd className="mt-1 font-bold">{config.categoryIds.length}</dd>
              </div>

              <div>
                <dt className="text-sm text-slate-300">Rebotes</dt>
                <dd className="mt-1 font-bold">
                  {config.reboundEnabled ? 'Activados' : 'Desactivados'}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => startMatch(false)}
              className="min-h-14 w-full rounded-2xl bg-teal-300 px-5 py-4 font-bold text-slate-950 hover:bg-teal-200"
            >
              Empezar partida
            </button>

            <button
              type="button"
              onClick={openSetup}
              className={buttonClass}
            >
              Editar configuración
            </button>
          </section>
        )}

        {screen === 'match' && match && (
          <div className="space-y-6">
            <GameBoard
              state={match}
              onAction={handleAction}
              soundEnabled={session.soundEnabled}
              onSoundChange={handleSoundChange}
              onPlayAgain={() => startMatch(true)}
            />

            <button
              type="button"
              onClick={() => setScreen('home')}
              className={buttonClass}
            >
              Guardar y volver al inicio
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

export default App
