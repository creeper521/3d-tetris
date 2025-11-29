// 主程序入口
class TetrisApp {
    constructor() {
        this.game = null;
        this.controller = null;
        this.mobileControls = null;
        this.animationId = null;
        this.lastTime = 0;

        this.init();
    }

    // 初始化应用
    init() {
        this.setupThreeJS();
        this.createGame();
        this.setupUI();
        this.addMobileControls();
        this.showStartScreen();
    }

    // 设置Three.js
    setupThreeJS() {
        // 检查WebGL支持
        if (!this.checkWebGLSupport()) {
            this.showErrorMessage('您的浏览器不支持WebGL，无法运行3D俄罗斯方块。');
            return;
        }
    }

    // 检查WebGL支持
    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext &&
                     (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch(e) {
            return false;
        }
    }

    // 创建游戏实例
    createGame() {
        this.game = new TetrisGame();
        this.controller = new GameController(this.game);
        this.mobileControls = new MobileControls(this.game);
    }

    // 设置UI
    setupUI() {
        // 添加暂停界面
        const pauseHTML = `
            <div id="pauseOverlay" class="game-overlay hidden">
                <div class="overlay-content">
                    <h2>游戏暂停</h2>
                    <p>按 P 键继续游戏</p>
                    <button class="btn" onclick="game.controller.togglePause()">继续游戏</button>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', pauseHTML);

        // 添加虚拟控制按钮 (移动端)
        if (this.isMobileDevice()) {
            const virtualControls = this.mobileControls.createVirtualButtons();
            document.getElementById('gameContainer').insertAdjacentHTML('beforeend', virtualControls);
            this.mobileControls.setupVirtualButtons();
        }

        // 添加控制帮助界面
        const controlsHelp = this.controller.createControlsHelp();
        document.getElementById('controls').insertAdjacentHTML('beforeend', controlsHelp);

        // 设置按键提示
        this.setupKeyHints();
    }

    // 检测移动设备
    isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (window.innerWidth <= 768);
    }

    // 添加移动端控制
    addMobileControls() {
        // 添加触摸反馈
        this.addTouchFeedback();

        // 添加屏幕方向检测
        this.setupOrientationHandler();
    }

    // 添加触摸反馈
    addTouchFeedback() {
        const buttons = document.querySelectorAll('.virtual-btn');
        buttons.forEach(button => {
            button.addEventListener('touchstart', () => {
                button.style.transform = 'scale(0.95)';
                button.style.backgroundColor = 'rgba(255,255,255,0.4)';
            });

            button.addEventListener('touchend', () => {
                button.style.transform = 'scale(1)';
                button.style.backgroundColor = 'rgba(255,255,255,0.2)';
            });
        });
    }

    // 设置屏幕方向处理
    setupOrientationHandler() {
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.game.onWindowResize();
            }, 100);
        });

        // 提示用户横屏游戏
        if (this.isMobileDevice() && window.innerHeight > window.innerWidth) {
            this.showOrientationWarning();
        }
    }

    // 设置按键提示
    setupKeyHints() {
        document.addEventListener('keydown', (event) => {
            // 添加按键视觉反馈
            const keyElement = document.querySelector(`[data-key="${event.key.toLowerCase()}"]`);
            if (keyElement) {
                keyElement.classList.add('active');
                setTimeout(() => keyElement.classList.remove('active'), 100);
            }
        });
    }

    // 显示开始界面
    showStartScreen() {
        document.getElementById('startScreen').style.display = 'block';
    }

    // 显示错误信息
    showErrorMessage(message) {
        const errorHTML = `
            <div id="errorMessage" class="error-message">
                <div class="error-content">
                    <h2>错误</h2>
                    <p>${message}</p>
                    <button class="btn" onclick="location.reload()">刷新页面</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', errorHTML);
    }

