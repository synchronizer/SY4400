import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { instruments } from '../engine/instruments'

const defaultsOf = (inst) =>
  Object.fromEntries(inst.params.map((p) => [p.id, p.default]))

const newDoc = () => ({
  params: Object.fromEntries(instruments.map((i) => [i.id, defaultsOf(i)])),
})

export const useStore = create(
  persist(
    (set) => ({
      // --- документ: сохраняется, попадает в undo ---
      doc: newDoc(),

      // --- сессия: не сохраняется ---
      selectedTrack: 0,
      past: [],
      future: [],

      selectTrack: (i) => set({ selectedTrack: i }),

      // вызывать один раз перед правкой (например, когда взялся за ручку)
      checkpoint: () => set((s) => ({ past: [...s.past, s.doc], future: [] })),

      setParam: (instId, id, value) =>
        set((s) => ({
          doc: {
            ...s.doc,
            params: {
              ...s.doc.params,
              [instId]: { ...s.doc.params[instId], [id]: value },
            },
          },
        })),

      undo: () =>
        set((s) =>
          s.past.length
            ? { doc: s.past.at(-1), past: s.past.slice(0, -1), future: [s.doc, ...s.future] }
            : s
        ),

      redo: () =>
        set((s) =>
          s.future.length
            ? { doc: s.future[0], past: [...s.past, s.doc], future: s.future.slice(1) }
            : s
        ),
    }),
    {
      name: 'sy4400',
      version: 1,
      partialize: (s) => ({ doc: s.doc }), // в localStorage только документ
      // при загрузке добавляем параметры, которых не было в сохранении
      merge: (saved, current) => ({
        ...current,
        doc: {
          params: Object.fromEntries(
            instruments.map((i) => [
              i.id,
              { ...defaultsOf(i), ...saved?.doc?.params?.[i.id] },
            ])
          ),
        },
      }),
    }
  )
)