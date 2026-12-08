import { initAudio } from '../audio'

const params = [
  { id: 'tune', label: 'Tune', min: 60, max: 200, curve: 'exp', default: 120 },
  { id: 'decay', label: 'Decay', min: 0.1, max: 2, curve: 'lin', default: 1 },
  { id: 'attack', label: 'Attack', min: 0, max: 2, curve: 'lin', default: 1 },
  { id: 'level', label: 'Level', min: 0.1, max: 1, curve: 'lin', default: 1 },
  { id: 'wave', label: 'Wave', type: 'select', options: ['sine', 'triangle', 'sawtooth', 'square'], default: 'sawtooth' },
]

const defaults = Object.fromEntries(params.map((p) => [p.id, p.default]))

export default {
  id: 'kick',
  name: 'Kick',
  params,

  // time: момент удара по часам ctx (ctx.currentTime или время из секвенсора)
  // velocity: 0..1
  // p: значения параметров в реальных единицах (Гц, секунды...)
  trigger(time, velocity = 1, p = {}, semitones = 0) {
    const { ctx, out } = initAudio()
    const { tune, decay, attack, level, wave } = { ...defaults, ...p }
    const ratio = 2 ** (semitones / 12)
    const peak = level * velocity

    const osc = ctx.createOscillator()
    const amp = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(tune * ratio, time)
    osc.frequency.exponentialRampToValueAtTime(45 * ratio, time + 0.12)

    amp.gain.setValueAtTime(peak * (1 + attack), time)
    amp.gain.exponentialRampToValueAtTime(peak, time + 0.01)
    amp.gain.exponentialRampToValueAtTime(0.001, time + decay)

    osc.connect(amp).connect(out)
    osc.start(time)
    osc.stop(time + decay)
  },
}