    // 显示方向提示
    showOrientationWarning() {
        const warningHTML = `
            <div id="orientationWarning" class="orientation-warning">
                <div class="warning-content">
                    <h2>请横屏游戏</h2>
                    <p>为了获得更好的游戏体验，请将设备横放。</p>
                    <button class="btn" onclick="this.parentElement.parentElement.style.display='none'">知道了</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', warningHTML);
    }

    // 开始游戏
    start() {
        document.getElementById('startScreen').style.display = 'none';
        this.game.reset();
        this.startGameLoop();
    }

    // 游戏主循环
    startGameLoop() {
        const gameLoop = (currentTime) => {
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;

            // 更新游戏逻辑
            this.game.update(deltaTime);

            // 渲染场景
            this.game.render();

            // 继续循环
            this.animationId = requestAnimationFrame(gameLoop);
        };

        this.lastTime = performance.now();
        gameLoop(this.lastTime);
    }

    // 暂停游戏循环
    pauseGameLoop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    // 恢复游戏循环
    resumeGameLoop() {
        if (!this.animationId) {
            this.startGameLoop();
        }
    }

    // 重新开始游戏
    restart() {
        this.pauseGameLoop();
        this.game.reset();
        this.startGameLoop();
    }

    // 清理资源
    dispose() {
        this.pauseGameLoop();

        // 清理Three.js资源
        if (this.game && this.game.scene) {
            // 清理场景中的所有对象
            while(this.game.scene.children.length > 0) {
                this.game.scene.remove(this.game.scene.children[0]);
            }

            // 清理几何体和材质
            this.game.scene.traverse((object) => {
                if (object.geometry) {
                    object.geometry.dispose();
                }
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
        }

        // 清理渲染器
        if (this.game && this.game.renderer) {
            this.game.renderer.dispose();
        }
    }
}

// 全局游戏实例
let tetrisApp = null;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    tetrisApp = new TetrisApp();
});

// 页面卸载时清理资源
window.addEventListener('beforeunload', () => {
    if (tetrisApp) {
        tetrisApp.dispose();
    }
});

// 防止页面刷新时游戏继续运行
window.addEventListener('blur', () => {
    if (tetrisApp && tetrisApp.game && !tetrisApp.game.gameOver) {
        tetrisApp.game.togglePause();
    }
});

// 全局游戏控制函数 (供HTML调用)
function startGame() {
    if (tetrisApp) {
        tetrisApp.start();
    }
}

function restartGame() {
    if (tetrisApp) {
        tetrisApp.restart();
    }
}

function togglePause() {
    if (tetrisApp && tetrisApp.controller) {
        tetrisApp.controller.togglePause();
    }
}

// 性能监控
class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fpsHistory = [];
        this.maxHistoryLength = 60;
    }

    update() {
        this.frameCount++;
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastTime;

        if (deltaTime >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / deltaTime);
            this.fpsHistory.push(this.fps);

            if (this.fpsHistory.length > this.maxHistoryLength) {
                this.fpsHistory.shift();
            }

            this.frameCount = 0;
            this.lastTime = currentTime;

            this.updateDisplay();
        }
    }

    updateDisplay() {
        const fpsDisplay = document.getElementById('fpsDisplay');
        if (fpsDisplay) {
            fpsDisplay.textContent = `FPS: ${this.fps}`;

            // 根据FPS设置颜色
            if (this.fps >= 60) {
                fpsDisplay.style.color = '#00ff00';
            } else if (this.fps >= 30) {
                fpsDisplay.style.color = '#ffff00';
            } else {
                fpsDisplay.style.color = '#ff0000';
            }
        }
    }

    getAverageFPS() {
        if (this.fpsHistory.length === 0) return 0;
        return Math.round(this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length);
    }
}

// 创建性能监控实例
const performanceMonitor = new PerformanceMonitor();

// 在游戏循环中添加性能监控
const originalRender = TetrisGame.prototype.render;
TetrisGame.prototype.render = function() {
    originalRender.call(this);
    performanceMonitor.update();
};