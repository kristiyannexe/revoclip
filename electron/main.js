const { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, dialog, screen, shell, nativeImage, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { exec } = require('child_process');
const Store = require('electron-store');
const { spawn } = require('child_process');

const store = new Store();
let mainWindow = null;
let tray = null;
let recordingProcess = null;
let isRecording = false;
let recordingStartTime = null;
let currentOutputPath = null;
let db = null;
let inputHook = null;
let discordRPC = null;

const isDev = process.env.NODE_ENV !== 'production' || !app.isPackaged;

// Get FFmpeg path
function getFFmpegPath() {
    try {
        const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
        return ffmpegInstaller.path;
    } catch (e) {
        // Fallback to system FFmpeg
        return 'ffmpeg';
    }
}

// Initialize Supabase Database
const SUPABASE_URL = 'https://qloxuvcanqzxkpccouxk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFsb3h1dmNhbnF6eGtwY2NvdXhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY5MjA5MzMsImV4cCI6MjA4MjQ5NjkzM30.iSCs_r5IhSLtGcFXhBp5TtZIf0uegjMwqT31a-N2mqo';

let supabase = null;

async function initDatabase() {
    try {
        const { createClient } = require('@supabase/supabase-js');

        supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

        // Test connection by checking if users table exists
        const { data, error } = await supabase.from('users').select('id').limit(1);

        if (error && error.code === '42P01') {
            // Table doesn't exist - user needs to run schema.sql
            console.log('Database tables not found. Please run schema.sql in Supabase SQL Editor.');
            console.log('Go to: https://supabase.com/dashboard → Your Project → SQL Editor');
            return false;
        }

        // Create default user if not exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('id')
            .eq('id', 1)
            .single();

        if (!existingUser) {
            await supabase.from('users').insert({
                id: 1,
                username: 'default_user',
                email: 'user@revoclip.local'
            });
        }

        db = supabase; // Keep db reference for compatibility
        console.log('Supabase connected successfully');
        return true;
    } catch (error) {
        console.error('Supabase connection error:', error.message);
        console.log('Make sure you have configured SUPABASE_URL and SUPABASE_ANON_KEY in main.js');
        return false;
    }
}

// Create main window
function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: Math.min(1400, width),
        height: Math.min(900, height),
        minWidth: 1000,
        minHeight: 700,
        frame: false,
        backgroundColor: '#0d0d0f',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        show: false
    });

    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.on('close', (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
}

// Create system tray
function createTray() {
    const iconPath = path.join(__dirname, '../public/icon.svg');

    tray = new Tray(nativeImage.createEmpty());
    tray.setToolTip('RevoClip - Game Clip Recorder');

    updateTrayMenu();

    tray.on('double-click', () => {
        mainWindow.show();
    });
}

function updateTrayMenu() {
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Open RevoClip', click: () => mainWindow.show() },
        { type: 'separator' },
        {
            label: isRecording ? '⏹ Stop Recording' : '⏺ Start Recording',
            click: () => isRecording ? stopRecording() : startRecording()
        },
        { type: 'separator' },
        {
            label: 'Settings', click: () => {
                mainWindow.show();
                mainWindow.webContents.send('navigate', '/settings');
            }
        },
        { type: 'separator' },
        { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } }
    ]);

    if (tray) tray.setContextMenu(contextMenu);
}

// Register global hotkeys
function registerHotkeys() {
    const recordHotkey = store.get('hotkey', 'F9');

    globalShortcut.unregisterAll();

    try {
        globalShortcut.register(recordHotkey, () => {
            if (isRecording) {
                stopRecording();
            } else {
                startRecording();
            }
        });
        console.log(`Hotkey ${recordHotkey} registered`);
    } catch (e) {
        console.error('Failed to register hotkey:', e);
    }
}

// Get save path for clips
function getSavePath() {
    const customPath = store.get('savePath');
    if (customPath && fs.existsSync(customPath)) {
        return customPath;
    }
    return path.join(app.getPath('videos'), 'RevoClip');
}

