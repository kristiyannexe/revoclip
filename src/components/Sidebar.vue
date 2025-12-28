<template>
  <nav class="sidebar">
    <!-- Logo -->
    <div class="sidebar-logo">
      <div class="logo-icon">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="url(#logoGrad)" stroke-width="2"/>
          <circle cx="12" cy="12" r="5" fill="url(#logoGrad)"/>
          <defs><linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#6366f1"/>
          </linearGradient></defs>
        </svg>
      </div>
      <div class="logo-text">
        <span class="logo-name">RevoClip</span>
        <span class="logo-tag">Game Recorder</span>
      </div>
    </div>

    <!-- Main Navigation -->
    <div class="sidebar-nav">
      <!-- Quick Access -->
      <div class="nav-group">
        <div class="nav-group-title">Library</div>
        
        <div class="nav-item" :class="{ active: activeView === 'all' }" @click="showAllClips">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          </div>
          <span class="nav-label">All Clips</span>
          <span class="nav-count">{{ appStore.totalClips }}</span>
        </div>

        <div class="nav-item" :class="{ active: activeView === 'recent' }" @click="showRecentClips">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <span class="nav-label">Recent</span>
        </div>

        <div class="nav-item" :class="{ active: activeView === 'favorites' }" @click="showFavorites">
          <div class="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <span class="nav-label">Favorites</span>
          <span class="nav-count">{{ appStore.favoriteClips.length }}</span>
        </div>
      </div>

      <!-- Folders -->
      <div class="nav-group">
        <div class="nav-group-header">
          <span class="nav-group-title">Folders</span>
          <button class="add-folder-btn" @click="createFolder" title="New Folder">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>

        <div v-if="appStore.folders.length === 0" class="nav-empty">
          <span>No folders</span>
          <button @click="createFolder">Create one</button>
        </div>

        <div v-for="folder in appStore.folders" :key="folder.id" class="nav-item folder-item"
             :class="{ active: appStore.selectedFolder === folder.id }"
             @click="selectFolder(folder.id)" @contextmenu.prevent="openFolderMenu($event, folder)">
          <div class="nav-icon folder-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <span class="nav-label">{{ folder.name }}</span>
        </div>
      </div>
    </div>

    <!-- Recording Section -->
    <div class="sidebar-recording">
      <div v-if="appStore.isRecording" class="recording-status">
        <div class="rec-indicator"></div>
        <span class="rec-time">{{ formatTime(appStore.recordingDuration) }}</span>
      </div>
      
      <button class="record-btn" :class="{ recording: appStore.isRecording }" @click="toggleRecording">
        <div class="record-btn-icon">
          <div v-if="!appStore.isRecording" class="rec-dot"></div>
          <div v-else class="stop-square"></div>
        </div>
        <span class="record-btn-text">{{ appStore.isRecording ? 'Stop Recording' : 'Start Recording' }}</span>
        <span class="record-btn-hotkey">{{ hotkey }}</span>
      </button>
    </div>

    <!-- Footer -->
    <div class="sidebar-footer">
      <div class="nav-item premium-item" :class="{ active: $route.path === '/premium' }" @click="$router.push('/premium')">
        <div class="nav-icon premium-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </div>
        <span class="nav-label">Premium</span>
        <span class="premium-badge">PRO</span>
      </div>

      <div class="nav-item" :class="{ active: $route.path === '/settings' }" @click="$router.push('/settings')">
        <div class="nav-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </div>
        <span class="nav-label">Settings</span>
      </div>
    </div>

    <!-- Folder Context Menu -->
    <Teleport to="body">
      <div v-if="folderMenu.show" class="context-menu" :style="{ top: folderMenu.y + 'px', left: folderMenu.x + 'px' }">
        <div class="context-item" @click="renameFolder">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
          </svg>
          Rename
        </div>
        <div class="context-item danger" @click="deleteFolder">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          Delete
        </div>
      </div>
      <div v-if="folderMenu.show" class="context-backdrop" @click="folderMenu.show = false"></div>
    </Teleport>
  </nav>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '../store'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()

const hotkey = ref('F9')
const activeView = ref('all')
const folderMenu = ref({ show: false, x: 0, y: 0, folder: null })

