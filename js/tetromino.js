// 俄罗斯方块形状定义
class Tetromino {
    constructor(type, position = { x: 5, y: 0, z: 0 }) {
        this.type = type;
        this.position = { ...position };
        this.rotation = { x: 0, y: 0, z: 0 };
        this.blocks = this.getShape(type);
        this.color = this.getColor(type);
    }

    // 获取不同形状的方块配置
    getShape(type) {
        const shapes = {
            'I': [
                { x: 0, y: 0, z: 0 },
                { x: 1, y: 0, z: 0 },
                { x: 2, y: 0, z: 0 },
                { x: 3, y: 0, z: 0 }
            ],
            'O': [
                { x: 0, y: 0, z: 0 },
                { x: 1, y: 0, z: 0 },
                { x: 0, y: 1, z: 0 },
                { x: 1, y: 1, z: 0 }
            ],
            'T': [
                { x: 1, y: 0, z: 0 },
                { x: 0, y: 1, z: 0 },
                { x: 1, y: 1, z: 0 },
                { x: 2, y: 1, z: 0 }
            ],
            'S': [
                { x: 1, y: 0, z: 0 },
                { x: 2, y: 0, z: 0 },
                { x: 0, y: 1, z: 0 },
                { x: 1, y: 1, z: 0 }
            ],
            'Z': [
                { x: 0, y: 0, z: 0 },
                { x: 1, y: 0, z: 0 },
                { x: 1, y: 1, z: 0 },
                { x: 2, y: 1, z: 0 }
            ],
            'J': [
                { x: 0, y: 0, z: 0 },
                { x: 0, y: 1, z: 0 },
                { x: 1, y: 1, z: 0 },
                { x: 2, y: 1, z: 0 }
            ],
            'L': [
                { x: 2, y: 0, z: 0 },
                { x: 0, y: 1, z: 0 },
                { x: 1, y: 1, z: 0 },
                { x: 2, y: 1, z: 0 }
            ]
        };
        return shapes[type] || shapes['I'];
    }

    // 获取方块颜色
    getColor(type) {
        const colors = {
            'I': 0x00ffff, // 青色
            'O': 0xffff00, // 黄色
            'T': 0xff00ff, // 紫色
            'S': 0x00ff00, // 绿色
            'Z': 0xff0000, // 红色
            'J': 0x0000ff, // 蓝色
            'L': 0xffa500  // 橙色
        };
        return colors[type] || colors['I'];
    }

    // 获取方块在世界坐标系中的实际位置
    getWorldBlocks() {
        return this.blocks.map(block => ({
            x: this.position.x + block.x,
            y: this.position.y + block.y,
            z: this.position.z + block.z
        }));
    }

    // 移动方块
    move(dx = 0, dy = 0, dz = 0) {
        this.position.x += dx;
        this.position.y += dy;
        this.position.z += dz;
    }

    // 旋转方块 (3D旋转)
    rotate(axis = 'Y', direction = 1) {
        switch (axis) {
            case 'X':
                this.rotation.x += direction * Math.PI / 2;
                break;
            case 'Y':
                this.rotation.y += direction * Math.PI / 2;
                break;
            case 'Z':
                this.rotation.z += direction * Math.PI / 2;
                break;
        }

        // 更新方块位置
        this.blocks = this.rotateBlocks(this.blocks, axis, direction);
    }

    // 旋转方块块相对位置
    rotateBlocks(blocks, axis, direction) {
        return blocks.map(block => {
            let { x, y, z } = block;

            switch (axis) {
                case 'X': // 绕X轴旋转
                    const newY = direction > 0 ? -z : z;
                    const newZ = direction > 0 ? y : -y;
                    return { x, y: newY, z: newZ };

                case 'Y': // 绕Y轴旋转
                    const newX = direction > 0 ? z : -z;
                    const newZ2 = direction > 0 ? -x : x;
                    return { x: newX, y, z: newZ2 };

                case 'Z': // 绕Z轴旋转 (2D旋转)
                    const newX2 = direction > 0 ? -y : y;
                    const newY2 = direction > 0 ? x : -x;
                    return { x: newX2, y: newY2, z };

                default:
                    return block;
            }
        });
    }

