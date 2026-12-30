export function randomIndex(length: number): number {
  if (!Number.isSafeInteger(length) || length < 1) {
    throw new Error('El sorteo necesita al menos una opción.')
  }

  return Math.floor(Math.random() * length)
}
