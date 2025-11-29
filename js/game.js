// 3D俄罗斯方块游戏主类
class TetrisGame {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.grid = null;
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.paused = false;
        this.dropTime = 0;
        this.dropInterval = 1000; // 毫秒
        this.gridWidth = 10;
        this.gridHeight = 20;
        this.gridDepth = 10;
        this.blockSize = 1;

        // 存储所有的3D对象
        this.pieceGroup = null;
        this.gridGroup = null;
        this.blockMeshes = new Map();

        // 效果系统
        this.particleSystem = null;

        this.init();
    }

    init() {
        this.createScene();
        this.createGrid();
        this.createLighting();
        this.createGameGrid();

        // 初始化粒子系统
        this.particleSystem = new ParticleSystem(this.scene);
    }

    // 创建3D场景
    createScene() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000033);
        this.scene.fog = new THREE.Fog(0x000033, 10, 50);

        // 创建相机
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(15, 25, 20);
        this.camera.lookAt(5, 10, 5);

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('gameCanvas'),
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // 窗口大小调整
        window.addEventListener('resize', () => this.onWindowResize());
    }

    // 创建游戏网格边框
    createGrid() {
        this.gridGroup = new THREE.Group();

        // 创建网格边框
        const borderGeometry = new THREE.BoxGeometry(this.gridWidth, 0.1, this.gridDepth);
        const borderMaterial = new THREE.MeshPhongMaterial({
            color: 0x444444,
            emissive: 0x222222,
            emissiveIntensity: 0.2
        });

        // 底部
        const bottom = new THREE.Mesh(borderGeometry, borderMaterial);
        bottom.position.set(this.gridWidth / 2 - 0.5, -0.5, this.gridDepth / 2 - 0.5);
        bottom.receiveShadow = true;
        this.gridGroup.add(bottom);

        // 创建透明侧壁
        const wallMaterial = new THREE.MeshBasicMaterial({
            color: 0x222244,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide
        });

        // 前墙
        const frontWall = new THREE.Mesh(
            new THREE.PlaneGeometry(this.gridWidth, this.gridHeight),
            wallMaterial
        );
        frontWall.position.set(this.gridWidth / 2 - 0.5, this.gridHeight / 2 - 0.5, -0.5);
        this.gridGroup.add(frontWall);

        // 后墙
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(this.gridWidth, this.gridHeight),
            wallMaterial
        );
        backWall.position.set(this.gridWidth / 2 - 0.5, this.gridHeight / 2 - 0.5, this.gridDepth - 0.5);
        this.gridGroup.add(backWall);

        // 左墙
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(this.gridDepth, this.gridHeight),
            wallMaterial
        );
        leftWall.rotation.y = Math.PI / 2;
        leftWall.position.set(-0.5, this.gridHeight / 2 - 0.5, this.gridDepth / 2 - 0.5);
        this.gridGroup.add(leftWall);

        // 右墙
        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(this.gridDepth, this.gridHeight),
            wallMaterial
        );
        rightWall.rotation.y = Math.PI / 2;
        rightWall.position.set(this.gridWidth - 0.5, this.gridHeight / 2 - 0.5, this.gridDepth / 2 - 0.5);
        this.gridGroup.add(rightWall);

        // 创建网格线
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x333366, transparent: true, opacity: 0.3 });

        // 水平线
        for (let y = 0; y <= this.gridHeight; y++) {
            for (let x = 0; x <= this.gridWidth; x++) {
                const geometry = new THREE.BufferGeometry().setFromPoints([
                    new THREE.Vector3(x - 0.5, y - 0.5, -0.5),
                    new THREE.Vector3(x - 0.5, y - 0.5, this.gridDepth - 0.5)
                ]);
                const line = new THREE.Line(geometry, lineMaterial);
                this.gridGroup.add(line);
            }
        }

        // 垂直线 (深度方向)
        for (let y = 0; y <= this.gridHeight; y++) {
            for (let z = 0; z <= this.gridDepth; z++) {
                const geometry = new THREE.BufferGeometry().setFromPoints([
                    new THREE.Vector3(-0.5, y - 0.5, z - 0.5),
                    new THREE.Vector3(this.gridWidth - 0.5, y - 0.5, z - 0.5)
                ]);
                const line = new THREE.Line(geometry, lineMaterial);
                this.gridGroup.add(line);
            }
        }

        this.scene.add(this.gridGroup);
    }

    // 创建灯光
    createLighting() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // 主方向光
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // 点光源 (装饰性)
        const pointLight1 = new THREE.PointLight(0xff0066, 0.5, 20);
        pointLight1.position.set(-5, 10, 0);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x0066ff, 0.5, 20);
        pointLight2.position.set(15, 10, 10);
        this.scene.add(pointLight2);
    }

    // 创建游戏逻辑网格
    createGameGrid() {
        this.grid = new Grid(this.gridWidth, this.gridHeight, this.gridDepth);
    }

    // 创建方块网格
    createBlockMesh(color, position) {
        const geometry = new THREE.BoxGeometry(
            this.blockSize * 0.95,
            this.blockSize * 0.95,
            this.blockSize * 0.95
        );

        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.2,
            specular: 0x444444,
            shininess: 30
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
            position.x,
            position.y,
            position.z
        );
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        return mesh;
    }

    // 更新当前方块的显示
    updateCurrentPiece() {
        // 移除旧的方块组
        if (this.pieceGroup) {
            this.scene.remove(this.pieceGroup);
            this.pieceGroup = null;
        }

        if (!this.currentPiece) return;

        // 创建新的方块组
        this.pieceGroup = new THREE.Group();
        const blocks = this.currentPiece.getWorldBlocks();

        for (const block of blocks) {
            const mesh = this.createBlockMesh(this.currentPiece.color, {
                x: block.x,
                y: block.y,
                z: block.z
            });
            this.pieceGroup.add(mesh);
        }

        this.scene.add(this.pieceGroup);
    }

    // 更新网格中已放置方块的显示
    updateGridDisplay() {
        // 清除旧的网格方块
        this.blockMeshes.forEach(mesh => {
            this.scene.remove(mesh);
        });
        this.blockMeshes.clear();

        // 添加新的网格方块
        const blocks = this.grid.getAllBlocks();
        for (const block of blocks) {
            const mesh = this.createBlockMesh(block.color, {
                x: block.x,
                y: block.y,
                z: block.z
            });
            this.scene.add(mesh);
            this.blockMeshes.set(`${block.x},${block.y},${block.z}`, mesh);
        }
    }

    // 生成新方块
    spawnNewPiece() {
        this.currentPiece = this.nextPiece || TetrominoFactory.createRandom();
        this.nextPiece = TetrominoFactory.createRandom();

        // 检查游戏是否结束
        if (!this.grid.canPlace(this.currentPiece)) {
            this.gameOver = true;
            this.showGameOver();
            return false;
        }

        this.updateCurrentPiece();
        return true;
    }

    // 移动当前方块
    movePiece(dx, dy, dz) {
        if (!this.currentPiece || this.gameOver || this.paused) return false;

        const newPosition = {
            x: this.currentPiece.position.x + dx,
            y: this.currentPiece.position.y + dy,
            z: this.currentPiece.position.z + dz
        };

        const testPiece = this.currentPiece.clone();
        testPiece.position = newPosition;

        if (this.grid.canPlace(testPiece)) {
            this.currentPiece.move(dx, dy, dz);
            this.updateCurrentPiece();
            return true;
        }

        return false;
    }

    // 旋转当前方块
    rotatePiece(axis, direction = 1) {
        if (!this.currentPiece || this.gameOver || this.paused) return false;

        const testPiece = this.currentPiece.clone();
        testPiece.rotate(axis, direction);

        if (this.grid.canPlace(testPiece)) {
            this.currentPiece.rotate(axis, direction);
            this.updateCurrentPiece();
            return true;
        }

        return false;
    }

    // 快速下落
    hardDrop() {
        if (!this.currentPiece || this.gameOver || this.paused) return;

        let dropDistance = 0;
        while (this.movePiece(0, 1, 0)) {
            dropDistance++;

            // 添加拖尾效果
            if (this.particleSystem && dropDistance % 2 === 0) {
                const position = new THREE.Vector3(
                    this.currentPiece.position.x,
                    this.currentPiece.position.y,
                    this.currentPiece.position.z
                );
                this.particleSystem.createTrailEffect(
                    position,
                    new THREE.Vector3(0, -1, 0),
                    this.currentPiece.color,
                    0.05
                );
            }
        }

        this.score += dropDistance * 2;
        this.updateScore();

        // 播放音效
        if (audioManager) {
            audioManager.playDrop();
        }
    }

    // 固定当前方块到网格
    lockPiece() {
        // 播放放置音效
        if (audioManager) {
            audioManager.playPlace();
        }

        // 创建放置效果
        if (this.particleSystem) {
            const blocks = this.currentPiece.getWorldBlocks();
            for (const block of blocks) {
                this.particleSystem.createExplosion(
                    new THREE.Vector3(block.x, block.y, block.z),
                    this.currentPiece.color,
                    5
                );
            }
        }

        this.grid.place(this.currentPiece);
        this.updateGridDisplay();

        // 检查并清除完整的行
        const clearResult = this.grid.clearLines();
        if (clearResult.count > 0) {
            // 播放消除行音效
            if (audioManager) {
                audioManager.playClear(clearResult.count);
            }

            // 创建行消除效果
            if (this.particleSystem) {
                for (const lineY of clearResult.lines) {
                    this.particleSystem.createLineClearEffect(
                        lineY,
                        this.gridWidth,
                        this.gridDepth,
                        0x00ffff
                    );
                    this.particleSystem.createWaveEffect(
                        new THREE.Vector3(this.gridWidth / 2, lineY, this.gridDepth / 2),
                        0x00ffff,
                        3,
                        1
                    );
                }
            }

            this.updateScore(clearResult.count);
            this.updateGridDisplay();

            // 检查是否升级
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel > this.level) {
                // 播放升级音效
                if (audioManager) {
                    audioManager.playLevelUp();
                }

                // 创建升级效果
                if (this.particleSystem) {
                    const centerPosition = new THREE.Vector3(
                        this.gridWidth / 2,
                        this.gridHeight / 2,
                        this.gridDepth / 2
                    );
                    this.particleSystem.createStarBurst(centerPosition, 0xffff00, 50);
                    this.particleSystem.createFlashEffect(centerPosition, 0xffff00, 2);
                    this.particleSystem.createSpiralEffect(centerPosition, 0xffff00, 2);
                }
            }
        }

        // 生成新方块
        this.currentPiece = null;
        if (!this.spawnNewPiece()) {
            return false;
        }

        return true;
    }

    // 更新分数
    updateScore(linesCleared = 0) {
        if (linesCleared > 0) {
            const points = [0, 100, 300, 500, 800];
            this.score += points[linesCleared] * this.level;
            this.lines += linesCleared;

            // 提升等级
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            }
        }

        // 更新UI
        document.getElementById('score').textContent = `得分: ${this.score}`;
        document.getElementById('level').textContent = `等级: ${this.level}`;
        document.getElementById('lines').textContent = `消除行数: ${this.lines}`;
    }

    // 游戏循环
    update(deltaTime) {
        if (this.gameOver || this.paused) return;

        // 更新粒子系统
        if (this.particleSystem) {
            this.particleSystem.update(deltaTime);
        }

        this.dropTime += deltaTime;

        if (this.dropTime >= this.dropInterval) {
            this.dropTime = 0;

            if (!this.movePiece(0, 1, 0)) {
                // 无法继续下落，固定方块
                this.lockPiece();
            }
        }
    }

    // 渲染场景
    render() {
        // 更新粒子系统渲染
        if (this.particleSystem) {
            // 粒子系统在update中已经处理了位置更新
        }

        this.renderer.render(this.scene, this.camera);
    }

    // 窗口大小调整
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // 显示游戏结束
    showGameOver() {
        // 播放游戏结束音效
        if (audioManager) {
            audioManager.playGameOver();
        }

        // 创建游戏结束效果
        if (this.particleSystem) {
            const centerPosition = new THREE.Vector3(
                this.gridWidth / 2,
                this.gridHeight / 2,
                this.gridDepth / 2
            );
            this.particleSystem.createExplosion(centerPosition, 0xff0000, 50);
            this.particleSystem.createFlashEffect(centerPosition, 0xff0000, 3);
            this.particleSystem.createRingEffect(centerPosition, 0xff0000, 5, 2);
        }

        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
    }

    // 重置游戏
    reset() {
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.gameOver = false;
        this.paused = false;
        this.dropTime = 0;
        this.dropInterval = 1000;
        this.currentPiece = null;
        this.nextPiece = null;

        this.grid.reset();
        this.updateGridDisplay();
        this.updateScore();

        document.getElementById('gameOver').style.display = 'none';
        document.getElementById('startScreen').style.display = 'none';

        this.spawnNewPiece();
    }

    // 暂停/继续游戏
    togglePause() {
        this.paused = !this.paused;
    }
}