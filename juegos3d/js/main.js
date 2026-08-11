import { THREE, WORLD_SIZE, gameGlobals } from './config.js';
import { playBeep } from './audio.js';
import { actualizarUI, actualizarParticulas, crearTextoFlotante } from './ui.js';
import { Arbol } from './classes/Arbol.js';
import { EnemigoMorado, EnemigoVerde } from './classes/Enemigo.js';
import { Muro } from './classes/Muro.js';
import { Guardian } from './classes/Guardian.js';

function init3D() {
    gameGlobals.scene = new THREE.Scene();
    gameGlobals.scene.background = new THREE.Color(0x1e3f1e);
    gameGlobals.scene.fog = new THREE.FogExp2(0x1e3f1e, 0.015);

    gameGlobals.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 1000);
    gameGlobals.camera.position.set(0, 60, 50); 
    gameGlobals.camera.lookAt(0, 0, 0);

    gameGlobals.renderer = new THREE.WebGLRenderer({ antialias: true });
    gameGlobals.renderer.setSize(window.innerWidth, window.innerHeight);
    gameGlobals.renderer.shadowMap.enabled = true;
    document.getElementById('canvas-container').appendChild(gameGlobals.renderer.domElement);

    gameGlobals.raycaster = new THREE.Raycaster(); 
    gameGlobals.mouse = new THREE.Vector2();

    gameGlobals.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xfffaed, 0.9);
    dirLight.position.set(20, 50, 20); 
    dirLight.castShadow = true; 
    gameGlobals.scene.add(dirLight);

    const floor = new THREE.Mesh(
        new THREE.BoxGeometry(WORLD_SIZE, 1, WORLD_SIZE), 
        new THREE.MeshStandardMaterial({ color: 0x2d5a2d })
    );
    floor.position.y = -0.5; 
    floor.receiveShadow = true; 
    gameGlobals.scene.add(floor);

    gameGlobals.sueloPlano = new THREE.Mesh(
        new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE), 
        new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    gameGlobals.sueloPlano.rotation.x = -Math.PI / 2; 
    gameGlobals.sueloPlano.position.y = 0.01; 
    gameGlobals.scene.add(gameGlobals.sueloPlano);

    window.addEventListener('resize', onResize);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('keydown', onKeyDown);
    document.getElementById('btn-next').addEventListener('click', () => iniciarSiguienteNivel(false));
    
    iniciarSiguienteNivel(true);
}

function onMouseDown(event) {
    const { estado, mouse, camera, raycaster, sueloPlano, enemigos, arboles, muros } = gameGlobals;
    if (estado.fase !== "JUGANDO") return;

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    if (event.button === 2) {
        const hits = raycaster.intersectObject(sueloPlano);
        if (hits.length > 0 && estado.agua >= 25) {
            muros.push(new Muro(hits[0].point.x, hits[0].point.z));
            estado.agua -= 25;
            playBeep(150, 'square', 0.1);
        }
        return;
    }

    if (event.button !== 0) return;

    const enemyHits = raycaster.intersectObjects(enemigos.map(e => e.mesh));
    if (enemyHits.length > 0) {
        let enemigo = enemigos.find(e => e.mesh === enemyHits[0].object);
        if (enemigo) {
            enemigo.vida--;
            if (enemigo.vida <= 0) {
                enemigo.fuera = true;
                if (enemigo.tipo === 'morado') {
                    estado.puntaje += 50;
                    estado.agua = Math.min(estado.agua_max, estado.agua + 15);
                    crearTextoFlotante("+50\n+15💧", event.clientX, event.clientY, "#df50df");
                } else {
                    estado.puntaje += 75;
                    estado.agua = Math.min(estado.agua_max, estado.agua + 20);
                    crearTextoFlotante("+75\n+20💧", event.clientX, event.clientY, "#32cd32");
                }
                playBeep(300, 'sawtooth', 0.1);
            } else {
                crearTextoFlotante("💥", event.clientX, event.clientY, "#ffffff");
                playBeep(200, 'triangle', 0.05);
            }
            return;
        }
    }

    const treeHits = raycaster.intersectObjects(arboles.map(a => a.leavesMesh));
    if (treeHits.length > 0) {
        let arbol = arboles.find(a => a.leavesMesh === treeHits[0].object);
        if (arbol && arbol.estado === "Fuego") {
            if (estado.agua >= 15) {
                arbol.estado = "Sano"; 
                arbol.vida = 100; 
                estado.agua -= 15; 
                estado.puntaje += 100;
                crearTextoFlotante("+100", event.clientX, event.clientY, "#1e90ff");
                playBeep(500, 'sine', 0.1);
            } else {
                crearTextoFlotante("Sin agua", event.clientX, event.clientY, "#ff4d4d");
            }
        }
    }
}

function onKeyDown(e) {
    if (gameGlobals.estado.fase !== "JUGANDO") return;
    if (e.key.toLowerCase() === 'q') usarLluvia();
    if (e.key.toLowerCase() === 'e') {
        let fakeEvent = { button: 2, clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 };
        onMouseDown(fakeEvent);
    }
}

function usarLluvia() {
    if (gameGlobals.cooldowns[0] > 0) return;
    let apagados = 0;
    gameGlobals.arboles.forEach(a => { 
        if (a.estado === "Fuego") { 
            a.estado = "Sano"; 
            a.vida = 100; 
            apagados++; 
        } 
    });
    if (apagados > 0) {
        gameGlobals.estado.puntaje += apagados * 50;
        gameGlobals.cooldowns[0] = 6;
        playBeep(200, 'sine', 0.5);
    }
}

