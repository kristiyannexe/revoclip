<template>
  <div class="dashboard">
    <!-- Header -->
    <header class="dash-header">
      <div class="header-title">
        <h1>{{ pageTitle }}</h1>
        <span class="clip-count">{{ appStore.filteredClips.length }} clips</span>
      </div>

      <div class="header-tools">
        <!-- Search -->
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input type="text" placeholder="Search clips..." v-model="searchQuery" @input="handleSearch">
        </div>

        <!-- View Toggle -->
        <div class="view-toggle">
          <button :class="{ active: appStore.viewMode === 'grid' }" @click="appStore.setViewMode('grid')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
          <button :class="{ active: appStore.viewMode === 'list' }" @click="appStore.setViewMode('list')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
              <circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>
            </svg>
          </button>
        </div>

        <!-- Sort -->
        <select class="sort-select" v-model="sortBy">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
          <option value="size">Size</option>
        </select>
      </div>
    </header>

    <!-- Content -->
    <div class="dash-content">
      <!-- Loading -->
      <div v-if="appStore.isLoading" class="clips-grid">
        <div v-for="i in 6" :key="i" class="skeleton-card">
          <div class="skeleton-thumb skeleton"></div>
          <div class="skeleton-body"><div class="skeleton-line skeleton"></div><div class="skeleton-line short skeleton"></div></div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="sortedClips.length === 0" class="empty-state">
        <div class="empty-visual">
          <div class="empty-circle">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="2" y="2" width="20" height="20" rx="3"/>
              <circle cx="12" cy="12" r="4"/>
              <path d="M2 2l20 20" opacity="0.5"/>
            </svg>
          </div>
        </div>
        <h2>No clips yet</h2>
        <p>Press <kbd>{{ hotkey }}</kbd> while gaming to capture moments</p>
        <button class="btn btn-primary" @click="startRecording">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="8"/></svg>
          Start Recording
        </button>
      </div>

      <!-- Grid View -->
      <div v-else-if="appStore.viewMode === 'grid'" class="clips-grid">
        <ClipCard v-for="clip in sortedClips" :key="clip.id" :clip="clip"
          @click="playClip(clip)" @delete="deleteClip(clip)" @favorite="toggleFavorite(clip)" @openFolder="openInExplorer(clip)" />
      </div>

      <!-- List View -->
      <div v-else class="clips-list">
        <div v-for="clip in sortedClips" :key="clip.id" class="list-item" @click="playClip(clip)">
          <div class="list-thumb">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21"/></svg>
          </div>
          <div class="list-info">
            <span class="list-name">{{ clip.title || 'Untitled' }}</span>
            <span class="list-meta">{{ formatDate(clip.created_at) }} • {{ formatSize(clip.file_size) }}</span>
          </div>
          <span class="list-duration">{{ formatDuration(clip.duration) }}</span>
          <div class="list-actions">
            <button @click.stop="toggleFavorite(clip)" :class="{ favorited: clip.is_favorite }">
              <svg width="14" height="14" viewBox="0 0 24 24" :fill="clip.is_favorite ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
            <button @click.stop="openInExplorer(clip)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
            <button @click.stop="deleteClip(clip)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Video Player Modal -->
    <Teleport to="body">
      <div v-if="activeClip" class="modal-overlay" @click="activeClip = null">
        <div class="video-modal" @click.stop>
          <div class="modal-head">
            <h3>{{ activeClip.title || 'Untitled Clip' }}</h3>
            <button class="close-btn" @click="activeClip = null">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <div class="modal-player">
            <VideoPlayer :src="getVideoSrc(activeClip)" />
          </div>
          <div class="modal-meta">
            <span>{{ formatDuration(activeClip.duration) }}</span>
            <span>{{ formatSize(activeClip.file_size) }}</span>
            <span>{{ formatDate(activeClip.created_at) }}</span>
          </div>
          <div class="modal-foot">
            <button class="btn btn-secondary" @click="openInExplorer(activeClip)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
              Open Folder
            </button>
            <button class="btn btn-primary" @click="editClip(activeClip)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
              </svg>
              Edit
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../store'
import ClipCard from '../components/ClipCard.vue'
import VideoPlayer from '../components/VideoPlayer.vue'

const router = useRouter()
const appStore = useAppStore()

const searchQuery = ref('')
const sortBy = ref('newest')
const activeClip = ref(null)
const hotkey = ref('F9')

const pageTitle = computed(() => {
  if (appStore.selectedFolder) {
    const f = appStore.folders.find(x => x.id === appStore.selectedFolder)
    return f?.name || 'Folder'
  }
  return 'All Clips'
})

const sortedClips = computed(() => {
  const clips = [...appStore.filteredClips]
  switch (sortBy.value) {
    case 'newest': return clips.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    case 'oldest': return clips.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    case 'name': return clips.sort((a, b) => (a.title || '').localeCompare(b.title || ''))
    case 'size': return clips.sort((a, b) => (b.file_size || 0) - (a.file_size || 0))
    default: return clips
  }
})

const handleSearch = () => appStore.setSearchQuery(searchQuery.value)
const startRecording = () => appStore.startRecording()
const playClip = (clip) => { activeClip.value = clip }
const editClip = (clip) => { activeClip.value = null; router.push(`/editor/${clip.id}`) }

const getVideoSrc = (clip) => {
  const p = clip.file_path.replace(/\\/g, '/')
  return 'file:///' + p
}

const deleteClip = async (clip) => {
  if (confirm(`Delete "${clip.title || 'Untitled'}"? The file will be permanently deleted.`)) {
    await appStore.deleteClip(clip.id)
  }
}

