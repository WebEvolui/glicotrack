<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const icons: Record<string, string> = {
  success: '✓',
  warning: '⚠',
  critical: '🚨',
}

const classes: Record<string, string> = {
  success: 'bg-green-600 text-white',
  warning: 'bg-orange-500 text-white',
  critical: 'bg-red-600 text-white',
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none">
      <Transition
        v-for="toast in toasts"
        :key="toast.id"
        appear
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          class="flex items-start gap-3 rounded-xl px-4 py-3 shadow-lg pointer-events-auto cursor-pointer"
          :class="classes[toast.type]"
          @click="remove(toast.id)"
        >
          <span class="text-lg leading-none mt-0.5 shrink-0">{{ icons[toast.type] }}</span>
          <p class="text-sm font-medium leading-snug">{{ toast.message }}</p>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
