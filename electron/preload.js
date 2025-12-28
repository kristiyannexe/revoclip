const { contextBridge, ipcRenderer } = require('electron');

// Expose secure API to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),

    // Recording controls
    startRecording: () => ipcRenderer.invoke('recording:start'),
    stopRecording: () => ipcRenderer.invoke('recording:stop'),
    getRecordingStatus: () => ipcRenderer.invoke('recording:status'),

    // Settings
    getSetting: (key) => ipcRenderer.invoke('settings:get', key),
    setSetting: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    getAllSettings: () => ipcRenderer.invoke('settings:getAll'),

    // Database - Clips
    getClips: (folderId) => ipcRenderer.invoke('database:getClips', folderId),
    getClip: (clipId) => ipcRenderer.invoke('database:getClip', clipId),
    deleteClip: (clipId) => ipcRenderer.invoke('database:deleteClip', clipId),
    updateClip: (clipId, data) => ipcRenderer.invoke('database:updateClip', clipId, data),

    // Database - Folders
    getFolders: () => ipcRenderer.invoke('database:getFolders'),
    createFolder: (name, parentId) => ipcRenderer.invoke('database:createFolder', name, parentId),
    deleteFolder: (folderId) => ipcRenderer.invoke('database:deleteFolder', folderId),

    // Dialogs & File operations
    selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
    getPath: (name) => ipcRenderer.invoke('app:getPath', name),
    openInExplorer: (filePath) => ipcRenderer.invoke('file:openInExplorer', filePath),
    fileExists: (filePath) => ipcRenderer.invoke('file:exists', filePath),
    getFileStats: (filePath) => ipcRenderer.invoke('file:getStats', filePath),

    // System Detection
    getSystemInfo: () => ipcRenderer.invoke('system:getInfo'),
    getRecommendedSettings: () => ipcRenderer.invoke('system:getRecommendedSettings'),
    getMicrophones: () => ipcRenderer.invoke('system:getMicrophones'),
    getVideoSources: () => ipcRenderer.invoke('system:getVideoSources'),

    // Stripe Payments
    createStripeCheckout: (options) => ipcRenderer.invoke('stripe:createCheckout', options),
    getStripePublishableKey: () => ipcRenderer.invoke('stripe:getPublishableKey'),

    // Event listeners
    onRecordingStarted: (callback) => {
        ipcRenderer.on('recording-started', () => callback());
    },
    onRecordingStopped: (callback) => {
        ipcRenderer.on('recording-stopped', (event, clipPath) => callback(clipPath));
    },
    onRecordingError: (callback) => {
        ipcRenderer.on('recording-error', (event, error) => callback(error));
    },
    onNavigate: (callback) => {
        ipcRenderer.on('navigate', (event, path) => callback(path));
    },

    // Global input events (keyboard + mouse capture)
    onGlobalKeydown: (callback) => {
        ipcRenderer.on('global-keydown', (event, data) => callback(data));
    },
    onGlobalKeyup: (callback) => {
        ipcRenderer.on('global-keyup', (event, data) => callback(data));
    },
    onGlobalMousedown: (callback) => {
        ipcRenderer.on('global-mousedown', (event, data) => callback(data));
    },
    onGlobalMouseup: (callback) => {
        ipcRenderer.on('global-mouseup', (event, data) => callback(data));
    },
    onGlobalWheel: (callback) => {
        ipcRenderer.on('global-wheel', () => callback());
    },

    // Remove listeners
    removeAllListeners: (channel) => {
        ipcRenderer.removeAllListeners(channel);
    }
});

console.log('Preload script loaded - electronAPI exposed');
