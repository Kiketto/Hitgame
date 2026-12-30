export const CATEGORIES = [
  {
    id: 'title',
    icon: '🎵',
    name: 'Título',
    description: 'Adivinar el título de la canción.',
    maxPoints: 1,
  },
  {
    id: 'artist',
    icon: '🎤',
    name: 'Artista',
    description: 'Identificar al cantante o grupo.',
    maxPoints: 1,
  },
  {
    id: 'decade',
    icon: '📅',
    name: 'Década',
    description: 'Adivinar la década de lanzamiento.',
    maxPoints: 1,
  },
  {
    id: 'exact-year',
    icon: '🎯',
    name: 'Año exacto',
    description: 'Acertar el año de publicación.',
    maxPoints: 1,
  },
  {
    id: 'humming',
    icon: '🎶',
    name: 'Tarareo',
    description: 'Tararear la canción para que tu equipo la adivine.',
    maxPoints: 1,
  },
  {
    id: 'mime',
    icon: '🎭',
    name: 'Mímica',
    description: 'Representar el título con gestos, sin hablar.',
    maxPoints: 1,
  },
  {
    id: 'before-after',
    icon: '💿',
    name: 'Antes o después',
    description: 'Decidir si es anterior al año 2000 o del 2000 en adelante.',
    maxPoints: 1,
  },
  {
    id: 'triple',
    icon: '🏆',
    name: 'Triple reto',
    description: 'Adivinar título, artista y década. Un punto por acierto.',
    maxPoints: 3,
  },
  {
    id: 'karaoke',
    icon: '🎙️',
    name: 'Karaoke',
    description: 'Continuar cantando cuando se detenga la música.',
    maxPoints: 1,
  },
  {
    id: 'duel',
    icon: '⚡',
    name: 'Duelo',
    description: 'Todos compiten por acertar primero el título o el artista.',
    maxPoints: 1,
  },
  {
    id: 'chronology',
    icon: '🕰️',
    name: 'Orden cronológico',
    description: 'Colocar la carta respecto a las canciones anteriores.',
    maxPoints: 1,
  },
  {
    id: 'double',
    icon: '🧠',
    name: 'Doble acierto',
    description: 'Acertar título y artista para conseguir dos puntos.',
    maxPoints: 2,
  },
  {
    id: 'approximation',
    icon: '🤏',
    name: 'Aproximación',
    description: 'Adivinar el año con un margen de tres años.',
    maxPoints: 1,
  },
  {
    id: 'free',
    icon: '🔄',
    name: 'Reto libre',
    description: 'Otro equipo elige la prueba que debes superar.',
    maxPoints: 1,
  },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

export interface Team {
  id: string
  name: string
  color: string
}

export interface GameConfig {
  teams: Team[]
  targetScore: number
  timeLimitSeconds: number | null
  categoryIds: CategoryId[]
  reboundEnabled: boolean
  startingTeamId: string
}