    // 克隆方块
    clone() {
        const newTetromino = new Tetromino(this.type, this.position);
        newTetromino.rotation = { ...this.rotation };
        newTetromino.blocks = [...this.blocks];
        return newTetromino;
    }
}

// 俄罗斯方块工厂类
class TetrominoFactory {
    static types = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

    static createRandom(position = { x: 5, y: 0, z: 0 }) {
        const randomType = this.types[Math.floor(Math.random() * this.types.length)];
        return new Tetromino(randomType, position);
    }

    static createSpecific(type, position = { x: 5, y: 0, z: 0 }) {
        return new Tetromino(type, position);
    }
}

// 3D方块网格类
class Grid {
    constructor(width = 10, height = 20, depth = 10) {
        this.width = width;
        this.height = height;
        this.depth = depth;
        this.cells = this.createEmptyGrid();
    }

    createEmptyGrid() {
        const grid = [];
        for (let y = 0; y < this.height; y++) {
            grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                grid[y][x] = [];
                for (let z = 0; z < this.depth; z++) {
                    grid[y][x][z] = 0;
                }
            }
        }
        return grid;
    }

    // 检查位置是否有效
    isValidPosition(position) {
        const { x, y, z } = position;
        return x >= 0 && x < this.width &&
               y >= 0 && y < this.height &&
               z >= 0 && z < this.depth;
    }

    // 检查方块是否可以放置在指定位置
    canPlace(tetromino, offsetPosition = null) {
        const testPosition = offsetPosition || tetromino.position;
        const testBlocks = tetromino.getWorldBlocks();

        for (const block of testBlocks) {
            const { x, y, z } = block;

            // 检查边界
            if (x < 0 || x >= this.width ||
                y < 0 || y >= this.height ||
                z < 0 || z >= this.depth) {
                return false;
            }

            // 检查是否与其他方块冲突
            if (this.cells[y][x][z] !== 0) {
                return false;
            }
        }

        return true;
    }

    // 放置方块到网格
    place(tetromino) {
        const blocks = tetromino.getWorldBlocks();
        for (const block of blocks) {
            const { x, y, z } = block;
            if (this.isValidPosition({ x, y, z })) {
                this.cells[y][x][z] = tetromino.color;
            }
        }
    }

    // 检查并清除完整的行
    clearLines() {
        let linesCleared = 0;
        const clearedLines = [];

        for (let y = 0; y < this.height; y++) {
            if (this.isLineFull(y)) {
                clearedLines.push(y);
                this.removeLine(y);
                linesCleared++;
                y--; // 重新检查这一行
            }
        }

        return { count: linesCleared, lines: clearedLines };
    }

    // 检查某一行是否完整
    isLineFull(y) {
        for (let x = 0; x < this.width; x++) {
            for (let z = 0; z < this.depth; z++) {
                if (this.cells[y][x][z] === 0) {
                    return false;
                }
            }
        }
        return true;
    }

    // 移除指定行
    removeLine(y) {
        // 将上方的行下移
        for (let moveY = y; moveY > 0; moveY--) {
            for (let x = 0; x < this.width; x++) {
                for (let z = 0; z < this.depth; z++) {
                    this.cells[moveY][x][z] = this.cells[moveY - 1][x][z];
                }
            }
        }

        // 清空最顶行
        for (let x = 0; x < this.width; x++) {
            for (let z = 0; z < this.depth; z++) {
                this.cells[0][x][z] = 0;
            }
        }
    }

    // 获取网格中所有方块的位置
    getAllBlocks() {
        const blocks = [];
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                for (let z = 0; z < this.depth; z++) {
                    if (this.cells[y][x][z] !== 0) {
                        blocks.push({ x, y, z, color: this.cells[y][x][z] });
                    }
                }
            }
        }
        return blocks;
    }

    // 重置网格
    reset() {
        this.cells = this.createEmptyGrid();
    }
}