// Ensure directory exists
function ensureDir(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

// Get next clip number for sequential naming
function getNextClipNumber(savePath) {
    ensureDir(savePath);
    const files = fs.readdirSync(savePath);
    let maxNum = 0;

    files.forEach(file => {
        const match = file.match(/^revoclip(\d+)\.mp4$/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    });

    return maxNum + 1;
}

// Start recording
async function startRecording() {
    if (isRecording) return;

    const savePath = getSavePath();
    ensureDir(savePath);

    // Get next sequential number for filename
    const clipNumber = getNextClipNumber(savePath);
    currentOutputPath = path.join(savePath, `revoclip${clipNumber}.mp4`);

    const quality = store.get('videoQuality', 'high');
    const qualitySettings = {
        low: { bitrate: '2000k', fps: '30', size: '1280x720' },
        medium: { bitrate: '5000k', fps: '30', size: '1920x1080' },
        high: { bitrate: '8000k', fps: '60', size: '1920x1080' }
    };
    const settings = qualitySettings[quality] || qualitySettings.high;

    const ffmpegPath = getFFmpegPath();

    // Windows screen capture using gdigrab - OPTIMIZED for less lag
    const args = [
        '-f', 'gdigrab',
        '-framerate', settings.fps,
        '-thread_queue_size', '1024',  // Larger buffer to prevent frame drops
        '-probesize', '10M',           // Faster stream detection
        '-i', 'desktop',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',        // Fastest encoding
        '-tune', 'zerolatency',        // No encoding delay
        '-crf', '23',                  // Quality (18-28, lower = better)
        '-b:v', settings.bitrate,
        '-maxrate', settings.bitrate,  // Cap bitrate
        '-bufsize', '2M',              // Buffer size
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',     // Faster playback start
        '-threads', '0',               // Use all CPU cores
        '-y',
        currentOutputPath
    ];

    try {
        recordingProcess = spawn(ffmpegPath, args);
        isRecording = true;
        recordingStartTime = Date.now();

        recordingProcess.stderr.on('data', (data) => {
            // FFmpeg outputs to stderr normally
            console.log('FFmpeg:', data.toString().slice(0, 100));
        });

        recordingProcess.on('error', (err) => {
            console.error('FFmpeg error:', err);
            isRecording = false;
            mainWindow.webContents.send('recording-error', err.message);
        });

        recordingProcess.on('close', async (code) => {
            console.log('Recording stopped with code:', code);
            if (currentOutputPath && fs.existsSync(currentOutputPath)) {
                await saveClipToDatabase(currentOutputPath);
            }
        });

        mainWindow.webContents.send('recording-started');
        updateTrayMenu();
        console.log('Recording started:', currentOutputPath);
    } catch (error) {
        console.error('Failed to start recording:', error);
        isRecording = false;
        mainWindow.webContents.send('recording-error', error.message);
    }
}

// Stop recording
async function stopRecording() {
    if (!isRecording || !recordingProcess) return;

    return new Promise((resolve) => {
        recordingProcess.stdin.write('q');

        setTimeout(() => {
            if (recordingProcess && !recordingProcess.killed) {
                recordingProcess.kill('SIGINT');
            }
        }, 1000);

        isRecording = false;
        updateTrayMenu();

        mainWindow.webContents.send('recording-stopped', currentOutputPath);
        resolve(currentOutputPath);
    });
}

// Save clip to database
async function saveClipToDatabase(filePath) {
    if (!db) return null;

    try {
        const stats = fs.statSync(filePath);
        const duration = Math.floor((Date.now() - recordingStartTime) / 1000);
        // Extract clip name from file path (e.g., revoclip1 from revoclip1.mp4)
        const fileName = path.basename(filePath, '.mp4');
        const title = fileName.charAt(0).toUpperCase() + fileName.slice(1); // Revoclip1

        const [result] = await db.execute(
            `INSERT INTO clips (user_id, title, file_path, duration, file_size, created_at)
       VALUES (1, ?, ?, ?, ?, NOW())`,
            [title, filePath, duration, stats.size]
        );

        console.log('Clip saved to database:', result.insertId);
        return result.insertId;
    } catch (error) {
        console.error('Failed to save clip:', error);
        return null;
    }
}

// IPC Handlers
// Window controls
ipcMain.handle('window:minimize', () => mainWindow.minimize());
ipcMain.handle('window:maximize', () => {
    mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
});
ipcMain.handle('window:close', () => mainWindow.hide());

// Recording
ipcMain.handle('recording:start', async () => {
    await startRecording();
    return { success: true, isRecording };
});

ipcMain.handle('recording:stop', async () => {
    const path = await stopRecording();
    return { success: true, path };
});

ipcMain.handle('recording:status', () => ({
    isRecording,
    duration: isRecording ? Math.floor((Date.now() - recordingStartTime) / 1000) : 0
}));

// Settings
ipcMain.handle('settings:get', (event, key) => store.get(key));

ipcMain.handle('settings:set', (event, key, value) => {
    store.set(key, value);
    if (key === 'hotkey') registerHotkeys();
    return true;
});

ipcMain.handle('settings:getAll', () => store.store);

// Database - Clips
ipcMain.handle('database:getClips', async (event, folderId = null) => {
    if (!supabase) return [];
    try {
        let query = supabase.from('clips').select('*').eq('user_id', 1);
        if (folderId !== null) {
            query = query.eq('folder_id', folderId);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('Get clips error:', error);
        return [];
    }
});

ipcMain.handle('database:getClip', async (event, clipId) => {
    if (!supabase) return null;
    try {
        const { data, error } = await supabase
            .from('clips')
            .select('*')
            .eq('id', clipId)
            .single();
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Get clip error:', error);
        return null;
    }
});

ipcMain.handle('database:deleteClip', async (event, clipId) => {
    if (!supabase) return false;
    try {
        // Get file path first
        const { data: clip } = await supabase
            .from('clips')
            .select('file_path')
            .eq('id', clipId)
            .single();

        if (clip && clip.file_path && fs.existsSync(clip.file_path)) {
            fs.unlinkSync(clip.file_path); // Delete actual file
        }

        const { error } = await supabase.from('clips').delete().eq('id', clipId);
        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Delete clip error:', error);
        return false;
    }
});

ipcMain.handle('database:updateClip', async (event, clipId, data) => {
    if (!supabase) return false;
    try {
        const updateData = {};
        if (data.title !== undefined) updateData.title = data.title;
        if (data.folderId !== undefined) updateData.folder_id = data.folderId;
        if (data.gameName !== undefined) updateData.game_name = data.gameName;
        if (data.isFavorite !== undefined) updateData.is_favorite = data.isFavorite;

        if (Object.keys(updateData).length === 0) return false;

        const { error } = await supabase
            .from('clips')
            .update(updateData)
            .eq('id', clipId);

        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Update clip error:', error);
        return false;
    }
});

// Database - Folders
ipcMain.handle('database:getFolders', async () => {
    if (!supabase) return [];
    try {
        const { data, error } = await supabase
            .from('folders')
            .select('*')
            .eq('user_id', 1)
            .order('name');
        if (error) throw error;
        return data || [];
    } catch (error) {
        console.error('Get folders error:', error);
        return [];
    }
});

ipcMain.handle('database:createFolder', async (event, name, parentId = null) => {
    if (!supabase) return null;
    try {
        const { data, error } = await supabase
            .from('folders')
            .insert({ user_id: 1, name, parent_id: parentId })
            .select('id')
            .single();

        if (error) throw error;
        return data?.id;
    } catch (error) {
        console.error('Create folder error:', error);
        return null;
    }
});

ipcMain.handle('database:deleteFolder', async (event, folderId) => {
    if (!supabase) return false;
    try {
        // Remove folder reference from clips
        await supabase
            .from('clips')
            .update({ folder_id: null })
            .eq('folder_id', folderId);

        // Delete folder
        const { error } = await supabase.from('folders').delete().eq('id', folderId);
        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Delete folder error:', error);
        return false;
    }
});

// File operations
ipcMain.handle('dialog:selectFolder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
    return result.filePaths[0] || null;
});

ipcMain.handle('app:getPath', (event, name) => app.getPath(name));

ipcMain.handle('file:openInExplorer', (event, filePath) => {
    shell.showItemInFolder(filePath);
});

ipcMain.handle('file:exists', (event, filePath) => fs.existsSync(filePath));

ipcMain.handle('file:getStats', (event, filePath) => {
    if (!fs.existsSync(filePath)) return null;
    const stats = fs.statSync(filePath);
    return { size: stats.size, created: stats.birthtime, modified: stats.mtime };
});

// System Info Detection
ipcMain.handle('system:getInfo', async () => {
    const cpus = os.cpus();
    const totalMemoryGB = Math.round(os.totalmem() / (1024 * 1024 * 1024));
    const freeMemoryGB = Math.round(os.freemem() / (1024 * 1024 * 1024));
    const primaryDisplay = screen.getPrimaryDisplay();

    // Get GPU info (Windows)
    let gpuInfo = 'Unknown';
    try {
        gpuInfo = await new Promise((resolve) => {
            exec('wmic path win32_VideoController get name', (error, stdout) => {
                if (error) {
                    resolve('Unknown');
                } else {
                    const lines = stdout.split('\n').filter(l => l.trim() && l.trim() !== 'Name');
                    resolve(lines[0]?.trim() || 'Unknown');
                }
            });
        });
    } catch (e) {
        gpuInfo = 'Unknown';
    }

    return {
        cpu: {
            model: cpus[0]?.model || 'Unknown',
            cores: cpus.length,
            speed: cpus[0]?.speed || 0
        },
        memory: {
            total: totalMemoryGB,
            free: freeMemoryGB,
            used: totalMemoryGB - freeMemoryGB
        },
        gpu: gpuInfo,
        display: {
            width: primaryDisplay.size.width,
            height: primaryDisplay.size.height,
            refreshRate: primaryDisplay.displayFrequency || 60
        },
        platform: os.platform(),
        arch: os.arch()
    };
});

// Get recommended settings based on system specs
ipcMain.handle('system:getRecommendedSettings', async () => {
    const cpus = os.cpus();
    const totalMemoryGB = Math.round(os.totalmem() / (1024 * 1024 * 1024));
    const coreCount = cpus.length;
    const primaryDisplay = screen.getPrimaryDisplay();
    const displayWidth = primaryDisplay.size.width;
    const displayHeight = primaryDisplay.size.height;
    const refreshRate = primaryDisplay.displayFrequency || 60;

    // Determine quality based on specs
    let quality = 'medium';
    let fps = 30;
    let resolution = '1080p';
    let bitrate = '5000k';

    // High-end system: 8+ cores, 16+ GB RAM
    if (coreCount >= 8 && totalMemoryGB >= 16) {
        quality = 'high';
        fps = refreshRate >= 120 ? 120 : 60;
        resolution = displayHeight >= 1440 ? '1440p' : '1080p';
        bitrate = '12000k';
    }
    // Mid-range: 4-7 cores, 8-15 GB RAM
    else if (coreCount >= 4 && totalMemoryGB >= 8) {
        quality = 'medium';
        fps = 60;
        resolution = '1080p';
        bitrate = '8000k';
    }
    // Low-end: less than 4 cores or 8 GB RAM
    else {
        quality = 'low';
        fps = 30;
        resolution = '720p';
        bitrate = '4000k';
    }

    return {
        videoQuality: quality,
        fps,
        resolution,
        bitrate,
        hardwareAccel: coreCount >= 4,
        clipDuration: totalMemoryGB >= 16 ? 60 : 30,
        systemTier: coreCount >= 8 && totalMemoryGB >= 16 ? 'high' : (coreCount >= 4 && totalMemoryGB >= 8 ? 'medium' : 'low')
    };
});

// Get available audio devices (microphones)
ipcMain.handle('system:getMicrophones', async () => {
    try {
        // Use FFmpeg to list audio devices on Windows
        return new Promise((resolve) => {
            const ffmpegPath = getFFmpegPath();
            exec(`"${ffmpegPath}" -list_devices true -f dshow -i dummy 2>&1`, (error, stdout, stderr) => {
                const output = stderr || stdout;
                const audioDevices = [];
                const lines = output.split('\n');
                let isAudioSection = false;

                for (const line of lines) {
                    if (line.includes('DirectShow audio devices')) {
                        isAudioSection = true;
                        continue;
                    }
                    if (isAudioSection && line.includes(']  "')) {
                        const match = line.match(/\]  "(.+?)"/);
                        if (match) {
                            audioDevices.push({
                                id: match[1],
                                name: match[1],
                                type: 'audio'
                            });
                        }
                    }
                }

                resolve(audioDevices);
            });
        });
    } catch (e) {
        console.error('Error getting microphones:', e);
        return [];
    }
});

// Get available video sources
ipcMain.handle('system:getVideoSources', async () => {
    try {
        const sources = await desktopCapturer.getSources({
            types: ['screen', 'window'],
            thumbnailSize: { width: 150, height: 100 }
        });
        return sources.map(s => ({
            id: s.id,
            name: s.name,
            type: s.id.includes('screen') ? 'screen' : 'window',
            thumbnail: s.thumbnail.toDataURL()
        }));
    } catch (e) {
        console.error('Error getting video sources:', e);
        return [];
    }
});



ipcMain.handle('stripe:createCheckout', async (event, { plan, isYearly, email }) => {
    try {
        // Use direct Stripe payment link
        const paymentLink = 'https://buy.stripe.com/fZu8wH258fgU9fX4pj5gc01';

        // Open payment link in browser
        shell.openExternal(paymentLink);

        return { success: true, url: paymentLink };
    } catch (error) {
        console.error('Stripe error:', error);
        return { error: error.message };
    }
});



// App events
app.whenReady().then(async () => {
    await initDatabase();

    createWindow();
    createTray();
    registerHotkeys();
    initGlobalInputCapture();
    initDiscordRPC();
    initAutoUpdater();

    // Set default settings
    if (!store.has('clipDuration')) store.set('clipDuration', 30);
    if (!store.has('videoQuality')) store.set('videoQuality', 'high');
    if (!store.has('hotkey')) store.set('hotkey', 'F9');
    if (!store.has('savePath')) store.set('savePath', path.join(app.getPath('videos'), 'RevoClip'));
    if (!store.has('minimizeToTray')) store.set('minimizeToTray', true);
    if (!store.has('showOverlay')) store.set('showOverlay', true);
    if (!store.has('showKeyboard')) store.set('showKeyboard', true);
    if (!store.has('keyboardPosition')) store.set('keyboardPosition', 'bottom-left');
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    stopGlobalInputCapture();
    stopDiscordRPC();
    if (db) db.end();
    if (recordingProcess && !recordingProcess.killed) {
        recordingProcess.kill();
    }
});

app.on('before-quit', () => {
    app.isQuitting = true;
});

// Discord Rich Presence
const DISCORD_CLIENT_ID = '1234567890123456789'; // Replace with your Discord App ID
let discordStartTime = null;

function initDiscordRPC() {
    try {
        const RPC = require('discord-rpc');
        discordRPC = new RPC.Client({ transport: 'ipc' });

        discordRPC.on('ready', () => {
            console.log('Discord RPC connected!');
            discordStartTime = Date.now();
            updateDiscordPresence();
        });

        discordRPC.on('disconnected', () => {
            console.log('Discord RPC disconnected');
            discordRPC = null;
        });

        discordRPC.login({ clientId: DISCORD_CLIENT_ID }).catch(err => {
            console.log('Discord RPC failed to connect:', err.message);
            discordRPC = null;
        });
    } catch (error) {
        console.log('Discord RPC not available:', error.message);
    }
}

function updateDiscordPresence(state = 'Browsing clips', details = 'RevoClip') {
    if (!discordRPC) return;

    try {
        discordRPC.setActivity({
            details: details,
            state: isRecording ? '🔴 Recording...' : state,
            startTimestamp: discordStartTime,
            largeImageKey: 'revoclip_logo',
            largeImageText: 'RevoClip - Game Clip Recorder',
            smallImageKey: isRecording ? 'recording' : 'idle',
            smallImageText: isRecording ? 'Recording' : 'Idle',
            buttons: [
                { label: 'Get RevoClip', url: 'https://revoclip.app' }
            ]
        });
    } catch (error) {
        console.log('Failed to update Discord presence:', error.message);
    }
}

function stopDiscordRPC() {
    if (discordRPC) {
        discordRPC.destroy();
        discordRPC = null;
    }
}

// Auto Update
function initAutoUpdater() {
    if (isDev) {
        console.log('Auto-updater disabled in development');
        return;
    }

    try {
        const { autoUpdater } = require('electron-updater');

        autoUpdater.autoDownload = true;
        autoUpdater.autoInstallOnAppQuit = true;

        autoUpdater.on('checking-for-update', () => {
            console.log('Checking for updates...');
        });

        autoUpdater.on('update-available', (info) => {
            console.log('Update available:', info.version);
            if (mainWindow) {
                mainWindow.webContents.send('update-available', info);
            }
        });

        autoUpdater.on('update-not-available', () => {
            console.log('No updates available');
        });

        autoUpdater.on('download-progress', (progress) => {
            console.log(`Download progress: ${Math.round(progress.percent)}%`);
            if (mainWindow) {
                mainWindow.webContents.send('update-progress', progress);
            }
        });

        autoUpdater.on('update-downloaded', (info) => {
            console.log('Update downloaded:', info.version);
            if (mainWindow) {
                mainWindow.webContents.send('update-downloaded', info);
            }
            // Prompt user to restart
            dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: 'Update Ready',
                message: `Version ${info.version} is ready to install.`,
                detail: 'The update will be installed when you restart the app.',
                buttons: ['Restart Now', 'Later']
            }).then(result => {
                if (result.response === 0) {
                    autoUpdater.quitAndInstall();
                }
            });
        });

        autoUpdater.on('error', (error) => {
            console.error('Auto-updater error:', error);
        });

        // Check for updates every hour
        autoUpdater.checkForUpdates();
        setInterval(() => {
            autoUpdater.checkForUpdates();
        }, 60 * 60 * 1000);

    } catch (error) {
        console.log('Auto-updater not available:', error.message);
    }
}

