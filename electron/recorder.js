const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const path = require('path');
const fs = require('fs');
const { desktopCapturer } = require('electron');

ffmpeg.setFfmpegPath(ffmpegPath);

class Recorder {
    constructor(store) {
        this.store = store;
        this.isRecording = false;
        this.startTime = null;
        this.currentProcess = null;
        this.outputPath = null;
    }

    async start() {
        if (this.isRecording) {
            throw new Error('Already recording');
        }

        const savePath = this.store.get('savePath');
        const quality = this.store.get('videoQuality', 'high');

        // Create clips directory if not exists
        const clipsDir = path.join(savePath, 'RevoClip');
        if (!fs.existsSync(clipsDir)) {
            fs.mkdirSync(clipsDir, { recursive: true });
        }

        // Generate output filename
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        this.outputPath = path.join(clipsDir, `clip_${timestamp}.mp4`);

        // Quality settings
        const qualitySettings = {
            low: { bitrate: '2000k', fps: 30 },
            medium: { bitrate: '5000k', fps: 30 },
            high: { bitrate: '8000k', fps: 60 }
        };

        const settings = qualitySettings[quality] || qualitySettings.high;

        return new Promise((resolve, reject) => {
            try {
                // Use FFmpeg to capture desktop
                this.currentProcess = ffmpeg()
                    .input('desktop')
                    .inputFormat('gdigrab')
                    .inputOptions([
                        '-framerate', settings.fps.toString(),
                        '-draw_mouse', '1'
                    ])
                    .outputOptions([
                        '-c:v', 'libx264',
                        '-preset', 'ultrafast',
                        '-tune', 'zerolatency',
                        '-b:v', settings.bitrate,
                        '-pix_fmt', 'yuv420p'
                    ])
                    .output(this.outputPath)
                    .on('start', (commandLine) => {
                        console.log('Recording started:', commandLine);
                        this.isRecording = true;
                        this.startTime = Date.now();
                        resolve();
                    })
                    .on('error', (err) => {
                        console.error('Recording error:', err);
                        this.isRecording = false;
                        reject(err);
                    })
                    .on('end', () => {
                        console.log('Recording finished');
                        this.isRecording = false;
                    });

                this.currentProcess.run();
            } catch (error) {
                reject(error);
            }
        });
    }

    async stop() {
        if (!this.isRecording || !this.currentProcess) {
            return null;
        }

        return new Promise((resolve) => {
            this.currentProcess.on('end', () => {
                this.isRecording = false;
                resolve(this.outputPath);
            });

            // Send 'q' to FFmpeg to stop gracefully
            this.currentProcess.kill('SIGINT');
        });
    }

    getDuration() {
        if (!this.startTime) return 0;
        return Math.floor((Date.now() - this.startTime) / 1000);
    }
}

module.exports = { Recorder };
