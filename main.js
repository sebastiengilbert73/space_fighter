import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { Controls } from './src/Controls.js';
import { Cockpit } from './src/Cockpit.js';
import { Projectile } from './src/Projectile.js';
import { Enemy } from './src/Enemy.js';

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.toneMapping = THREE.ReinhardToneMapping;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        // Post-processing
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));

        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            1.5, 0.4, 0.85
        );
        this.composer.addPass(bloomPass);

        this.clock = new THREE.Clock();
        this.controls = new Controls(this.camera);
        this.cockpit = new Cockpit(this.camera);
        this.scene.add(this.camera);

        this.projectiles = [];
        this.enemies = [];
        this.enemyProjectiles = [];
        this.playerHealth = 100;
        this.lastFireTime = 0;
        this.fireRate = 0.25;

        window.addEventListener('mousedown', () => this.shoot());

        this.init();
        this.spawnEnemies(10);
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    init() {
        // Starfield
        const starGeometry = new THREE.BufferGeometry();
        const starMaterial = new THREE.PointsMaterial({ color: 0xffffff });
        const starVertices = [];
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 5000;
            const y = (Math.random() - 0.5) * 5000;
            const z = (Math.random() - 0.5) * 5000;
            starVertices.push(x, y, z);
        }
        starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);

        // Alien Planet
        const planetGeometry = new THREE.SphereGeometry(1000, 64, 64);
        const planetMaterial = new THREE.MeshPhongMaterial({
            color: 0x0a0a0a,
            emissive: 0x220033,
            shininess: 20
        });
        this.planet = new THREE.Mesh(planetGeometry, planetMaterial);

        // Wireframe overlay for the planet
        const wireframeGeo = new THREE.SphereGeometry(1001, 32, 32);
        const wireframeMat = new THREE.MeshBasicMaterial({
            color: 0x00f2ff,
            wireframe: true,
            transparent: true,
            opacity: 0.1
        });
        const wireframe = new THREE.Mesh(wireframeGeo, wireframeMat);
        this.planet.add(wireframe);

        this.planet.position.y = -1200;
        this.scene.add(this.planet);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 2);
        this.scene.add(ambientLight);
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
        sunLight.position.set(5, 5, 5);
        this.scene.add(sunLight);

        // Camera initial position (Player position)
        this.camera.position.z = 5;

        // Remove loading screen
        setTimeout(() => {
            const loader = document.getElementById('loading-screen');
            if (loader) loader.style.opacity = '0';
            setTimeout(() => {
                if (loader) loader.style.display = 'none';
            }, 1000);
        }, 2000);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }

    shoot() {
        const now = performance.now() / 1000;
        if (now - this.lastFireTime < this.fireRate) return;
        this.lastFireTime = now;

        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);

        // Spawn from slightly below the camera (cockpit cannons)
        const leftPos = this.camera.position.clone();
        const rightPos = this.camera.position.clone();

        // Offset for wing cannons
        const sideOffset = new THREE.Vector3(1.5, -0.5, -2);
        sideOffset.applyQuaternion(this.camera.quaternion);
        leftPos.add(sideOffset.clone().setX(-sideOffset.x));
        rightPos.add(sideOffset);

        this.projectiles.push(new Projectile(this.scene, leftPos, direction));
        this.projectiles.push(new Projectile(this.scene, rightPos, direction));
    }

    spawnEnemies(count) {
        for (let i = 0; i < count; i++) {
            const pos = new THREE.Vector3(
                (Math.random() - 0.5) * 2000,
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 2000
            );
            this.enemies.push(new Enemy(this.scene, pos));
        }
    }

    animate() {
        const delta = this.clock.getDelta();
        requestAnimationFrame(() => this.animate());

        this.controls.update(delta);

        // Update player projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update(delta);

            for (const enemy of this.enemies) {
                if (enemy.alive && p.mesh.position.distanceTo(enemy.group.position) < 10) {
                    enemy.takeDamage(50);
                    p.destroy();
                    break;
                }
            }

            if (!p.alive) {
                this.projectiles.splice(i, 1);
            }
        }

        // Update enemy projectiles
        for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
            const p = this.enemyProjectiles[i];
            p.update(delta);

            // Collision with player - increased radius for better feel
            if (p.mesh.position.distanceTo(this.camera.position) < 15) {
                this.takeDamage(10);
                p.destroy();
            }

            if (!p.alive) {
                this.enemyProjectiles.splice(i, 1);
            }
        }

        // Update enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(delta, this.camera.position);

            if (enemy.canShoot()) {
                const dir = new THREE.Vector3().subVectors(this.camera.position, enemy.group.position).normalize();
                this.enemyProjectiles.push(new Projectile(this.scene, enemy.group.position.clone(), dir, 0xff00ea));
            }

            if (!enemy.alive) {
                this.enemies.splice(i, 1);
                this.spawnEnemies(1);
            }
        }

        this.composer.render();
    }

    takeDamage(amount) {
        this.playerHealth -= amount;
        this.playerHealth = Math.max(0, this.playerHealth);

        // Visual Feedback: Hit Flash
        const flash = document.getElementById('hit-flash');
        if (flash) {
            flash.style.backgroundColor = 'rgba(255, 0, 0, 0.4)';
            setTimeout(() => {
                flash.style.backgroundColor = 'rgba(255, 0, 0, 0)';
            }, 100);
        }

        const healthBar = document.getElementById('health-bar');
        if (healthBar) {
            healthBar.style.width = `${this.playerHealth}%`;
            if (this.playerHealth < 30) {
                healthBar.style.background = '#ff0000';
            }
        }

        if (this.playerHealth <= 0) {
            // Game Over logic could go here
            console.log("GAME OVER");
        }
    }
}

new Game();