// IPC for update controls
ipcMain.handle('app:checkForUpdates', async () => {
    if (isDev) return { available: false };
    try {
        const { autoUpdater } = require('electron-updater');
        const result = await autoUpdater.checkForUpdates();
        return { available: !!result };
    } catch (e) {
        return { available: false };
    }
});

ipcMain.handle('app:getVersion', () => {
    return app.getVersion();
});

// Global Input Capture for Keyboard + Mouse overlay
function initGlobalInputCapture() {
    try {
        const { uIOhook, UiohookKey } = require('uiohook-napi');
        inputHook = uIOhook;

        // Key code to name mapping
        const keyCodeToName = {
            [UiohookKey.Escape]: 'Esc',
            [UiohookKey.Tab]: 'Tab',
            [UiohookKey.CapsLock]: 'Caps',
            [UiohookKey.Shift]: '⇧',
            [UiohookKey.ShiftRight]: '⇧',
            [UiohookKey.Ctrl]: 'Ctrl',
            [UiohookKey.CtrlRight]: 'Ctrl',
            [UiohookKey.Alt]: 'Alt',
            [UiohookKey.AltRight]: 'Alt',
            [UiohookKey.Space]: 'Space',
            [UiohookKey.Enter]: '↵',
            [UiohookKey.Backspace]: '⌫',
            [UiohookKey.Delete]: 'Del',
            [UiohookKey.ArrowUp]: '↑',
            [UiohookKey.ArrowDown]: '↓',
            [UiohookKey.ArrowLeft]: '←',
            [UiohookKey.ArrowRight]: '→',
            [UiohookKey.F1]: 'F1', [UiohookKey.F2]: 'F2', [UiohookKey.F3]: 'F3',
            [UiohookKey.F4]: 'F4', [UiohookKey.F5]: 'F5', [UiohookKey.F6]: 'F6',
            [UiohookKey.F7]: 'F7', [UiohookKey.F8]: 'F8', [UiohookKey.F9]: 'F9',
            [UiohookKey.F10]: 'F10', [UiohookKey.F11]: 'F11', [UiohookKey.F12]: 'F12',
            [UiohookKey.Num0]: '0', [UiohookKey.Num1]: '1', [UiohookKey.Num2]: '2',
            [UiohookKey.Num3]: '3', [UiohookKey.Num4]: '4', [UiohookKey.Num5]: '5',
            [UiohookKey.Num6]: '6', [UiohookKey.Num7]: '7', [UiohookKey.Num8]: '8',
            [UiohookKey.Num9]: '9',
        };

        // A-Z keys
        for (let i = 0; i < 26; i++) {
            const letter = String.fromCharCode(65 + i); // A-Z
            keyCodeToName[UiohookKey[letter]] = letter;
        }

        uIOhook.on('keydown', (e) => {
            if (!isRecording || !mainWindow) return;
            const keyName = keyCodeToName[e.keycode] || `Key${e.keycode}`;
            const isModifier = [UiohookKey.Shift, UiohookKey.ShiftRight, UiohookKey.Ctrl, UiohookKey.CtrlRight, UiohookKey.Alt, UiohookKey.AltRight].includes(e.keycode);
            mainWindow.webContents.send('global-keydown', { key: keyName, isModifier });
        });

        uIOhook.on('keyup', (e) => {
            if (!isRecording || !mainWindow) return;
            const keyName = keyCodeToName[e.keycode] || `Key${e.keycode}`;
            const isModifier = [UiohookKey.Shift, UiohookKey.ShiftRight, UiohookKey.Ctrl, UiohookKey.CtrlRight, UiohookKey.Alt, UiohookKey.AltRight].includes(e.keycode);
            if (isModifier) {
                mainWindow.webContents.send('global-keyup', { key: keyName });
            }
        });

        uIOhook.on('mousedown', (e) => {
            if (!isRecording || !mainWindow) return;
            mainWindow.webContents.send('global-mousedown', { button: e.button });
        });

        uIOhook.on('mouseup', (e) => {
            if (!isRecording || !mainWindow) return;
            mainWindow.webContents.send('global-mouseup', { button: e.button });
        });

        uIOhook.on('wheel', (e) => {
            if (!isRecording || !mainWindow) return;
            mainWindow.webContents.send('global-wheel');
        });

        uIOhook.start();
        console.log('Global input capture initialized');
    } catch (error) {
        console.error('Failed to initialize global input capture:', error.message);
        console.log('Install uiohook-napi with: npm install uiohook-napi');
    }
}

function stopGlobalInputCapture() {
    if (inputHook) {
        try {
            inputHook.stop();
            console.log('Global input capture stopped');
        } catch (e) {
            console.error('Error stopping input hook:', e);
        }
    }
}
