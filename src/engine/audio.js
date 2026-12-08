let ctx = null
let out = null
let noiseBuffer = null

export function initAudio() {
  if (!ctx) {
    ctx = new AudioContext()

    out = ctx.createGain()
    out.gain.value = 0.8
    out.connect(ctx.destination)

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume()

  return { ctx, out }
}

// Новый источник шума. Каждый вызов даёт отдельный узел,
// который нужно запустить: src.start(time, src.offset)
export function createNoise() {
  const { ctx } = initAudio()
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  src.offset = Math.random() * noiseBuffer.duration
  return src
}