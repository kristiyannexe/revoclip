<template>
  <div class="keyboard-overlay" :class="position">
    <!-- Full Keyboard Layout -->
    <div class="keyboard">
      <!-- Number row -->
      <div class="key-row">
        <div class="key small" :class="{ active: isPressed('1') }">1</div>
        <div class="key small" :class="{ active: isPressed('2') }">2</div>
        <div class="key small" :class="{ active: isPressed('3') }">3</div>
        <div class="key small" :class="{ active: isPressed('4') }">4</div>
        <div class="key small" :class="{ active: isPressed('5') }">5</div>
      </div>

      <!-- QWERTY row -->
      <div class="key-row">
        <div class="key small" :class="{ active: isPressed('Tab') }">tab</div>
        <div class="key" :class="{ active: isPressed('Q') }">q</div>
        <div class="key" :class="{ active: isPressed('W') }">w</div>
        <div class="key" :class="{ active: isPressed('E') }">e</div>
        <div class="key" :class="{ active: isPressed('R') }">r</div>
        <div class="key" :class="{ active: isPressed('T') }">t</div>
      </div>

      <!-- ASDF row -->
      <div class="key-row">
        <div class="key small caps" :class="{ active: isPressed('Caps') }">
          <span>caps</span>
          <span class="sub">lk</span>
        </div>
        <div class="key" :class="{ active: isPressed('A') }">a</div>
        <div class="key" :class="{ active: isPressed('S') }">s</div>
        <div class="key" :class="{ active: isPressed('D') }">d</div>
        <div class="key" :class="{ active: isPressed('F') }">f</div>
        <div class="key" :class="{ active: isPressed('G') }">g</div>
      </div>

      <!-- Shift row -->
      <div class="key-row">
        <div class="key wide" :class="{ active: isPressed('⇧') }">shift</div>
        <div class="key" :class="{ active: isPressed('Z') }">z</div>
        <div class="key" :class="{ active: isPressed('X') }">x</div>
        <div class="key" :class="{ active: isPressed('C') }">c</div>
        <div class="key" :class="{ active: isPressed('V') }">v</div>
      </div>

      <!-- Ctrl/Alt row -->
      <div class="key-row">
        <div class="key small" :class="{ active: isPressed('Ctrl') }">ctrl</div>
        <div class="key space-placeholder"></div>
        <div class="key small" :class="{ active: isPressed('Alt') }">alt</div>
      </div>
    </div>

    <!-- Mouse -->
    <div class="mouse">
      <div class="mouse-body">
        <div class="mouse-top">
          <div class="mouse-btn left" :class="{ active: mouseState.left }"></div>
          <div class="mouse-wheel" :class="{ active: mouseState.scroll }"></div>
          <div class="mouse-btn right" :class="{ active: mouseState.right }"></div>
        </div>
        <div class="mouse-bottom"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  position: { type: String, default: 'bottom-left' }
})

const activeKeys = ref(new Set())
const mouseState = ref({ left: false, right: false, scroll: false })

const isPressed = (key) => {
  return activeKeys.value.has(key)
}

// Handle global keydown from main process
const handleGlobalKeydown = (data) => {
  activeKeys.value.add(data.key)
  
  // Auto-remove non-modifier keys after a short delay
  if (!data.isModifier) {
    setTimeout(() => {
      activeKeys.value.delete(data.key)
    }, 150)
  }
}

// Handle global keyup (for modifier keys)
const handleGlobalKeyup = (data) => {
  activeKeys.value.delete(data.key)
}

// Handle global mouse down
const handleGlobalMousedown = (data) => {
  if (data.button === 1) mouseState.value.left = true
  if (data.button === 2) mouseState.value.right = true
  if (data.button === 3) mouseState.value.scroll = true
}

// Handle global mouse up
const handleGlobalMouseup = (data) => {
  if (data.button === 1) mouseState.value.left = false
  if (data.button === 2) mouseState.value.right = false
  if (data.button === 3) mouseState.value.scroll = false
}

