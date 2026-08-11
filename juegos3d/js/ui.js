import { gameGlobals, THREE } from './config.js';

export function actualizarUI() {
    const { estado, cooldowns } = gameGlobals;
    document.getElementById('level-txt').innerText = `NIVEL ${estado.nivel}`;
    document.getElementById('score-txt').innerText = estado.puntaje;
    document.getElementById('meta-txt').innerText = estado.meta;
    document.getElementById('progress-fill').style.width = `${Math.min((estado.puntaje/estado.meta)*100, 100)}%`;
    
    document.getElementById('water-txt').innerText = `Agua: ${Math.floor(estado.agua)} / ${estado.agua_max}`;
    document.getElementById('water-fill').style.width = `${(estado.agua/estado.agua_max)*100}%`;

    let mins = Math.floor(estado.tiempoNivel / 60);
    let secs = Math.floor(estado.tiempoNivel % 60).toString().padStart(2, '0');
    let timerEl = document.getElementById('timer-txt');
    timerEl.innerText = `${mins}:${secs}`;
    timerEl.classList.toggle('warning', estado.tiempoNivel <= 5);

    document.getElementById('power-0').classList.toggle('cooldown', cooldowns[0] > 0);
}

export function crearParticula(x, y, z, color) {
    const { scene, particulas3D } = gameGlobals;
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 0.3), 
        new THREE.MeshBasicMaterial({ color, transparent: true })
    );
    mesh.position.set(x, y, z); 
    scene.add(mesh); 
    particulas3D.push({ mesh, vx: (Math.random()-0.5)*0.4, vy: Math.random()*0.3+0.1, vz: (Math.random()-0.5)*0.4, vida: 30 });
}

export function actualizarParticulas() {
    const { scene, particulas3D } = gameGlobals;
    for (let i = particulas3D.length - 1; i >= 0; i--) {
        let p = particulas3D[i]; 
        p.mesh.position.x += p.vx; 
        p.mesh.position.y += p.vy; 
        p.mesh.position.z += p.vz;
        p.vida--; 
        p.mesh.material.opacity = p.vida / 30;
        if (p.vida <= 0) { 
            scene.remove(p.mesh); 
            particulas3D.splice(i, 1); 
        }
    }
}

export function crearTextoFlotante(msg, cx, cy, color) {
    const div = document.createElement('div');
    div.style.cssText = `position:absolute; color:${color}; font-weight:bold; pointer-events:none; left:${cx}px; top:${cy}px; text-shadow: 2px 2px 4px #000; transition: all 0.8s ease-out; z-index: 50; white-space: pre-line; text-align: center;`;
    div.innerText = msg; 
    document.body.appendChild(div);
    setTimeout(() => { div.style.top = (cy - 40) + 'px'; div.style.opacity = '0'; }, 50);
    setTimeout(() => div.remove(), 900);
}