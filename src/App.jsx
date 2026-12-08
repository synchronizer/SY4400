import { useEffect } from 'react'
import { instruments } from './engine/instruments'
import { initAudio } from './engine/audio'
import { useStore } from './state/store'
import { on, emit } from './input/events'

export default function App() {
  useEffect(() => {
    // слушатель: событие -> звук
    const off = on('note-on', ({ note, velocity }) => {
      const inst = instruments[note]
      if (!inst) return
      const params = useStore.getState().doc.params[inst.id]
      inst.trigger(initAudio().ctx.currentTime, velocity, params)
    })

    // источник: клавиатура -> событие
    const onKey = (e) => {
      if (e.repeat) return
      const note = '1234'.indexOf(e.key)
      if (note >= 0) emit('note-on', { note, velocity: 1 })
    }
    window.addEventListener('keydown', onKey)

    return () => {
      off()
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return <p>Жми 1, 2, 3, 4</p>
}