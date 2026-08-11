import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';

export { THREE };

export const WORLD_SIZE = 70;

export const gameGlobals = {
    scene: null,
    camera: null,
    renderer: null,
    raycaster: null,
    mouse: null,
    sueloPlano: null,
    arboles: [],
    enemigos: [],
    particulas3D: [],
    muros: [],
    guardianes: [],
    cooldowns: [0, 0],
    lastTime: null,
    estado: {
        nivel: 1,
        puntaje: 0,
        meta: 300,
        agua: 50,
        agua_max: 50,
        fase: "JUGANDO",
        tiempoNivel: 15,
        oleadaTimer: 0
    }
};