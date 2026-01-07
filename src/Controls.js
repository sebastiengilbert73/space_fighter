import * as THREE from 'three';

export class Controls {
    constructor(camera) {
        this.camera = camera;
        this.velocity = new THREE.Vector3();
        this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');

        this.speed = 0;
        this.maxSpeed = 100;
        this.acceleration = 20;
        this.friction = 5;

        this.mouse = { x: 0, y: 0 };
        this.keys = {};

        this.onKeyDown = (e) => this.keys[e.code] = true;
        this.onKeyUp = (e) => this.keys[e.code] = false;
        this.onMouseMove = (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('mousemove', this.onMouseMove);
    }

    update(delta) {
        // Thrust
        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.speed += this.acceleration * delta;
        } else if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.speed -= this.acceleration * delta;
        } else {
            if (this.speed > 0) this.speed -= this.friction * delta;
            if (this.speed < 0) this.speed += this.friction * delta;
        }

        this.speed = Math.max(0, Math.min(this.speed, this.maxSpeed));
        document.getElementById('speed-meter').innerText = `THRUST: ${Math.round((this.speed / this.maxSpeed) * 100)}%`;

        // Rotation (Pitch & Yaw from Mouse)
        const targetPitch = -this.mouse.y * 1.5;
        const targetYaw = -this.mouse.x * 2.0;

        this.camera.rotation.x += (targetPitch - this.camera.rotation.x) * 0.05;
        this.camera.rotation.y += (targetYaw - this.camera.rotation.y) * 0.05;

        // Roll (A and D keys)
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.camera.rotation.z += 2 * delta;
        } else if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.camera.rotation.z -= 2 * delta;
        } else {
            this.camera.rotation.z *= 0.95; // Auto-level roll
        }

        // Move forward in the direction the camera is facing
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        this.camera.position.addScaledVector(direction, this.speed * delta);
    }
}
