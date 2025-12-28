<template>
  <div class="settings-page">
    <!-- Settings Sidebar -->
    <aside class="settings-sidebar">
      <div class="sidebar-header">
        <h2>Settings</h2>
      </div>
      
      <nav class="settings-nav">
        <div class="nav-item" :class="{ active: activeSection === 'recording' }" @click="activeSection = 'recording'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4" fill="currentColor"/>
            </svg>
          </div>
          <span>Recording</span>
        </div>

        <div class="nav-item" :class="{ active: activeSection === 'storage' }" @click="activeSection = 'storage'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <span>Storage</span>
        </div>

        <div class="nav-item" :class="{ active: activeSection === 'hotkeys' }" @click="activeSection = 'hotkeys'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M6 16h12"/>
            </svg>
          </div>
          <span>Hotkeys</span>
        </div>

        <div class="nav-item" :class="{ active: activeSection === 'appearance' }" @click="activeSection = 'appearance'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          </div>
          <span>Appearance</span>
        </div>

        <div class="nav-item" :class="{ active: activeSection === 'general' }" @click="activeSection = 'general'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </div>
          <span>General</span>
        </div>

        <div class="nav-item" :class="{ active: activeSection === 'overlay' }" @click="activeSection = 'overlay'">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 8v-2M12 18v-2M8 12H6M18 12h-2"/>
            </svg>
          </div>
          <span>Overlay</span>
        </div>
      </nav>
    </aside>

    <!-- Settings Content -->
    <main class="settings-content">
      <!-- Premium Upgrade Banner -->
      <div v-if="!isPremium" class="premium-banner" @click="$router.push('/premium')">
        <div class="premium-banner-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </div>
        <div class="premium-banner-text">
          <span class="premium-title">Upgrade to Premium</span>
          <span class="premium-desc">Unlock 4K recording, longer clips & more features!</span>
        </div>
        <span class="premium-badge">FREE →</span>
      </div>

      <!-- Recording Section -->
      <section v-if="activeSection === 'recording'" class="settings-section">
        <div class="section-header">
          <h3>Recording Settings</h3>
          <p>Configure how RevoClip captures your gameplay</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Video Quality</label>
              <p>Higher quality creates larger files</p>
            </div>
            <select v-model="settings.videoQuality" @change="saveSetting('videoQuality', settings.videoQuality)">
              <option value="low">Low (720p, 30fps)</option>
              <option value="medium">Medium (1080p, 30fps)</option>
              <option value="high">High (1080p, 60fps)</option>
              <option value="ultra" :disabled="!isPremium">🔒 Ultra (1440p, 60fps) - PRO</option>
              <option value="4k" :disabled="!isPremium">🔒 4K (2160p, 60fps) - PRO</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Clip Duration</label>
              <p>Maximum recording length</p>
            </div>
            <select v-model="settings.clipDuration" @change="saveSetting('clipDuration', settings.clipDuration)">
              <option :value="15">15 seconds</option>
              <option :value="30">30 seconds</option>
              <option :value="60">1 minute</option>
              <option :value="120" :disabled="!isPremium">🔒 2 minutes - PRO</option>
              <option :value="300" :disabled="!isPremium">🔒 5 minutes - PRO</option>
              <option :value="600" :disabled="!isPremium">🔒 10 minutes - PRO</option>
              <option :value="900" :disabled="!isPremium">🔒 15 minutes - ULTIMATE</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Audio Recording</label>
              <p>Record system audio with video</p>
            </div>
            <div class="toggle" :class="{ active: settings.recordAudio }" @click="toggleSetting('recordAudio')"></div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Record Microphone</label>
              <p>Include microphone in recordings</p>
            </div>
            <div class="toggle" :class="{ active: settings.recordMic }" @click="toggleSetting('recordMic')"></div>
          </div>

          <div class="setting-row" v-if="settings.recordMic">
            <div class="setting-info">
              <label>Select Microphone</label>
              <p>{{ microphones.length }} device(s) found</p>
            </div>
            <select v-model="settings.selectedMic" @change="saveSetting('selectedMic', settings.selectedMic)">
              <option value="">Default</option>
              <option v-for="mic in microphones" :key="mic.id" :value="mic.id">{{ mic.name }}</option>
            </select>
          </div>
        </div>

        <!-- System Detection Card -->
        <div class="settings-card system-card">
          <div class="card-header">
            <h4>System Detection</h4>
            <button class="btn btn-primary btn-sm" @click="applyRecommendedSettings" :disabled="!recommendedSettings">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
              Apply Best Settings
            </button>
          </div>

          <div class="system-info" v-if="systemInfo">
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">CPU</span>
                <span class="info-value">{{ formatCPU(systemInfo.cpu) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Cores</span>
                <span class="info-value">{{ systemInfo.cpu.cores }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">RAM</span>
                <span class="info-value">{{ systemInfo.memory.total }} GB</span>
              </div>
              <div class="info-item">
                <span class="info-label">GPU</span>
                <span class="info-value">{{ formatGPU(systemInfo.gpu) }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">Display</span>
                <span class="info-value">{{ systemInfo.display.width }}x{{ systemInfo.display.height }} @ {{ systemInfo.display.refreshRate }}Hz</span>
              </div>
              <div class="info-item">
                <span class="info-label">System Tier</span>
                <span class="info-value tier-badge" :class="recommendedSettings?.systemTier">{{ recommendedSettings?.systemTier || 'detecting...' }}</span>
              </div>
            </div>
          </div>
          <div class="system-loading" v-else>
            <span>Detecting hardware...</span>
          </div>
        </div>
      </section>

      <!-- Storage Section -->
      <section v-if="activeSection === 'storage'" class="settings-section">
        <div class="section-header">
          <h3>Storage Settings</h3>
          <p>Manage where clips are saved</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Save Location</label>
              <p class="path-text">{{ settings.savePath || 'Videos/RevoClip' }}</p>
            </div>
            <div class="btn-group">
              <button class="btn btn-secondary" @click="selectSavePath">Browse</button>
              <button class="btn btn-ghost" @click="openSaveFolder">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
              </button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>File Naming</label>
              <p>Clips named: revoclip1.mp4, revoclip2.mp4, etc.</p>
            </div>
            <span class="badge">Sequential</span>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Total Clips</label>
              <p>{{ appStore.totalClips }} clips stored</p>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Auto-delete Old Clips</label>
              <p>Remove clips older than 30 days</p>
            </div>
            <div class="toggle" :class="{ active: settings.autoDelete }" @click="toggleSetting('autoDelete')"></div>
          </div>
        </div>
      </section>

      <!-- Hotkeys Section -->
      <section v-if="activeSection === 'hotkeys'" class="settings-section">
        <div class="section-header">
          <h3>Hotkey Settings</h3>
          <p>Customize keyboard shortcuts</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Start/Stop Recording</label>
              <p>Toggle recording with this key</p>
            </div>
            <button class="hotkey-btn" :class="{ capturing: capturingHotkey === 'record' }" @click="captureHotkey('record')">
              {{ capturingHotkey === 'record' ? 'Press a key...' : settings.hotkey }}
            </button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Screenshot</label>
              <p>Capture a screenshot</p>
            </div>
            <button class="hotkey-btn" :class="{ capturing: capturingHotkey === 'screenshot' }" @click="captureHotkey('screenshot')">
              {{ capturingHotkey === 'screenshot' ? 'Press a key...' : settings.screenshotHotkey || 'F10' }}
            </button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Open App</label>
              <p>Show RevoClip window</p>
            </div>
            <button class="hotkey-btn" :class="{ capturing: capturingHotkey === 'open' }" @click="captureHotkey('open')">
              {{ capturingHotkey === 'open' ? 'Press a key...' : settings.openHotkey || 'F8' }}
            </button>
          </div>
        </div>
      </section>

      <!-- Appearance Section -->
      <section v-if="activeSection === 'appearance'" class="settings-section">
        <div class="section-header">
          <h3>Appearance</h3>
          <p>Customize the look and feel</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Theme</label>
              <p>Application color scheme</p>
            </div>
            <select v-model="settings.theme" @change="saveSetting('theme', settings.theme)">
              <option value="dark">Dark (Default)</option>
              <option value="midnight">Midnight</option>
              <option value="purple">Purple</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Accent Color</label>
              <p>Primary accent color</p>
            </div>
            <div class="color-options">
              <button class="color-btn purple" :class="{ active: settings.accentColor === 'purple' }" @click="setAccent('purple')"></button>
              <button class="color-btn blue" :class="{ active: settings.accentColor === 'blue' }" @click="setAccent('blue')"></button>
              <button class="color-btn green" :class="{ active: settings.accentColor === 'green' }" @click="setAccent('green')"></button>
              <button class="color-btn red" :class="{ active: settings.accentColor === 'red' }" @click="setAccent('red')"></button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Show Recording Overlay</label>
              <p>Display indicator while recording</p>
            </div>
            <div class="toggle" :class="{ active: settings.showOverlay }" @click="toggleSetting('showOverlay')"></div>
          </div>
        </div>
      </section>

      <!-- General Section -->
      <section v-if="activeSection === 'general'" class="settings-section">
        <div class="section-header">
          <h3>General Settings</h3>
          <p>App behavior and system integration</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Start with Windows</label>
              <p>Launch RevoClip on system startup</p>
            </div>
            <div class="toggle" :class="{ active: settings.autoStart }" @click="toggleSetting('autoStart')"></div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Minimize to Tray</label>
              <p>Keep running in background when closed</p>
            </div>
            <div class="toggle" :class="{ active: settings.minimizeToTray }" @click="toggleSetting('minimizeToTray')"></div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Show Notifications</label>
              <p>Notify when recording starts/stops</p>
            </div>
            <div class="toggle" :class="{ active: settings.showNotifications }" @click="toggleSetting('showNotifications')"></div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Hardware Acceleration</label>
              <p>Use GPU for better performance</p>
            </div>
            <div class="toggle" :class="{ active: settings.hardwareAccel }" @click="toggleSetting('hardwareAccel')"></div>
          </div>
        </div>
      </section>

      <!-- Overlay Section -->
      <section v-if="activeSection === 'overlay'" class="settings-section overlay-section">
        <div class="section-header">
          <h3>Video Overlays</h3>
          <p>Include camera and other overlays in your recordings</p>
        </div>

        <div class="settings-card">
          <div class="setting-row">
            <div class="setting-info">
              <label>Video Overlays</label>
              <p>Toggle all overlays on or off</p>
            </div>
            <div class="toggle" :class="{ active: settings.showOverlay }" @click="toggleSetting('showOverlay')"></div>
          </div>
        </div>

        <!-- Visual Overlay Preview -->
        <div class="overlay-preview" :class="{ disabled: !settings.showOverlay }">
          <div class="preview-screen">
            <!-- Top Left - Keyboard + Mouse -->
            <div class="overlay-slot top-left">
              <div class="slot-preview">
                <div class="keyboard-icon">
                  <svg width="32" height="24" viewBox="0 0 32 24" fill="none">
                    <rect x="1" y="1" width="30" height="22" rx="3" stroke="currentColor" stroke-width="1.5"/>
                    <rect x="4" y="4" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="9" y="4" width="4" height="3" rx="0.5" fill="#3b82f6"/>
                    <rect x="14" y="4" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="19" y="4" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="4" y="9" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="9" y="9" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="14" y="9" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6"/>
                    <rect x="4" y="14" width="18" height="3" rx="0.5" fill="currentColor" opacity="0.4"/>
                  </svg>
                  <div class="mouse-icon">
                    <svg width="20" height="28" viewBox="0 0 20 28" fill="none">
                      <rect x="1" y="1" width="18" height="26" rx="9" stroke="#3b82f6" stroke-width="1.5"/>
                      <rect x="8" y="5" width="4" height="6" rx="2" fill="#3b82f6"/>
                    </svg>
                  </div>
                </div>
              </div>
              <select v-model="settings.keyboardPosition" @change="saveSetting('keyboardPosition', settings.keyboardPosition)" :disabled="!settings.showOverlay">
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>

            <!-- Top Right - Camera -->
            <div class="overlay-slot top-right">
              <div class="slot-preview camera-preview">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M23 7l-7 5 7 5V7z"/>
                  <rect x="1" y="5" width="15" height="14" rx="2"/>
                </svg>
              </div>
              <select v-model="settings.topRightOverlay" @change="saveSetting('topRightOverlay', settings.topRightOverlay)" :disabled="!settings.showOverlay">
                <option value="camera">Camera</option>
                <option value="none">None</option>
              </select>
            </div>

            <!-- Bottom Left - Banner -->
            <div class="overlay-slot bottom-left">
              <div class="slot-preview banner-preview">
                <svg width="40" height="30" viewBox="0 0 40 30" fill="none">
                  <rect x="1" y="1" width="38" height="28" rx="4" stroke="currentColor" stroke-width="1.5"/>
                  <rect x="5" y="8" width="20" height="3" rx="1" fill="currentColor" opacity="0.5"/>
                  <rect x="5" y="14" width="30" height="2" rx="1" fill="currentColor" opacity="0.3"/>
                  <rect x="5" y="19" width="25" height="2" rx="1" fill="currentColor" opacity="0.3"/>
                </svg>
              </div>
              <select v-model="settings.bottomLeftOverlay" @change="saveSetting('bottomLeftOverlay', settings.bottomLeftOverlay)" :disabled="!settings.showOverlay">
                <option value="banner">Banner</option>
                <option value="none">None</option>
              </select>
            </div>

            <!-- Bottom Right - Photo -->
            <div class="overlay-slot bottom-right">
              <div class="slot-preview photo-preview">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                  <path d="M21 15l-5-5L5 21"/>
                </svg>
              </div>
              <select v-model="settings.bottomRightOverlay" @change="saveSetting('bottomRightOverlay', settings.bottomRightOverlay)" :disabled="!settings.showOverlay">
                <option value="photo">Photo</option>
                <option value="watermark">Watermark</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>
        </div>

        <div class="settings-card" :class="{ disabled: !settings.showOverlay }" style="margin-top: 20px;">
          <div class="setting-row">
            <div class="setting-info">
              <label>Overlay Opacity</label>
              <p>Transparency of overlay elements</p>
            </div>
            <select v-model="settings.overlayOpacity" @change="saveSetting('overlayOpacity', settings.overlayOpacity)" :disabled="!settings.showOverlay">
              <option value="100">100%</option>
              <option value="75">75%</option>
              <option value="50">50%</option>
              <option value="25">25%</option>
            </select>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Show Recording Timer</label>
              <p>Display recording duration on screen</p>
            </div>
            <div class="toggle" :class="{ active: settings.showTimer, disabled: !settings.showOverlay }" @click="settings.showOverlay && toggleSetting('showTimer')"></div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <label>Timer Position</label>
              <p>Where to show the recording timer</p>
            </div>
            <select v-model="settings.timerPosition" @change="saveSetting('timerPosition', settings.timerPosition)" :disabled="!settings.showOverlay || !settings.showTimer">
              <option value="top-right">Top Right</option>
              <option value="top-left">Top Left</option>
              <option value="bottom-right">Bottom Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="top-center">Top Center</option>
              <option value="bottom-center">Bottom Center</option>
            </select>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAppStore } from '../store'

const appStore = useAppStore()
const activeSection = ref('recording')
const capturingHotkey = ref(null)
const systemInfo = ref(null)
const recommendedSettings = ref(null)
const microphones = ref([])
const isPremium = ref(false)
const premiumPlan = ref(null)

const settings = reactive({
  hotkey: 'F9',
  screenshotHotkey: 'F10',
  openHotkey: 'F8',
  clipDuration: 30,
  videoQuality: 'high',
  savePath: '',
  theme: 'dark',
  accentColor: 'purple',
  recordAudio: true,
  recordMic: false,
  selectedMic: '',
  autoDelete: false,
  autoStart: false,
  minimizeToTray: true,
  showOverlay: true,
  showNotifications: true,
  hardwareAccel: true,
  overlayPosition: 'top-right',
  overlaySize: 'medium',
  showTimer: true,
  timerPosition: 'top-right',
  showKeyboard: true,
  keyboardPosition: 'bottom-left',
  overlayOpacity: '100',
  topLeftOverlay: 'keyboard',
  topRightOverlay: 'camera',
  bottomLeftOverlay: 'banner',
  bottomRightOverlay: 'photo'
})

const loadSettings = async () => {
  try {
    const all = await window.electronAPI.getAllSettings()
    if (all) Object.assign(settings, all)
    
    // Load premium status
    isPremium.value = await window.electronAPI.getSetting('isPremium') || false
    premiumPlan.value = await window.electronAPI.getSetting('premiumPlan') || null
  } catch (e) { console.error(e) }
}

const loadSystemInfo = async () => {
  try {
    systemInfo.value = await window.electronAPI.getSystemInfo()
    recommendedSettings.value = await window.electronAPI.getRecommendedSettings()
    microphones.value = await window.electronAPI.getMicrophones()
  } catch (e) { 
    console.error('Failed to get system info:', e) 
  }
}

const formatCPU = (cpu) => {
  if (!cpu?.model) return 'Unknown'
  // Shorten CPU name
  return cpu.model
    .replace(/\(R\)/g, '')
    .replace(/\(TM\)/g, '')
    .replace(/CPU/g, '')
    .replace(/@ .+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30)
}

const formatGPU = (gpu) => {
  if (!gpu || gpu === 'Unknown') return 'Unknown'
  return gpu.slice(0, 25)
}

const applyRecommendedSettings = async () => {
  if (!recommendedSettings.value) return
  
  settings.videoQuality = recommendedSettings.value.videoQuality
  settings.clipDuration = recommendedSettings.value.clipDuration
  settings.hardwareAccel = recommendedSettings.value.hardwareAccel
  
  await saveSetting('videoQuality', settings.videoQuality)
  await saveSetting('clipDuration', settings.clipDuration)
  await saveSetting('hardwareAccel', settings.hardwareAccel)
}

const saveSetting = async (key, value) => {
  await window.electronAPI.setSetting(key, value)
}

const toggleSetting = async (key) => {
  settings[key] = !settings[key]
  await saveSetting(key, settings[key])
}

const setAccent = async (color) => {
  settings.accentColor = color
  await saveSetting('accentColor', color)
}

const captureHotkey = (type) => {
  capturingHotkey.value = type
  const handler = async (e) => {
    e.preventDefault()
    const key = e.key.toUpperCase()
    if (key !== 'ESCAPE') {
      if (type === 'record') { settings.hotkey = key; await saveSetting('hotkey', key) }
      else if (type === 'screenshot') { settings.screenshotHotkey = key; await saveSetting('screenshotHotkey', key) }
      else if (type === 'open') { settings.openHotkey = key; await saveSetting('openHotkey', key) }
    }
    capturingHotkey.value = null
    document.removeEventListener('keydown', handler)
  }
  document.addEventListener('keydown', handler)
}

const selectSavePath = async () => {
  const path = await window.electronAPI.selectFolder()
  if (path) { settings.savePath = path; await saveSetting('savePath', path) }
}

const openSaveFolder = async () => {
  if (settings.savePath) await window.electronAPI.openInExplorer(settings.savePath)
}

onMounted(() => {
  loadSettings()
  loadSystemInfo()
  appStore.loadClips()
})
</script>

<style scoped>
.settings-page { display: flex; height: 100%; margin: -28px; }

/* Sidebar */
.settings-sidebar { width: 240px; background: linear-gradient(180deg, rgba(15, 15, 18, 0.95), rgba(10, 10, 12, 0.98)); border-right: 1px solid rgba(255, 255, 255, 0.04); display: flex; flex-direction: column; }
.sidebar-header { padding: 24px 20px; border-bottom: 1px solid rgba(255, 255, 255, 0.04); }
.sidebar-header h2 { font-size: 18px; font-weight: 700; }
.settings-nav { padding: 16px 12px; flex: 1; }
.nav-item { display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 10px; color: rgba(255, 255, 255, 0.55); cursor: pointer; transition: all 0.2s; margin-bottom: 4px; }
.nav-item:hover { background: rgba(255, 255, 255, 0.04); color: rgba(255, 255, 255, 0.8); }
.nav-item.active { background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(99, 102, 241, 0.1)); color: #a855f7; }
.nav-icon { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.03); border-radius: 8px; }
.nav-item.active .nav-icon { background: rgba(168, 85, 247, 0.2); }
.nav-item span { font-size: 13px; font-weight: 500; }

/* Content */
.settings-content { flex: 1; padding: 28px 32px; overflow-y: auto; }
.settings-section { max-width: 700px; }
.section-header { margin-bottom: 24px; }
.section-header h3 { font-size: 22px; font-weight: 700; margin-bottom: 6px; }
.section-header p { color: rgba(255, 255, 255, 0.45); font-size: 14px; }

/* Cards */
.settings-card { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 14px; padding: 8px; }
.setting-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px; border-radius: 10px; transition: background 0.2s; }
.setting-row:hover { background: rgba(255, 255, 255, 0.02); }
.setting-info label { font-weight: 500; display: block; margin-bottom: 3px; font-size: 14px; }
.setting-info p { font-size: 12px; color: rgba(255, 255, 255, 0.4); }
.path-text { word-break: break-all; max-width: 280px; }

/* Controls */
select { padding: 10px 14px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 8px; color: white; font-size: 13px; outline: none; cursor: pointer; min-width: 160px; }
select option { background: #121216; }

.toggle { position: relative; width: 44px; height: 24px; background: rgba(255, 255, 255, 0.08); border-radius: 12px; cursor: pointer; transition: background 0.25s; }
.toggle.active { background: #a855f7; }
.toggle::after { content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; background: white; border-radius: 50%; transition: transform 0.25s; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2); }
.toggle.active::after { transform: translateX(20px); }

.hotkey-btn { padding: 10px 18px; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 8px; color: #a855f7; font-weight: 600; font-family: monospace; font-size: 13px; cursor: pointer; transition: all 0.2s; min-width: 80px; text-align: center; }
.hotkey-btn:hover { background: rgba(168, 85, 247, 0.2); }
.hotkey-btn.capturing { border-color: #a855f7; animation: pulse 1s ease infinite; }

.btn-group { display: flex; gap: 8px; }

.badge { padding: 5px 12px; background: rgba(255, 255, 255, 0.06); border-radius: 6px; font-size: 11px; font-weight: 600; color: rgba(255, 255, 255, 0.6); }
.badge.success { background: rgba(34, 197, 94, 0.15); color: #22c55e; }

/* Colors */
.color-options { display: flex; gap: 8px; }
.color-btn { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: all 0.2s; }
.color-btn.active { border-color: white; transform: scale(1.1); }
.color-btn.purple { background: linear-gradient(135deg, #a855f7, #6366f1); }
.color-btn.blue { background: linear-gradient(135deg, #3b82f6, #06b6d4); }
.color-btn.green { background: linear-gradient(135deg, #22c55e, #10b981); }
.color-btn.red { background: linear-gradient(135deg, #ef4444, #f97316); }

/* About */
.about-card { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 16px; padding: 40px; text-align: center; }
.about-logo { margin-bottom: 20px; }
.about-card h2 { font-size: 28px; font-weight: 700; margin-bottom: 8px; background: linear-gradient(135deg, #a855f7, #6366f1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.version { font-size: 14px; color: rgba(255, 255, 255, 0.5); margin-bottom: 8px; }
.description { color: rgba(255, 255, 255, 0.4); margin-bottom: 24px; }
.tech-stack { display: flex; justify-content: center; gap: 10px; margin-bottom: 24px; flex-wrap: wrap; }
.tech-badge { padding: 6px 14px; background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.2); border-radius: 20px; font-size: 12px; color: #a855f7; }
.copyright { font-size: 12px; color: rgba(255, 255, 255, 0.3); }

@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }

/* Overlay Preview */
.overlay-section { max-width: 900px; }
.overlay-preview { margin-top: 20px; }
.preview-screen { 
  position: relative; 
  aspect-ratio: 16/9; 
  background: linear-gradient(135deg, #0c0c0e 0%, #0a0a0c 100%); 
  border: 1px solid rgba(255, 255, 255, 0.08); 
  border-radius: 16px; 
  overflow: hidden;
  min-height: 350px;
}

/* Overlay slots */
.overlay-slot { 
  position: absolute; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  gap: 10px; 
}
.overlay-slot.top-left { top: 24px; left: 24px; }
.overlay-slot.top-right { top: 24px; right: 24px; }
.overlay-slot.bottom-left { bottom: 24px; left: 24px; }
.overlay-slot.bottom-right { bottom: 24px; right: 24px; }

.slot-preview { 
  width: 160px; 
  height: 100px; 
  background: rgba(25, 25, 30, 0.95); 
  border: 1px solid rgba(255, 255, 255, 0.08); 
  border-radius: 8px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  color: rgba(255, 255, 255, 0.5); 
  transition: all 0.2s;
}
.slot-preview:hover {
  border-color: rgba(168, 85, 247, 0.4);
}

.keyboard-icon { display: flex; align-items: center; gap: 6px; color: rgba(255, 255, 255, 0.7); }
.mouse-icon { margin-left: 2px; }

.overlay-slot select { 
  width: 160px; 
  padding: 10px 14px; 
  background: rgba(25, 25, 30, 0.95); 
  border: 1px solid rgba(255, 255, 255, 0.08); 
  border-radius: 8px; 
  color: white; 
  font-size: 13px; 
  cursor: pointer;
  transition: all 0.2s;
}
.overlay-slot select:hover:not(:disabled) { 
  border-color: rgba(168, 85, 247, 0.4); 
}
.overlay-slot select:focus {
  outline: none;
  border-color: rgba(168, 85, 247, 0.6);
}
.overlay-slot select:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Disabled states */
.overlay-preview.disabled {
  opacity: 0.4;
  pointer-events: none;
}
.settings-card.disabled {
  opacity: 0.4;
  pointer-events: none;
}
.toggle.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* System Detection Card */
.system-card { margin-top: 20px; }
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}
.card-header h4 {
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}
.btn-primary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(168, 85, 247, 0.4);
}
.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}
.btn-sm { padding: 6px 12px; font-size: 11px; }

.system-info { padding: 16px 18px; }
.info-row {
  display: flex;
  gap: 24px;
  margin-bottom: 12px;
}
.info-row:last-child { margin-bottom: 0; }
.info-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.info-label {
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.info-value {
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
}
.tier-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}
.tier-badge.high {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}
.tier-badge.medium {
  background: rgba(251, 191, 36, 0.15);
  color: #fbbf24;
}
.tier-badge.low {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.system-loading {
  padding: 24px;
  text-align: center;
  color: rgba(255, 255, 255, 0.4);
  font-size: 13px;
}

/* Premium Banner */
.premium-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  margin-bottom: 24px;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.1));
  border: 1px solid rgba(168, 85, 247, 0.3);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.premium-banner:hover {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(236, 72, 153, 0.2));
  border-color: rgba(168, 85, 247, 0.5);
  transform: translateY(-2px);
}

.premium-banner-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #a855f7, #ec4899);
  border-radius: 10px;
  color: white;
}

.premium-banner-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.premium-title {
  font-weight: 600;
  font-size: 15px;
  color: white;
}

.premium-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.premium-badge {
  padding: 8px 16px;
  background: linear-gradient(135deg, #a855f7, #ec4899);
  border-radius: 8px;
  font-weight: 600;
  font-size: 13px;
  color: white;
}

/* Locked option styling */
select option:disabled {
  color: rgba(255, 255, 255, 0.4);
  background: rgba(0, 0, 0, 0.3);
}
</style>
