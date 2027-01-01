import type { Team } from './config.ts'
import type { MatchState } from './match.ts'

interface TeamStatistics extends Team {
  score: number
  position: number
  scoringChallenges: number
  challengePoints: number
  duelsWon: number
  reboundsWon: number
  manualAdjustment: number
}

export function calculateStatistics(state: MatchState) {
  const teams: TeamStatistics[] = state.config.teams.map((team, index) => ({
    ...team,
    score: state.present.scores[index],
    position: 0,
    scoringChallenges: 0,
    challengePoints: 0,
    duelsWon: 0,
    reboundsWon: 0,
    manualAdjustment: 0,
  }))

  const snapshots = [...state.past, state.present]

  for (let index = 1; index < snapshots.length; index += 1) {
    const before = snapshots[index - 1]
    const after = snapshots[index]

    const wasAnswering = before.phase === 'answer' || before.phase === 'rebound'

    const recordedResult =
      wasAnswering &&
      after.phase === 'resolved' &&
      before.turn === after.turn &&
      before.categoryId === after.categoryId

    if (!recordedResult) {
      continue
    }

    teams.forEach((team, teamIndex) => {
      const points = after.scores[teamIndex] - before.scores[teamIndex]

      if (points <= 0) {
        return
      }

      team.scoringChallenges += 1
      team.challengePoints += points

      if (before.categoryId === 'duel') {
        team.duelsWon += 1
      }

      if (before.phase === 'rebound') {
        team.reboundsWon += 1
      }
    })
  }

  teams.forEach((team) => {
    team.manualAdjustment = team.score - team.challengePoints
  })

  const standings = [...teams].sort(
    (first, second) => second.score - first.score,
  )

  standings.forEach((team, index) => {
    team.position =
      index > 0 && team.score === standings[index - 1].score
        ? standings[index - 1].position
        : index + 1
  })

  return {
    standings,
    roundsStarted:
      Math.floor(state.present.turn / state.config.teams.length) + 1,
    closedTurns:
      state.present.turn + (state.present.phase === 'resolved' ? 1 : 0),
    scoringChallenges: teams.reduce(
      (total, team) => total + team.scoringChallenges,
      0,
    ),
  }
}
