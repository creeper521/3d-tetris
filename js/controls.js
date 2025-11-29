// 游戏控制系统
class GameController {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.cameraController = null;
        this.setupKeyboardControls();
        this.setupMouseControls();
    }

    // 设置键盘控制
    setupKeyboardControls() {
        document.addEventListener('keydown', (event) => {
            this.keys[event.key] = true;

            // 防止页面滚动
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
                event.preventDefault();
            }

            this.handleKeyDown(event.key);
        });

        document.addEventListener('keyup', (event) => {
            this.keys[event.key] = false;
        });
    }

    // 设置鼠标控制
    setupMouseControls() {
        let isMouseDown = false;
        let mouseX = 0;
        let mouseY = 0;

        const canvas = document.getElementById('gameCanvas');

        canvas.addEventListener('mousedown', (event) => {
            isMouseDown = true;
            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        canvas.addEventListener('mousemove', (event) => {
            if (!isMouseDown) return;

            const deltaX = event.clientX - mouseX;
            const deltaY = event.clientY - mouseY;

            // 旋转相机
            this.rotateCamera(deltaX, deltaY);

            mouseX = event.clientX;
            mouseY = event.clientY;
        });

        canvas.addEventListener('mouseup', () => {
            isMouseDown = false;
        });

        canvas.addEventListener('wheel', (event) => {
            event.preventDefault();
            this.zoomCamera(event.deltaY);
        });

        // 触摸支持
        canvas.addEventListener('touchstart', (event) => {
            if (event.touches.length === 1) {
                isMouseDown = true;
                mouseX = event.touches[0].clientX;
                mouseY = event.touches[0].clientY;
            }
        });

        canvas.addEventListener('touchmove', (event) => {
            if (!isMouseDown || event.touches.length !== 1) return;

            const deltaX = event.touches[0].clientX - mouseX;
            const deltaY = event.touches[0].clientY - mouseY;

            this.rotateCamera(deltaX, deltaY);

            mouseX = event.touches[0].clientX;
            mouseY = event.touches[0].clientY;
        });

        canvas.addEventListener('touchend', () => {
            isMouseDown = false;
        });
    }

    // 处理键盘按下事件
    handleKeyDown(key) {
        if (this.game.gameOver) {
            switch (key) {
                case 'r':
                case 'R':
                    this.restartGame();
                    break;
            }
            return;
        }

        switch (key) {
            // 方向键控制
            case 'ArrowLeft':
                if (this.movePiece(-1, 0, 0)) {
                    audioManager.playMove();
                }
                break;
            case 'ArrowRight':
                if (this.movePiece(1, 0, 0)) {
                    audioManager.playMove();
                }
                break;
            case 'ArrowDown':
                if (this.movePiece(0, 1, 0)) {
                    audioManager.playMove();
                }
                break;
            case 'ArrowUp':
                if (this.rotatePiece('Y', 1)) {
                    audioManager.playRotate();
                }
                break;

            // WASD 控制深度方向移动
            case 'w':
            case 'W':
                if (this.movePiece(0, 0, -1)) {
                    audioManager.playMove();
                }
                break;
            case 's':
            case 'S':
                if (this.movePiece(0, 0, 1)) {
                    audioManager.playMove();
                }
                break;
            case 'a':
            case 'A':
                if (this.movePiece(-1, 0, 0)) {
                    audioManager.playMove();
                }
                break;
            case 'd':
            case 'D':
                if (this.movePiece(1, 0, 0)) {
                    audioManager.playMove();
                }
                break;

            // Q/E 控制旋转
            case 'q':
            case 'Q':
                if (this.rotatePiece('Z', -1)) {
                    audioManager.playRotate();
                }
                break;
            case 'e':
            case 'E':
                if (this.rotatePiece('Z', 1)) {
                    audioManager.playRotate();
                }
                break;

            // 空格键快速下落
            case ' ':
                audioManager.playDrop();
                this.hardDrop();
                break;

            // 游戏控制
            case 'p':
            case 'P':
                this.togglePause();
                break;
            case 'r':
            case 'R':
                this.restartGame();
                break;

            // 音频控制
            case 'm':
            case 'M':
                audioManager.toggleMute();
                break;

            // 相机控制
            case 'z':
            case 'Z':
                this.resetCamera();
                break;

            // 视角切换
            case '1':
                this.setCameraView('front');
                break;
            case '2':
                this.setCameraView('side');
                break;
            case '3':
                this.setCameraView('top');
                break;
            case '4':
                this.setCameraView('perspective');
                break;
        }
    }

    // 移动方块
    movePiece(dx, dy, dz) {
        if (!this.game.currentPiece) return;

        this.game.movePiece(dx, dy, dz);
    }

    // 旋转方块
    rotatePiece(axis, direction) {
        if (!this.game.currentPiece) return;

        this.game.rotatePiece(axis, direction);
    }

    // 快速下落
    hardDrop() {
        if (!this.game.currentPiece) return;

        this.game.hardDrop();
        // 立即检查是否需要固定方块
        if (!this.game.movePiece(0, 1, 0)) {
            this.game.lockPiece();
        }
    }

    // 暂停/继续游戏
    togglePause() {
        this.game.togglePause();

        const pauseOverlay = document.getElementById('pauseOverlay');
        if (pauseOverlay) {
            pauseOverlay.style.display = this.game.paused ? 'block' : 'none';
        }
    }

    // 重新开始游戏
    restartGame() {
        this.game.reset();
    }

    // 旋转相机
    rotateCamera(deltaX, deltaY) {
        const camera = this.game.camera;
        const rotationSpeed = 0.005;

        // 计算相机旋转
        const spherical = new THREE.Spherical();
        spherical.setFromVector3(camera.position);

        spherical.theta -= deltaX * rotationSpeed;
        spherical.phi += deltaY * rotationSpeed;

        // 限制垂直旋转角度
        spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));

        // 更新相机位置
        const radius = spherical.radius;
        camera.position.setFromSpherical(spherical);

        // 始终看向游戏中心
        const lookAtPoint = new THREE.Vector3(
            this.game.gridWidth / 2 - 0.5,
            this.game.gridHeight / 2 - 0.5,
            this.game.gridDepth / 2 - 0.5
        );
        camera.lookAt(lookAtPoint);
    }

    // 缩放相机
    zoomCamera(deltaY) {
        const camera = this.game.camera;
        const zoomSpeed = 0.1;
        const minDistance = 10;
        const maxDistance = 50;

        const lookAtPoint = new THREE.Vector3(
            this.game.gridWidth / 2 - 0.5,
            this.game.gridHeight / 2 - 0.5,
            this.game.gridDepth / 2 - 0.5
        );

        const currentDistance = camera.position.distanceTo(lookAtPoint);
        let newDistance = currentDistance + deltaY * zoomSpeed;

        // 限制缩放范围
        newDistance = Math.max(minDistance, Math.min(maxDistance, newDistance));

        // 计算新位置
        const direction = camera.position.clone().sub(lookAtPoint).normalize();
        camera.position.copy(lookAtPoint).add(direction.multiplyScalar(newDistance));
    }

    // 重置相机位置
    resetCamera() {
        this.game.camera.position.set(15, 25, 20);
        const lookAtPoint = new THREE.Vector3(
            this.game.gridWidth / 2 - 0.5,
            this.game.gridHeight / 2 - 0.5,
            this.game.gridDepth / 2 - 0.5
        );
        this.game.camera.lookAt(lookAtPoint);
    }

    // 设置相机视角
    setCameraView(viewType) {
        const camera = this.game.camera;
        const centerX = this.game.gridWidth / 2 - 0.5;
        const centerY = this.game.gridHeight / 2 - 0.5;
        const centerZ = this.game.gridDepth / 2 - 0.5;

        switch (viewType) {
            case 'front':
                camera.position.set(centerX, centerY, centerZ - 20);
                break;
            case 'side':
                camera.position.set(centerX - 20, centerY, centerZ);
                break;
            case 'top':
                camera.position.set(centerX, centerY + 30, centerZ);
                break;
            case 'perspective':
            default:
                camera.position.set(15, 25, 20);
                break;
        }

        camera.lookAt(new THREE.Vector3(centerX, centerY, centerZ));
    }

    // 获取控制说明
    getControlsHelp() {
        return {
            movement: {
                'Arrow Left/A': '向左移动',
                'Arrow Right/D': '向右移动',
                'Arrow Down': '向下移动',
                'W/S': '前后移动 (深度)'
            },
            rotation: {
                'Arrow Up': '绕Y轴旋转',
                'Q/E': '绕Z轴旋转',
                '1/2': '绕X轴旋转 (扩展功能)'
            },
            actions: {
                'Space': '快速下落',
                'P': '暂停/继续',
                'R': '重新开始'
            },
            camera: {
                'Mouse Drag': '旋转视角',
                'Mouse Wheel': '缩放',
                '1': '前视角',
                '2': '侧视角',
                '3': '俯视角',
                '4': '透视视角',
                'Z': '重置相机'
            }
        };
    }

    // 创建控制提示界面
    createControlsHelp() {
        const controls = this.getControlsHelp();
        const helpHTML = `
            <div id="controlsHelp" class="controls-panel">
                <h3>游戏控制</h3>
                <div class="control-group">
                    <h4>移动控制</h4>
                    ${Object.entries(controls.movement).map(([key, desc]) =>
                        `<div class="control-item"><kbd>${key}</kbd> - ${desc}</div>`
                    ).join('')}
                </div>
                <div class="control-group">
                    <h4>旋转控制</h4>
                    ${Object.entries(controls.rotation).map(([key, desc]) =>
                        `<div class="control-item"><kbd>${key}</kbd> - ${desc}</div>`
                    ).join('')}
                </div>
                <div class="control-group">
                    <h4>游戏操作</h4>
                    ${Object.entries(controls.actions).map(([key, desc]) =>
                        `<div class="control-item"><kbd>${key}</kbd> - ${desc}</div>`
                    ).join('')}
                </div>
                <div class="control-group">
                    <h4>相机控制</h4>
                    ${Object.entries(controls.camera).map(([key, desc]) =>
                        `<div class="control-item"><kbd>${key}</kbd> - ${desc}</div>`
                    ).join('')}
                </div>
            </div>
        `;
        return helpHTML;
    }
}