const toggleFavorite = (clip) => appStore.toggleFavorite(clip.id)
const openInExplorer = (clip) => window.electronAPI.openInExplorer(clip.file_path)

const formatDuration = (s) => `${Math.floor((s||0)/60)}:${((s||0)%60).toString().padStart(2,'0')}`
const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const formatSize = (b) => {
  if (!b) return '0 B'
  if (b < 1024*1024) return (b/1024).toFixed(1)+' KB'
  if (b < 1024*1024*1024) return (b/(1024*1024)).toFixed(1)+' MB'
  return (b/(1024*1024*1024)).toFixed(2)+' GB'
}

onMounted(async () => {
  await appStore.loadClips()
  hotkey.value = await window.electronAPI.getSetting('hotkey') || 'F9'
})
</script>

<style scoped>
.dashboard { height: 100%; display: flex; flex-direction: column; }

/* Header */
.dash-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 16px; }
.header-title { display: flex; align-items: baseline; gap: 12px; }
.header-title h1 { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; }
.clip-count { font-size: 13px; color: rgba(255, 255, 255, 0.4); }
.header-tools { display: flex; align-items: center; gap: 12px; }

.search-box { display: flex; align-items: center; gap: 10px; padding: 0 14px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 10px; transition: all 0.2s; }
.search-box:focus-within { border-color: rgba(168, 85, 247, 0.5); background: rgba(255, 255, 255, 0.06); }
.search-box svg { color: rgba(255, 255, 255, 0.35); flex-shrink: 0; }
.search-box input { width: 200px; padding: 10px 0; background: transparent; border: none; color: white; font-size: 13px; outline: none; }
.search-box input::placeholder { color: rgba(255, 255, 255, 0.35); }

.view-toggle { display: flex; background: rgba(255, 255, 255, 0.04); border-radius: 8px; padding: 3px; }
.view-toggle button { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: transparent; border: none; border-radius: 6px; color: rgba(255, 255, 255, 0.4); cursor: pointer; transition: all 0.2s; }
.view-toggle button:hover { color: rgba(255, 255, 255, 0.7); }
.view-toggle button.active { background: rgba(168, 85, 247, 0.2); color: #a855f7; }

.sort-select { padding: 9px 14px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 8px; color: white; font-size: 13px; outline: none; cursor: pointer; }
.sort-select option { background: #121216; }

/* Content */
.dash-content { flex: 1; overflow-y: auto; }

/* Grid */
.clips-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }

/* Skeleton */
.skeleton-card { background: rgba(255, 255, 255, 0.02); border-radius: 14px; overflow: hidden; }
.skeleton-thumb { aspect-ratio: 16/9; }
.skeleton-body { padding: 14px; }
.skeleton-line { height: 14px; margin-bottom: 8px; border-radius: 4px; }
.skeleton-line.short { width: 60%; height: 12px; }
.skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.02) 100%); background-size: 200% 100%; animation: shimmer 1.5s ease infinite; }
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

/* Empty State */
.empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 60vh; text-align: center; }
.empty-visual { margin-bottom: 24px; }
.empty-circle { width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; background: rgba(168, 85, 247, 0.05); border: 1px solid rgba(168, 85, 247, 0.1); border-radius: 50%; color: rgba(168, 85, 247, 0.4); }
.empty-state h2 { font-size: 22px; margin-bottom: 8px; }
.empty-state p { color: rgba(255, 255, 255, 0.5); margin-bottom: 24px; }
.empty-state kbd { padding: 4px 10px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 6px; font-family: monospace; font-size: 13px; }

/* List View */
.clips-list { display: flex; flex-direction: column; gap: 8px; }
.list-item { display: flex; align-items: center; gap: 16px; padding: 14px 16px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 12px; cursor: pointer; transition: all 0.2s; }
.list-item:hover { background: rgba(255, 255, 255, 0.04); border-color: rgba(168, 85, 247, 0.3); }
.list-thumb { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; background: rgba(168, 85, 247, 0.1); border-radius: 10px; color: #a855f7; }
.list-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.list-name { font-weight: 500; }
.list-meta { font-size: 12px; color: rgba(255, 255, 255, 0.4); }
.list-duration { font-size: 13px; font-family: monospace; color: rgba(255, 255, 255, 0.5); }
.list-actions { display: flex; gap: 6px; opacity: 0; transition: opacity 0.2s; }
.list-item:hover .list-actions { opacity: 1; }
.list-actions button { width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.05); border: none; border-radius: 8px; color: rgba(255, 255, 255, 0.5); cursor: pointer; transition: all 0.2s; }
.list-actions button:hover { background: rgba(168, 85, 247, 0.2); color: #a855f7; }
.list-actions button.favorited { color: #f59e0b; }

/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.85); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; z-index: 10000; }
.video-modal { width: 90%; max-width: 960px; background: #0f0f12; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; overflow: hidden; animation: modalIn 0.25s ease; }
@keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
.modal-head h3 { font-size: 16px; font-weight: 600; }
.close-btn { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: transparent; border: none; border-radius: 8px; color: rgba(255, 255, 255, 0.5); cursor: pointer; transition: all 0.2s; }
.close-btn:hover { background: rgba(255, 255, 255, 0.08); color: white; }
.modal-player { aspect-ratio: 16/9; background: black; }
.modal-meta { display: flex; justify-content: center; gap: 24px; padding: 12px; font-size: 12px; color: rgba(255, 255, 255, 0.4); border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
.modal-foot { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 20px; }
</style>
