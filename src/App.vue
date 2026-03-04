<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomNav from '@/components/layout/BottomNav.vue'
import SideNav from '@/components/layout/SideNav.vue'
import ToastContainer from '@/components/common/ToastContainer.vue'

const route = useRoute()
const authStore = useAuthStore()

onMounted(() => authStore.init())

const isAuthPage = () => route.meta.public === true
</script>

<template>
  <ToastContainer />

  <!-- Auth pages: no navigation chrome -->
  <RouterView v-if="isAuthPage()" />

  <!-- App shell for authenticated pages -->
  <div v-else class="flex min-h-screen bg-gray-50">
    <SideNav />

    <div class="flex flex-col flex-1 min-w-0">
      <AppHeader />
      <main class="flex-1 overflow-y-auto">
        <RouterView />
      </main>
    </div>

    <BottomNav />
  </div>
</template>
