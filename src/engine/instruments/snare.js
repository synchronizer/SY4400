import { initAudio, createNoise } from '../audio'

const params = [
  { id: 'toneFreq', label: 'Tune', min: 100, max: 500, curve: 'exp', default: 240 },
  { id: 'toneDecay', label: 'Decay', min: 0.05, max: 0.6, curve: 'exp', default: 0.2 },
  { id: 'toneGain', label: 'Tone', min: 0.1, max: 1, curve: 'lin', default: 0.7 },
  { id: 'noiseFilter', label: 'Filter', min: 500, max: 10000, curve: 'exp', default: 1500 },
]

const defaults = Object.fromEntries(params.map((p) => [p.id, p.default]))

export default {
  id: 'snare',
  name: 'Snare',
  params,

  trigger(time, velocity = 1, p = {}, semitones = 0) {
    const { ctx, out } = initAudio()
    const { toneFreq, toneDecay, toneGain, noiseFilter } = { ...defaults, ...p }
    const ratio = 2 ** (semitones / 12)

    // производные значения: шум держится дольше тона и чуть громче
    const noiseDecay = toneDecay * 1.75
    const noiseGain = toneGain * 1.25

    // --- тон ---
    const osc = ctx.createOscillator()
    const toneAmp = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(toneFreq * ratio, time)
    osc.frequency.exponentialRampToValueAtTime(toneFreq * ratio * 0.6, time + 0.05)

    toneAmp.gain.setValueAtTime(toneGain * velocity, time)
    toneAmp.gain.exponentialRampToValueAtTime(0.001, time + toneDecay)

    osc.connect(toneAmp).connect(out)
    osc.start(time)
    osc.stop(time + toneDecay)

    // --- шум ---
    const noise = createNoise()
    const filter = ctx.createBiquadFilter()
    const noiseAmp = ctx.createGain()

    filter.type = 'highpass'
    filter.frequency.value = noiseFilter

    noiseAmp.gain.setValueAtTime(noiseGain * velocity, time)
    noiseAmp.gain.exponentialRampToValueAtTime(0.001, time + noiseDecay)

    noise.connect(filter).connect(noiseAmp).connect(out)
    noise.start(time, noise.offset)
    noise.stop(time + noiseDecay)
  },
}