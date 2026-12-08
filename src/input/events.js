const listeners = {}

// подписка: on('note-on', fn). Возвращает функцию для отписки
export function on(type, fn) {
  ;(listeners[type] ||= new Set()).add(fn)
  return () => listeners[type].delete(fn)
}

// отправка: emit('note-on', { note: 48, velocity: 0.8 })
export function emit(type, data) {
  listeners[type]?.forEach((fn) => fn(data))
}