function gameUpdate(timestamp) {
    const { estado } = gameGlobals;
    if (estado.fase !== "JUGANDO") return;

    if (gameGlobals.lastTime === null) {
        gameGlobals.lastTime = timestamp;
        return;
    }

    let delta = (timestamp - gameGlobals.lastTime) / 1000;
    gameGlobals.lastTime = timestamp;
    if (delta > 1.0) delta = 1.0;

    estado.tiempoNivel -= delta;
    if (estado.tiempoNivel <= 0) { estado.tiempoNivel = 0; terminarNivelPerdido("¡Se acabó el tiempo!"); return; }
    if (estado.puntaje >= estado.meta) { terminarNivelGanado(); return; }
    if (gameGlobals.arboles.length === 0) { terminarNivelPerdido("¡El bosque fue extinguido!"); return; }

    for (let i = 0; i < gameGlobals.cooldowns.length; i++) {
        if (gameGlobals.cooldowns[i] > 0) gameGlobals.cooldowns[i] -= delta;
    }

    estado.oleadaTimer += delta;
    let intervaloActual = Math.max(0.5, 1.5 - estado.nivel * 0.1);
    if (estado.oleadaTimer >= intervaloActual) {
        estado.oleadaTimer = 0;
        let cantidad = 1 + Math.floor(estado.nivel * 0.5);
        for (let i = 0; i < cantidad; i++) {
            if (Math.random() < 0.5) {
                gameGlobals.enemigos.push(new EnemigoMorado());
            } else {
                gameGlobals.enemigos.push(new EnemigoVerde());
            }
        }
    }

    gameGlobals.arboles.forEach(a => a.actualizar());
    gameGlobals.arboles = gameGlobals.arboles.filter(a => a.vida > 0 ? true : (gameGlobals.scene.remove(a.mesh), false));
    
    gameGlobals.enemigos.forEach(e => e.actualizar());
    gameGlobals.enemigos = gameGlobals.enemigos.filter(e => e.fuera ? (gameGlobals.scene.remove(e.mesh), false) : true);
    
    gameGlobals.muros.forEach(m => m.actualizar());
    gameGlobals.muros = gameGlobals.muros.filter(m => m.vida > 0 ? true : (gameGlobals.scene.remove(m.mesh), false));

    gameGlobals.guardianes.forEach(g => g.actualizar());

    actualizarParticulas();
    actualizarUI();
}

function terminarNivelGanado() {
    const { estado } = gameGlobals;
    estado.fase = "GANADO";
    let bonusTiempo = Math.floor(estado.tiempoNivel * 15);
    estado.puntaje += bonusTiempo;
    document.getElementById('end-title').innerText = "¡NIVEL SUPERADO!";
    document.getElementById('end-title').style.color = '#90ee90';
    document.getElementById('end-msg').innerHTML = `Puntaje: ${estado.puntaje}<br>Bonus tiempo: +${bonusTiempo}`;
    document.getElementById('btn-next').innerText = "Siguiente Nivel";
    document.getElementById('end-screen').style.display = 'flex';
}

function terminarNivelPerdido(motivo) {
    const { estado } = gameGlobals;
    estado.fase = "PERDIDO";
    document.getElementById('end-title').innerText = "ECOSISTEMA PERDIDO";
    document.getElementById('end-title').style.color = '#ff4d4d';
    document.getElementById('end-msg').innerHTML = `${motivo}<br>Puntaje: ${estado.puntaje} / ${estado.meta}`;
    document.getElementById('btn-next').innerText = "Reintentar";
    document.getElementById('end-screen').style.display = 'flex';
}

function iniciarSiguienteNivel(esInicio = false) {
    const { estado } = gameGlobals;
    if (!esInicio && estado.fase === "GANADO") {
        if (estado.nivel === 1) estado.tiempoNivel = 20;
        else estado.tiempoNivel = 15 * estado.nivel;

        estado.nivel++;
        estado.meta = Math.floor(estado.meta * 1.8);
        estado.agua_max += 10;
    } else if (!esInicio) {
        estado.nivel = 1; 
        estado.meta = 300; 
        estado.agua_max = 50; 
        estado.tiempoNivel = 15;
    }
    
    [...gameGlobals.arboles, ...gameGlobals.enemigos, ...gameGlobals.muros, ...gameGlobals.particulas3D, ...gameGlobals.guardianes].forEach(o => {
        if (o && o.mesh) gameGlobals.scene.remove(o.mesh);
    });
    gameGlobals.arboles = []; 
    gameGlobals.enemigos = []; 
    gameGlobals.muros = []; 
    gameGlobals.particulas3D = []; 
    gameGlobals.guardianes = [];

    let cantidadArboles = 5 + estado.nivel * 2;
    for (let i = 0; i < cantidadArboles; i++) {
        gameGlobals.arboles.push(new Arbol((Math.random() - 0.5) * (WORLD_SIZE - 15), (Math.random() - 0.5) * (WORLD_SIZE - 15)));
    }
    
    gameGlobals.guardianes.push(new Guardian());
    
    estado.fase = "JUGANDO";
    estado.puntaje = 0; 
    estado.agua = estado.agua_max; 
    estado.oleadaTimer = 0;
    gameGlobals.lastTime = null;   
    gameGlobals.cooldowns = [0, 0];
    document.getElementById('end-screen').style.display = 'none';
}

function onResize() {
    gameGlobals.camera.aspect = window.innerWidth / window.innerHeight; 
    gameGlobals.camera.updateProjectionMatrix();
    gameGlobals.renderer.setSize(window.innerWidth, window.innerHeight);
}

function renderLoop(timestamp) {
    requestAnimationFrame(renderLoop);
    gameUpdate(timestamp);
    gameGlobals.renderer.render(gameGlobals.scene, gameGlobals.camera);
}

init3D();
requestAnimationFrame(renderLoop);