import { ref } from 'vue'

export type ToastType = 'success' | 'warning' | 'critical'

interface Toast {
  id: number
  message: string
  type: ToastType
}

const toasts = ref<Toast[]>([])
let nextId = 0

export function useToast() {
  function add(message: string, type: ToastType = 'success', duration = 6000) {
    const id = nextId++
    toasts.value.push({ id, message, type })
    if (duration > 0) setTimeout(() => remove(id), duration)
  }

  function remove(id: number) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx > -1) toasts.value.splice(idx, 1)
  }

  return { toasts, add, remove }
}
