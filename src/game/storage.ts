import { CATEGORIES } from './config.ts'
import type { CategoryId, GameConfig, Team } from './config.ts'
import type { MatchState } from './match.ts'

const STORAGE_KEY = 'hitgame.saved-game'
const STORAGE_VERSION = 1

export interface SavedGame {
  config: GameConfig | null
  match: MatchState | null
  soundEnabled: boolean
}

interface LoadResult {
  game: SavedGame
  error: string | null
}

type Snapshot = MatchState['present']

function emptyGame(): SavedGame {
  return {
    config: null,
    match: null,
    soundEnabled: true,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value)
}

function isTeam(value: unknown): value is Team {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    value.name.length <= 30 &&
    typeof value.color === 'string' &&
    /^#[0-9a-f]{6}$/i.test(value.color)
  )
}

function isConfig(value: unknown): value is GameConfig {
  if (
    !isRecord(value) ||
    !Array.isArray(value.teams) ||
    value.teams.length < 2 ||
    value.teams.length > 6 ||
    !value.teams.every(isTeam)
  ) {
    return false
  }

  const teams = value.teams

  return (
    new Set(teams.map((team) => team.id)).size === teams.length &&
    new Set(teams.map((team) => team.name.trim().toLocaleLowerCase('es')))
      .size === teams.length &&
    isNonNegativeInteger(value.targetScore) &&
    value.targetScore > 0 &&
    (value.timeLimitSeconds === null ||
      (typeof value.timeLimitSeconds === 'number' &&
        [15, 30, 45, 60].includes(value.timeLimitSeconds))) &&
    Array.isArray(value.categoryIds) &&
    value.categoryIds.length > 0 &&
    value.categoryIds.every(isCategoryId) &&
    new Set(value.categoryIds).size === value.categoryIds.length &&
    typeof value.reboundEnabled === 'boolean' &&
    teams.some((team) => team.id === value.startingTeamId)
  )
}

function isSnapshot(value: unknown, config: GameConfig): value is Snapshot {
  if (
    !isRecord(value) ||
    !Array.isArray(value.scores) ||
    value.scores.length !== config.teams.length ||
    !value.scores.every(isNonNegativeInteger) ||
    !isNonNegativeInteger(value.turn) ||
    typeof value.phase !== 'string' ||
    !['draw', 'answer', 'choose-rebound', 'rebound', 'resolved'].includes(
      value.phase,
    ) ||
    typeof value.canRebound !== 'boolean' ||
    typeof value.message !== 'string'
  ) {
    return false
  }

  if (value.phase === 'draw') {
    if (value.categoryId !== null) {
      return false
    }
  } else if (
    !isCategoryId(value.categoryId) ||
    !config.categoryIds.includes(value.categoryId)
  ) {
    return false
  }

  if (
    value.reboundTeamIndex !== null &&
    (!isNonNegativeInteger(value.reboundTeamIndex) ||
      value.reboundTeamIndex >= config.teams.length)
  ) {
    return false
  }

  const startingIndex = config.teams.findIndex(
    (team) => team.id === config.startingTeamId,
  )
  const activeIndex = (startingIndex + value.turn) % config.teams.length

  if (value.reboundTeamIndex === activeIndex) {
    return false
  }

  if (value.phase === 'rebound' && value.reboundTeamIndex === null) {
    return false
  }

  if (
    (value.phase === 'rebound' || value.phase === 'choose-rebound') &&
    (!config.reboundEnabled || value.categoryId === 'duel')
  ) {
    return false
  }

  if (
    value.canRebound &&
    (value.phase !== 'resolved' ||
      !config.reboundEnabled ||
      value.categoryId === 'duel')
  ) {
    return false
  }

  return true
}

function isMatch(value: unknown): value is MatchState {
  if (
    !isRecord(value) ||
    !isConfig(value.config) ||
    !isNonNegativeInteger(value.revision) ||
    !Array.isArray(value.past)
  ) {
    return false
  }

  const config = value.config

  return (
    isSnapshot(value.present, config) &&
    value.past.every((snapshot: unknown) => isSnapshot(snapshot, config))
  )
}

export function loadGame(): LoadResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (raw === null) {
      return { game: emptyGame(), error: null }
    }

    const parsed: unknown = JSON.parse(raw)

    if (
      !isRecord(parsed) ||
      parsed.version !== STORAGE_VERSION ||
      (parsed.config !== null && !isConfig(parsed.config)) ||
      (parsed.match !== null && !isMatch(parsed.match)) ||
      typeof parsed.soundEnabled !== 'boolean'
    ) {
      throw new Error('Guardado incompatible')
    }

    if (
      parsed.match !== null &&
      (parsed.config === null ||
        JSON.stringify(parsed.config) !== JSON.stringify(parsed.match.config))
    ) {
      throw new Error('Configuración incompatible')
    }

    return {
      game: {
        config: parsed.config,
        match: parsed.match,
        soundEnabled: parsed.soundEnabled,
      },
      error: null,
    }
  } catch {
    return {
      game: emptyGame(),
      error:
        'No se ha podido recuperar el guardado. Puede estar dañado, ser incompatible o no estar disponible en este navegador.',
    }
  }
}

export function saveGame(game: SavedGame): string | null {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STORAGE_VERSION,
        ...game,
      }),
    )

    return null
  } catch {
    return 'No se ha podido guardar. Puedes seguir jugando, pero los últimos cambios podrían perderse al cerrar.'
  }
}
