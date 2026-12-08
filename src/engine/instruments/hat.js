import { initAudio } from '../audio'

// частоты шести осцилляторов (значения TR-808)
const FREQS = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0]

const common = [
  { id: 'tune',      label: 'Tune',  min: 0.5,  max: 2,     curve: 'exp', default: 1 },
  { id: 'highpass',  label: 'Tone',  min: 2000, max: 8000,  curve: 'exp', default: 3400 },
  { id: 'peakFreq',  label: 'Peak',  min: 4000, max: 9000,  curve: 'exp', default: 7000 },
  { id: 'peakGain',  label: 'Ring',  min: 0,    max: 30,    curve: 'lin', default: 20 },
  { id: 'resonance', label: 'Res',   min: 0.5,  max: 12,    curve: 'lin', default: 3 },
  { id: 'level',     label: 'Level', min: 0.05, max: 0.6,   curve: 'lin', default: 0.25 },
]

const closedParams = [
  { id: 'decay', label: 'Decay', min: 0.02, max: 0.25, curve: 'exp', default: 0.06 },
  ...common,
]
const openParams = [
  { id: 'decay', label: 'Decay', min: 0.15, max: 1.2, curve: 'exp', default: 1 },
  ...common,
]

const defaultsOf = (params) => Object.fromEntries(params.map((p) => [p.id, p.default]))

// усилитель текущего открытого хэта (для choke)
let openAmp = null

function choke(time) {
  if (!openAmp) return
  const g = openAmp.gain
  if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(time)
  else g.cancelScheduledValues(time)
  g.setTargetAtTime(0, time, 0.005)
  openAmp = null
}

function play(time, velocity, p, open, semitones) {
  const { ctx, out } = initAudio()
  const { tune, decay, level, peakFreq, peakGain, highpass, resonance } = p

  // любой новый хэт глушит предыдущий открытый
  choke(time)

  // шесть квадратных осцилляторов -> микшер
  const mixer = ctx.createGain()
  mixer.gain.value = 1 / FREQS.length

  const oscs = FREQS.map((f) => {
    const o = ctx.createOscillator()
    o.type = 'square'
    o.frequency.value = f * tune * 2 ** (semitones / 12)
    o.connect(mixer)
    return o
  })

  // резонансный пик
  const peak = ctx.createBiquadFilter()
  peak.type = 'peaking'
  peak.frequency.value = peakFreq
  peak.Q.value = 3
  peak.gain.value = peakGain

  // два ФВЧ подряд
  const hp1 = ctx.createBiquadFilter()
  hp1.type = 'highpass'
  hp1.frequency.value = highpass
  hp1.Q.value = resonance

  const hp2 = ctx.createBiquadFilter()
  hp2.type = 'highpass'
  hp2.frequency.value = highpass
  hp2.Q.value = 0.7

  // огибающая громкости
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(level * velocity, time)
  amp.gain.exponentialRampToValueAtTime(0.001, time + decay)

  mixer.connect(peak).connect(hp1).connect(hp2).connect(amp).connect(out)

  oscs.forEach((o) => {
    o.start(time)
    o.stop(time + decay + 0.02)
  })

  if (open) openAmp = amp
}

export const closedHat = {
    id: 'closedHat',
  name: 'Closed Hat',
  params: closedParams,
  trigger(time, velocity = 1, p = {}, semitones = 0) {
    play(time, velocity, { ...defaultsOf(closedParams), ...p }, false, semitones)
  },
}

export const openHat = {
    id: 'openHat',
  params: openParams,
  trigger(time, velocity = 1, p = {}, semitones = 0) {
    play(time, velocity, { ...defaultsOf(openParams), ...p }, true, semitones)
  },
}