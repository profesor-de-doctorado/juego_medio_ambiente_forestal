import { THREE, gameGlobals } from '../config.js';

export class Muro {
    constructor(x, z) {
        this.x = x; this.z = z; this.vida = 100;
        const geo = new THREE.BoxGeometry(4, 3, 1);
        this.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 }));
        this.mesh.position.set(x, 1.5, z); 
        this.mesh.castShadow = true;
        gameGlobals.scene.add(this.mesh);
    }

    actualizar() {
        this.mesh.material.color.setHex(this.vida > 50 ? 0x888888 : 0xff4444);
    }
}