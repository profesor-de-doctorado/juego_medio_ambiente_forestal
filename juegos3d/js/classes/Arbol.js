import { THREE, gameGlobals } from '../config.js';
import { crearParticula } from '../ui.js';

export class Arbol {
    constructor(x, z) {
        this.x = x; this.z = z;
        this.estado = "Sano"; this.vida = 100;
        this.mesh = new THREE.Group();
        this.mesh.position.set(x, 0, z);

        const trunkGeo = new THREE.CylinderGeometry(0.5, 0.7, 3, 6);
        this.trunk = new THREE.Mesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x5a3d28 }));
        this.trunk.position.y = 1.5; this.trunk.castShadow = true;
        this.mesh.add(this.trunk);

        const leavesGeo = new THREE.SphereGeometry(2.5, 8, 8);
        this.leavesMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.8 });
        this.leavesMesh = new THREE.Mesh(leavesGeo, this.leavesMat);
        this.leavesMesh.position.y = 4.5; this.leavesMesh.castShadow = true;
        this.mesh.add(this.leavesMesh);

        gameGlobals.scene.add(this.mesh);
    }

    actualizar() {
        if (this.estado === "Fuego") {
            this.vida -= 0.5;
            this.leavesMat.color.setHex(0xff4500);
            if (Math.random() < 0.3) crearParticula(this.x, 4, this.z, 0xff4500);
        } else if (this.estado === "Sano") {
            this.leavesMat.color.setHex(0x228b22);
        }
    }
}