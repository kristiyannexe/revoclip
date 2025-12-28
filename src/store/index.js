import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
    // State
    const clips = ref([])
    const folders = ref([])
    const settings = ref({})
    const selectedFolder = ref(null)
    const isLoading = ref(false)
    const searchQuery = ref('')
    const viewMode = ref('grid')
    const isRecording = ref(false)
    const recordingDuration = ref(0)
    let recordingTimer = null

    // Getters
    const filteredClips = computed(() => {
        let result = [...clips.value]

        if (selectedFolder.value) {
            result = result.filter(clip => clip.folder_id === selectedFolder.value)
        }

        if (searchQuery.value) {
            const query = searchQuery.value.toLowerCase()
            result = result.filter(clip =>
                (clip.title && clip.title.toLowerCase().includes(query)) ||
                (clip.game_name && clip.game_name.toLowerCase().includes(query))
            )
        }

        return result
    })

    const totalClips = computed(() => clips.value.length)

    const favoriteClips = computed(() => clips.value.filter(c => c.is_favorite))

    // Actions
    async function loadClips(folderId = null) {
        isLoading.value = true
        try {
            const result = await window.electronAPI.getClips(folderId)
            clips.value = result || []
        } catch (error) {
            console.error('Failed to load clips:', error)
            clips.value = []
        }
        isLoading.value = false
    }

    async function loadFolders() {
        try {
            const result = await window.electronAPI.getFolders()
            folders.value = result || []
        } catch (error) {
            console.error('Failed to load folders:', error)
            folders.value = []
        }
    }

    async function loadSettings() {
        try {
            const result = await window.electronAPI.getAllSettings()
            settings.value = result || {}
        } catch (error) {
            console.error('Failed to load settings:', error)
            settings.value = {}
        }
    }

    async function deleteClip(clipId) {
        try {
            const success = await window.electronAPI.deleteClip(clipId)
            if (success) {
                clips.value = clips.value.filter(c => c.id !== clipId)
                return true
            }
            return false
        } catch (error) {
            console.error('Failed to delete clip:', error)
            return false
        }
    }

    async function updateClip(clipId, data) {
        try {
            const success = await window.electronAPI.updateClip(clipId, data)
            if (success) {
                const index = clips.value.findIndex(c => c.id === clipId)
                if (index !== -1) {
                    clips.value[index] = { ...clips.value[index], ...data }
                }
                return true
            }
            return false
        } catch (error) {
            console.error('Failed to update clip:', error)
            return false
        }
    }

    async function toggleFavorite(clipId) {
        const clip = clips.value.find(c => c.id === clipId)
        if (clip) {
            return await updateClip(clipId, { isFavorite: !clip.is_favorite })
        }
        return false
    }

    async function createFolder(name, parentId = null) {
        try {
            const folderId = await window.electronAPI.createFolder(name, parentId)
            if (folderId) {
                await loadFolders()
                return folderId
            }
            return null
        } catch (error) {
            console.error('Failed to create folder:', error)
            return null
        }
    }

    async function deleteFolder(folderId) {
        try {
            const success = await window.electronAPI.deleteFolder(folderId)
            if (success) {
                folders.value = folders.value.filter(f => f.id !== folderId)
                if (selectedFolder.value === folderId) {
                    selectedFolder.value = null
                }
                return true
            }
            return false
        } catch (error) {
            console.error('Failed to delete folder:', error)
            return false
        }
    }

    async function saveSetting(key, value) {
        try {
            await window.electronAPI.setSetting(key, value)
            settings.value[key] = value
            return true
        } catch (error) {
            console.error('Failed to save setting:', error)
            return false
        }
    }

    async function startRecording() {
        try {
            const result = await window.electronAPI.startRecording()
            if (result.success) {
                isRecording.value = true
                recordingDuration.value = 0
                recordingTimer = setInterval(() => {
                    recordingDuration.value++
                }, 1000)
            }
            return result
        } catch (error) {
            console.error('Failed to start recording:', error)
            return { success: false, error }
        }
    }

    async function stopRecording() {
        try {
            const result = await window.electronAPI.stopRecording()
            isRecording.value = false
            if (recordingTimer) {
                clearInterval(recordingTimer)
                recordingTimer = null
            }
            recordingDuration.value = 0
            // Reload clips after recording
            setTimeout(() => loadClips(), 500)
            return result
        } catch (error) {
            console.error('Failed to stop recording:', error)
            return { success: false, error }
        }
    }

    function setSelectedFolder(folderId) {
        selectedFolder.value = folderId
    }

    function setSearchQuery(query) {
        searchQuery.value = query
    }

    function setViewMode(mode) {
        viewMode.value = mode
    }

    return {
        // State
        clips,
        folders,
        settings,
        selectedFolder,
        isLoading,
        searchQuery,
        viewMode,
        isRecording,
        recordingDuration,
        // Getters
        filteredClips,
        totalClips,
        favoriteClips,
        // Actions
        loadClips,
        loadFolders,
        loadSettings,
        deleteClip,
        updateClip,
        toggleFavorite,
        createFolder,
        deleteFolder,
        saveSetting,
        startRecording,
        stopRecording,
        setSelectedFolder,
        setSearchQuery,
        setViewMode
    }
})