// 移动端触摸控制
class MobileControls {
    constructor(game) {
        this.game = game;
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.swipeThreshold = 50;
        this.setupTouchControls();
    }

    setupTouchControls() {
        const canvas = document.getElementById('gameCanvas');

        canvas.addEventListener('touchstart', (event) => {
            if (event.touches.length === 1) {
                this.touchStartX = event.touches[0].clientX;
                this.touchStartY = event.touches[0].clientY;
            }
        });

        canvas.addEventListener('touchend', (event) => {
            if (event.changedTouches.length === 1) {
                const touchEndX = event.changedTouches[0].clientX;
                const touchEndY = event.changedTouches[0].clientY;

                const deltaX = touchEndX - this.touchStartX;
                const deltaY = touchEndY - this.touchStartY;

                this.handleSwipe(deltaX, deltaY);
            }
        });
    }

    handleSwipe(deltaX, deltaY) {
        const absX = Math.abs(deltaX);
        const absY = Math.abs(deltaY);

        if (absX < this.swipeThreshold && absY < this.swipeThreshold) {
            // 点击 - 快速下落
            this.game.hardDrop();
            return;
        }

        if (absX > absY) {
            // 水平滑动
            if (deltaX > 0) {
                this.game.movePiece(1, 0, 0); // 右移
            } else {
                this.game.movePiece(-1, 0, 0); // 左移
            }
        } else {
            // 垂直滑动
            if (deltaY > 0) {
                this.game.movePiece(0, 1, 0); // 下移
            } else {
                this.game.rotatePiece('Y', 1); // 上滑 - 旋转
            }
        }
    }

    // 创建虚拟按键界面
    createVirtualButtons() {
        const buttonHTML = `
            <div id="virtualControls" class="virtual-controls">
                <div class="button-row">
                    <button class="virtual-btn" data-action="rotate">↻</button>
                </div>
                <div class="button-row">
                    <button class="virtual-btn" data-action="left">←</button>
                    <button class="virtual-btn" data-action="down">↓</button>
                    <button class="virtual-btn" data-action="right">→</button>
                </div>
                <div class="button-row">
                    <button class="virtual-btn" data-action="drop">⬇</button>
                </div>
            </div>
        `;

        return buttonHTML;
    }

    setupVirtualButtons() {
        const buttons = document.querySelectorAll('.virtual-btn');
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                this.handleVirtualButton(action);
            });
        });
    }

    handleVirtualButton(action) {
        switch (action) {
            case 'left':
                this.game.movePiece(-1, 0, 0);
                break;
            case 'right':
                this.game.movePiece(1, 0, 0);
                break;
            case 'down':
                this.game.movePiece(0, 1, 0);
                break;
            case 'rotate':
                this.game.rotatePiece('Y', 1);
                break;
            case 'drop':
                this.game.hardDrop();
                break;
        }
    }
}