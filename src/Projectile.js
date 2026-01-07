import * as THREE from 'three';

export class Projectile {
    constructor(scene, position, direction, color = 0x00f2ff) {
        this.scene = scene;
        this.direction = direction.normalize();
        this.speed = 400;
        this.lifeTime = 2.0; // seconds
        this.alive = true;

        const geometry = new THREE.CapsuleGeometry(0.1, 2, 4, 8);
        const material = new THREE.MeshBasicMaterial({ color: color });
        this.mesh = new THREE.Mesh(geometry, material);

        // Orient the projectile to face its direction
        this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.direction);
        this.mesh.position.copy(position);

        this.scene.add(this.mesh);
    }

    update(delta) {
        if (!this.alive) return;

        this.mesh.position.addScaledVector(this.direction, this.speed * delta);
        this.lifeTime -= delta;

        if (this.lifeTime <= 0) {
            this.destroy();
        }
    }

    destroy() {
        this.alive = false;
        this.scene.remove(this.mesh);
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}
