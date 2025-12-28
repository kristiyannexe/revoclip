<template>
  <div class="editor">
    <header class="editor-header">
      <button class="btn btn-ghost" @click="goBack">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5"/><polyline points="12 19 5 12 12 5"/>
        </svg>
        Back
      </button>
      <div class="header-title">
        <input type="text" class="title-input" v-model="clipTitle" placeholder="Clip title..." @blur="saveTitle">
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="resetChanges">Reset</button>
        <button class="btn btn-primary" @click="exportClip">Export</button>
      </div>
    </header>

    <div class="editor-content">
      <div class="preview-section">
        <div class="video-container">
          <video ref="videoEl" :src="videoSrc" @loadedmetadata="onVideoLoaded" @timeupdate="onTimeUpdate"></video>
        </div>
        <div class="playback-controls">
          <button class="play-btn" @click="togglePlay">
            <svg v-if="!isPlaying" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
            </svg>
          </button>
          <span class="time-display">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
        </div>
      </div>

      <div class="tools-panel">
        <div class="tools-tabs">
          <button class="tab-btn" :class="{ active: activeTab === 'trim' }" @click="activeTab = 'trim'">Trim</button>
          <button class="tab-btn" :class="{ active: activeTab === 'text' }" @click="activeTab = 'text'">Text</button>
          <button class="tab-btn" :class="{ active: activeTab === 'filters' }" @click="activeTab = 'filters'">Filters</button>
        </div>

        <div class="tools-content">
          <div v-if="activeTab === 'trim'" class="tool-section">
            <h4>Trim Video</h4>
            <div class="trim-controls">
              <div class="trim-input"><label>Start</label><input type="number" v-model.number="trimStart" min="0"></div>
              <div class="trim-input"><label>End</label><input type="number" v-model.number="trimEnd" :max="duration"></div>
            </div>
          </div>
          <div v-if="activeTab === 'text'" class="tool-section">
            <h4>Text Overlay</h4>
            <input type="text" class="input" v-model="overlayText" placeholder="Enter text...">
            <button class="btn btn-primary" @click="addText">Add Text</button>
          </div>
          <div v-if="activeTab === 'filters'" class="tool-section">
            <h4>Filters</h4>
            <div class="filters-grid">
              <button v-for="f in filters" :key="f.name" class="filter-btn" :class="{active: activeFilter===f.name}" @click="applyFilter(f)">{{f.label}}</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="timeline-section">
      <div class="timeline-track" @click="seek">
        <div class="timeline-progress" :style="{ width: (currentTime/duration)*100+'%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const videoEl = ref(null)
const clipTitle = ref('Untitled')
const videoSrc = ref('')
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const activeTab = ref('trim')
const trimStart = ref(0)
const trimEnd = ref(0)
const overlayText = ref('')
const activeFilter = ref('none')
const filters = [{name:'none',label:'None'},{name:'bw',label:'B&W'},{name:'sepia',label:'Sepia'}]

const goBack = () => router.push('/')
const formatTime = (s) => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`
const onVideoLoaded = () => { duration.value = videoEl.value?.duration || 0; trimEnd.value = duration.value }
const onTimeUpdate = () => { currentTime.value = videoEl.value?.currentTime || 0 }
const togglePlay = () => { isPlaying.value ? videoEl.value?.pause() : videoEl.value?.play(); isPlaying.value = !isPlaying.value }
const seek = (e) => { const r = e.currentTarget.getBoundingClientRect(); if(videoEl.value) videoEl.value.currentTime = ((e.clientX-r.left)/r.width)*duration.value }
const saveTitle = () => {}
const resetChanges = () => { trimStart.value=0; trimEnd.value=duration.value; activeFilter.value='none' }
const exportClip = () => alert('Export with FFmpeg')
const addText = () => { if(overlayText.value) { overlayText.value='' } }
const applyFilter = (f) => { activeFilter.value = f.name }

onMounted(async () => {
  const id = route.params.id
  if(id) {
    const clips = await window.electronAPI.getClips()
    const c = clips.find(x => x.id === parseInt(id))
    if(c) { clipTitle.value = c.title||'Untitled'; videoSrc.value = 'file://'+c.file_path }
  }
})
</script>

<style scoped>
.editor { display:flex; flex-direction:column; height:100% }
.editor-header { display:flex; align-items:center; gap:16px; padding:16px 24px; background:var(--bg-secondary); border-bottom:1px solid var(--border-color) }
.header-title { flex:1 }
.title-input { width:100%; max-width:400px; padding:8px 12px; background:var(--bg-tertiary); border:1px solid transparent; border-radius:var(--radius-md); color:var(--text-primary); font-size:16px; font-weight:600; outline:none }
.title-input:focus { border-color:var(--accent-primary) }
.header-actions { display:flex; gap:12px }
.editor-content { display:flex; flex:1; overflow:hidden }
.preview-section { flex:1; display:flex; flex-direction:column; padding:24px }
.video-container { flex:1; background:black; border-radius:var(--radius-lg); overflow:hidden }
.video-container video { width:100%; height:100%; object-fit:contain }
.playback-controls { display:flex; align-items:center; justify-content:center; gap:16px; padding:20px }
.play-btn { width:56px; height:56px; display:flex; align-items:center; justify-content:center; background:var(--accent-gradient); border:none; border-radius:50%; color:white; cursor:pointer }
.time-display { font-family:monospace; font-size:14px; color:var(--text-secondary) }
.tools-panel { width:300px; background:var(--bg-secondary); border-left:1px solid var(--border-color); display:flex; flex-direction:column }
.tools-tabs { display:flex; border-bottom:1px solid var(--border-color) }
.tab-btn { flex:1; padding:14px; background:transparent; border:none; border-bottom:2px solid transparent; color:var(--text-secondary); cursor:pointer }
.tab-btn.active { color:var(--accent-primary); border-bottom-color:var(--accent-primary) }
.tools-content { flex:1; padding:20px; overflow-y:auto }
.tool-section h4 { margin-bottom:16px }
.trim-controls { display:flex; gap:12px }
.trim-input { flex:1 }
.trim-input label { display:block; font-size:12px; color:var(--text-muted); margin-bottom:6px }
.trim-input input { width:100%; padding:10px; background:var(--bg-tertiary); border:1px solid var(--border-color); border-radius:var(--radius-sm); color:var(--text-primary) }
.filters-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:8px }
.filter-btn { padding:12px; background:var(--bg-tertiary); border:2px solid transparent; border-radius:var(--radius-md); color:var(--text-secondary); cursor:pointer }
.filter-btn.active { border-color:var(--accent-primary); color:var(--accent-primary) }
.timeline-section { padding:16px 24px; background:var(--bg-secondary); border-top:1px solid var(--border-color) }
.timeline-track { height:40px; background:var(--bg-tertiary); border-radius:var(--radius-md); cursor:pointer; overflow:hidden; position:relative }
.timeline-progress { height:100%; background:var(--accent-primary); opacity:0.3 }
</style>
