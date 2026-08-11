import { THREE, gameGlobals } from '../config.js';
import { playBeep } from '../audio.js';
import { crearParticula } from '../ui.js';

export class Guardian {
    constructor() {
        this.x = 0; this.z = 0; this.velocidad = 0.3;
        this.mesh = new THREE.Group();
        
        const bodyGeo = new THREE.CylinderGeometry(0.8, 1, 3, 8);
        this.mesh.add(new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x004444 })));
        
        const headGeo = new THREE.SphereGeometry(1, 8, 8);
        this.head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xaaaaaa }));
        this.head.position.y = 2; 
        this.mesh.add(this.head);
        
        this.mesh.position.set(0, 1.5, 0); 
        this.mesh.castShadow = true;
        gameGlobals.scene.add(this.mesh);
    }

    actualizar() {
        let objetivo = null, distMin = 20;
        for (let e of gameGlobals.enemigos) {
            let d = Math.hypot(this.x - e.x, this.z - e.z);
            if (d < distMin) { distMin = d; objetivo = e; }
        }

        if (objetivo) {
            let dx = objetivo.x - this.x, dz = objetivo.z - this.z;
            let dist = Math.hypot(dx, dz);
            this.x += (dx / dist) * this.velocidad;
            this.z += (dz / dist) * this.velocidad;
            this.mesh.position.x = this.x; 
            this.mesh.position.z = this.z;
            this.head.rotation.y += 0.2;

            if (dist < 3.0) {
                objetivo.vida--;
                if (objetivo.vida <= 0) {
                    objetivo.fuera = true;
                    if (objetivo.tipo === 'morado') {
                        gameGlobals.estado.puntaje += 50;
                        gameGlobals.estado.agua = Math.min(gameGlobals.estado.agua_max, gameGlobals.estado.agua + 15);
                        crearParticula(objetivo.x, 2, objetivo.z, 0xb400b4);
                    } else {
                        gameGlobals.estado.puntaje += 75;
                        gameGlobals.estado.agua = Math.min(gameGlobals.estado.agua_max, gameGlobals.estado.agua + 20);
                        crearParticula(objetivo.x, 2, objetivo.z, 0x32cd32);
                    }
                    playBeep(600, 'sine', 0.05);
                } else {
                    playBeep(400, 'triangle', 0.05);
                }
            }
        } else {
            this.mesh.rotation.y += 0.01;
        }
    }
}