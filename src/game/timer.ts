export function currentTimeMs(): number {
  return Date.now()
}

export function playTimerAlert(context: AudioContext | null): void {
  if (!context || context.state !== 'running') {
    return
  }

  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const start = context.currentTime

  oscillator.type = 'sine'
  oscillator.frequency.value = 880

  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.2, start + 0.02)
  gain.gain.linearRampToValueAtTime(0, start + 0.5)

  oscillator.connect(gain)
  gain.connect(context.destination)

  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }

  oscillator.start(start)
  oscillator.stop(start + 0.5)
}
