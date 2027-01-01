import { CATEGORIES } from '../game/config'
import type { MatchAction, MatchState } from '../game/match'
import { currentTeamIndex } from '../game/match'
import ChallengeTimer from './ChallengeTimer'
import MusicWheel from './MusicWheel'

interface GameBoardProps {
  state: MatchState
  onAction: (action: MatchAction) => void
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
}

const panelClass = 'rounded-3xl border border-white/10 bg-white/5 p-5'

const buttonClass =
  'min-h-12 rounded-xl border border-white/20 px-4 py-3 font-semibold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40'

export default function GameBoard({
  state,
  onAction,
  soundEnabled,
  onSoundChange,
}: GameBoardProps) {
  const config = state.config
  const dispatch = onAction

  const current = state.present
  const activeIndex = currentTeamIndex(state)
  const activeTeam = config.teams[activeIndex]
  const round = Math.floor(current.turn / config.teams.length) + 1

  const category = CATEGORIES.find((item) => item.id === current.categoryId)

  const winnerIndex = current.scores.findIndex(
    (score) => score >= config.targetScore,
  )
  const winner = winnerIndex >= 0 ? config.teams[winnerIndex] : null

  const answeringTeam =
    current.phase === 'rebound' && current.reboundTeamIndex !== null
      ? config.teams[current.reboundTeamIndex]
      : activeTeam

  const answering = current.phase === 'answer' || current.phase === 'rebound'

  const pointOptions = category
    ? category.id === 'double'
      ? [0, 2]
      : Array.from({ length: category.maxPoints + 1 }, (_, index) => index)
    : []

  return (
    <div className="space-y-6">
      <section
        className={panelClass}
        aria-label="Marcador"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Marcador</h2>

          <p className="text-sm text-slate-300">
            Ronda {round} · Objetivo: {config.targetScore}
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2">
          {config.teams.map((team, index) => {
            const score = current.scores[index]
            const active = index === activeIndex

            return (
              <li
                key={team.id}
                className={`rounded-2xl border p-4 ${
                  active
                    ? 'border-teal-300/60 bg-teal-300/5'
                    : 'border-white/10 bg-slate-950/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full"
                    style={{ backgroundColor: team.color }}
                  />

                  <span className="min-w-0 flex-1 wrap-anywhere font-bold">
                    {team.name}
                  </span>

                  {active && (
                    <span className="text-xs text-teal-300">Turno</span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    className={buttonClass}
                    aria-label={`Restar un punto a ${team.name}`}
                    disabled={score === 0}
                    onClick={() =>
                      dispatch({
                        type: 'adjust',
                        teamIndex: index,
                        delta: -1,
                      })
                    }
                  >
                    −
                  </button>

                  <span className="text-3xl font-black tabular-nums">
                    {score}
                  </span>

                  <button
                    type="button"
                    className={buttonClass}
                    aria-label={`Sumar un punto a ${team.name}`}
                    onClick={() =>
                      dispatch({
                        type: 'adjust',
                        teamIndex: index,
                        delta: 1,
                      })
                    }
                  >
                    +
                  </button>
                </div>

                <progress
                  aria-label={`Progreso de ${team.name} hacia la victoria`}
                  className="mt-4 h-3 w-full accent-teal-300"
                  max={config.targetScore}
                  value={Math.min(score, config.targetScore)}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <button
        type="button"
        className={`${buttonClass} w-full`}
        disabled={state.past.length === 0}
        onClick={() => dispatch({ type: 'undo' })}
      >
        Deshacer última acción
      </button>

      {winner ? (
        <section
          className="rounded-3xl border border-teal-300/40 bg-teal-300/10 p-8 text-center"
          aria-label="Resultado de la partida"
        >
          <span
            aria-hidden="true"
            className="text-5xl"
          >
            🏆
          </span>

          <h2 className="mt-4 text-3xl font-black wrap-anywhere">
            ¡Gana {winner.name}!
          </h2>

          <p className="mt-3 text-lg text-teal-200">
            {current.scores[winnerIndex]} puntos
          </p>

          <p className="mt-4 text-slate-300">
            Podéis corregir el marcador o deshacer si ha habido un error.
          </p>
        </section>
      ) : (
        <>
          <div className={`${panelClass} text-center`}>
            <p className="text-sm text-slate-300">
              {current.phase === 'rebound' ? 'Rebote para' : 'Turno de'}
            </p>

            <h2 className="mt-2 text-2xl font-black wrap-anywhere">
              {answeringTeam.name}
            </h2>
          </div>

          {current.phase === 'draw' && (
            <MusicWheel
              key={`${current.turn}-${state.revision}`}
              categoryIds={config.categoryIds}
              onSelected={(categoryId) =>
                dispatch({ type: 'select', categoryId })
              }
            />
          )}

          {category && (
            <section className={`${panelClass} text-center`}>
              <span
                aria-hidden="true"
                className="text-5xl"
              >
                {category.icon}
              </span>

              <h2 className="mt-4 text-3xl font-bold">{category.name}</h2>

              <p className="mt-3 text-lg text-slate-200">
                {category.description}
              </p>

              <p className="mt-3 text-sm text-teal-300">
                Máximo: {category.maxPoints}{' '}
                {category.maxPoints === 1 ? 'punto' : 'puntos'}
              </p>
            </section>
          )}

          {answering && category && (
            <>
              <ChallengeTimer
                key={`${current.turn}-${current.phase}-${state.revision}`}
                seconds={config.timeLimitSeconds}
                soundEnabled={soundEnabled}
                onSoundChange={onSoundChange}
              />

              <section
                className={panelClass}
                aria-label="Registrar resultado"
              >
                <h3 className="text-xl font-bold">
                  {category.id === 'duel'
                    ? '¿Qué equipo ha ganado?'
                    : '¿Cómo ha ido la prueba?'}
                </h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {category.id === 'duel' ? (
                    <>
                      {config.teams.map((team, index) => (
                        <button
                          key={team.id}
                          type="button"
                          className={`${buttonClass} wrap-anywhere`}
                          onClick={() =>
                            dispatch({
                              type: 'score',
                              points: 1,
                              teamIndex: index,
                            })
                          }
                        >
                          {team.name} gana +1
                        </button>
                      ))}

                      <button
                        type="button"
                        className={buttonClass}
                        onClick={() => dispatch({ type: 'score', points: 0 })}
                      >
                        Nadie ha acertado
                      </button>
                    </>
                  ) : (
                    pointOptions.map((points) => (
                      <button
                        key={points}
                        type="button"
                        className={`${buttonClass} ${
                          points > 0
                            ? 'bg-teal-300/15 text-teal-200'
                            : 'text-rose-200'
                        }`}
                        onClick={() => dispatch({ type: 'score', points })}
                      >
                        {points === 0
                          ? 'Fallo'
                          : category.maxPoints === 1
                            ? 'Acierto · +1'
                            : `Sumar ${points} ${
                                points === 1 ? 'punto' : 'puntos'
                              }`}
                      </button>
                    ))
                  )}
                </div>
              </section>
            </>
          )}

          {current.phase === 'choose-rebound' && (
            <section className={panelClass}>
              <h3 className="text-xl font-bold">¿Quién intenta el rebote?</h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {config.teams.map((team, index) =>
                  index === activeIndex ? null : (
                    <button
                      key={team.id}
                      type="button"
                      className={`${buttonClass} wrap-anywhere`}
                      onClick={() =>
                        dispatch({
                          type: 'choose-rebound',
                          teamIndex: index,
                        })
                      }
                    >
                      {team.name}
                    </button>
                  ),
                )}
              </div>
            </section>
          )}

          {current.message && (
            <p
              role="status"
              className="rounded-2xl bg-purple-400/10 p-4 text-center text-purple-200"
            >
              {current.message}
            </p>
          )}

          {current.phase === 'resolved' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {current.canRebound && (
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => dispatch({ type: 'offer-rebound' })}
                >
                  Rebote
                </button>
              )}

              <button
                type="button"
                className="min-h-14 rounded-2xl bg-teal-300 px-5 py-3 font-bold text-slate-950 hover:bg-teal-200"
                onClick={() => dispatch({ type: 'next' })}
              >
                Siguiente turno
              </button>
            </div>
          ) : current.phase !== 'draw' ? (
            <button
              type="button"
              className={`${buttonClass} w-full`}
              onClick={() => dispatch({ type: 'skip' })}
            >
              {current.phase === 'choose-rebound'
                ? 'Cerrar sin rebote'
                : 'Saltar prueba'}
            </button>
          ) : null}
        </>
      )}
    </div>
  )
}