// Handle global wheel
const handleGlobalWheel = () => {
  mouseState.value.scroll = true
  setTimeout(() => {
    mouseState.value.scroll = false
  }, 150)
}

onMounted(() => {
  if (window.electronAPI) {
    window.electronAPI.onGlobalKeydown(handleGlobalKeydown)
    window.electronAPI.onGlobalKeyup(handleGlobalKeyup)
    window.electronAPI.onGlobalMousedown(handleGlobalMousedown)
    window.electronAPI.onGlobalMouseup(handleGlobalMouseup)
    window.electronAPI.onGlobalWheel(handleGlobalWheel)
  }
})

onUnmounted(() => {
  if (window.electronAPI) {
    window.electronAPI.removeAllListeners('global-keydown')
    window.electronAPI.removeAllListeners('global-keyup')
    window.electronAPI.removeAllListeners('global-mousedown')
    window.electronAPI.removeAllListeners('global-mouseup')
    window.electronAPI.removeAllListeners('global-wheel')
  }
})
</script>

<style scoped>
.keyboard-overlay {
  position: fixed;
  z-index: 9998;
  display: flex;
  align-items: flex-end;
  gap: 20px;
  pointer-events: none;
}

/* Positions */
.keyboard-overlay.top-left { top: 60px; left: 20px; }
.keyboard-overlay.top-right { top: 60px; right: 20px; }
.keyboard-overlay.bottom-left { bottom: 30px; left: 30px; }
.keyboard-overlay.bottom-right { bottom: 30px; right: 30px; }

/* Keyboard */
.keyboard {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

.key-row {
  display: flex;
  gap: 4px;
}

.key {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(40, 40, 45, 0.9);
  border: 1px solid rgba(60, 60, 65, 0.8);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  font-weight: 500;
  font-family: 'Inter', -apple-system, sans-serif;
  text-transform: lowercase;
  transition: all 0.08s ease;
}

.key.small {
  font-size: 10px;
}

.key.wide {
  width: 56px;
  font-size: 11px;
}

.key.caps {
  flex-direction: column;
  gap: 0;
  font-size: 9px;
  line-height: 1.1;
}

.key.caps .sub {
  font-size: 8px;
  opacity: 0.5;
}

.key.space-placeholder {
  width: 60px;
  background: transparent;
  border: none;
}

.key.active {
  background: rgba(255, 255, 255, 0.95);
  color: #1a1a1a;
  border-color: rgba(255, 255, 255, 0.5);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
  transform: scale(0.95);
}

/* Mouse */
.mouse {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.mouse-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 20px 20px 30px 30px;
  backdrop-filter: blur(10px);
}

.mouse-top {
  display: flex;
  gap: 3px;
  margin-bottom: 5px;
}

.mouse-btn {
  width: 28px;
  height: 45px;
  background: rgba(40, 40, 45, 0.9);
  border: 1px solid rgba(60, 60, 65, 0.8);
  border-radius: 8px 8px 12px 12px;
  transition: all 0.08s ease;
}

.mouse-btn.active {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.4);
  transform: scale(0.95);
}

.mouse-wheel {
  width: 14px;
  height: 25px;
  margin-top: 8px;
  background: rgba(50, 50, 55, 0.9);
  border: 1px solid rgba(70, 70, 75, 0.8);
  border-radius: 7px;
  transition: all 0.08s ease;
}

.mouse-wheel.active {
  background: rgba(255, 200, 50, 0.9);
  box-shadow: 0 0 8px rgba(255, 200, 50, 0.5);
}

.mouse-bottom {
  width: 70px;
  height: 50px;
  background: rgba(35, 35, 40, 0.9);
  border: 1px solid rgba(55, 55, 60, 0.8);
  border-radius: 5px 5px 30px 30px;
  margin-top: -5px;
}
</style>
