// 音效管理系统
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.muted = false;
        this.volume = 0.5;
        this.masterVolume = 0.5;
        this.initialized = false;
    }

    // 初始化音频系统
    async init() {
        try {
            // 创建音频上下文
            window.AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();

            // 恢复音频上下文（如果被暂停）
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            this.initialized = true;
            this.generateSounds();
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            this.initialized = false;
        }
    }

    // 生成程序化音效
    generateSounds() {
        if (!this.initialized) return;

        // 移动音效
        this.sounds.move = this.createTone(200, 0.05, 'sine');

        // 旋转音效
        this.sounds.rotate = this.createTone(300, 0.1, 'square');

        // 放置音效
        this.sounds.place = this.createTone(150, 0.15, 'sawtooth');

        // 消除行音效
        this.sounds.clear = this.createSweep(800, 200, 0.3);

        // 快速下落音效
        this.sounds.drop = this.createNoise(0.2);

        // 游戏结束音效
        this.sounds.gameOver = this.createGameOver();

        // 等级提升音效
        this.sounds.levelUp = this.createLevelUp();

        // 背景音乐
        this.sounds.bgm = this.createBackgroundMusic();
    }

    // 创建单音音效
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.initialized || this.muted) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

            // 设置音量包络
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * this.masterVolume, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

            // 连接节点
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // 播放音效
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }

    // 创建扫频音效
    createSweep(startFreq, endFreq, duration) {
        return () => {
            if (!this.initialized || this.muted) return;

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(endFreq, this.audioContext.currentTime + duration);

            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * this.masterVolume, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }

    // 创建噪音音效
    createNoise(duration) {
        return () => {
            if (!this.initialized || this.muted) return;

            const bufferSize = this.audioContext.sampleRate * duration;
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const output = buffer.getChannelData(0);

            // 生成白噪音
            for (let i = 0; i < bufferSize; i++) {
                output[i] = (Math.random() * 2 - 1) * 0.1;
            }

            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();

            source.buffer = buffer;

            gainNode.gain.setValueAtTime(this.volume * this.masterVolume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            source.start(this.audioContext.currentTime);
            source.stop(this.audioContext.currentTime + duration);
        };
    }

    // 创建游戏结束音效
    createGameOver() {
        return () => {
            if (!this.initialized || this.muted) return;

            const notes = [440, 415, 392, 370, 349, 330]; // 下降音阶
            const noteDuration = 0.15;

            notes.forEach((frequency, index) => {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();

                    oscillator.type = 'square';
                    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

                    gainNode.gain.setValueAtTime(this.volume * this.masterVolume * 0.3, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + noteDuration);

                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);

                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + noteDuration);
                }, index * noteDuration * 1000);
            });
        };
    }

    // 创建等级提升音效
    createLevelUp() {
        return () => {
            if (!this.initialized || this.muted) return;

            const notes = [523, 659, 784]; // C, E, G
            const noteDuration = 0.1;

            notes.forEach((frequency, index) => {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();

                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

                    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
                    gainNode.gain.linearRampToValueAtTime(this.volume * this.masterVolume, this.audioContext.currentTime + 0.01);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + noteDuration);

                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);

                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + noteDuration);
                }, index * noteDuration * 500);
            });
        };
    }

    // 创建背景音乐
    createBackgroundMusic() {
        const playMusic = () => {
            if (!this.initialized || this.muted) return;

            const notes = [
                { freq: 261.63, duration: 0.5 }, // C
                { freq: 293.66, duration: 0.5 }, // D
                { freq: 329.63, duration: 0.5 }, // E
                { freq: 349.23, duration: 0.5 }, // F
                { freq: 392.00, duration: 1 },   // G
                { freq: 349.23, duration: 0.5 }, // F
                { freq: 329.63, duration: 0.5 }, // E
                { freq: 293.66, duration: 1 }    // D
            ];

            let currentTime = this.audioContext.currentTime;

            notes.forEach(note => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(note.freq, currentTime);

                gainNode.gain.setValueAtTime(0, currentTime);
                gainNode.gain.linearRampToValueAtTime(this.volume * this.masterVolume * 0.1, currentTime + 0.05);
                gainNode.gain.linearRampToValueAtTime(0, currentTime + note.duration);

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.start(currentTime);
                oscillator.stop(currentTime + note.duration);

                currentTime += note.duration;
            });

            // 循环播放
            setTimeout(() => {
                if (!this.muted && this.initialized) {
                    playMusic();
                }
            }, currentTime * 1000);
        };

        return playMusic;
    }

    // 播放音效
    play(soundName) {
        if (this.sounds[soundName]) {
            try {
                this.sounds[soundName]();
            } catch (error) {
                console.warn(`Error playing sound ${soundName}:`, error);
            }
        }
    }

    // 播放移动音效
    playMove() {
        this.play('move');
    }

    // 播放旋转音效
    playRotate() {
        this.play('rotate');
    }

    // 播放放置音效
    playPlace() {
        this.play('place');
    }

    // 播放消除行音效
    playClear(lines = 1) {
        if (lines > 1) {
            // 播放更强烈的音效
            this.play('clear');
            // 可以添加额外的音效层
            setTimeout(() => this.play('clear'), 100);
        } else {
            this.play('clear');
        }
    }

    // 播放快速下落音效
    playDrop() {
        this.play('drop');
    }

    // 播放游戏结束音效
    playGameOver() {
        this.play('gameOver');
    }

    // 播放等级提升音效
    playLevelUp() {
        this.play('levelUp');
    }

    // 播放背景音乐
    playBackgroundMusic() {
        this.play('bgm');
    }

    // 停止背景音乐
    stopBackgroundMusic() {
        // 由于是程序化生成，这个方法可以用来标记停止状态
        this.bgmStopped = true;
    }

    // 设置静音
    setMuted(muted) {
        this.muted = muted;
    }

    // 设置音量
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    // 设置主音量
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
    }

    // 切换静音
    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    // 获取音频状态
    getAudioStatus() {
        return {
            initialized: this.initialized,
            muted: this.muted,
            volume: this.volume,
            masterVolume: this.masterVolume
        };
    }

    // 处理用户交互以初始化音频
    async handleUserInteraction() {
        if (!this.initialized) {
            await this.init();
        }
    }
}

// 创建全局音频管理器实例
const audioManager = new AudioManager();

// 在用户第一次交互时初始化音频
document.addEventListener('click', () => {
    audioManager.handleUserInteraction();
}, { once: true });

document.addEventListener('touchstart', () => {
    audioManager.handleUserInteraction();
}, { once: true });