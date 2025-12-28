<template>
  <div class="app">
    <!-- Custom Title Bar -->
    <header class="titlebar">
      <div class="titlebar-drag"></div>
      <div class="titlebar-controls">
        <button class="tb-btn" @click="minimize">
          <svg width="10" height="10" viewBox="0 0 10 10"><rect y="4" width="10" height="2" fill="currentColor"/></svg>
        </button>
        <button class="tb-btn" @click="maximize">
          <svg width="10" height="10" viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
        </button>
        <button class="tb-btn close" @click="close">
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1L9 9M9 1L1 9" stroke="currentColor" stroke-width="1.5"/></svg>
        </button>
      </div>
    </header>

    <div class="main-layout">
      <Sidebar />
      <main class="main-view">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- Recording Widget -->
    <RecordingWidget v-if="appStore.isRecording" />

    <!-- Keyboard & Mouse Overlay -->
    <KeyboardMouseOverlay v-if="appStore.isRecording && showKeyboardOverlay" :position="keyboardPosition" />
    
    <!-- Toast Notifications -->
    <div class="toasts">
      <TransitionGroup name="toast">
        <div v-for="toast in toasts" :key="toast.id" class="toast" :class="toast.type">
          <div class="toast-icon" v-if="toast.type === 'success'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div class="toast-icon" v-else-if="toast.type === 'error'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </div>
          <span>{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from './store'
import Sidebar from './components/Sidebar.vue'
import RecordingWidget from './components/RecordingWidget.vue'
import KeyboardMouseOverlay from './components/KeyboardMouseOverlay.vue'

const router = useRouter()
const appStore = useAppStore()
const toasts = ref([])
const showKeyboardOverlay = ref(true)
const keyboardPosition = ref('bottom-left')

const minimize = () => window.electronAPI.minimize()
const maximize = () => window.electronAPI.maximize()
const close = () => window.electronAPI.close()

const showToast = (message, type = 'info') => {
  const id = Date.now()
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }, 4000)
}

onMounted(async () => {
  // Load initial data
  await appStore.loadClips()
  await appStore.loadFolders()
  await appStore.loadSettings()

  // Load overlay settings
  showKeyboardOverlay.value = await window.electronAPI.getSetting('showKeyboard') !== false
  keyboardPosition.value = await window.electronAPI.getSetting('keyboardPosition') || 'bottom-left'

  // Listen for recording events
  window.electronAPI.onRecordingStarted(() => {
    showToast('Recording started!', 'success')
  })

  window.electronAPI.onRecordingStopped((clipPath) => {
    showToast('Clip saved successfully!', 'success')
    appStore.loadClips()
  })

  window.electronAPI.onRecordingError((error) => {
    showToast(`Recording error: ${error}`, 'error')
  })

  window.electronAPI.onNavigate((path) => {
    router.push(path)
  })
})

onUnmounted(() => {
  window.electronAPI.removeAllListeners('recording-started')
  window.electronAPI.removeAllListeners('recording-stopped')
  window.electronAPI.removeAllListeners('recording-error')
  window.electronAPI.removeAllListeners('navigate')
})
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  overflow: hidden;
}

/* Title Bar */
.titlebar {
  height: 32px;
  background: #08080a;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.titlebar-drag {
  flex: 1;
  height: 100%;
  -webkit-app-region: drag;
}

.titlebar-controls {
  display: flex;
  -webkit-app-region: no-drag;
}

.tb-btn {
  width: 46px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  transition: all 0.15s;
}

.tb-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

.tb-btn.close:hover {
  background: #e81123;
  color: white;
}

/* Main Layout */
.main-layout {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.main-view {
  flex: 1;
  overflow: auto;
  padding: 28px;
  background: linear-gradient(180deg, #0a0a0d 0%, #08080a 100%);
}

/* Toast Notifications */
.toasts {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 10000;
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: rgba(15, 15, 18, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  pointer-events: auto;
}

.toast.success {
  border-color: rgba(34, 197, 94, 0.4);
}

.toast.success .toast-icon {
  color: #22c55e;
}

.toast.error {
  border-color: rgba(239, 68, 68, 0.4);
}

.toast.error .toast-icon {
  color: #ef4444;
}

.toast-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Page Transitions */
.page-enter-active,
.page-leave-active {
  transition: all 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Toast Transitions */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.35s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100px) scale(0.9);
}
</style>
