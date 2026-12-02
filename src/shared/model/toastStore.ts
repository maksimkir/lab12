import { create } from 'zustand'

/** Тимчасові повідомлення (замість alert). Чистий UI state — без persist. */
export type ToastVariant = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  message: string
  variant: ToastVariant
}

interface ToastState {
  toasts: Toast[]
  show: (message: string, variant?: ToastVariant) => void
  dismiss: (id: number) => void
}

const TOAST_TIMEOUT = 4000
let nextId = 1

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (message, variant = 'success') => {
    const id = nextId++
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id, message, variant }] }))
    setTimeout(() => get().dismiss(id), TOAST_TIMEOUT)
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

/** Зручний доступ поза компонентами (наприклад, у колбеках mutation). */
export const toast = (message: string, variant?: ToastVariant) => useToastStore.getState().show(message, variant)
