import * as THREE from 'three';

export class Enemy {
    constructor(scene, position) {
        this.scene = scene;
        this.alive = true;
        this.health = 100;
        this.speed = 20 + Math.random() * 15; // Slower speed
        this.turnSpeed = 1.2;
        this.time = Math.random() * 100; // Seed for swaying

        this.group = new THREE.Group();
        this.createShip();
        this.group.position.copy(position);
        this.scene.add(this.group);

        // Shooting stats
        this.lastFireTime = 0;
        this.fireRate = 2.0 + Math.random() * 2.0;

        // Movement targeting
        this.targetPosition = new THREE.Vector3(
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000,
            (Math.random() - 0.5) * 2000
        );
    }

    createShip() {
        const material = new THREE.MeshPhongMaterial({
            color: 0x800080,
            emissive: 0x440044,
            shininess: 50
        });

        // Alien ship body
        const bodyGeo = new THREE.OctahedronGeometry(2);
        const body = new THREE.Mesh(bodyGeo, material);
        body.scale.set(1.5, 0.7, 2.5);
        this.group.add(body);

        // Glowing core
        const coreGeo = new THREE.SphereGeometry(0.8, 16, 16);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xff00ea });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.set(0, 0, 0);
        this.group.add(core);

        // Small wings/fins
        const wingGeo = new THREE.BoxGeometry(4, 0.1, 1);
        const wing = new THREE.Mesh(wingGeo, material);
        wing.position.set(0, 0, 0);
        this.group.add(wing);
    }

    update(delta, playerPosition) {
        if (!this.alive) return;
        this.time += delta;

        // Simple AI: Move towards player if within range
        const distToPlayer = this.group.position.distanceTo(playerPosition);
        const target = distToPlayer < 1200 ? playerPosition : this.targetPosition;

        // Rotate towards target
        const direction = new THREE.Vector3().subVectors(target, this.group.position).normalize();

        // Add swaying to the movement direction
        const swayX = Math.sin(this.time * 2) * 0.3;
        const swayY = Math.cos(this.time * 1.5) * 0.3;
        direction.x += swayX;
        direction.y += swayY;
        direction.normalize();

        const targetQuaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
        this.group.quaternion.slerp(targetQuaternion, this.turnSpeed * delta);

        // Move forward
        const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(this.group.quaternion);
        this.group.position.addScaledVector(forward, this.speed * delta);

        // Wandering logic
        if (distToPlayer > 1200 && this.group.position.distanceTo(this.targetPosition) < 100) {
            this.targetPosition.set(
                (Math.random() - 0.5) * 3000,
                (Math.random() - 0.5) * 1500,
                (Math.random() - 0.5) * 3000
            );
        }
    }

    canShoot() {
        if (!this.alive) return false;
        const now = performance.now() / 1000;
        if (now - this.lastFireTime > this.fireRate) {
            this.lastFireTime = now;
            return true;
        }
        return false;
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.destroy();
        }
    }

    destroy() {
        this.alive = false;
        this.scene.remove(this.group);
        // Add explosion logic later
    }
}
