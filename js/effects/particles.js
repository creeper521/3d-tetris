// 粒子效果系统
class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.maxParticles = 500;
        this.particlePool = [];
        this.emitterPool = [];
    }

    // 创建粒子
    createParticle(position, velocity, color, size, lifetime) {
        const geometry = new THREE.SphereGeometry(size, 8, 6);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1
        });

        const particle = new THREE.Mesh(geometry, material);
        particle.position.copy(position);
        particle.velocity = velocity.clone();
        particle.lifetime = lifetime;
        particle.maxLifetime = lifetime;
        particle.size = size;

        this.scene.add(particle);
        this.particles.push(particle);

        return particle;
    }

    // 创建爆炸效果
    createExplosion(position, color, count = 20) {
        for (let i = 0; i < count; i++) {
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                Math.random() * 8 + 2,
                (Math.random() - 0.5) * 10
            );

            const size = Math.random() * 0.3 + 0.1;
            const lifetime = Math.random() * 1 + 0.5;

            this.createParticle(position, velocity, color, size, lifetime);
        }
    }

    // 创建消除行效果
    createLineClearEffect(y, width, depth, color) {
        for (let x = 0; x < width; x++) {
            for (let z = 0; z < depth; z++) {
                const position = new THREE.Vector3(x, y, z);
                const velocity = new THREE.Vector3(
                    (Math.random() - 0.5) * 4,
                    Math.random() * 4 + 1,
                    (Math.random() - 0.5) * 4
                );

                const size = Math.random() * 0.2 + 0.1;
                const lifetime = Math.random() * 0.8 + 0.4;

                this.createParticle(position, velocity, color, size, lifetime);
            }
        }
    }

    // 创建拖尾效果
    createTrailEffect(position, velocity, color, size = 0.1) {
        const particle = this.createParticle(
            position.clone(),
            velocity.clone().multiplyScalar(0.3),
            color,
            size,
            0.3
        );

        // 添加渐变效果
        particle.material.opacity = 0.5;
        return particle;
    }

    // 创建闪光效果
    createFlashEffect(position, color, intensity = 1) {
        const flashGeometry = new THREE.SphereGeometry(2, 16, 12);
        const flashMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8 * intensity
        });

        const flash = new THREE.Mesh(flashGeometry, flashMaterial);
        flash.position.copy(position);

        this.scene.add(flash);

        // 快速消失
        const fadeOut = () => {
            flash.material.opacity -= 0.05;
            if (flash.material.opacity <= 0) {
                this.scene.remove(flash);
                flash.geometry.dispose();
                flash.material.dispose();
            } else {
                requestAnimationFrame(fadeOut);
            }
        };

        fadeOut();
    }

    // 创建星星爆炸效果
    createStarBurst(position, color, count = 30) {
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const radius = Math.random() * 3 + 1;

            const velocity = new THREE.Vector3(
                Math.cos(angle) * radius,
                Math.random() * 3 + 1,
                Math.sin(angle) * radius
            );

            const size = Math.random() * 0.15 + 0.05;
            const lifetime = Math.random() * 1.2 + 0.8;

            this.createParticle(position, velocity, color, size, lifetime);
        }
    }

    // 创建螺旋效果
    createSpiralEffect(position, color, duration = 1) {
        const spiralCount = 20;
        for (let i = 0; i < spiralCount; i++) {
            const angle = (i / spiralCount) * Math.PI * 4;
            const height = i / spiralCount * 3;

            const velocity = new THREE.Vector3(
                Math.cos(angle) * 2,
                1,
                Math.sin(angle) * 2
            );

            const particlePosition = position.clone();
            particlePosition.y += height;

            const size = 0.1;
            const lifetime = duration;

            const particle = this.createParticle(particlePosition, velocity, color, size, lifetime);

            // 添加旋转效果
            particle.rotationSpeed = Math.random() * 0.1;
        }
    }

    // 更新粒子系统
    update(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            // 更新位置
            particle.position.add(
                particle.velocity.clone().multiplyScalar(deltaTime)
            );

            // 应用重力
            particle.velocity.y -= 9.8 * deltaTime;

            // 更新生命周期
            particle.lifetime -= deltaTime;

            // 更新透明度
            const lifeRatio = particle.lifetime / particle.maxLifetime;
            particle.material.opacity = lifeRatio;

            // 更新大小
            const scale = 0.5 + lifeRatio * 0.5;
            particle.scale.setScalar(scale);

            // 应用旋转（如果有）
            if (particle.rotationSpeed) {
                particle.rotation.y += particle.rotationSpeed;
            }

            // 移除死亡粒子
            if (particle.lifetime <= 0) {
                this.scene.remove(particle);
                particle.geometry.dispose();
                particle.material.dispose();
                this.particles.splice(i, 1);
            }
        }

        // 限制粒子数量
        if (this.particles.length > this.maxParticles) {
            const excess = this.particles.length - this.maxParticles;
            for (let i = 0; i < excess; i++) {
                const particle = this.p.shift();
                if (particle) {
                    this.scene.remove(particle);
                    particle.geometry.dispose();
                    particle.material.dispose();
                }
            }
        }
    }

    // 清除所有粒子
    clear() {
        for (const particle of this.particles) {
            this.scene.remove(particle);
            particle.geometry.dispose();
            particle.material.dispose();
        }
        this.particles = [];
    }

    // 获取粒子数量
    getParticleCount() {
        return this.particles.length;
    }

    // 创建3D文字效果
    create3DText(text, position, color, size = 1, lifetime = 2) {
        const loader = new THREE.FontLoader();

        // 使用系统字体或者创建一个简单的3D文字
        const textGeometry = new THREE.BoxGeometry(text.length * size * 0.6, size, size * 0.3);
        const textMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1
        });

        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.position.copy(position);
        textMesh.velocity = new THREE.Vector3(0, 2, 0);
        textMesh.lifetime = lifetime;
        textMesh.maxLifetime = lifetime;

        this.scene.add(textMesh);
        this.particles.push(textMesh);

        return textMesh;
    }

    // 创建光环效果
    createRingEffect(position, color, radius = 2, lifetime = 1) {
        const ringGeometry = new THREE.RingGeometry(radius * 0.8, radius, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.copy(position);
        ring.lookAt(this.scene.position);

        this.scene.add(ring);

        // 动画效果
        const startTime = Date.now();
        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;

            if (elapsed > lifetime) {
                this.scene.remove(ring);
                ring.geometry.dispose();
                ring.material.dispose();
                return;
            }

            const progress = elapsed / lifetime;
            ring.material.opacity = 0.8 * (1 - progress);
            ring.scale.setScalar(1 + progress * 0.5);

            requestAnimationFrame(animate);
        };

        animate();
    }

    // 创建能量波效果
    createWaveEffect(position, color, maxRadius = 5, duration = 1.5) {
        const waveGeometry = new THREE.RingGeometry(0.1, 0.5, 32);
        const waveMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });

        const wave = new THREE.Mesh(waveGeometry, waveMaterial);
        wave.position.copy(position);
        wave.lookAt(this.scene.position);

        this.scene.add(wave);

        const startTime = Date.now();
        const animate = () => {
            const elapsed = (Date.now() - startTime) / 1000;

            if (elapsed > duration) {
                this.scene.remove(wave);
                wave.geometry.dispose();
                wave.material.dispose();
                return;
            }

            const progress = elapsed / duration;
            const currentRadius = 0.5 + (maxRadius - 0.5) * progress;

            wave.geometry.dispose();
            wave.geometry = new THREE.RingGeometry(
                Math.max(0.1, currentRadius - 0.3),
                currentRadius,
                32
            );

            wave.material.opacity = 0.6 * (1 - progress);

            requestAnimationFrame(animate);
        };

        animate();
    }
}