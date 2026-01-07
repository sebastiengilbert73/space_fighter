import * as THREE from 'three';

export class Cockpit {
    constructor(camera) {
        this.camera = camera;
        this.group = new THREE.Group();
        this.camera.add(this.group);

        this.createCockpit();
    }

    createCockpit() {
        // Simple 3D frames for the cockpit
        const material = new THREE.MeshPhongMaterial({
            color: 0x222222,
            specular: 0x444444,
            shininess: 30,
            side: THREE.DoubleSide
        });

        // Bottom Dashboard
        const dashboardGeo = new THREE.BoxGeometry(2, 0.5, 1);
        const dashboard = new THREE.Mesh(dashboardGeo, material);
        dashboard.position.set(0, -0.6, -0.5);
        this.group.add(dashboard);

        // Side Struts
        const strutGeo = new THREE.BoxGeometry(0.1, 2, 0.1);

        const leftStrut = new THREE.Mesh(strutGeo, material);
        leftStrut.position.set(-0.8, 0, -0.4);
        leftStrut.rotation.z = 0.2;
        this.group.add(leftStrut);

        const rightStrut = new THREE.Mesh(strutGeo, material);
        rightStrut.position.set(0.8, 0, -0.4);
        rightStrut.rotation.z = -0.2;
        this.group.add(rightStrut);

        // Top Frame
        const topFrameGeo = new THREE.BoxGeometry(2, 0.1, 0.1);
        const topFrame = new THREE.Mesh(topFrameGeo, material);
        topFrame.position.set(0, 0.8, -0.4);
        this.group.add(topFrame);

        // Add some emissive "screens" on the dashboard
        const screenMaterial = new THREE.MeshLambertMaterial({ color: 0x00f2ff, emissive: 0x00f2ff, emissiveIntensity: 0.5 });
        const screenGeo = new THREE.PlaneGeometry(0.3, 0.2);

        const screenLeft = new THREE.Mesh(screenGeo, screenMaterial);
        screenLeft.position.set(-0.4, -0.45, -0.49);
        screenLeft.rotation.x = -0.3;
        this.group.add(screenLeft);

        const screenRight = new THREE.Mesh(screenGeo, screenMaterial);
        screenRight.position.set(0.4, -0.45, -0.49);
        screenRight.rotation.x = -0.3;
        this.group.add(screenRight);
    }
}
