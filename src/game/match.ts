import { CATEGORIES } from './config'
import type { CategoryId, GameConfig } from './config'

export type MatchPhase =
  | 'draw'
  | 'answer'
  | 'choose-rebound'
  | 'rebound'
  | 'resolved'

interface MatchSnapshot {
  scores: number[]
  turn: number
  categoryId: CategoryId | null
  phase: MatchPhase
  reboundTeamIndex: number | null
  canRebound: boolean
  message: string
}

export interface MatchState {
  config: GameConfig
  present: MatchSnapshot
  past: MatchSnapshot[]
  revision: number
}

export type MatchAction =
  | { type: 'select'; categoryId: CategoryId }
  | { type: 'score'; points: number; teamIndex?: number }
  | { type: 'offer-rebound' }
  | { type: 'choose-rebound'; teamIndex: number }
  | { type: 'skip' }
  | { type: 'next' }
  | { type: 'adjust'; teamIndex: number; delta: 1 | -1 }
  | { type: 'undo' }

export function createMatch(config: GameConfig): MatchState {
  return {
    config,
    present: {
      scores: config.teams.map(() => 0),
      turn: 0,
      categoryId: null,
      phase: 'draw',
      reboundTeamIndex: null,
      canRebound: false,
      message: '',
    },
    past: [],
    revision: 0,
  }
}

export function currentTeamIndex(state: MatchState): number {
  const start = Math.max(
    0,
    state.config.teams.findIndex(
      (team) => team.id === state.config.startingTeamId,
    ),
  )

  return (start + state.present.turn) % state.config.teams.length
}

export function matchReducer(
  state: MatchState,
  action: MatchAction,
): MatchState {
  if (action.type === 'undo') {
    const previous = state.past.at(-1)

    if (!previous) {
      return state
    }

    return {
      ...state,
      present: previous,
      past: state.past.slice(0, -1),
      revision: state.revision + 1,
    }
  }

  const { config, present: current } = state

  const hasWinner = current.scores.some((score) => score >= config.targetScore)

  if (hasWinner && action.type !== 'adjust') {
    return state
  }

  const activeIndex = currentTeamIndex(state)
  const category = CATEGORIES.find((item) => item.id === current.categoryId)

  let next = current

  switch (action.type) {
    case 'select': {
      if (
        current.phase !== 'draw' ||
        !config.categoryIds.includes(action.categoryId)
      ) {
        return state
      }

      next = {
        ...current,
        categoryId: action.categoryId,
        phase: 'answer',
        message: '',
      }
      break
    }

    case 'score': {
      if (
        !category ||
        (current.phase !== 'answer' && current.phase !== 'rebound') ||
        !Number.isInteger(action.points) ||
        action.points < 0 ||
        action.points > category.maxPoints ||
        (category.id === 'double' && action.points === 1)
      ) {
        return state
      }

      let recipient = activeIndex

      if (current.phase === 'rebound') {
        if (current.reboundTeamIndex === null) {
          return state
        }

        recipient = current.reboundTeamIndex
      } else if (category.id === 'duel' && action.points > 0) {
        if (
          action.teamIndex === undefined ||
          !Number.isInteger(action.teamIndex) ||
          action.teamIndex < 0 ||
          action.teamIndex >= config.teams.length
        ) {
          return state
        }

        recipient = action.teamIndex
      }

      next = {
        ...current,
        scores: current.scores.map((score, index) =>
          index === recipient ? score + action.points : score,
        ),
        phase: 'resolved',
        canRebound:
          current.phase === 'answer' &&
          action.points === 0 &&
          config.reboundEnabled &&
          category.id !== 'duel',
        message:
          action.points === 0
            ? 'Prueba terminada sin sumar puntos.'
            : `${config.teams[recipient].name} suma ${action.points} ${
                action.points === 1 ? 'punto' : 'puntos'
              }.`,
      }
      break
    }

    case 'offer-rebound': {
      if (current.phase !== 'resolved' || !current.canRebound) {
        return state
      }

      next = {
        ...current,
        phase: 'choose-rebound',
        canRebound: false,
        message: 'Elegid qué equipo intenta el rebote.',
      }
      break
    }

    case 'choose-rebound': {
      if (
        current.phase !== 'choose-rebound' ||
        !Number.isInteger(action.teamIndex) ||
        action.teamIndex < 0 ||
        action.teamIndex >= config.teams.length ||
        action.teamIndex === activeIndex
      ) {
        return state
      }

      next = {
        ...current,
        phase: 'rebound',
        reboundTeamIndex: action.teamIndex,
        message: '',
      }
      break
    }

    case 'skip': {
      if (current.phase === 'draw' || current.phase === 'resolved') {
        return state
      }

      next = {
        ...current,
        phase: 'resolved',
        canRebound: false,
        message: 'Prueba saltada. No se suman puntos.',
      }
      break
    }

    case 'next': {
      if (current.phase !== 'resolved') {
        return state
      }

      next = {
        ...current,
        turn: current.turn + 1,
        categoryId: null,
        phase: 'draw',
        reboundTeamIndex: null,
        canRebound: false,
        message: '',
      }
      break
    }

    case 'adjust': {
      if (
        !Number.isInteger(action.teamIndex) ||
        action.teamIndex < 0 ||
        action.teamIndex >= config.teams.length
      ) {
        return state
      }

      const previousScore = current.scores[action.teamIndex]
      const nextScore = Math.max(0, previousScore + action.delta)

      if (nextScore === previousScore || !Number.isSafeInteger(nextScore)) {
        return state
      }

      next = {
        ...current,
        scores: current.scores.map((score, index) =>
          index === action.teamIndex ? nextScore : score,
        ),
      }
      break
    }
  }

  if (next === current) {
    return state
  }

  return {
    ...state,
    present: next,
    past: [...state.past, current],
  }
}
