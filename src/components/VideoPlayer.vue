<template>
  <div class="video-player" @click="togglePlay">
    <video
      ref="videoEl"
      :src="src"
      @loadedmetadata="onLoaded"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
    ></video>

    <!-- Controls -->
    <div class="player-controls" :class="{ visible: showControls }">
      <!-- Progress Bar -->
      <div class="progress-container" @click.stop="seek">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          <div class="progress-handle" :style="{ left: progress + '%' }"></div>
        </div>
      </div>

      <div class="controls-bottom">
        <!-- Left Controls -->
        <div class="controls-left">
          <button class="control-btn" @click.stop="togglePlay">
            <svg v-if="!isPlaying" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16"/>
              <rect x="14" y="4" width="4" height="16"/>
            </svg>
          </button>

          <button class="control-btn" @click.stop="skip(-10)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 4v6h6"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
          </button>

          <button class="control-btn" @click.stop="skip(10)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M23 4v6h-6"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
          </button>

          <div class="volume-control">
            <button class="control-btn" @click.stop="toggleMute">
              <svg v-if="isMuted || volume === 0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <line x1="23" y1="9" x2="17" y2="15"/>
                <line x1="17" y1="9" x2="23" y2="15"/>
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
              </svg>
            </button>
            <input 
              type="range" 
              class="volume-slider" 
              min="0" 
              max="100" 
              :value="volume" 
              @input="setVolume"
              @click.stop
            >
          </div>

          <span class="time-display">
            {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
          </span>
        </div>

        <!-- Right Controls -->
        <div class="controls-right">
          <button class="control-btn" @click.stop="toggleFullscreen">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15 3 21 3 21 9"/>
              <polyline points="9 21 3 21 3 15"/>
              <line x1="21" y1="3" x2="14" y2="10"/>
              <line x1="3" y1="21" x2="10" y2="14"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Play Button Overlay -->
    <div v-if="!isPlaying && !hasStarted" class="play-overlay">
      <button class="big-play-btn" @click.stop="play">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  }
})

const videoEl = ref(null)
const isPlaying = ref(false)
const hasStarted = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const progress = ref(0)
const volume = ref(100)
const isMuted = ref(false)
const showControls = ref(true)

let hideControlsTimeout = null

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const play = () => {
  videoEl.value?.play()
  isPlaying.value = true
  hasStarted.value = true
}

const pause = () => {
  videoEl.value?.pause()
  isPlaying.value = false
}

const togglePlay = () => {
  if (isPlaying.value) {
    pause()
  } else {
    play()
  }
}

const skip = (seconds) => {
  if (videoEl.value) {
    videoEl.value.currentTime = Math.max(0, Math.min(duration.value, videoEl.value.currentTime + seconds))
  }
}

const seek = (event) => {
  if (!videoEl.value) return
  const rect = event.currentTarget.getBoundingClientRect()
  const pos = (event.clientX - rect.left) / rect.width
  videoEl.value.currentTime = pos * duration.value
}

const setVolume = (event) => {
  volume.value = event.target.value
  if (videoEl.value) {
    videoEl.value.volume = volume.value / 100
    isMuted.value = volume.value === 0
  }
}

const toggleMute = () => {
  if (videoEl.value) {
    isMuted.value = !isMuted.value
    videoEl.value.muted = isMuted.value
  }
}

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    videoEl.value?.parentElement?.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

const onLoaded = () => {
  duration.value = videoEl.value?.duration || 0
}

const onTimeUpdate = () => {
  if (videoEl.value) {
    currentTime.value = videoEl.value.currentTime
    progress.value = (currentTime.value / duration.value) * 100
  }
}

const onEnded = () => {
  isPlaying.value = false
}

const handleMouseMove = () => {
  showControls.value = true
  clearTimeout(hideControlsTimeout)
  hideControlsTimeout = setTimeout(() => {
    if (isPlaying.value) {
      showControls.value = false
    }
  }, 2500)
}

onMounted(() => {
  document.addEventListener('mousemove', handleMouseMove)
})

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  clearTimeout(hideControlsTimeout)
})
</script>

<style scoped>
.video-player {
  position: relative;
  width: 100%;
  height: 100%;
  background: black;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.video-player video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.player-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.player-controls.visible {
  opacity: 1;
}

.video-player:hover .player-controls {
  opacity: 1;
}

.progress-container {
  padding: 8px 0;
  cursor: pointer;
}

.progress-bar {
  position: relative;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

.progress-fill {
  height: 100%;
  background: var(--accent-gradient);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.progress-handle {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.progress-container:hover .progress-handle {
  opacity: 1;
}

.controls-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.controls-left,
.controls-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: white;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
}

.volume-slider {
  width: 80px;
  height: 4px;
  -webkit-appearance: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  outline: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
}

.time-display {
  font-size: 12px;
  font-family: 'SF Mono', monospace;
  color: rgba(255, 255, 255, 0.8);
  margin-left: 8px;
}

.play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.4);
}

.big-play-btn {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-gradient);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: transform var(--transition-normal);
}

.big-play-btn:hover {
  transform: scale(1.1);
}
</style>
