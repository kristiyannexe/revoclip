<template>
  <div class="recording-widget">
    <div class="widget-glow"></div>
    <div class="widget-content">
      <div class="rec-pulse"></div>
      <span class="rec-label">REC</span>
      <span class="rec-timer">{{ formattedTime }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const seconds = ref(0)
let interval = null

const formattedTime = computed(() => {
  const m = Math.floor(seconds.value / 60)
  const s = seconds.value % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
})

onMounted(() => {
  interval = setInterval(() => {
    seconds.value++
  }, 1000)
})

onUnmounted(() => {
  if (interval) clearInterval(interval)
})
</script>

<style scoped>
.recording-widget {
  position: fixed;
  top: 50px;
  right: 20px;
  z-index: 9999;
}

.widget-glow {
  position: absolute;
  inset: -10px;
  background: radial-gradient(circle, rgba(239, 68, 68, 0.3) 0%, transparent 70%);
  border-radius: 30px;
  animation: glow-pulse 2s ease infinite;
}

@keyframes glow-pulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.1); }
}

.widget-content {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: rgba(10, 10, 12, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: 14px;
  box-shadow: 0 10px 40px rgba(239, 68, 68, 0.2), 0 0 0 1px rgba(239, 68, 68, 0.1);
}

.rec-pulse {
  width: 12px;
  height: 12px;
  background: #ef4444;
  border-radius: 50%;
  animation: pulse-dot 1.5s ease infinite;
}

@keyframes pulse-dot {
  0%, 100% { 
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
  }
  50% { 
    opacity: 0.7;
    box-shadow: 0 0 0 8px rgba(239, 68, 68, 0);
  }
}

.rec-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #ef4444;
}

.rec-timer {
  font-size: 16px;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Courier New', monospace;
  color: white;
  min-width: 50px;
}
</style>