const formatTime = (s) => {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

const showAllClips = () => {
  activeView.value = 'all'
  appStore.setSelectedFolder(null)
  appStore.setSearchQuery('')
  router.push('/')
}

const showRecentClips = () => {
  activeView.value = 'recent'
  appStore.setSelectedFolder(null)
  appStore.setSearchQuery('')
  router.push('/')
}

const showFavorites = () => {
  activeView.value = 'favorites'
  appStore.setSelectedFolder(null)
  appStore.setSearchQuery('')
  router.push('/')
}

const selectFolder = (folderId) => {
  activeView.value = 'folder'
  appStore.setSelectedFolder(folderId)
  router.push('/')
}

const createFolder = async () => {
  const name = prompt('Folder name:')
  if (name && name.trim()) {
    await appStore.createFolder(name.trim())
  }
}

const openFolderMenu = (e, folder) => {
  folderMenu.value = { show: true, x: e.clientX, y: e.clientY, folder }
}

const renameFolder = () => {
  const folder = folderMenu.value.folder
  if (folder) {
    const newName = prompt('New name:', folder.name)
    if (newName && newName.trim()) {
      // Update folder name logic here
      alert('Folder renamed to: ' + newName)
    }
  }
  folderMenu.value.show = false
}

const deleteFolder = async () => {
  const folder = folderMenu.value.folder
  if (folder && confirm(`Delete folder "${folder.name}"?`)) {
    await appStore.deleteFolder(folder.id)
  }
  folderMenu.value.show = false
}

const toggleRecording = async () => {
  if (appStore.isRecording) {
    await appStore.stopRecording()
  } else {
    await appStore.startRecording()
  }
}

onMounted(async () => {
  await appStore.loadFolders()
  hotkey.value = await window.electronAPI.getSetting('hotkey') || 'F9'
})
</script>

<style scoped>
.sidebar {
  width: 260px;
  height: 100%;
  background: linear-gradient(180deg, #0f0f12 0%, #0a0a0d 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* Logo */
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.logo-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(168, 85, 247, 0.1);
  border-radius: 12px;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-name {
  font-size: 16px;
  font-weight: 700;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-tag {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.4);
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  overflow-y: auto;
}

.nav-group {
  margin-bottom: 24px;
}

.nav-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 0 8px;
}

.nav-group-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.35);
}

.add-folder-btn {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  border: none;
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s;
}

.add-folder-btn:hover {
  background: rgba(168, 85, 247, 0.2);
  color: #a855f7;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.65);
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 2px;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(99, 102, 241, 0.15));
  color: #a855f7;
  box-shadow: inset 0 0 0 1px rgba(168, 85, 247, 0.3);
}

.nav-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  flex-shrink: 0;
}

.nav-item.active .nav-icon {
  background: rgba(168, 85, 247, 0.2);
}

.nav-label {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
}

.nav-count {
  font-size: 11px;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.5);
}

.nav-item.active .nav-count {
  background: rgba(168, 85, 247, 0.3);
  color: #a855f7;
}

.nav-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px;
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
}

.nav-empty button {
  background: rgba(168, 85, 247, 0.15);
  border: none;
  padding: 6px 14px;
  border-radius: 6px;
  color: #a855f7;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-empty button:hover {
  background: rgba(168, 85, 247, 0.25);
}

/* Recording Section */
.sidebar-recording {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.recording-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
}

.rec-indicator {
  width: 10px;
  height: 10px;
  background: #ef4444;
  border-radius: 50%;
  animation: pulse-rec 1.5s ease infinite;
}

@keyframes pulse-rec {
  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  50% { opacity: 0.8; box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
}

.rec-time {
  font-size: 14px;
  font-weight: 600;
  font-family: 'SF Mono', Monaco, monospace;
  color: #ef4444;
}

.record-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #a855f7 0%, #6366f1 100%);
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.record-btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%);
  opacity: 0;
  transition: opacity 0.3s;
}

.record-btn:hover::before {
  opacity: 1;
}

.record-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px -10px rgba(168, 85, 247, 0.5);
}

.record-btn.recording {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  animation: pulse-btn 2s ease infinite;
}

@keyframes pulse-btn {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
  50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
}

.record-btn-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rec-dot {
  width: 14px;
  height: 14px;
  background: white;
  border-radius: 50%;
}

.stop-square {
  width: 12px;
  height: 12px;
  background: white;
  border-radius: 3px;
}

.record-btn-text {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
}

.record-btn-hotkey {
  font-size: 11px;
  padding: 3px 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  font-weight: 600;
}

/* Footer */
.sidebar-footer {
  padding: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

/* Context Menu */
.context-menu {
  position: fixed;
  min-width: 160px;
  background: #1a1a1f;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  padding: 6px;
  z-index: 10001;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.context-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.context-item:hover {
  background: rgba(255, 255, 255, 0.08);
}

.context-item.danger:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.context-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
}

/* Premium Item */
.premium-item {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(99, 102, 241, 0.05));
  border: 1px solid rgba(168, 85, 247, 0.2);
}

.premium-item:hover {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(99, 102, 241, 0.1));
}

.premium-icon {
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(99, 102, 241, 0.2)) !important;
  color: #a855f7;
}

.premium-badge {
  font-size: 9px;
  padding: 3px 8px;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  border-radius: 6px;
  color: white;
  font-weight: 700;
  letter-spacing: 0.5px;
}
</style>
