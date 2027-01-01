import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { MatchState } from '../game/match.ts'
import { calculateStatistics } from '../game/statistics.ts'

interface MatchResultsProps {
  state: MatchState
  onPlayAgain: () => void
  onUndo: () => void
}

const CONFETTI_COLORS = ['#a78bfa', '#f472b6', '#2dd4bf', '#60a5fa', '#fbbf24']

function Confetti() {
  return (
    <div
      className="hitgame-confetti"
      aria-hidden="true"
    >
      {Array.from({ length: 42 }, (_, index) => (
        <span
          key={index}
          className="hitgame-confetti-piece"
          style={
            {
              left: `${(index * 37) % 101}%`,
              backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
              animationDelay: `${(index % 7) * 0.08}s`,
              '--confetti-drift': `${((index * 19) % 161) - 80}px`,
              '--confetti-spin': `${360 + ((index * 43) % 720)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

export default function MatchResults({
  state,
  onPlayAgain,
  onUndo,
}: MatchResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const statistics = calculateStatistics(state)

  const highestScore = statistics.standings[0].score
  const leaders = statistics.standings.filter(
    (team) => team.score === highestScore,
  )

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section
      aria-labelledby="results-heading"
      className="space-y-6 rounded-3xl border border-teal-300/30 bg-white/5 p-5 sm:p-8"
    >
      <Confetti />

      <header className="text-center">
        <span
          aria-hidden="true"
          className="text-6xl"
        >
          🏆
        </span>

        <p className="mt-4 text-sm font-bold tracking-widest text-teal-300">
          PARTIDA TERMINADA
        </p>

        <h2
          id="results-heading"
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 scroll-mt-6 text-3xl font-black wrap-anywhere sm:text-4xl"
        >
          {leaders.length === 1
            ? `¡Gana ${leaders[0].name}!`
            : '¡Empate en cabeza!'}
        </h2>

        <p className="mt-3 text-xl font-bold text-teal-200">
          {highestScore} puntos
        </p>
      </header>

      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-950/60 p-4 text-center">
          <dt className="text-sm text-slate-300">Rondas iniciadas</dt>
          <dd className="mt-2 text-3xl font-black">
            {statistics.roundsStarted}
          </dd>
        </div>

        <div className="rounded-2xl bg-slate-950/60 p-4 text-center">
          <dt className="text-sm text-slate-300">Turnos cerrados</dt>
          <dd className="mt-2 text-3xl font-black">{statistics.closedTurns}</dd>
        </div>

        <div className="rounded-2xl bg-slate-950/60 p-4 text-center">
          <dt className="text-sm text-slate-300">Retos con puntos</dt>
          <dd className="mt-2 text-3xl font-black">
            {statistics.scoringChallenges}
          </dd>
        </div>
      </dl>

      <div>
        <h3 className="text-2xl font-bold">Clasificación final</h3>

        <ol className="mt-4 space-y-4">
          {statistics.standings.map((team) => (
            <li
              key={team.id}
              className={`rounded-2xl border p-4 ${
                team.position === 1
                  ? 'border-teal-300/50 bg-teal-300/5'
                  : 'border-white/10 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black text-slate-300">
                  {team.position}.
                </span>

                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full"
                  style={{ backgroundColor: team.color }}
                />

                <h4 className="min-w-0 flex-1 wrap-anywhere text-lg font-bold">
                  {team.name}
                </h4>

                <span className="shrink-0 text-xl font-black text-teal-200">
                  {team.score} pts
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-slate-300">Retos con puntos</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {team.scoringChallenges}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-300">Puntos de pruebas</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {team.challengePoints}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-300">Duelos ganados</dt>
                  <dd className="mt-1 text-lg font-bold">{team.duelsWon}</dd>
                </div>

                <div>
                  <dt className="text-slate-300">Rebotes ganados</dt>
                  <dd className="mt-1 text-lg font-bold">{team.reboundsWon}</dd>
                </div>

                <div>
                  <dt className="text-slate-300">Ajuste manual neto</dt>
                  <dd className="mt-1 text-lg font-bold">
                    {team.manualAdjustment > 0 ? '+' : ''}
                    {team.manualAdjustment}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Cada prueba que suma cuenta como un reto con puntos, aunque el
          resultado sea parcial. Los ajustes manuales se muestran por separado.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-14 w-full rounded-2xl bg-teal-300 px-5 py-4 font-bold text-slate-950 hover:bg-teal-200"
        >
          Otra partida con estos ajustes
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={state.past.length === 0}
          className="min-h-12 w-full rounded-xl border border-white/20 px-4 py-3 font-semibold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Deshacer última acción
        </button>

        <p className="text-center text-sm text-slate-300">
          También podéis corregir los puntos desde el marcador.
        </p>
      </div>
    </section>
  )
}
