import { THREE, WORLD_SIZE, gameGlobals } from '../config.js';

export class EnemigoMorado {
    constructor() {
        let lado = Math.random() < 0.5 ? -1 : 1;
        this.x = lado * (WORLD_SIZE / 2 + 5);
        this.z = (Math.random() - 0.5) * (WORLD_SIZE - 10);
        this.vx = -lado * (0.15 + gameGlobals.estado.nivel * 0.03);
        this.vz = 0;
        this.vida = 1;
        this.fuera = false;
        this.atacandoMuro = null;
        this.tipo = 'morado';

        const geo = new THREE.DodecahedronGeometry(1.5);
        this.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb400b4, roughness: 0.5 }));
        this.mesh.position.set(this.x, 1.5, this.z);
        this.mesh.castShadow = true;
        gameGlobals.scene.add(this.mesh);
    }

    actualizar() {
        if (this.atacandoMuro) {
            if (this.atacandoMuro.vida <= 0) {
                this.atacandoMuro = null;
                return;
            }
            this.atacandoMuro.vida -= 0.2;
            this.mesh.rotation.x += 0.1;
            return;
        }

        let masCercano = null, distMin = Infinity;
        for (let a of gameGlobals.arboles) {
            if (a.estado === "Sano") {
                let d = Math.hypot(this.x - a.x, this.z - a.z);
                if (d < distMin) { distMin = d; masCercano = a; }
            }
        }

        if (masCercano) {
            let dx = masCercano.x - this.x, dz = masCercano.z - this.z;
            let dist = Math.hypot(dx, dz);
            if (dist < 0.001) dist = 0.001;
            this.vx = (dx / dist) * 0.15;
            this.vz = (dz / dist) * 0.15;
        }

        this.x += this.vx; this.z += this.vz;
        this.mesh.position.x = this.x; this.mesh.position.z = this.z;
        this.mesh.rotation.y += 0.05;

        for (let m of gameGlobals.muros) {
            let d = Math.hypot(this.x - m.x, this.z - m.z);
            if (d < 2.5) { this.atacandoMuro = m; break; }
        }

        if (masCercano && distMin < 3.0) {
            masCercano.estado = "Fuego";
            this.fuera = true;
        }
        if (Math.abs(this.x) > WORLD_SIZE / 2 + 10) this.fuera = true;
    }
}

export class EnemigoVerde {
    constructor() {
        let lado = Math.random() < 0.5 ? -1 : 1;
        this.x = lado * (WORLD_SIZE / 2 + 5);
        this.z = (Math.random() - 0.5) * (WORLD_SIZE - 10);
        this.vx = -lado * (0.10 + gameGlobals.estado.nivel * 0.02);
        this.vz = 0;
        this.vida = 2;
        this.fuera = false;
        this.atacandoMuro = null;
        this.tipo = 'verde';

        const geo = new THREE.OctahedronGeometry(1.3);
        this.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x32cd32, roughness: 0.3 }));
        this.mesh.position.set(this.x, 1.5, this.z);
        this.mesh.castShadow = true;
        gameGlobals.scene.add(this.mesh);
    }

    actualizar() {
        if (this.atacandoMuro) {
            if (this.atacandoMuro.vida <= 0) {
                this.atacandoMuro = null;
                return;
            }
            this.atacandoMuro.vida -= 0.15;
            this.mesh.rotation.z += 0.08;
            return;
        }

        let masCercano = null, distMin = Infinity;
        for (let a of gameGlobals.arboles) {
            if (a.estado === "Sano") {
                let d = Math.hypot(this.x - a.x, this.z - a.z);
                if (d < distMin) { distMin = d; masCercano = a; }
            }
        }

        if (masCercano) {
            let dx = masCercano.x - this.x, dz = masCercano.z - this.z;
            let dist = Math.hypot(dx, dz);
            if (dist < 0.001) dist = 0.001;
            let vel = 0.10;
            this.vx = (dx / dist) * vel;
            this.vz = (dz / dist) * vel;
        }

        this.x += this.vx; this.z += this.vz;
        this.mesh.position.x = this.x; this.mesh.position.z = this.z;
        this.mesh.rotation.y += 0.03;

        for (let m of gameGlobals.muros) {
            let d = Math.hypot(this.x - m.x, this.z - m.z);
            if (d < 2.5) { this.atacandoMuro = m; break; }
        }

        if (masCercano && distMin < 3.0) {
            masCercano.estado = "Fuego";
            this.fuera = true;
        }
        if (Math.abs(this.x) > WORLD_SIZE / 2 + 10) this.fuera = true;
    }
}