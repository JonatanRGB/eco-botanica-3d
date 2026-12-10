// ============================================================================
// ECO-BOTÁNICA 3D: EXPLORACIÓN, RECOLECCIÓN, 5 MAPAS Y BOSS FINAL
// Juego Web 3D Free-Roam 100% Local (Sin Servidor, Sin Python en Ejecución)
// ============================================================================

(function() {
    'use strict';

    // ------------------------------------------------------------------------
    // 1. ÁRBOLES ENDÉMICOS OFICIALES (VINCULADOS A MODELOS 3D arbol_1 .. arbol_6)
    // ------------------------------------------------------------------------
    const TREE_DATABASE = [
        {
            id: 1,
            key: 'arbol_1',
            name: 'Guácima',
            scientific: 'Guazuma ulmifolia',
            family: 'Malvaceae (Sterculiaceae)',
            description: 'Árbol nativo medicinal y forrajero de copa amplia y ramificación vigorosa. Sus pequeñas flores fragantes amarillas producen abundante néctar para las abejas y frutos mucilaginosos con propiedades curativas.',
            flowering: 'Primavera - Verano',
            nectarYield: 'Alto (Néctar aromático)',
            foliageColor: 0x2e6b35,
            barkColor: 0x5d4037,
            discovered: false
        },
        {
            id: 2,
            key: 'arbol_2',
            name: 'Tepehuaje',
            scientific: 'Lysiloma acapulcense',
            family: 'Fabaceae',
            description: 'Árbol caducifolio de gran porte con follaje plumoso bipinnado. Sus inflorescencias en cabezuelas globosas blancas perfuman el valle y atraen a miles de polinizadores silvestres que producen miel clara de alta calidad.',
            flowering: 'Primavera tardía',
            nectarYield: 'Muy Alto (Miel clara)',
            foliageColor: 0x388e3c,
            barkColor: 0x4e342e,
            discovered: false
        },
        {
            id: 3,
            key: 'arbol_3',
            name: 'Ceiba',
            scientific: 'Ceiba aesculifolia',
            family: 'Bombacaceae (Malvaceae)',
            description: 'Coloso sagrado del bosque tropical caducifolio con tronco cónico masivo cubierto de fuertes aguijones cónicos. Sus grandes flores blanquecinas abren al anochecer con abundante néctar energizante para la colonia.',
            flowering: 'Final de invierno - Primavera',
            nectarYield: 'Máximo (Flores masivas)',
            foliageColor: 0x1b5e20,
            barkColor: 0x37474f,
            discovered: false
        },
        {
            id: 4,
            key: 'arbol_4',
            name: 'Guayacán',
            scientific: 'Handroanthus chrysanthus',
            family: 'Bignoniaceae',
            description: 'Espectacular árbol silvestre cuya copa explota en densos ramilletes de flores amarillo oro brillante antes de brotar las hojas, transformando el paisaje en un santuario dorado de polen y néctar puro.',
            flowering: 'Final de estación seca',
            nectarYield: 'Excepcional (Oro floral)',
            foliageColor: 0xf1c40f, // Flores amarillo oro
            barkColor: 0x3e2723,
            discovered: false
        },
        {
            id: 5,
            key: 'arbol_5',
            name: 'Papelillo',
            scientific: 'Bursera simaruba',
            family: 'Burseraceae',
            description: 'Árbol emblemático de corteza cobriza rojiza brillante que se exfolia continuamente en láminas transparentes como papel. Emana una resina balsámica medicinal (copal) muy codiciada por las abejas para sellar panales.',
            flowering: 'Inicio de temporada de lluvias',
            nectarYield: 'Alto (Resinas y miel balsámica)',
            foliageColor: 0x4caf50,
            barkColor: 0xb03a2e, // Cobrizo rojizo
            discovered: false
        },
        {
            id: 6,
            key: 'arbol_6',
            name: 'Pitayos',
            scientific: 'Stenocereus queretaroensis',
            family: 'Cactaceae',
            description: 'Cactácea columnar arborescente ramificada en candelabro con costillas espinosas verde glauco. Sus flores tubulares blancas y fragantes abren al amanecer ofreciendo gran reserva de polen proteico en climas secos.',
            flowering: 'Primavera y estío',
            nectarYield: 'Alto (Polen y néctar)',
            foliageColor: 0x26a69a,
            barkColor: 0x1e824c,
            discovered: false
        }
    ];

    // ------------------------------------------------------------------------
    // 2. CONFIGURACIÓN DE LOS 5 MAPAS / BIOMAS TEMÁTICOS (PALETAS LOW POLY)
    // ------------------------------------------------------------------------
    // Las 286 especies del Excel se reparten entre los 5 mapas para que el
    // catálogo completo pueda descubrirse en el juego.
    const MAP_CONFIGS = [
        {
            id: 1,
            name: 'Mapa 1: Valle de Autlán · Guácima y Tepehuaje',
            shortTitle: 'Valle de Autlán',
            desc: 'El valle agrícola a ~900 msnm: pastizales, arroyos y lomas con guácimas y tepehuajes floridos.',
            climate: '🌤️ Semicálido subhúmedo · lluvias de verano',
            weather: 'pollen',
            fauna: [['conejo', 6], ['venado', 2], ['armadillo', 2], ['urraca', 3]],
            sky: { top: 0x4f9ee0, horizon: 0xcfe8f0, bottom: 0x9fc28a },
            fogDensity: 0.0036,
            sun: 0xfff4dc, hemiSky: 0xe9f6ff, hemiGround: 0x6d8f3a,
            ground: { low: 0x5c9a34, mid: 0x78ad45, high: 0x4f8a2e, dirt: 0x8a6a4a, rock: 0x8a857b, camp: 0xa08a68, snow: 0xf4f6f6, peakLow: 0x6f7d5c, peakHigh: 0x8e8a7e },
            water: 0x2a78b0, waterLevel: -3.0,
            decor: { rocks: 45, bushes: 90, grass: 420, flowers: 70, flowerColors: [0xffeb3b, 0xffffff, 0xff8a80, 0xce93d8], logs: 10, ferns: 0, agaves: 0, bushColor: 0x4f8f2f, grassColor: 0x7cb342, rockColor: 0x9a958a },
            dominantTreeId: 1,
            plantRange: [1, 48],
            hives: [
                { id: 1, name: 'Colmena de la Pradera Central', pos: { x: 55, z: -40 }, favPlantId: 4 },
                { id: 2, name: 'Colmena de las Guácimas Bajas', pos: { x: -65, z: 60 }, favPlantId: 13 },
                { id: 3, name: 'Colmena del Arroyo Tepehuaje', pos: { x: -80, z: -70 }, favPlantId: 23 },
                { id: 4, name: 'Colmena de las Colinas Orientales', pos: { x: 75, z: 65 }, favPlantId: 33 },
                { id: 5, name: 'Colmena del Claro Norte', pos: { x: 10, z: -95 }, favPlantId: 43 }
            ]
        },
        {
            id: 2,
            name: 'Mapa 2: Selva Baja Caducifolia en Lluvias · Ceiba',
            shortTitle: 'Selva baja en lluvias',
            desc: 'La selva baja caducifolia de la sierra en temporada de lluvias: todo reverdece, hay neblina y aguaceros.',
            climate: '🌧️ Cálido subhúmedo · temporada de lluvias (jun-oct)',
            weather: 'rain',
            sunIntensity: 0.42, hemiIntensity: 0.78,
            fauna: [['coati', 4], ['ardilla', 4], ['venado', 2], ['chachalaca', 4]],
            sky: { top: 0x667f86, horizon: 0xb8c9c4, bottom: 0x2e5e3c },
            fogDensity: 0.0072,
            sun: 0xf2ffe6, hemiSky: 0xd9f7e6, hemiGround: 0x23502c,
            ground: { low: 0x2f7d3a, mid: 0x3f9a45, high: 0x276b30, dirt: 0x5d4632, rock: 0x6b7466, camp: 0x8a7350, snow: 0xe8f5e9, peakLow: 0x2f5d3a, peakHigh: 0x4f6f58 },
            water: 0x23a596, waterLevel: -3.4,
            decor: { rocks: 30, bushes: 140, grass: 380, flowers: 50, flowerColors: [0xff4081, 0xffffff, 0xff9800], logs: 18, ferns: 120, agaves: 0, bushColor: 0x2e7d32, grassColor: 0x43a047, rockColor: 0x6f7a6a },
            dominantTreeId: 3,
            plantRange: [49, 96],
            hives: [
                { id: 6, name: 'Colmena de la Ceiba Mayor', pos: { x: 60, z: 65 }, favPlantId: 52 },
                { id: 7, name: 'Colmena del Sotobosque Sombrío', pos: { x: -75, z: 45 }, favPlantId: 61 },
                { id: 8, name: 'Colmena de la Enredadera Tropical', pos: { x: 40, z: -85 }, favPlantId: 71 },
                { id: 9, name: 'Colmena de la Niebla Esmeralda', pos: { x: -85, z: -55 }, favPlantId: 81 },
                { id: 10, name: 'Colmena del Helechal Gigante', pos: { x: 80, z: -35 }, favPlantId: 91 }
            ]
        },
        {
            id: 3,
            name: 'Mapa 3: Cañón Semiárido de los Pitayos',
            shortTitle: 'Cañón de los Pitayos',
            desc: 'Cañadas secas con pitayos, agaves y matorral espinoso en pleno estiaje, cuando casi no llueve.',
            climate: '☀️ Semiseco cálido · estiaje (mar-may)',
            weather: 'dust',
            treeCount: 120,
            fauna: [['iguana', 5], ['armadillo', 3], ['cascabel', 2], ['urraca', 2]],
            sky: { top: 0x5a9fd4, horizon: 0xf6dcb4, bottom: 0xd9a26a },
            fogDensity: 0.0032,
            sun: 0xfff0d0, hemiSky: 0xfff3e0, hemiGround: 0x9c5a2c,
            ground: { low: 0xe0aa6a, mid: 0xd38b4f, high: 0xbf6f3a, dirt: 0xa85a2e, rock: 0xb4643a, camp: 0xe8c18a, snow: 0xf3e3c8, peakLow: 0xb5652f, peakHigh: 0xd08a52 },
            water: null, waterLevel: null,
            decor: { rocks: 110, bushes: 35, grass: 160, flowers: 25, flowerColors: [0xffeb3b, 0xff7043], logs: 4, ferns: 0, agaves: 70, bushColor: 0x8a9a4a, grassColor: 0xc9b46a, rockColor: 0xc0703f },
            dominantTreeId: 6,
            plantRange: [97, 144],
            hives: [
                { id: 11, name: 'Colmena del Desfiladero Árido', pos: { x: -60, z: -55 }, favPlantId: 100 },
                { id: 12, name: 'Colmena del Oasis de Pitayos', pos: { x: 75, z: 40 }, favPlantId: 109 },
                { id: 13, name: 'Colmena de la Cueva Rojiza', pos: { x: -50, z: 80 }, favPlantId: 119 },
                { id: 14, name: 'Colmena de los Agaves Silvestres', pos: { x: 80, z: -75 }, favPlantId: 129 },
                { id: 15, name: 'Colmena del Alto del Cañón', pos: { x: -85, z: 25 }, favPlantId: 139 }
            ]
        },
        {
            id: 4,
            name: 'Mapa 4: Laderas Doradas del Guayacán',
            shortTitle: 'Laderas del Guayacán',
            desc: 'Lomas en temporada seca: los guayacanes florecen sin hojas y sus pétalos dorados caen con el viento.',
            climate: '🍂 Cálido subhúmedo · temporada seca (feb-abr)',
            weather: 'petals',
            fauna: [['conejo', 4], ['iguana', 3], ['chachalaca', 3], ['venado', 2], ['urraca', 2]],
            sky: { top: 0x5fa6e6, horizon: 0xfbe6b0, bottom: 0xc7b74a },
            fogDensity: 0.0031,
            sun: 0xffefc0, hemiSky: 0xfff8e1, hemiGround: 0x8a7a22,
            ground: { low: 0xb3a947, mid: 0xc9b65a, high: 0x9a8e3c, dirt: 0x9a7a40, rock: 0xa39a7c, camp: 0xd9c08a, snow: 0xfaf3df, peakLow: 0x8f8a55, peakHigh: 0xb3a97a },
            water: 0x4fb3d9, waterLevel: -5.2,
            decor: { rocks: 50, bushes: 70, grass: 460, flowers: 140, flowerColors: [0xffd600, 0xffab00, 0xffffff], logs: 8, ferns: 0, agaves: 15, bushColor: 0x7f9a2a, grassColor: 0xc0ca33, rockColor: 0xa59c84 },
            dominantTreeId: 4,
            plantRange: [145, 191],
            hives: [
                { id: 16, name: 'Colmena del Alto del Oro', pos: { x: 70, z: -60 }, favPlantId: 148 },
                { id: 17, name: 'Colmena del Claror Silvestre', pos: { x: -60, z: -75 }, favPlantId: 157 },
                { id: 18, name: 'Colmena de la Cresta Floreciente', pos: { x: 80, z: 70 }, favPlantId: 167 },
                { id: 19, name: 'Colmena de la Loma Soleada', pos: { x: -80, z: 40 }, favPlantId: 177 },
                { id: 20, name: 'Colmena del Manantial Dorado', pos: { x: 20, z: -90 }, favPlantId: 187 }
            ]
        },
        {
            id: 5,
            name: 'Mapa 5: Barranca del Papelillo · Sierra de Amula',
            shortTitle: 'Barranca de la Sierra',
            desc: 'Barrancas cobrizas al pie de la sierra, donde sube la neblina fresca de la montaña al atardecer.',
            climate: '🌫️ Templado subhúmedo de montaña · neblina',
            weather: 'mist',
            sunIntensity: 0.7, hemiIntensity: 0.62,
            fauna: [['ardilla', 4], ['coati', 3], ['venado', 3], ['chachalaca', 2], ['urraca', 2]],
            sky: { top: 0x5f78a8, horizon: 0xe8c2a8, bottom: 0x8a4a30 },
            fogDensity: 0.0052,
            sun: 0xffe0c0, hemiSky: 0xffe9dc, hemiGround: 0x6d3b26,
            ground: { low: 0x9c5a32, mid: 0xb06a3c, high: 0x8a4b2b, dirt: 0x6d3b26, rock: 0x7a4a36, camp: 0xc9946a, snow: 0xf2e2d6, peakLow: 0x7a3f28, peakHigh: 0xa0603e },
            water: 0x5a9ab8, waterLevel: -7.0,
            decor: { rocks: 120, bushes: 60, grass: 220, flowers: 40, flowerColors: [0xff7043, 0xffffff, 0xffca28], logs: 6, ferns: 0, agaves: 20, bushColor: 0x6b7f2a, grassColor: 0xa1a04a, rockColor: 0x8d4f36 },
            dominantTreeId: 5,
            plantRange: [192, 238],
            hives: [
                { id: 21, name: 'Colmena del Risco del Copal', pos: { x: -80, z: 30 }, favPlantId: 195 },
                { id: 22, name: 'Colmena del Papelillo Centenario', pos: { x: 65, z: -75 }, favPlantId: 204 },
                { id: 23, name: 'Colmena del Despeñadero Cobrizo', pos: { x: 45, z: 80 }, favPlantId: 214 },
                { id: 24, name: 'Colmena de la Cañada Resinosa', pos: { x: -65, z: -70 }, favPlantId: 224 },
                { id: 25, name: 'Colmena del Vértice Balsámico', pos: { x: 85, z: 45 }, favPlantId: 234 }
            ]
        }
        ,
        {
            id: 6,
            name: 'Mapa 6: Bosque Mesófilo de Montaña',
            shortTitle: 'Bosque nublado de la sierra',
            desc: 'Bosque de niebla en lo alto de la sierra: encinos con musgo, pinos, liquidámbares y helechos arborescentes muy juntos.',
            climate: '☁️ Templado húmedo de montaña · neblina casi todo el año',
            weather: 'mist',
            sunIntensity: 0.34, hemiIntensity: 0.86,
            treeCount: 110,
            denseForest: { count: 2300, spacing: 3.6, kinds: [['encino', 0.4], ['pino', 0.25], ['helecho', 0.2], ['liquidambar', 0.15]] },
            mistBanks: 10,
            fauna: [['ardilla', 5], ['venado', 3], ['coati', 3], ['chachalaca', 3], ['urraca', 2]],
            sky: { top: 0x8796a3, horizon: 0xc7d0d4, bottom: 0x55665a },
            fogDensity: 0.0125,
            sun: 0xe8eef2, hemiSky: 0xe3ecef, hemiGround: 0x2f4a2c,
            ground: { low: 0x34532a, mid: 0x46682f, high: 0x2c4624, dirt: 0x4a3a2a, rock: 0x6a7068, camp: 0x6b5a44, snow: 0xe6ecec, peakLow: 0x3b4f3f, peakHigh: 0x66756c },
            water: null, waterLevel: null,
            decor: { rocks: 60, bushes: 130, grass: 220, flowers: 45, flowerColors: [0xe91e63, 0xffffff, 0xff7043, 0xba68c8], logs: 32, ferns: 280, agaves: 0, bushColor: 0x2e5a2a, grassColor: 0x557d36, rockColor: 0x6f7a62 },
            dominantTreeId: 3,
            plantRange: [239, 286],
            hives: [
                { id: 26, name: 'Colmena del Encino Musgoso', pos: { x: 60, z: -50 }, favPlantId: 242 },
                { id: 27, name: 'Colmena del Helechal Nublado', pos: { x: -70, z: 55 }, favPlantId: 251 },
                { id: 28, name: 'Colmena del Pino Centenario', pos: { x: -60, z: -70 }, favPlantId: 261 },
                { id: 29, name: 'Colmena de la Cumbre Brumosa', pos: { x: 75, z: 60 }, favPlantId: 271 },
                { id: 30, name: 'Colmena del Liquidámbar', pos: { x: 5, z: 95 }, favPlantId: 281 }
            ]
        }
    ];

    // Hábitat (mapa) de cada especie según su id
    const TOTAL_HIVES = MAP_CONFIGS.reduce((n, m) => n + m.hives.length, 0);

    function mapIdForPlant(plantId) {
        const cfg = MAP_CONFIGS.find(m => plantId >= m.plantRange[0] && plantId <= m.plantRange[1]);
        return cfg ? cfg.id : null;
    }

    // ------------------------------------------------------------------------
    // 3. ESTADO GLOBAL DEL JUEGO
    // ------------------------------------------------------------------------
    const MAX_HEARTS = 3;

    const GameState = {
        player: {
            pos: new THREE.Vector3(0, 2, 0),
            rot: new THREE.Euler(0, 0, 0, 'YXZ'),
            vel: new THREE.Vector3(),
            onGround: false,
            hearts: MAX_HEARTS,
            maxHearts: MAX_HEARTS,
            invuln: 0,
            stamina: 100,
            isSprinting: false,
            stingCooldown: 0,
            attackCooldown: 0,
            carryingHive: null,
            walkCycle: 0,
            inventory: [
                { id: 1, name: 'Dicliptera resupinata', count: 2, type: 'mixta', icon: '🌸' },
                null, null, null, null
            ],
            selectedSlot: 0
        },
        thirdPerson: false,
        activePrompt: null,
        honeyCollected: 0,
        keys: {},
        currentMapId: 1,
        inBossArena: false,
        isDefeated: false,
        // Modo de dispositivo (pc o mobile) y entradas táctiles
        deviceMode: 'pc',
        touchMove: { x: 0, y: 0 },
        touchSprinting: false,
        // Seguimiento de mapas completados
        mapProgress: {
            1: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false },
            2: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false },
            3: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false },
            4: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false },
            5: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false },
            6: { plantsExamined: new Set(), treesExamined: new Set(), hivesPacified: new Set(), completed: false }
        },
        totalPlantsDiscovered: new Set(),
        pacifiedHives: new Set(),
        unlockedMaps: new Set([1]),
        // Estado del Boss (se rellena al entrar a la arena)
        boss: { active: false, defeated: false, mesh: null }
    };

    // ------------------------------------------------------------------------
    // 4. MOTOR THREE.JS Y ESCENA
    // ------------------------------------------------------------------------
    const LP = window.LowPoly;

    let scene, camera, renderer, clock;
    let playerMesh, carriedHiveMesh, playerRig;
    let terrainMesh, waterMesh, skyDome;
    let hemiLight, dirLight;
    let treeInstances = [];      // registros lógicos de árboles (posición, radio, especie)
    let plantObjects = [];
    let hiveObjects = [];
    let mapObjects = [];         // todo lo que se elimina al cambiar de mapa
    let staticColliders = [];    // rocas grandes, troncos, campamento
    let cloudObjects = [];
    let fxList = [];             // efectos temporales animados en el bucle principal
    let campfireLight, campFlames;
    let campsiteGroup;
    let inspectionRenderer, inspectionScene, inspectionCamera, inspectionMesh;

    // Dimensiones del mapa
    const MAP_RADIUS = 260;
    const MOUNTAIN_START = 200;

    // Rejilla de terreno facetado (la altura física coincide exactamente con las caras)
    const TERRAIN_HALF = 290;
    const CELL = 5;
    const GRID_N = Math.round((TERRAIN_HALF * 2) / CELL);
    let heightGrid = null;
    let heightGridMap = null;

    function currentCfg() {
        return MAP_CONFIGS.find(m => m.id === GameState.currentMapId) || MAP_CONFIGS[0];
    }

    function rawHeight(x, z, mapId) {
        const dist = Math.sqrt(x * x + z * z);
        const cfg = MAP_CONFIGS.find(m => m.id === mapId) || MAP_CONFIGS[0];

        let h = 0;
        if (mapId === 1) {
            h = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 2.8 + Math.sin(x * 0.015 + z * 0.015) * 3.5;
        } else if (mapId === 2) {
            h = Math.sin(x * 0.05) * Math.cos(z * 0.05) * 4.2 + Math.cos(x * 0.02) * 4.0;
        } else if (mapId === 3) {
            h = Math.sin(x * 0.06) * 6.5 + Math.cos(z * 0.04) * 5.0;
            // Mesetas escalonadas típicas de cañón
            h = Math.round(h / 2.2) * 2.2 * 0.7 + h * 0.3;
        } else if (mapId === 4) {
            h = (Math.sin(x * 0.03) + Math.cos(z * 0.03)) * 4.5 + (x * 0.02);
        } else if (mapId === 5) {
            h = Math.sin(x * 0.05 + z * 0.05) * 7.0 - (dist * 0.03);
        } else if (mapId === 6) {
            // Laderas de montaña: lomas altas y cañadas
            h = Math.sin(x * 0.025) * Math.cos(z * 0.03) * 10 + Math.sin((x - z) * 0.018) * 7 + Math.cos(x * 0.06 + z * 0.04) * 2.5 + dist * 0.025;
        }
        // Rugosidad suave para que las facetas se aprecien
        h += Math.sin(x * 0.21 + z * 0.13) * 0.35 + Math.cos(z * 0.19 - x * 0.07) * 0.3;

        // Lechos de lagos (agua poco profunda)
        if (cfg.waterLevel != null) {
            const bed = cfg.waterLevel - 0.9;
            if (h < bed) h = bed + (h - bed) * 0.25;
        }

        // Plataformas secas alrededor de las colmenas
        if (cfg.waterLevel != null) {
            for (const hv of cfg.hives) {
                const d = Math.hypot(x - hv.pos.x, z - hv.pos.z);
                if (d < 9) {
                    const minH = cfg.waterLevel + 0.9;
                    if (h < minH) h = h + (minH - h) * (1 - d / 9);
                }
            }
        }

        if (dist > MOUNTAIN_START) {
            const factor = (dist - MOUNTAIN_START) / (MAP_RADIUS - MOUNTAIN_START);
            const mtnRidge = Math.pow(factor, 2.2) * 55;
            const jagged = Math.sin(x * 0.15) * Math.cos(z * 0.15) * 10 * factor;
            h += mtnRidge + jagged;
        }

        if (dist < 26) {
            const campFactor = dist / 26;
            h = h * campFactor * 0.2;
        }
        return h;
    }

    function buildHeightGrid(mapId) {
        const n = GRID_N + 1;
        heightGrid = new Float32Array(n * n);
        for (let j = 0; j < n; j++) {
            for (let i = 0; i < n; i++) {
                heightGrid[j * n + i] = rawHeight(-TERRAIN_HALF + i * CELL, -TERRAIN_HALF + j * CELL, mapId);
            }
        }
        heightGridMap = mapId;
    }

    function getTerrainHeight(x, z) {
        if (GameState.inBossArena) return 0;
        if (!heightGrid || heightGridMap !== GameState.currentMapId) buildHeightGrid(GameState.currentMapId);
        const n = GRID_N + 1;
        let fx = (x + TERRAIN_HALF) / CELL, fz = (z + TERRAIN_HALF) / CELL;
        fx = Math.max(0, Math.min(GRID_N - 0.0001, fx));
        fz = Math.max(0, Math.min(GRID_N - 0.0001, fz));
        const i = Math.floor(fx), j = Math.floor(fz);
        const u = fx - i, v = fz - j;
        const h00 = heightGrid[j * n + i], h10 = heightGrid[j * n + i + 1];
        const h01 = heightGrid[(j + 1) * n + i], h11 = heightGrid[(j + 1) * n + i + 1];
        if (u >= v) return h00 + u * (h10 - h00) + v * (h11 - h10);
        return h00 + v * (h01 - h00) + u * (h11 - h01);
    }

    function isUnderWater(x, z, margin) {
        const cfg = currentCfg();
        if (cfg.waterLevel == null || GameState.inBossArena) return false;
        return getTerrainHeight(x, z) < cfg.waterLevel + (margin || 0.3);
    }

    function initEngine() {
        const container = document.getElementById('canvas-container');
        clock = new THREE.Clock();

        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x87ceeb);
        scene.fog = new THREE.FogExp2(0xcfe8f0, 0.0042);

        camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1500);

        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        // Salida lineal: los colores de las paletas low poly se ven tal cual se definen
        renderer.outputEncoding = THREE.LinearEncoding;
        container.appendChild(renderer.domElement);

        skyDome = LP.skyDome(0x4f9ee0, 0xcfe8f0, 0x9fc28a);
        scene.add(skyDome);

        hemiLight = new THREE.HemisphereLight(0xe8f5ff, 0x6d8f3a, 0.62);
        scene.add(hemiLight);

        dirLight = new THREE.DirectionalLight(0xfff4dc, 0.95);
        dirLight.position.set(60, 110, 45);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 10;
        dirLight.shadow.camera.far = 320;
        const shadowDist = 75;
        dirLight.shadow.camera.left = -shadowDist;
        dirLight.shadow.camera.right = shadowDist;
        dirLight.shadow.camera.top = shadowDist;
        dirLight.shadow.camera.bottom = -shadowDist;
        dirLight.shadow.bias = -0.0008;
        scene.add(dirLight);
        scene.add(dirLight.target);

        createPlayerAvatar();
        initInspectionViewport();
        setupInputHandlers();

        loadMap(1);

        updateHUD();
        renderJournal();

        window.addEventListener('resize', onWindowResize);
    }

    function applyAtmosphere(sky, fogDensity, sun, sunIntensity, hemiSky, hemiGround, hemiIntensity) {
        LP.setSkyColors(skyDome, sky.top, sky.horizon, sky.bottom);
        scene.background.setHex(sky.horizon);
        scene.fog.color.setHex(sky.horizon);
        scene.fog.density = fogDensity;
        dirLight.color.setHex(sun);
        dirLight.intensity = sunIntensity;
        hemiLight.color.setHex(hemiSky);
        hemiLight.groundColor.setHex(hemiGround);
        hemiLight.intensity = hemiIntensity;
    }

    // ------------------------------------------------------------------------
    // 5. CARGA Y REGENERACIÓN DE MAPAS
    // ------------------------------------------------------------------------
    function loadMap(mapId) {
        GameState.inBossArena = false;
        document.body.classList.remove('in-arena');
        GameState.currentMapId = mapId;
        const cfg = MAP_CONFIGS.find(m => m.id === mapId) || MAP_CONFIGS[0];

        document.getElementById('boss-hud').style.display = 'none';
        hideBossWarning();
        updatePollenHUD();

        applyAtmosphere(cfg.sky, cfg.fogDensity, cfg.sun, cfg.sunIntensity || 0.85, cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity || 0.55);
        document.getElementById('biome-name').innerText = cfg.name;

        cleanupMapEntities();
        buildHeightGrid(mapId);

        // Semilla fija por mapa: el escenario se reconoce al volver
        LP.setRandom(LP.seeded(1000 + mapId * 7919));
        createTerrain(cfg);
        createWater(cfg);
        createMountains(cfg);
        createCampsite();
        spawnForestTrees(cfg);
        spawnDenseForest(cfg);
        spawnDecor(cfg);
        spawnMistBanks(cfg);
        spawnClouds();
        spawnBeeHives(cfg);
        spawnBiomePlants(cfg);
        spawnFauna(cfg);
        LP.setRandom(Math.random);
        setWeather(cfg.weather);
        const climateEl = document.getElementById('biome-climate');
        if (climateEl) climateEl.innerText = cfg.climate || '';

        GameState.player.pos.set(0, getTerrainHeight(0, 0) + 1.8, 4);
        GameState.player.vel.set(0, 0, 0);

        renderJournal();
        updateHUD();
    }

    function addMapObject(obj) {
        scene.add(obj);
        mapObjects.push(obj);
        return obj;
    }

    function cleanupMapEntities() {
        mapObjects.forEach(o => {
            scene.remove(o);
            o.traverse(c => { if (c.isMesh && c.geometry && !c.geometry.userData.shared) c.geometry.dispose(); });
        });
        mapObjects = [];
        terrainMesh = null; waterMesh = null; campsiteGroup = null; campfireLight = null; campFlames = null;
        treeInstances = [];
        plantObjects = [];
        hiveObjects = [];
        staticColliders = [];
        cloudObjects = [];
        faunaObjects = [];
        fxList.forEach(fx => fx.dispose && fx.dispose());
        fxList = [];
        destroyBossArena();
    }

    function createTerrain(cfg) {
        const n = GRID_N + 1;
        const P = [];
        const C = [];
        const pal = cfg.ground;
        const col = new THREE.Color();
        const cLow = new THREE.Color(pal.low), cMid = new THREE.Color(pal.mid), cHigh = new THREE.Color(pal.high);
        const cDirt = new THREE.Color(pal.dirt), cRock = new THREE.Color(pal.rock), cCamp = new THREE.Color(pal.camp);
        const cSnow = new THREE.Color(pal.snow), cPeakLow = new THREE.Color(pal.peakLow), cPeakHigh = new THREE.Color(pal.peakHigh);
        const cShore = cCamp.clone().lerp(cDirt, 0.3);
        const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), nrm = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();

        let minH = Infinity, maxH = -Infinity;
        for (let k = 0; k < heightGrid.length; k++) {
            const gx = -TERRAIN_HALF + (k % n) * CELL, gz = -TERRAIN_HALF + Math.floor(k / n) * CELL;
            if (Math.hypot(gx, gz) < MOUNTAIN_START) { minH = Math.min(minH, heightGrid[k]); maxH = Math.max(maxH, heightGrid[k]); }
        }

        const pushTri = (a, b, c) => {
            v0.set(a[0], a[1], a[2]); v1.set(b[0], b[1], b[2]); v2.set(c[0], c[1], c[2]);
            e1.subVectors(v1, v0); e2.subVectors(v2, v0); nrm.crossVectors(e1, e2).normalize();
            const cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3;
            const dist = Math.hypot(cx, cz);
            const slope = 1 - nrm.y;
            const noise = Math.sin(cx * 0.045) * Math.cos(cz * 0.06) + Math.sin(cx * 0.11 + cz * 0.09) * 0.5;

            if (dist > MOUNTAIN_START + 6) {
                const t = Math.min(1, (cy - 5) / 50);
                col.copy(cPeakLow).lerp(cPeakHigh, Math.max(0, t));
                if (cy > 42 && nrm.y > 0.55) col.copy(cSnow);
            } else if (dist < 15) {
                col.copy(cCamp).lerp(cDirt, Math.max(0, (dist - 10) / 10));
            } else if (cfg.waterLevel != null && cy < cfg.waterLevel + 0.35) {
                col.copy(cShore).lerp(cDirt, Math.random() * 0.25);
            } else if (slope > 0.2) {
                col.copy(cRock).lerp(cDirt, Math.random() * 0.4);
            } else if (slope > 0.11) {
                col.copy(cDirt).lerp(cHigh, 0.4 + Math.random() * 0.3);
            } else {
                const t = (cy - minH) / Math.max(1, (maxH - minH));
                col.copy(cLow).lerp(cMid, Math.max(0, Math.min(1, 0.5 + noise * 0.5)));
                col.lerp(cHigh, Math.max(0, t - 0.55) * 1.6);
            }
            const s = 0.93 + Math.random() * 0.14;
            for (let k = 0; k < 3; k++) C.push(Math.min(1, col.r * s), Math.min(1, col.g * s), Math.min(1, col.b * s));
            P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        };

        for (let j = 0; j < GRID_N; j++) {
            for (let i = 0; i < GRID_N; i++) {
                const x0 = -TERRAIN_HALF + i * CELL, z0 = -TERRAIN_HALF + j * CELL;
                const x1 = x0 + CELL, z1 = z0 + CELL;
                const p00 = [x0, heightGrid[j * n + i], z0];
                const p10 = [x1, heightGrid[j * n + i + 1], z0];
                const p01 = [x0, heightGrid[(j + 1) * n + i], z1];
                const p11 = [x1, heightGrid[(j + 1) * n + i + 1], z1];
                pushTri(p00, p11, p10);
                pushTri(p00, p01, p11);
            }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        geo.computeVertexNormals();
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
        terrainMesh = new THREE.Mesh(geo, mat);
        terrainMesh.receiveShadow = true;
        addMapObject(terrainMesh);
    }

    function createWater(cfg) {
        if (cfg.waterLevel == null) return;
        // Agua facetada: anillos con ondulación animada por vértice
        const geo = new THREE.CircleGeometry(MOUNTAIN_START + 4, 48).toNonIndexed();
        geo.rotateX(-Math.PI / 2);
        const pa = geo.attributes.position;
        for (let i = 0; i < pa.count; i++) {
            const x = pa.getX(i), z = pa.getZ(i);
            if (Math.hypot(x, z) > 2) {
                pa.setX(i, x + Math.sin(z * 0.3) * 1.2);
                pa.setZ(i, z + Math.cos(x * 0.3) * 1.2);
            }
        }
        geo.computeVertexNormals();
        const mat = new THREE.MeshLambertMaterial({ color: cfg.water, transparent: true, opacity: 0.84, emissive: new THREE.Color(cfg.water).multiplyScalar(0.08) });
        waterMesh = new THREE.Mesh(geo, mat);
        waterMesh.position.y = cfg.waterLevel;
        waterMesh.userData.baseY = cfg.waterLevel;
        addMapObject(waterMesh);
    }

    function createMountains(cfg) {
        const parts = [];
        const pal = { low: cfg.ground.peakLow, high: cfg.ground.peakHigh, snow: cfg.id === 3 ? null : cfg.ground.snow };
        const ringCount = 64;
        for (let i = 0; i < ringCount; i++) {
            const a = (i / ringCount) * Math.PI * 2 + LP.range(-0.03, 0.03);
            const r = MOUNTAIN_START + 55 + LP.range(0, 40);
            const x = Math.cos(a) * r, z = Math.sin(a) * r;
            const base = rawHeight(Math.cos(a) * Math.min(r, 280), Math.sin(a) * Math.min(r, 280), cfg.id) - 22;
            parts.push(...LP.peakParts(x, base, z, LP.range(24, 40), LP.range(40, 75), pal));
        }
        // Segunda cordillera lejana
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2 + LP.range(0, 0.1);
            const r = 430 + LP.range(0, 60);
            parts.push(...LP.peakParts(Math.cos(a) * r, 10, Math.sin(a) * r, LP.range(50, 80), LP.range(90, 150), pal));
        }
        const mtn = LP.mesh(parts, null, false);
        addMapObject(mtn);
    }

    function createCampsite() {
        const camp = LP.campsite(getTerrainHeight);
        campsiteGroup = camp.group;
        campFlames = camp.flames;
        campfireLight = new THREE.PointLight(0xff8a2a, 2.0, 16);
        campfireLight.position.copy(camp.firePos).add(new THREE.Vector3(0, 1.0, 0));
        campsiteGroup.add(campfireLight);

        camp.posterMat.map = makePosterTexture();
        camp.posterMat.needsUpdate = true;

        addMapObject(campsiteGroup);

        staticColliders.push(
            { x: -7, z: -5, r: 2.8 },   // Tienda
            { x: 4.0, z: -2.0, r: 1.4 }, // Mesa de campo
            { x: 0, z: -2, r: 0.9 },     // Fogata
            { x: -1.4, z: -8.5, r: 0.3 }, { x: 1.4, z: -8.5, r: 0.3 }, // Postes del cartel
            { x: -3.4, z: 3.8, r: 0.9 }, { x: -3.3, z: 5.2, r: 0.5 }
        );
    }

    // Cartel del campamento dibujado en canvas (funciona también abriendo el juego con file://)
    let posterTexture = null;
    function makePosterTexture() {
        if (posterTexture) return posterTexture;
        const cv = document.createElement('canvas');
        cv.width = 512; cv.height = 370;
        const g = cv.getContext('2d');
        const grd = g.createLinearGradient(0, 0, 0, cv.height);
        grd.addColorStop(0, '#2e7d4f'); grd.addColorStop(1, '#173d2a');
        g.fillStyle = grd; g.fillRect(0, 0, cv.width, cv.height);
        // Montañas facetadas
        const tri = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
        tri([0, 300, 110, 170, 220, 300], '#3f8f5f'); tri([110, 170, 220, 300, 150, 300], '#2f6f4a');
        tri([180, 300, 330, 140, 480, 300], '#4ea06c'); tri([330, 140, 480, 300, 360, 300], '#3a7f55');
        tri([0, 370, 0, 290, 512, 300, 512, 370], '#8bc34a');
        // Abeja low poly
        tri([420, 70, 455, 55, 470, 85, 435, 100], '#ffc107'); tri([435, 100, 470, 85, 460, 105], '#f9a825');
        tri([440, 60, 430, 30, 455, 50], '#e3f2fd'); tri([455, 55, 470, 28, 470, 60], '#bbdefb');
        g.fillStyle = '#212121'; g.fillRect(445, 62, 6, 34);
        g.fillStyle = '#fff8e1'; g.font = 'bold 46px Georgia, serif'; g.textAlign = 'left';
        g.fillText('Eco-Botánica 3D', 28, 70);
        g.fillStyle = '#ffd54f'; g.font = 'bold 22px Segoe UI, sans-serif';
        g.fillText('Expedición: flora nativa y abejas', 28, 104);
        g.fillStyle = '#ffffff'; g.font = '19px Segoe UI, sans-serif';
        ['🌸 Registra 286 especies nativas', '🌲 Encuentra los 6 árboles endémicos', '🐝 Domestica nidos: +1 ❤ cada uno', '👾 Vence al Titán y libera a la Reina'].forEach((t, i) => g.fillText(t, 30, 150 + i * 32));
        posterTexture = new THREE.CanvasTexture(cv);
        return posterTexture;
    }

    // ---- Retexturizado facetado de los 6 árboles de los .blend ----
    // Paletas naturales por especie (3 tonos de follaje + corteza + detalles)
    const TREE_STYLE = {
        1: { leaf: [0x22391c, 0x3d6329, 0x7b9b48], bark: 0x5b4636, barkLight: 0x86705c, lichen: 0x8f9a7a, accent: 0xd8c56a, accentRate: 0.02 },
        2: { leaf: [0x2a4520, 0x527832, 0x9ab85c], bark: 0x66574a, barkLight: 0x9a8a78, lichen: 0xa3a58c, accent: 0xe6e0c0, accentRate: 0.04 },
        3: { leaf: [0x1c3620, 0x37602e, 0x74995a], bark: 0x77826b, barkLight: 0xa2ab93, lichen: 0x9eae86, accent: 0xe8d6dc, accentRate: 0.015 },
        4: { leaf: [0x8f600c, 0xd29c1d, 0xf3d04c], bark: 0x4a3a2c, barkLight: 0x6e5946, lichen: 0x8a8a6a, accent: 0x6f8a3a, accentRate: 0.08 },
        5: { leaf: [0x2b4520, 0x52742d, 0x93ad55], bark: 0x93462d, barkLight: 0xc88262, lichen: 0xd9a084, accent: 0xc9b25a, accentRate: 0.02 },
        6: { leaf: [0x2a4a40, 0x4b7a62, 0x88aa88], bark: 0x3d584a, barkLight: 0x5f7d68, lichen: 0x9fb59a, accent: 0xf0efe2, accentRate: 0.02 }
    };
    // Compatibilidad con los dibujos de la bitácora
    Object.values(TREE_STYLE).forEach(st => { st.leafDark = st.leaf[0]; st.leafLight = st.leaf[2]; st.accent = [st.accent, st.leaf[2]]; });
    const treeGeoCache = {};

    // Ruido suave para formar "racimos" de hojas y vetas de corteza
    function clumpNoise(x, y, z, f) {
        return (Math.sin(x * f + y * f * 0.7) * Math.sin(z * f * 1.3 - y * f * 0.5) + Math.sin((x - z) * f * 0.6 + y * f * 1.7) * 0.5) / 1.5;
    }

    function buildTreeGeometry(i) {
        const key = `arbol_${i}`;
        if (treeGeoCache[key]) return treeGeoCache[key];
        const tData = window.TREE_MODELS && window.TREE_MODELS[key];
        if (!tData) return null;

        const style = TREE_STYLE[i];
        const V = tData.vertices, I = tData.indices, T = tData.vertTypes;
        const triCount = I.length / 3;
        const P = new Float32Array(triCount * 9);
        const C = new Float32Array(triCount * 9);

        let fMin = Infinity, fMax = -Infinity, rMax = 0, tMax = 0;
        for (let v = 0; v < tData.numVerts; v++) {
            const y = V[v * 3 + 1];
            const r = Math.hypot(V[v * 3], V[v * 3 + 2]);
            if (T && T[v] === 0) { tMax = Math.max(tMax, y); continue; }
            fMin = Math.min(fMin, y); fMax = Math.max(fMax, y); rMax = Math.max(rMax, r);
        }

        const rnd = LP.seeded(4242 + i * 101);
        const leaf = style.leaf.map(c => new THREE.Color(c));
        const bark = new THREE.Color(style.bark), barkLight = new THREE.Color(style.barkLight), lichen = new THREE.Color(style.lichen);
        const accent = new THREE.Color(style.accent[0]);
        const col = new THREE.Color();
        const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();

        for (let t = 0; t < triCount; t++) {
            const ia = I[t * 3], ib = I[t * 3 + 1], ic = I[t * 3 + 2];
            a.set(V[ia * 3], V[ia * 3 + 1], V[ia * 3 + 2]);
            b.set(V[ib * 3], V[ib * 3 + 1], V[ib * 3 + 2]);
            c.set(V[ic * 3], V[ic * 3 + 1], V[ic * 3 + 2]);
            P.set([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z], t * 9);

            n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
            const cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3, cz = (a.z + b.z + c.z) / 3;
            const cr = Math.hypot(cx, cz);
            const trunkVotes = T ? ((T[ia] === 0) + (T[ib] === 0) + (T[ic] === 0)) : (cy < 0.3 ? 3 : 0);

            if (trunkVotes >= 2) {
                // Corteza: vetas verticales, grietas oscuras, base sombreada y manchas de líquen
                const ang = Math.atan2(cz, cx);
                const streak = 0.5 + 0.5 * Math.sin(ang * 11 + cy * 6);
                const crack = clumpNoise(cx, cy * 3, cz, 40);
                col.copy(bark).lerp(barkLight, streak * 0.5 + rnd() * 0.15);
                if (crack < -0.45) col.multiplyScalar(0.7);
                const hk = Math.min(1, cy / Math.max(0.05, tMax));
                col.multiplyScalar(0.62 + hk * 0.38);
                if (clumpNoise(cx + 3, cy, cz, 25) > 0.55 && rnd() < 0.7) col.lerp(lichen, 0.55);
            } else {
                const h = (cy - fMin) / Math.max(0.001, fMax - fMin);
                const out = cr / Math.max(0.001, rMax);
                const clump = clumpNoise(cx, cy, cz, 14) * 0.5 + 0.5;
                const sun = Math.max(0, n.y) * 0.3 + Math.max(0, n.x * 0.35 + n.z * 0.25) * 0.12;
                // Oclusión: el interior y la parte baja de la copa son más oscuros
                const occl = Math.min(1, out * 1.1) * 0.25 + h * 0.3;
                let k = 0.1 + occl + sun + clump * 0.25 + (rnd() - 0.5) * 0.08;
                if (n.y < -0.35) k *= 0.6;
                k = Math.max(0, Math.min(1, k));
                if (k < 0.5) col.copy(leaf[0]).lerp(leaf[1], k / 0.5);
                else col.copy(leaf[1]).lerp(leaf[2], (k - 0.5) / 0.5);
                // Ligera variación de tono hoja a hoja
                col.offsetHSL((rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.06, 0);
                if (n.y > 0 && h > 0.4 && rnd() < style.accentRate) col.lerp(accent, 0.75);
            }
            const s = 0.97 + rnd() * 0.06;
            for (let k = 0; k < 3; k++) {
                C[t * 9 + k * 3] = Math.min(1, col.r * s);
                C[t * 9 + k * 3 + 1] = Math.min(1, col.g * s);
                C[t * 9 + k * 3 + 2] = Math.min(1, col.b * s);
            }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        geo.userData.shared = true;
        treeGeoCache[key] = geo;
        return geo;
    }

    const treeMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });

    function spawnForestTrees(cfg) {
        if (!window.TREE_MODELS) return;
        const totalTrees = cfg.treeCount || 210;
        const placements = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
        let attempts = 0;
        while (attempts < totalTrees * 4 && Object.values(placements).reduce((s, a) => s + a.length, 0) < totalTrees) {
            attempts++;
            const angle = LP.rand() * Math.PI * 2;
            const dist = 22 + LP.rand() * (MOUNTAIN_START - 30);
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            if (isUnderWater(x, z, 0.4)) continue;
            if (cfg.hives.some(h => Math.hypot(h.pos.x - x, h.pos.z - z) < 7)) continue;
            const y = getTerrainHeight(x, z);

            let treeTypeIdx = Math.floor(LP.rand() * 6) + 1;
            if (LP.rand() < 0.4) treeTypeIdx = cfg.dominantTreeId;
            const scale = 5.5 + LP.rand() * 3.5;
            placements[treeTypeIdx].push({ x, y: y - 0.1, z, scale, rotY: LP.rand() * Math.PI * 2 });
        }

        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
        const tintCol = new THREE.Color();
        for (let i = 1; i <= 6; i++) {
            const list = placements[i];
            if (!list.length) continue;
            const geo = buildTreeGeometry(i);
            if (!geo) continue;
            const inst = new THREE.InstancedMesh(geo, treeMaterial, list.length);
            inst.castShadow = true;
            inst.receiveShadow = true;
            list.forEach((t, k) => {
                e.set(0, t.rotY, 0);
                q.setFromEuler(e);
                m.compose(p.set(t.x, t.y, t.z), q, s.set(t.scale, t.scale, t.scale));
                inst.setMatrixAt(k, m);
                const v = 0.86 + LP.rand() * 0.2;
                inst.setColorAt(k, tintCol.setRGB(v * (0.95 + LP.rand() * 0.08), v, v * (0.93 + LP.rand() * 0.08)));
                treeInstances.push({ userData: { type: 'tree', treeId: i, radius: 1.0 * (t.scale / 6.0), x: t.x, z: t.z } });
            });
            inst.instanceMatrix.needsUpdate = true;
            if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
            addMapObject(inst);
        }
    }

    // ---- Bosque denso (mapa de montaña): árboles ligeros instanciados muy juntos ----
    function spawnDenseForest(cfg) {
        const df = cfg.denseForest;
        if (!df) return;
        const lists = {};
        df.kinds.forEach(([k]) => lists[k] = []);
        const pickKind = () => {
            let r = LP.rand();
            for (const [k, w] of df.kinds) { if ((r -= w) <= 0) return k; }
            return df.kinds[0][0];
        };
        const sp = df.spacing;
        let placed = 0;
        const cells = [];
        for (let gx = -MOUNTAIN_START; gx <= MOUNTAIN_START; gx += sp) for (let gz = -MOUNTAIN_START; gz <= MOUNTAIN_START; gz += sp) cells.push([gx, gz]);
        // Orden aleatorio de celdas para repartir el bosque por todo el mapa
        for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(LP.rand() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
        for (const [gx, gz] of cells) {
            if (placed >= df.count) break;
            const x = gx + (LP.rand() - 0.5) * sp * 0.8, z = gz + (LP.rand() - 0.5) * sp * 0.8;
            const d = Math.hypot(x, z);
            if (d < 22 || d > MOUNTAIN_START - 6) continue;
            if (cfg.hives.some(h => Math.hypot(h.pos.x - x, h.pos.z - z) < 8)) continue;
            if (isUnderWater(x, z, 0.4)) continue;
            const kind = pickKind();
            lists[kind].push({ x, z, y: getTerrainHeight(x, z) - 0.15, s: 0.8 + LP.rand() * 0.55, r: LP.rand() * Math.PI * 2 });
            placed++;
        }
        const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), tint = new THREE.Color();
        Object.entries(lists).forEach(([kind, list]) => {
            if (!list.length) return;
            const inst = new THREE.InstancedMesh(LP.cloudForestTree(kind), treeMaterial, list.length);
            inst.castShadow = true;
            inst.receiveShadow = true;
            list.forEach((t, k) => {
                e.set(0, t.r, 0); q.setFromEuler(e);
                m.compose(pv.set(t.x, t.y, t.z), q, sv.set(t.s, t.s * (0.9 + LP.rand() * 0.25), t.s));
                inst.setMatrixAt(k, m);
                const v = 0.82 + LP.rand() * 0.24;
                inst.setColorAt(k, tint.setRGB(v * (0.94 + LP.rand() * 0.1), v, v * (0.92 + LP.rand() * 0.1)));
                treeInstances.push({ userData: { type: 'forest', radius: (kind === 'helecho' ? 0.3 : 0.55) * t.s, x: t.x, z: t.z } });
            });
            inst.instanceMatrix.needsUpdate = true;
            if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
            addMapObject(inst);
        });
    }

    function spawnMistBanks(cfg) {
        if (!cfg.mistBanks) return;
        for (let i = 0; i < cfg.mistBanks; i++) {
            const mb = LP.mistBank(LP.range(10, 18));
            const a = LP.rand() * Math.PI * 2, r = LP.range(30, MOUNTAIN_START - 10);
            const x = Math.cos(a) * r, z = Math.sin(a) * r;
            mb.position.set(x, getTerrainHeight(x, z) + LP.range(6, 14), z);
            mb.userData.speed = LP.range(0.8, 1.8);
            addMapObject(mb);
            cloudObjects.push(mb);
        }
    }

    // ---- Decoración low poly: rocas, arbustos, pasto, flores, troncos, agaves, helechos ----
    function spawnDecor(cfg) {
        const d = cfg.decor;
        const parts = [];
        const freeSpot = (minR, maxR, avoidWater) => {
            for (let tries = 0; tries < 12; tries++) {
                const a = LP.rand() * Math.PI * 2;
                const r = minR + LP.rand() * (maxR - minR);
                const x = Math.cos(a) * r, z = Math.sin(a) * r;
                if (avoidWater && isUnderWater(x, z, 0.25)) continue;
                if (cfg.hives.some(h => Math.hypot(h.pos.x - x, h.pos.z - z) < 5)) continue;
                return { x, z, y: getTerrainHeight(x, z) };
            }
            return null;
        };

        for (let i = 0; i < d.rocks; i++) {
            const s = freeSpot(20, MOUNTAIN_START + 10, false);
            if (!s) continue;
            const size = LP.rand() < 0.15 ? LP.range(1.6, 3.2) : LP.range(0.35, 1.2);
            parts.push(...LP.rockParts(s.x, s.y - size * 0.15, s.z, size, LP.mix(d.rockColor, 0x5a5a5a, LP.rand() * 0.3)));
            if (size > 1.1) staticColliders.push({ x: s.x, z: s.z, r: size * 0.85 });
        }
        for (let i = 0; i < d.bushes; i++) {
            const s = freeSpot(18, MOUNTAIN_START - 5, true);
            if (!s) continue;
            parts.push(...LP.bushParts(s.x, s.y - 0.1, s.z, LP.range(0.6, 1.3), d.bushColor));
        }
        for (let i = 0; i < d.grass; i++) {
            const s = freeSpot(8, MOUNTAIN_START - 5, true);
            if (!s) continue;
            parts.push(...LP.grassParts(s.x, s.y, s.z, d.grassColor, LP.range(0.4, 0.9)));
        }
        for (let i = 0; i < d.flowers; i++) {
            const s = freeSpot(14, MOUNTAIN_START - 10, true);
            if (!s) continue;
            parts.push(...LP.flowerPatchParts(s.x, s.y, s.z, LP.pick(d.flowerColors)));
        }
        for (let i = 0; i < d.logs; i++) {
            const s = freeSpot(25, MOUNTAIN_START - 15, true);
            if (!s) continue;
            const rotY = LP.rand() * Math.PI;
            parts.push(...LP.logParts(s.x, s.y - 0.1, s.z, rotY));
            staticColliders.push({ x: s.x, z: s.z, r: 1.0 });
        }
        for (let i = 0; i < d.agaves; i++) {
            const s = freeSpot(18, MOUNTAIN_START - 5, true);
            if (!s) continue;
            parts.push(...LP.agaveParts(s.x, s.y, s.z, LP.range(0.8, 1.5)));
        }
        for (let i = 0; i < d.ferns; i++) {
            const s = freeSpot(16, MOUNTAIN_START - 5, true);
            if (!s) continue;
            parts.push(...LP.fernParts(s.x, s.y, s.z, LP.range(0.9, 1.8)));
        }
        // Senderos de piedra alrededor del campamento
        for (let i = 0; i < 26; i++) {
            const a = (i / 26) * Math.PI * 2;
            const r = 13 + LP.rand() * 1.5;
            const x = Math.cos(a) * r, z = Math.sin(a) * r;
            parts.push({ geo: LP.G.cyl(0.45, 0.5, 0.15, 6), color: LP.mix(0xbdb4a2, 0x8c8578, LP.rand()), pos: [x, getTerrainHeight(x, z) + 0.03, z], rot: [0, LP.rand() * 3, 0] });
        }

        // Fusión en bloques para no saturar la GPU
        const chunkSize = 1400;
        for (let i = 0; i < parts.length; i += chunkSize) {
            const mesh = LP.mesh(parts.slice(i, i + chunkSize));
            mesh.castShadow = true;
            addMapObject(mesh);
        }
    }

    function spawnClouds() {
        for (let i = 0; i < 14; i++) {
            const c = LP.cloud(LP.range(6, 12));
            const a = LP.rand() * Math.PI * 2, r = LP.range(60, 320);
            c.position.set(Math.cos(a) * r, LP.range(85, 130), Math.sin(a) * r);
            c.rotation.y = LP.rand() * Math.PI;
            c.userData.speed = LP.range(1.2, 3.0);
            addMapObject(c);
            cloudObjects.push(c);
        }
    }

    // ------------------------------------------------------------------------
    // 5b. FAUNA DE AUTLÁN DE NAVARRO Y LA SIERRA (low poly, se mueve por el mapa)
    // ------------------------------------------------------------------------
    // Especies registradas en la región (Sierra de Manantlán / Sierra de Amula,
    // selva baja caducifolia del occidente de México).
    const FAUNA_DB = [
        { key: 'conejo', name: 'Conejo castellano', sci: 'Sylvilagus floridanus', kind: 'hop', walk: 2.2, run: 9, flee: 9, scale: 1.25,
          desc: 'Conejo de cola blanca común en pastizales, orillas de cultivos y claros de la sierra. Registrado en la Sierra de Manantlán.', tag: 'Nativo' },
        { key: 'ardilla', name: 'Ardilla gris de Collie', sci: 'Sciurus colliaei', kind: 'ground', walk: 2.5, run: 8, flee: 8, scale: 1.4,
          desc: 'Ardilla arborícola del occidente de México que vive en selvas y bosques; se alimenta de semillas y frutos.', tag: 'Endémica de México' },
        { key: 'venado', name: 'Venado cola blanca', sci: 'Odocoileus virginianus', kind: 'ground', walk: 1.6, run: 10, flee: 14, scale: 1.0,
          desc: 'El mamífero grande más conocido de la sierra. Ramonea hojas y brotes; al huir levanta su cola blanca.', tag: 'Nativo' },
        { key: 'coati', name: 'Coatí (tejón)', sci: 'Nasua narica', kind: 'ground', walk: 1.8, run: 6.5, flee: 9, scale: 1.2,
          desc: 'Mamífero de hocico largo y cola anillada que camina con la cola levantada. Forrajea en grupo en la selva.', tag: 'Nativo' },
        { key: 'armadillo', name: 'Armadillo de nueve bandas', sci: 'Dasypus novemcinctus', kind: 'ground', walk: 1.1, run: 4, flee: 7, scale: 1.4,
          desc: 'Excava en suelos sueltos buscando insectos. Su caparazón está formado por bandas móviles.', tag: 'Nativo' },
        { key: 'iguana', name: 'Iguana negra', sci: 'Ctenosaura pectinata', kind: 'ground', walk: 0.9, run: 6, flee: 6, scale: 1.6,
          desc: 'Iguana de cola espinosa de la selva baja caducifolia y matorrales secos; le gusta asolearse en rocas.', tag: 'Endémica de México · Amenazada' },
        { key: 'chachalaca', name: 'Chachalaca pálida', sci: 'Ortalis poliocephala', kind: 'groundbird', walk: 1.4, run: 6, flee: 8, scale: 1.3,
          desc: 'Ave ruidosa de cabeza gris que vive en grupos en la selva seca; su canto anuncia las lluvias.', tag: 'Endémica del occidente de México' },
        { key: 'urraca', name: 'Urraca hermosa cara negra', sci: 'Calocitta colliei', kind: 'bird', walk: 7, run: 10, flee: 0, scale: 1.5,
          desc: 'Ave azul con cresta y cola muy larga, típica de la selva baja y los valles del occidente de México.', tag: 'Endémica del occidente de México' },
        { key: 'cascabel', name: 'Cascabel de Autlán', sci: 'Crotalus lannomi', kind: 'snake', walk: 0.7, run: 2, flee: 5, scale: 1.5,
          desc: 'Víbora de cascabel conocida de la región de Autlán; muy rara y poco estudiada. Obsérvala de lejos.', tag: 'Endémica de Jalisco' }
    ];

    let faunaObjects = [];
    const faunaSeen = new Set();

    function spawnFauna(cfg) {
        faunaObjects = [];
        (cfg.fauna || []).forEach(([key, count]) => {
            const def = FAUNA_DB.find(f => f.key === key);
            if (!def) return;
            for (let i = 0; i < count; i++) {
                let x = 0, z = 0, ok = false;
                for (let tries = 0; tries < 30 && !ok; tries++) {
                    const a = LP.rand() * Math.PI * 2, r = 30 + LP.rand() * (MOUNTAIN_START - 50);
                    x = Math.cos(a) * r; z = Math.sin(a) * r;
                    ok = !isUnderWater(x, z, 0.5) && !cfg.hives.some(h => Math.hypot(h.pos.x - x, h.pos.z - z) < 12);
                }
                if (!ok) continue;
                const built = LP.animal(key);
                built.group.scale.setScalar(def.scale);
                built.group.traverse(c => { if (c.isMesh) c.castShadow = true; });
                const y = getTerrainHeight(x, z);
                built.group.position.set(x, y, z);
                addMapObject(built.group);
                faunaObjects.push({
                    def, built, mesh: built.group,
                    home: new THREE.Vector3(x, 0, z),
                    target: new THREE.Vector3(x, 0, z),
                    heading: LP.rand() * Math.PI * 2,
                    state: 'idle', timer: LP.rand() * 3, phase: LP.rand() * 10,
                    alt: 9 + LP.rand() * 7, orbitR: 12 + LP.rand() * 12, orbitDir: LP.rand() < 0.5 ? 1 : -1
                });
            }
        });
    }

    function pickWanderTarget(a) {
        for (let i = 0; i < 6; i++) {
            const ang = Math.random() * Math.PI * 2, r = 4 + Math.random() * 16;
            const x = a.home.x + Math.cos(ang) * r, z = a.home.z + Math.sin(ang) * r;
            if (Math.hypot(x, z) > MOUNTAIN_START - 15 || isUnderWater(x, z, 0.4)) continue;
            a.target.set(x, 0, z);
            return;
        }
        a.target.copy(a.home);
    }

    function updateFauna(delta) {
        if (GameState.inBossArena || !faunaObjects.length) return;
        const p = GameState.player;
        const t = clock.getElapsedTime();
        faunaObjects.forEach(a => {
            const m = a.mesh;
            const dx = p.pos.x - m.position.x, dz = p.pos.z - m.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 140) return; // fuera de vista: no se anima

            // Avistamiento para la bitácora
            if (dist < 10 && !faunaSeen.has(a.def.key)) {
                faunaSeen.add(a.def.key);
                showToast(`🐾 Avistaste: <strong>${a.def.name}</strong> <em>(${a.def.sci})</em> · ${a.def.tag}`, 'success');
                if (window.gameAudio) window.gameAudio.playScan();
                renderJournal();
            }

            a.phase += delta;
            const bw = a.built;
            if (a.def.kind === 'bird') {
                // Vuela en círculos sobre su territorio
                const ang = a.phase * (a.def.walk / a.orbitR) * a.orbitDir;
                const x = a.home.x + Math.cos(ang) * a.orbitR, z = a.home.z + Math.sin(ang) * a.orbitR;
                const y = getTerrainHeight(x, z) + a.alt + Math.sin(a.phase * 0.7) * 1.5;
                m.rotation.y = Math.atan2(x - m.position.x, z - m.position.z);
                m.position.set(x, y, z);
                const f = Math.sin(t * 14 + a.phase) * 0.7;
                if (bw.wings[0]) { bw.wings[0].rotation.z = f; bw.wings[1].rotation.z = -f; }
                return;
            }

            // Animales terrestres: deambulan y huyen del jugador
            if (a.def.flee && dist < a.def.flee) {
                a.state = 'flee';
                a.timer = 1.5 + Math.random();
                const away = Math.atan2(-dx, -dz);
                const fx = m.position.x + Math.sin(away) * 12, fz = m.position.z + Math.cos(away) * 12;
                if (Math.hypot(fx, fz) < MOUNTAIN_START - 15 && !isUnderWater(fx, fz, 0.4)) a.target.set(fx, 0, fz);
                else a.target.copy(a.home);
            }
            a.timer -= delta;
            if (a.state === 'idle' && a.timer <= 0) { a.state = 'walk'; pickWanderTarget(a); }
            if (a.state === 'flee' && a.timer <= 0) { a.state = 'idle'; a.timer = 1 + Math.random() * 3; }

            let speed = 0;
            if (a.state !== 'idle') {
                const tx = a.target.x - m.position.x, tz = a.target.z - m.position.z;
                const td = Math.hypot(tx, tz);
                if (td < 0.6) {
                    if (a.state === 'walk') { a.state = 'idle'; a.timer = 1.5 + Math.random() * 4; }
                } else {
                    speed = a.state === 'flee' ? a.def.run : a.def.walk;
                    const desired = Math.atan2(tx, tz);
                    a.heading += angleDiff(desired, a.heading) * Math.min(1, delta * 6);
                    m.position.x += Math.sin(a.heading) * speed * delta;
                    m.position.z += Math.cos(a.heading) * speed * delta;
                }
            }
            let yOff = 0;
            if (a.def.kind === 'hop' && speed > 0) yOff = Math.abs(Math.sin(a.phase * (a.state === 'flee' ? 14 : 8))) * 0.45;
            m.position.y = getTerrainHeight(m.position.x, m.position.z) + yOff;
            m.rotation.y = a.heading + (a.def.kind === 'snake' ? Math.sin(a.phase * 4) * 0.25 : 0);

            // Patas, alas y cola
            const swing = speed > 0 ? Math.sin(a.phase * (6 + speed * 1.5)) * Math.min(0.7, 0.25 + speed * 0.05) : 0;
            bw.legs.forEach((l, i) => { l.rotation.x = (i % 2 === (i < 2 ? 0 : 1) ? swing : -swing); });
            if (bw.wings.length) {
                const f = a.state === 'flee' ? Math.sin(t * 20) * 0.8 : 0.05;
                bw.wings[0].rotation.z = f; bw.wings[1].rotation.z = -f;
            }
            if (a.def.kind === 'snake' && bw.tail) {
                bw.tail.forEach((seg, i) => { seg.position.x = Math.sin(a.phase * 5 - i * 0.8) * 0.12 * Math.min(1, i); });
            }
            if (speed === 0 && a.def.kind !== 'snake') {
                // Pequeño movimiento de "respirar/olfatear" en reposo
                m.rotation.x = Math.sin(t * 2 + a.phase) * 0.03;
            } else m.rotation.x = 0;
        });
    }

    // ------------------------------------------------------------------------
    // 5c. CLIMA: lluvia, polvo, pétalos, neblina y motas de polen por bioma
    // ------------------------------------------------------------------------
    let weatherFx = null;
    const WEATHER_BOX = 46;
    let softDotTexture = null;
    function getSoftDot() {
        if (softDotTexture) return softDotTexture;
        const cv = document.createElement('canvas');
        cv.width = cv.height = 64;
        const g = cv.getContext('2d');
        const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grd.addColorStop(0, 'rgba(255,255,255,1)');
        grd.addColorStop(0.45, 'rgba(255,255,255,0.75)');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, 64, 64);
        softDotTexture = new THREE.CanvasTexture(cv);
        return softDotTexture;
    }

    function setWeather(type) {
        if (weatherFx) { scene.remove(weatherFx.obj); weatherFx.obj.geometry.dispose(); weatherFx.obj.material.dispose(); weatherFx = null; }
        if (!type) return;
        const cfgs = {
            rain: { n: 1400, color: 0xbcd6ea, size: 0, opacity: 0.55, vy: -30, vx: -3, line: true },
            dust: { n: 450, color: 0xe8c49a, size: 0.22, opacity: 0.55, vy: -0.3, vx: 3.2 },
            petals: { n: 380, color: 0xffc928, size: 0.32, opacity: 0.95, vy: -1.4, vx: 1.2 },
            mist: { n: 220, color: 0xffffff, size: 9, opacity: 0.12, vy: 0, vx: 0.8 },
            pollen: { n: 320, color: 0xfff6b0, size: 0.16, opacity: 0.85, vy: 0.15, vx: 0.4 }
        };
        const c = cfgs[type];
        if (!c) return;
        const pos = new Float32Array(c.n * (c.line ? 6 : 3));
        const seeds = new Float32Array(c.n);
        for (let i = 0; i < c.n; i++) {
            const x = (Math.random() - 0.5) * 2 * WEATHER_BOX, y = Math.random() * 30, z = (Math.random() - 0.5) * 2 * WEATHER_BOX;
            seeds[i] = Math.random() * 10;
            if (c.line) { pos.set([x, y, z, x + 0.1, y + 0.9, z], i * 6); }
            else pos.set([x, y, z], i * 3);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        let obj;
        if (c.line) obj = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: c.color, transparent: true, opacity: c.opacity, depthWrite: false }));
        else obj = new THREE.Points(geo, new THREE.PointsMaterial({ color: c.color, size: c.size, map: getSoftDot(), transparent: true, opacity: c.opacity, depthWrite: false, sizeAttenuation: true }));
        obj.frustumCulled = false;
        scene.add(obj);
        weatherFx = { type, obj, c, seeds, origin: new THREE.Vector3() };
    }

    function updateWeather(delta) {
        if (!weatherFx) return;
        const { obj, c, seeds } = weatherFx;
        const pa = obj.geometry.attributes.position;
        const arr = pa.array;
        const cam = camera.position;
        const stride = c.line ? 6 : 3;
        const t = clock.getElapsedTime();
        // El volumen de clima sigue a la cámara
        obj.position.set(cam.x, Math.max(cam.y - 8, getTerrainHeight(cam.x, cam.z) - 2), cam.z);
        for (let i = 0; i < c.n; i++) {
            const o = i * stride;
            const sway = weatherFx.type === 'petals' ? Math.sin(t * 2 + seeds[i]) * 0.8 : (weatherFx.type === 'pollen' ? Math.sin(t + seeds[i]) * 0.3 : 0);
            const dx = (c.vx + sway) * delta, dy = c.vy * delta * (weatherFx.type === 'pollen' ? Math.sin(t * 0.7 + seeds[i]) : 1);
            for (let k = 0; k < stride; k += 3) { arr[o + k] += dx; arr[o + k + 1] += dy; }
            if (arr[o + 1] < 0) { for (let k = 0; k < stride; k += 3) arr[o + k + 1] += 30; }
            if (arr[o + 1] > 30) { for (let k = 0; k < stride; k += 3) arr[o + k + 1] -= 30; }
            if (arr[o] > WEATHER_BOX) { for (let k = 0; k < stride; k += 3) arr[o + k] -= WEATHER_BOX * 2; }
            if (arr[o] < -WEATHER_BOX) { for (let k = 0; k < stride; k += 3) arr[o + k] += WEATHER_BOX * 2; }
        }
        pa.needsUpdate = true;
    }

    // ------------------------------------------------------------------------
    // 6. GENERACIÓN DE PLANTAS DEL EXCEL (TODAS LAS ESPECIES DEL BIOMA)
    // ------------------------------------------------------------------------
    function spawnBiomePlants(cfg) {
        if (!window.EXCEL_PLANTS || window.EXCEL_PLANTS.length === 0) return;

        const [startId, endId] = cfg.plantRange;
        const biomePlants = window.EXCEL_PLANTS.filter(p => p.id >= startId && p.id <= endId);
        const placed = [];
        const favIds = new Map(cfg.hives.map(h => [h.favPlantId, h]));

        const okSpot = (x, z) => {
            if (Math.hypot(x, z) < 20 || Math.hypot(x, z) > MOUNTAIN_START - 12) return false;
            if (isUnderWater(x, z, 0.4)) return false;
            if (cfg.hives.some(h => Math.hypot(h.pos.x - x, h.pos.z - z) < 12)) return false;
            if (placed.some(p => Math.hypot(p.x - x, p.z - z) < 7)) return false;
            if (treeInstances.some(t => Math.hypot(t.userData.x - x, t.userData.z - z) < t.userData.radius + 1.5)) return false;
            return true;
        };

        biomePlants.forEach((plant, idx) => {
            let x = 0, z = 0, found = false;
            const hive = favIds.get(plant.id);
            for (let tries = 0; tries < 60 && !found; tries++) {
                if (hive) {
                    // La flor favorita de cada colmena crece a una distancia segura de ella
                    const a = LP.rand() * Math.PI * 2, r = 16 + LP.rand() * 16;
                    x = hive.pos.x + Math.cos(a) * r; z = hive.pos.z + Math.sin(a) * r;
                } else {
                    const a = (idx / biomePlants.length) * Math.PI * 2 + LP.rand() * 0.9;
                    const r = 28 + LP.rand() * (MOUNTAIN_START - 50);
                    x = Math.cos(a) * r; z = Math.sin(a) * r;
                }
                found = okSpot(x, z);
            }
            if (!found) return;
            placed.push({ x, z });

            const built = LP.plant(plant);
            const pGroup = built.group;
            pGroup.position.set(x, getTerrainHeight(x, z), z);
            pGroup.rotation.y = LP.rand() * Math.PI * 2;
            pGroup.userData = {
                type: 'plant',
                plantId: plant.id,
                plantData: plant,
                haloMesh: built.marker,
                harvested: false
            };
            addMapObject(pGroup);
            plantObjects.push(pGroup);
        });
    }

    function setHiveVisual(hGroup, pacified) {
        const ud = hGroup.userData;
        ud.bodyMat.color.setHex(pacified ? 0xffffff : 0xb56a45);
        ud.beeMat.color.setHex(pacified ? 0xffffff : 0xff8a65);
    }

    function spawnBeeHives(cfg) {
        cfg.hives.forEach(hive => {
            const alreadyPacified = GameState.pacifiedHives.has(hive.id);
            const built = LP.hive({ wild: !alreadyPacified });
            const hGroup = built.group;
            const y = getTerrainHeight(hive.pos.x, hive.pos.z);
            hGroup.position.set(hive.pos.x, y, hive.pos.z);
            hGroup.rotation.y = Math.atan2(-hive.pos.x, -hive.pos.z);

            hGroup.userData = {
                type: 'hive',
                hiveId: hive.id,
                hiveData: {
                    ...hive,
                    pacified: alreadyPacified,
                    honeyReady: false,
                    honeyHarvested: alreadyPacified,
                    lastHoneyTime: 0
                },
                hiveBodyMesh: built.body,
                bodyMat: built.bodyMat,
                honeyJarMesh: built.jar,
                bees: built.bees,
                beeMat: built.beeMat,
                beeData: built.beeData
            };

            addMapObject(hGroup);
            hiveObjects.push(hGroup);
        });
    }

    // ------------------------------------------------------------------------
    // 7. EFECTOS VISUALES GENÉRICOS (decals, ondas, partículas)
    // ------------------------------------------------------------------------
    function addFx(fx) { fxList.push(fx); return fx; }

    function updateFx(delta) {
        for (let i = fxList.length - 1; i >= 0; i--) {
            const fx = fxList[i];
            if (fx.update(delta) === false) {
                if (fx.dispose) fx.dispose();
                fxList.splice(i, 1);
            }
        }
    }

    function createShockwaveVisual(x, z, color, maxScale, y) {
        const ringGeo = new THREE.RingGeometry(0.8, 1.6, 24, 1);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({ color: color || 0xe056fd, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(x, (y || 0) + 0.15, z);
        scene.add(ring);
        let t = 0;
        const target = maxScale || 12;
        addFx({
            update(dt) {
                t += dt;
                const k = Math.min(1, t / 0.55);
                const s = 1 + k * target;
                ring.scale.set(s, 1, s);
                ringMat.opacity = 0.9 * (1 - k);
                return k < 1;
            },
            dispose() { scene.remove(ring); ringGeo.dispose(); ringMat.dispose(); }
        });
    }

    function burstParticles(pos, color, count, speed) {
        const group = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ color: color || 0xffea00 });
        const geo = LP.G.oct(0.12);
        const parts = [];
        for (let i = 0; i < (count || 8); i++) {
            const m = new THREE.Mesh(geo, mat);
            m.position.copy(pos);
            const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5).normalize().multiplyScalar((speed || 6) * (0.5 + Math.random()));
            parts.push({ m, v });
            group.add(m);
        }
        scene.add(group);
        let t = 0;
        addFx({
            update(dt) {
                t += dt;
                parts.forEach(p => { p.v.y -= 14 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 8; });
                const s = Math.max(0.01, 1 - t / 0.6);
                parts.forEach(p => p.m.scale.setScalar(s));
                return t < 0.6;
            },
            dispose() { scene.remove(group); geo.dispose(); mat.dispose(); }
        });
    }

    // Zonas de peligro en el suelo con relleno progresivo
    const decalGeoCache = {};
    function circleDecalGeos(radius) {
        const key = radius.toFixed(2);
        if (!decalGeoCache[key]) {
            const edgeGeo = new THREE.RingGeometry(radius - 0.25, radius, 24);
            edgeGeo.rotateX(-Math.PI / 2);
            const fillGeo = new THREE.CircleGeometry(radius, 24);
            fillGeo.rotateX(-Math.PI / 2);
            decalGeoCache[key] = { edgeGeo, fillGeo };
        }
        return decalGeoCache[key];
    }

    function createDangerCircle(x, z, radius, duration, color) {
        const group = new THREE.Group();
        const { edgeGeo, fillGeo } = circleDecalGeos(radius);
        const edgeMat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.9, depthWrite: false });
        const fillMat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.35, depthWrite: false });
        const fill = new THREE.Mesh(fillGeo, fillMat);
        group.add(new THREE.Mesh(edgeGeo, edgeMat), fill);
        group.position.set(x, 0.08, z);
        scene.add(group);
        let done = false;
        const decal = {
            group,
            setProgress(k) { fill.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k)); fillMat.opacity = 0.25 + k * 0.3; },
            dispose() { if (done) return; done = true; scene.remove(group); edgeMat.dispose(); fillMat.dispose(); }
        };
        decal.setProgress(0);
        return decal;
    }

    function createDangerRing(x, z, inner, outer, color) {
        const group = new THREE.Group();
        const geo = new THREE.RingGeometry(inner, outer, 48);
        geo.rotateX(-Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.35, depthWrite: false });
        const edgeGeo = new THREE.RingGeometry(outer - 0.3, outer, 48);
        edgeGeo.rotateX(-Math.PI / 2);
        const edgeMat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.95, depthWrite: false });
        group.add(new THREE.Mesh(geo, mat), new THREE.Mesh(edgeGeo, edgeMat));
        group.position.set(x, 0.09, z);
        scene.add(group);
        let done = false;
        return {
            group,
            setProgress(k) { mat.opacity = 0.18 + 0.4 * k * (0.75 + 0.25 * Math.sin(k * 40)); },
            dispose() { if (done) return; done = true; scene.remove(group); geo.dispose(); mat.dispose(); edgeGeo.dispose(); edgeMat.dispose(); }
        };
    }

    function createDangerLane(x, z, angle, length, width, color) {
        const group = new THREE.Group();
        const geo = new THREE.PlaneGeometry(width, length);
        geo.rotateX(-Math.PI / 2);
        geo.translate(0, 0, length / 2);
        const mat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.3, depthWrite: false });
        const fillMat = new THREE.MeshBasicMaterial({ color: color || 0xff3355, transparent: true, opacity: 0.45, depthWrite: false });
        const fill = new THREE.Mesh(geo, fillMat);
        group.add(new THREE.Mesh(geo, mat), fill);
        group.position.set(x, 0.1, z);
        group.rotation.y = angle;
        scene.add(group);
        let done = false;
        return {
            group,
            setAngle(a) { group.rotation.y = a; },
            setOrigin(px, pz) { group.position.x = px; group.position.z = pz; },
            setProgress(k) { fill.scale.set(1, 1, Math.max(0.01, k)); },
            dispose() { if (done) return; done = true; scene.remove(group); geo.dispose(); mat.dispose(); fillMat.dispose(); }
        };
    }

    // ------------------------------------------------------------------------
    // 8. ARENA Y BATALLA FINAL: TITÁN PHYTO-INVASOR
    // ------------------------------------------------------------------------
    // Diseño:
    //  · 3 fases en tierra (100-66-33%) + FASE FINAL aérea: al llegar a 0 el Titán
    //    absorbe a la Abeja Reina, regenera su vida, le salen alas y ataca desde el aire.
    //  · Todos los ataques se marcan en el suelo. El barrido, las ondas y las raíces
    //    cubren TODA la arena: alejarse no basta, hay que saltar o moverse a un hueco.
    //  · Munición limitada: cada nido silvestre calmado da 5 granos de polen. Cuando
    //    todos están calmados, en cualquiera se puede recargar 5 más al quedarte sin polen.
    //  · Las abejas de los nidos calmados atacan al Titán poco a poco.
    const ARENA_RADIUS = 46;
    const NEST_COUNT = 6;
    const POLLEN_PER_NEST = 5;
    const FLY_HEIGHT = 8.5;
    const BOSS_PHASES = [
        { attacks: ['barrido', 'golpe', 'ondas'], idle: 2.2, tele: 1.5, creep: 0 },
        { attacks: ['barrido', 'golpe', 'ondas', 'semillas', 'cruz'], idle: 1.8, tele: 1.35, creep: 2.0 },
        { attacks: ['barrido', 'golpe', 'semillas', 'cruz', 'raices'], idle: 1.45, tele: 1.15, creep: 2.6 },
        { attacks: ['bombardeo', 'picada', 'meteoro', 'ondas'], idle: 1.6, tele: 1.3, creep: 0, flying: true }
    ];
    const ATTACK_NAMES = {
        barrido: 'Barrido total', golpe: 'Golpe de raíz', ondas: 'Ondas sísmicas', semillas: 'Lluvia de semillas',
        cruz: 'Cruz de raíces', raices: 'Raíces emergentes', bombardeo: 'Bombardeo aéreo', picada: 'Picada', meteoro: 'Meteoro de polen corrupto'
    };
    let sporeProjectiles = [];
    let arenaNests = [];
    let allySwarms = [];
    let bossActiveDecals = [];
    let bossTimedEvents = [];   // erupciones y caídas programadas

    function startBossArena() {
        GameState.inBossArena = true;
        document.body.classList.add('in-arena');
        const mapModal = document.getElementById('modal-map-selector');
        if (mapModal) mapModal.classList.remove('open');
        cleanupMapEntities();
        setWeather(null);

        applyAtmosphere({ top: 0x1c0a2e, horizon: 0x5a1f62, bottom: 0x12051a }, 0.0085, 0xffc2e2, 1.0, 0xc39ad6, 0x3a1240, 0.85);
        document.getElementById('biome-name').innerText = '⚔️ Arena Secreta: Titán Phyto-Invasor';
        const climateEl = document.getElementById('biome-climate');
        if (climateEl) climateEl.innerText = '🌑 Clima corrompido por la planta invasora';

        LP.setRandom(LP.seeded(777));
        const arena = LP.arena(ARENA_RADIUS);
        addMapObject(arena);
        terrainMesh = arena;

        // Nidos silvestres: dan polen (munición), corazones y abejas aliadas
        arenaNests = [];
        for (let i = 0; i < NEST_COUNT; i++) {
            const a = (i / NEST_COUNT) * Math.PI * 2 + Math.PI / NEST_COUNT;
            const built = LP.hive({ wild: true, beeCount: 12 });
            const g = built.group;
            const r = ARENA_RADIUS - 7;
            g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
            g.rotation.y = Math.atan2(-g.position.x, -g.position.z);
            const pedestal = LP.mesh([
                { geo: LP.G.cyl(1.6, 2.0, 0.6, 7), color: 0x5b4a5e, pos: [0, -0.25, 0], jitter: 0.08 },
                { geo: LP.G.cone(0.3, 1.6, 4), color: 0xc04ad6, pos: [1.6, 0.4, 0.6], rot: [0.3, 0, -0.4] },
                { geo: LP.G.cone(0.3, 1.4, 4), color: 0xc04ad6, pos: [-1.5, 0.3, -0.7], rot: [-0.3, 0, 0.4] }
            ]);
            g.add(pedestal);
            built.jar.visible = false;
            g.userData = { type: 'arena_nest', index: i, claimed: false, refillCooldown: 0, bodyMat: built.bodyMat, beeMat: built.beeMat, bees: built.bees, beeData: built.beeData, jar: built.jar };
            addMapObject(g);
            arenaNests.push(g);
        }
        LP.setRandom(Math.random);

        buildBossModel();

        const p = GameState.player;
        p.pos.set(0, 1.8, 34);
        p.vel.set(0, 0, 0);
        p.rot.set(0, 0, 0);
        p.invuln = 0;
        p.pollen = 0;

        document.getElementById('boss-hud').style.display = 'flex';
        document.getElementById('boss-hud').classList.remove('final-phase');
        updateBossBar();
        updatePollenHUD();

        if (window.gameAudio) window.gameAudio.playBossRoar();
        showBossWarning('🌑 <strong>¡El Titán Phyto-Invasor emerge!</strong> No tienes polen: calma los <strong>nidos silvestres</strong> del borde con <kbd>[F / 🌸]</kbd>. Cada nido da <strong>5 de polen</strong>, 1 ❤ y abejas aliadas.', 'info');
        updateHUD();
    }

    function buildBossModel() {
        LP.setRandom(LP.seeded(1313));
        const model = LP.boss();
        LP.setRandom(Math.random);
        model.root.position.set(0, -14, 0);
        addMapObject(model.root);

        GameState.boss = {
            active: true,
            defeated: false,
            model,
            mesh: model.root,
            hp: 100,
            maxHp: 100,
            phase: 1,
            state: 'intro',
            timer: 0,
            attack: null,
            data: { sinceSlam: 0 },
            lastAttack: null,
            exposed: false,
            flash: 0,
            facing: 0,
            orbit: 0
        };
    }

    function destroyBossArena() {
        const b = GameState.boss;
        if (b && b.mesh) {
            clearShockRings(b);
            scene.remove(b.mesh);
            if (b.data && b.data.queen) scene.remove(b.data.queen);
        }
        GameState.boss = { active: false, defeated: false, mesh: null };
        sporeProjectiles.forEach(s => scene.remove(s.mesh));
        sporeProjectiles = [];
        clearBossDecals();
        allySwarms.forEach(s => scene.remove(s.mesh));
        allySwarms = [];
        arenaNests = [];
    }

    function updateBossBar() {
        const b = GameState.boss;
        if (!b || !b.model) return;
        const hpPercent = Math.max(0, Math.round((b.hp / b.maxHp) * 100));
        document.getElementById('boss-bar-fill').style.width = `${hpPercent}%`;
        document.getElementById('boss-hp-text').innerText = `${hpPercent}%`;
        const phaseEl = document.getElementById('boss-phase-text');
        if (phaseEl) phaseEl.innerText = b.phase >= 4 ? 'FASE FINAL · ALADO' : `Fase ${b.phase || 1}/4`;
    }

    function updatePollenHUD() {
        const el = document.getElementById('pollen-counter');
        if (!el) return;
        const p = GameState.player;
        const n = p.pollen || 0;
        el.innerHTML = `🌼 Polen: <strong>${n}</strong>`;
        el.classList.toggle('empty', n <= 0);
        el.style.display = GameState.inBossArena ? 'flex' : 'none';
    }

    function showBossWarning(html, kind) {
        const warnBox = document.getElementById('boss-warning-box');
        if (!warnBox) return;
        warnBox.innerHTML = html;
        warnBox.className = 'boss-warning-' + (kind || 'danger');
        warnBox.style.display = 'block';
    }

    function hideBossWarning() {
        const warnBox = document.getElementById('boss-warning-box');
        if (warnBox) warnBox.style.display = 'none';
    }

    function clearBossDecals() {
        bossActiveDecals.forEach(d => d.dispose());
        bossActiveDecals = [];
        bossTimedEvents.forEach(e => { if (e.cleanup) e.cleanup(); });
        bossTimedEvents = [];
    }

    function addDecal(d) { bossActiveDecals.push(d); return d; }

    function playerFeetAboveGround() {
        const p = GameState.player;
        return (p.pos.y - 1.8) - getTerrainHeight(p.pos.x, p.pos.z);
    }

    function angleDiff(a, b) {
        let d = a - b;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        return d;
    }

    // Posición relativa a una línea recta (origen + ángulo): avance y desvío lateral
    function laneCoords(ox, oz, angle, px, pz) {
        const dx = px - ox, dz = pz - oz;
        return { along: dx * Math.sin(angle) + dz * Math.cos(angle), lateral: dx * Math.cos(angle) - dz * Math.sin(angle) };
    }

    function clampToArena(v, margin) {
        const r = Math.hypot(v.x, v.z), max = ARENA_RADIUS - (margin || 3);
        if (r > max) { v.x *= max / r; v.z *= max / r; }
        return v;
    }

    // Eventos programados (decal que se llena y después impacta)
    function scheduleImpact(opts) {
        // opts: { x, z, radius, delay, tele, onImpact, seed(bool), fromY }
        const ev = { t: -(opts.delay || 0), tele: opts.tele || 1.0, opts, decal: null, seedMesh: null, done: false };
        ev.cleanup = () => { if (ev.decal) ev.decal.dispose(); if (ev.seedMesh) scene.remove(ev.seedMesh); };
        bossTimedEvents.push(ev);
        return ev;
    }

    function updateTimedEvents(delta) {
        const p = GameState.player;
        for (let i = bossTimedEvents.length - 1; i >= 0; i--) {
            const ev = bossTimedEvents[i];
            const o = ev.opts;
            ev.t += delta;
            if (ev.t < 0) continue;
            if (!ev.decal) {
                ev.decal = createDangerCircle(o.x, o.z, o.radius, ev.tele, o.color);
                if (o.seed) {
                    ev.seedMesh = LP.mesh([{ geo: LP.G.ico(o.radius > 5 ? 2.2 : 0.9), color: o.radius > 5 ? 0xff2d7a : 0x6a1b5a, jitter: 0.15 }, { geo: LP.G.cone(0.25, 1.6, 4), color: 0xf0d27a, pos: [0, -0.9, 0], rot: [Math.PI, 0, 0] }]);
                    ev.seedMesh.position.set(o.x, o.fromY || 40, o.z);
                    scene.add(ev.seedMesh);
                }
            }
            const k = Math.min(1, ev.t / ev.tele);
            ev.decal.setProgress(k);
            if (ev.seedMesh) {
                const fy = o.fromY || 40;
                ev.seedMesh.position.y = fy - (fy - 0.8) * k * k;
                ev.seedMesh.rotation.y += delta * 5;
            }
            if (k >= 1) {
                ev.cleanup();
                bossTimedEvents.splice(i, 1);
                const inside = Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < o.radius + 0.25;
                if (o.onImpact) o.onImpact(inside);
            }
        }
    }

    function spawnRootSpikes(x, z, scale) {
        const mesh = new THREE.Mesh(LP.rootSpikeGeometry(), LP.material());
        mesh.castShadow = true;
        mesh.scale.setScalar(scale || 1);
        mesh.position.set(x, -4, z);
        mesh.rotation.y = Math.random() * Math.PI;
        scene.add(mesh);
        let tt = 0;
        addFx({
            update(dt) {
                tt += dt;
                if (tt < 0.15) mesh.position.y = -4 + 4 * (tt / 0.15);
                else if (tt > 1.2) mesh.position.y = -(tt - 1.2) * 8;
                return tt < 1.7;
            },
            dispose() { scene.remove(mesh); }
        });
    }

    // Ola de raíces que avanza a lo largo de una línea recta hasta el muro
    function rootWave(ox, oz, angle, width, onPass) {
        const len = ARENA_RADIUS * 2 + 6;
        let dist = 0, spawned = 0;
        const step = 2.6, speed = 46;
        const ev = {
            done: false, t: 0,
            update(dt) {
                dist += speed * dt;
                while (spawned * step < Math.min(dist, len)) {
                    const d = spawned * step + 1.5;
                    const x = ox + Math.sin(angle) * d, z = oz + Math.cos(angle) * d;
                    if (Math.hypot(x, z) < ARENA_RADIUS + 1) spawnRootSpikes(x, z, width / 6);
                    spawned++;
                }
                if (onPass) onPass(dist);
                return dist < len;
            }
        };
        addFx(ev);
        if (window.gameAudio) window.gameAudio.playWhip();
    }

    function chooseBossAttack(b) {
        const cfg = BOSS_PHASES[b.phase - 1];
        const options = cfg.attacks.filter(a => a !== b.lastAttack);
        // El ataque que expone el núcleo aparece seguido para que el combate avance
        const exposer = b.phase >= 4 ? 'picada' : 'golpe';
        if (b.data.sinceSlam >= 2 && options.includes(exposer)) return exposer;
        return options[Math.floor(Math.random() * options.length)];
    }

    function beginBossAttack(b, attack) {
        const p = GameState.player;
        const cfg = BOSS_PHASES[b.phase - 1];
        b.attack = attack;
        b.state = 'telegraph';
        b.timer = 0;
        b.lastAttack = attack;
        const exposer = attack === 'golpe' || attack === 'picada';
        const sinceSlam = exposer ? 0 : (b.data.sinceSlam || 0) + 1;
        clearBossDecals();
        clearShockRings(b);
        b.data = { sinceSlam, hitDone: false, tele: cfg.tele };
        const bp = b.mesh.position;

        if (attack === 'barrido') {
            b.data.tele = cfg.tele + 0.2;
            b.data.ring = addDecal(createDangerRing(bp.x, bp.z, 4, ARENA_RADIUS + 3));
            showBossWarning('🌀 <strong>¡BARRIDO TOTAL!</strong> Los zarcillos cubren <strong>TODA la arena</strong>: ¡SALTA <kbd>[Espacio / 🦘]</kbd> justo cuando pasen por ti!');
            if (window.gameAudio) window.gameAudio.playWhip();
        } else if (attack === 'golpe') {
            b.data.tele = cfg.tele + 0.25;
            b.data.angle = Math.atan2(p.pos.x - bp.x, p.pos.z - bp.z);
            b.data.lane = addDecal(createDangerLane(bp.x, bp.z, b.data.angle, ARENA_RADIUS * 2 + 6, 6.5));
            showBossWarning('🪵 <strong>¡GOLPE DE RAÍZ!</strong> La línea recta llega <strong>hasta el muro</strong>: ¡muévete a un LADO <kbd>[A/D]</kbd>, alejarte no sirve!');
            if (window.gameAudio) window.gameAudio.playBossRoar();
        } else if (attack === 'ondas') {
            b.data.tele = 0.9;
            b.data.count = b.phase >= 3 ? 4 : 3;
            b.data.waves = [];
            b.data.emitted = 0;
            b.data.ring = addDecal(createDangerRing(bp.x, bp.z, 3, 6.5));
            showBossWarning('💥 <strong>¡ONDAS SÍSMICAS!</strong> Anillos que recorren toda la arena: ¡SALTA cada vez que uno llegue a ti!');
            if (window.gameAudio) window.gameAudio.playShockwave();
        } else if (attack === 'semillas') {
            const count = b.phase >= 3 ? 10 : 7;
            for (let i = 0; i < count; i++) {
                let x, z;
                if (i === 0) { x = p.pos.x; z = p.pos.z; }
                else if (i < 4) { const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 7; x = p.pos.x + Math.cos(a) * r; z = p.pos.z + Math.sin(a) * r; }
                else { const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * (ARENA_RADIUS - 10); x = Math.cos(a) * r; z = Math.sin(a) * r; }
                const v = clampToArena(new THREE.Vector3(x, 0, z));
                scheduleImpact({ x: v.x, z: v.z, radius: 2.9, delay: i * 0.07, tele: 1.6, seed: true, onImpact: inside => {
                    createShockwaveVisual(v.x, v.z, 0xff5577, 3.2);
                    burstParticles(new THREE.Vector3(v.x, 0.5, v.z), 0x8e44ad, 6, 5);
                    if (inside && playerFeetAboveGround() < 2.5) damagePlayer(1, '¡Una semilla espinosa te alcanzó!', v);
                } });
            }
            b.data.tele = 1.6 + count * 0.07 + 0.1;
            showBossWarning('🌰 <strong>¡LLUVIA DE SEMILLAS ESPINOSAS!</strong> ¡Sal de los círculos rojos antes de que caigan!');
            if (window.gameAudio) window.gameAudio.playShockwave();
        } else if (attack === 'cruz') {
            b.data.tele = cfg.tele + 0.15;
            b.data.base = Math.atan2(p.pos.x - bp.x, p.pos.z - bp.z) + Math.PI / 4;
            b.data.set = 0;
            b.data.lanes = [];
            for (let i = 0; i < 4; i++) b.data.lanes.push(addDecal(createDangerLane(bp.x, bp.z, b.data.base + i * Math.PI / 2, ARENA_RADIUS * 2 + 6, 5)));
            showBossWarning('✖️ <strong>¡CRUZ DE RAÍCES!</strong> Cuatro líneas rectas cruzan la arena y luego giran: ¡colócate ENTRE las líneas!');
            if (window.gameAudio) window.gameAudio.playBossRoar();
        } else if (attack === 'raices') {
            b.data.tele = 0.9;
            showBossWarning('🌋 <strong>¡EL TITÁN SE ENTIERRA!</strong> Las raíces brotarán en <strong>toda la arena</strong> por oleadas: ¡busca los huecos sin rojo!');
            if (window.gameAudio) window.gameAudio.playShockwave();
        } else if (attack === 'bombardeo') {
            b.data.tele = 0.6;
            b.data.drops = 0;
            b.data.dropTimer = 0;
            showBossWarning('🪂 <strong>¡BOMBARDEO AÉREO!</strong> El Titán suelta semillas donde estás: ¡no dejes de moverte!');
            if (window.gameAudio) window.gameAudio.playWhip();
        } else if (attack === 'picada') {
            b.data.tele = cfg.tele + 0.3;
            const g = new THREE.Vector3(bp.x, 0, bp.z);
            b.data.origin = g;
            b.data.angle = Math.atan2(p.pos.x - g.x, p.pos.z - g.z);
            b.data.lane = addDecal(createDangerLane(g.x, g.z, b.data.angle, ARENA_RADIUS * 2 + 6, 7));
            showBossWarning('🦅 <strong>¡PICADA!</strong> Se lanzará en línea recta de muro a muro: ¡hazte a un LADO! Al chocar quedará expuesto.');
            if (window.gameAudio) window.gameAudio.playBossRoar();
        } else if (attack === 'meteoro') {
            b.data.tele = 1.7;
            const c = clampToArena(new THREE.Vector3(p.pos.x, 0, p.pos.z), 6);
            scheduleImpact({ x: c.x, z: c.z, radius: 7.5, tele: 1.7, seed: true, fromY: FLY_HEIGHT + 6, color: 0xff2d7a, onImpact: inside => {
                createShockwaveVisual(c.x, c.z, 0xff2d7a, 14);
                burstParticles(new THREE.Vector3(c.x, 1, c.z), 0xffd54f, 18, 9);
                if (window.gameAudio) window.gameAudio.playShockwave();
                if (inside) damagePlayer(1, '¡El meteoro de polen corrupto te golpeó!', c);
            } });
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2 + Math.random(), r = 11 + Math.random() * 6;
                const v = clampToArena(new THREE.Vector3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r));
                scheduleImpact({ x: v.x, z: v.z, radius: 3.6, delay: 0.5, tele: 1.4, seed: true, fromY: FLY_HEIGHT, onImpact: inside => {
                    createShockwaveVisual(v.x, v.z, 0xff5577, 4);
                    if (inside) damagePlayer(1, '¡Un fragmento del meteoro te alcanzó!', v);
                } });
            }
            showBossWarning('☄️ <strong>¡METEORO!</strong> Un gran círculo cae sobre ti: ¡sal corriendo <kbd>[Shift]</kbd> hacia un hueco!');
            if (window.gameAudio) window.gameAudio.playBossRoar();
        }
    }

    function clearShockRings(b) {
        if (b && b.data && b.data.waves) {
            b.data.waves.forEach(w => { scene.remove(w.ring); w.geo.dispose(); w.mat.dispose(); });
            b.data.waves = [];
        }
    }

    function finishBossAttack(b, duration) {
        b.state = 'recover';
        b.timer = 0;
        b.data.recoverTime = duration || 0.9;
    }

    function exposeCore(b, time, msg) {
        b.state = 'stunned';
        b.timer = 0;
        b.exposed = true;
        b.data.stunTime = time;
        showBossWarning(msg || '🎯 <strong>¡NÚCLEO EXPUESTO!</strong> ¡Dispara polen al núcleo! <kbd>[Clic / E / ⚔️]</kbd>', 'chance');
    }

    function updateBoss(delta) {
        const b = GameState.boss;
        if (!b || !b.mesh) return;
        const p = GameState.player;
        const M = b.model;
        const t = clock.getElapsedTime();
        b.timer += delta;

        // Animaciones permanentes
        if (M.wingL && M.queen.parent === M.cage) {
            const flap = Math.sin(t * 38) * 0.5;
            M.wingL.rotation.z = flap; M.wingR.rotation.z = -flap;
            M.queen.position.y = Math.sin(t * 4) * 0.15;
        }
        if (b.phase >= 4 && M.bossWings) {
            const f = Math.sin(t * 5) * 0.45;
            M.bossWings[0].rotation.z = f; M.bossWings[1].rotation.z = -f;
        }
        M.coreShell.rotation.y += delta * 1.5;
        M.coreShell.rotation.x += delta * 0.7;
        const pulse = 0.5 + 0.5 * Math.sin(t * (b.exposed ? 12 : 3));
        if (b.phase >= 4) M.coreMat.color.setHSL(0.12, 1, b.exposed ? 0.55 + pulse * 0.2 : 0.4 + pulse * 0.1);
        else M.coreMat.color.setHSL(0.93, 1, b.exposed ? 0.55 + pulse * 0.2 : 0.35 + pulse * 0.1);
        M.coreShell.visible = b.exposed;
        if (b.flash > 0) b.flash -= delta;
        const baseEm = b.phase >= 4 ? 0x3a2a05 : (b.phase >= 3 ? 0x3a0418 : 0x1a0612);
        M.bossMat.emissive.setHex(b.flash > 0 ? 0x993366 : baseEm);

        updateTimedEvents(delta);
        if (b.defeated) { updateBossDeath(b, delta); updateAllySwarms(delta); return; }

        const bp = b.mesh.position;
        const cfg = BOSS_PHASES[b.phase - 1];
        const toPlayerAngle = Math.atan2(p.pos.x - bp.x, p.pos.z - bp.z);
        const turnTo = (target, speed) => { b.facing += angleDiff(target, b.facing) * Math.min(1, delta * speed); b.mesh.rotation.y = b.facing; };
        const breathe = Math.sin(t * 2.2) * 0.08;
        const flying = b.phase >= 4;

        // Vuelo en órbita durante la fase final
        const hover = () => {
            b.orbit += delta * 0.22;
            const tx = Math.cos(b.orbit) * 20, tz = Math.sin(b.orbit) * 20;
            bp.x += (tx - bp.x) * Math.min(1, delta * 1.2);
            bp.z += (tz - bp.z) * Math.min(1, delta * 1.2);
            bp.y += ((FLY_HEIGHT + Math.sin(t * 1.6) * 0.8) - bp.y) * Math.min(1, delta * 2);
        };

        switch (b.state) {
            case 'intro': {
                const k = Math.min(1, b.timer / 2.4);
                bp.y = -14 * (1 - k) * (1 - k);
                b.mesh.rotation.z = Math.sin(t * 30) * 0.02 * (1 - k);
                if (b.timer > 0.4 && !b.data.introWave) { b.data.introWave = true; createShockwaveVisual(0, 0, 0xc04ad6, 18); }
                if (k >= 1) { b.state = 'idle'; b.timer = 0; bp.y = 0; }
                break;
            }
            case 'idle': {
                turnTo(toPlayerAngle, 3);
                M.jawUpper.rotation.x = -0.15 + breathe;
                M.jawLower.rotation.x = 0.12 - breathe;
                if (flying) {
                    hover();
                    M.neck.rotation.x = -0.25;
                } else {
                    if (cfg.creep > 0) {
                        const dx = p.pos.x - bp.x, dz = p.pos.z - bp.z;
                        const d = Math.hypot(dx, dz);
                        if (d > 14) { bp.x += (dx / d) * cfg.creep * delta; bp.z += (dz / d) * cfg.creep * delta; }
                    }
                    bp.y = Math.sin(t * 2) * 0.12;
                }
                if (b.timer > cfg.idle) beginBossAttack(b, chooseBossAttack(b));
                break;
            }
            case 'telegraph': {
                const tele = b.data.tele;
                const k = Math.min(1, b.timer / tele);
                if (flying && b.attack !== 'picada') hover();
                if (b.attack === 'barrido') {
                    turnTo(toPlayerAngle, 1);
                    // Solo dos zarcillos gigantes, estirados hasta el muro
                    M.vines.forEach((v, i) => {
                        const use = i % 2 === 0;
                        v.visible = use;
                        v.scale.set(Math.max(0.0001, k * (ARENA_RADIUS / 14.5)), 1 + k * 0.9, 1 + k * 0.9);
                        v.rotation.y += delta * 0.4;
                    });
                    M.jawUpper.rotation.x = -0.4; M.jawLower.rotation.x = 0.3;
                    b.mesh.rotation.z = Math.sin(t * 25) * 0.03 * k;
                    b.data.ring.group.position.set(bp.x, 0.09, bp.z);
                    b.data.ring.setProgress(k);
                    if (k >= 1) { b.state = 'attack'; b.timer = 0; b.data.spin = 0; b.mesh.rotation.z = 0; b.data.passHits = {}; }
                } else if (b.attack === 'golpe') {
                    if (k < 0.5) b.data.angle += angleDiff(toPlayerAngle, b.data.angle) * Math.min(1, delta * 4);
                    turnTo(b.data.angle, 10);
                    b.data.lane.setAngle(b.data.angle);
                    b.data.lane.setProgress(k);
                    M.neck.rotation.x = -0.4 * k;
                    M.jawUpper.rotation.x = -0.7 * k; M.jawLower.rotation.x = 0.5 * k;
                    if (k >= 1) { b.state = 'attack'; b.timer = 0; }
                } else if (b.attack === 'ondas') {
                    turnTo(toPlayerAngle, 2);
                    b.data.ring.group.position.set(bp.x, 0.09, bp.z);
                    b.data.ring.setProgress(k);
                    if (!flying) bp.y = Math.sin(k * Math.PI) * 2.5;
                    if (k >= 1) { b.state = 'attack'; b.timer = 0; b.data.ring.dispose(); }
                } else if (b.attack === 'semillas') {
                    turnTo(toPlayerAngle, 2);
                    M.neck.rotation.x = -0.5 * Math.min(1, k * 2);
                    M.jawUpper.rotation.x = -0.9; M.jawLower.rotation.x = 0.6;
                    if (k >= 1 && bossTimedEvents.length === 0) { M.neck.rotation.x = 0; hideBossWarning(); finishBossAttack(b, 0.8); }
                } else if (b.attack === 'cruz') {
                    turnTo(b.data.base, 2);
                    b.data.lanes.forEach(l => l.setProgress(k));
                    M.neck.rotation.x = -0.3 * k;
                    if (k >= 1) { b.state = 'attack'; b.timer = 0; b.data.waveDist = 0; }
                } else if (b.attack === 'raices') {
                    bp.y = -14 * k;
                    b.mesh.rotation.z = Math.sin(t * 30) * 0.04;
                    if (k >= 1) { b.state = 'burrowed'; b.timer = 0; b.mesh.rotation.z = 0; b.data.wave = 0; b.data.waveTimer = 0.4; }
                } else if (b.attack === 'bombardeo') {
                    turnTo(toPlayerAngle, 3);
                    if (k >= 1) { b.state = 'attack'; b.timer = 0; }
                } else if (b.attack === 'picada') {
                    // Se eleva y apunta; fija la línea a la mitad del aviso
                    if (k < 0.5) {
                        b.data.origin.set(bp.x, 0, bp.z);
                        b.data.angle += angleDiff(Math.atan2(p.pos.x - bp.x, p.pos.z - bp.z), b.data.angle) * Math.min(1, delta * 4);
                        b.data.lane.setOrigin(bp.x, bp.z);
                    }
                    b.data.lane.setAngle(b.data.angle);
                    b.data.lane.setProgress(k);
                    turnTo(b.data.angle, 6);
                    bp.y += ((FLY_HEIGHT + 4) - bp.y) * Math.min(1, delta * 3);
                    M.neck.rotation.x = -0.6 * k;
                    if (k >= 1) {
                        b.state = 'attack'; b.timer = 0;
                        b.data.start = new THREE.Vector3(bp.x, bp.y, bp.z);
                        // Punto final: lo más lejos posible sobre la línea, dentro de la arena
                        let dEnd = 0;
                        for (let d = 0; d < ARENA_RADIUS * 2; d += 1) {
                            const x = b.data.origin.x + Math.sin(b.data.angle) * d, z = b.data.origin.z + Math.cos(b.data.angle) * d;
                            if (Math.hypot(x, z) > ARENA_RADIUS - 8) break;
                            dEnd = d;
                        }
                        b.data.dEnd = Math.max(8, dEnd);
                    }
                } else if (b.attack === 'meteoro') {
                    turnTo(toPlayerAngle, 3);
                    M.jawUpper.rotation.x = -1.0 * k; M.jawLower.rotation.x = 0.7 * k;
                    if (k >= 1 && bossTimedEvents.length === 0) finishBossAttack(b, 0.9);
                }
                break;
            }
            case 'attack': {
                if (b.attack === 'barrido') {
                    const spinSpeed = (Math.PI * 2) / (2.6 - b.phase * 0.25);
                    b.data.spin += delta * spinSpeed;
                    M.vines.forEach(v => { v.rotation.y += delta * spinSpeed; });
                    // Golpea en cualquier punto de la arena cuando un zarcillo pasa y estás en el suelo
                    const dist = Math.hypot(p.pos.x - bp.x, p.pos.z - bp.z);
                    const pAngle = Math.atan2(p.pos.z - bp.z, p.pos.x - bp.x);
                    M.vines.forEach((v, i) => {
                        if (!v.visible) return;
                        const vAngle = -(v.rotation.y + b.mesh.rotation.y);
                        const near = Math.abs(angleDiff(vAngle, pAngle)) < 0.22 + 1.2 / Math.max(4, dist);
                        if (near && dist > 3.5) {
                            if (!b.data.passHits[i]) {
                                b.data.passHits[i] = true;
                                if (playerFeetAboveGround() < 0.6) damagePlayer(1, '¡El barrido de zarcillos te golpeó!', bp);
                                else showDodgedFeedback('✨ ¡Saltaste el zarcillo!');
                            }
                        } else if (!near) {
                            b.data.passHits[i] = false;
                        }
                    });
                    b.data.ring.setProgress(1);
                    if (b.data.spin > Math.PI * 2) {
                        clearBossDecals();
                        hideBossWarning();
                        finishBossAttack(b, 0.7);
                    }
                } else if (b.attack === 'golpe') {
                    const k = Math.min(1, b.timer / 0.2);
                    M.neck.rotation.x = -0.4 + 1.65 * k;
                    if (k >= 1 && !b.data.hitDone) {
                        b.data.hitDone = true;
                        const impact = new THREE.Vector3();
                        M.core.getWorldPosition(impact);
                        createShockwaveVisual(impact.x, impact.z, 0xff7043, 7);
                        burstParticles(new THREE.Vector3(impact.x, 0.5, impact.z), 0x6d4c41, 14, 8);
                        if (window.gameAudio) window.gameAudio.playBossHit();
                        const ox = bp.x, oz = bp.z, ang = b.data.angle;
                        let hit = false;
                        rootWave(ox, oz, ang, 6.5, dist => {
                            if (hit || GameState.boss !== b) return;
                            const lc = laneCoords(ox, oz, ang, p.pos.x, p.pos.z);
                            if (lc.along > -1 && lc.along < dist && Math.abs(lc.lateral) < 3.4) {
                                hit = true;
                                damagePlayer(1, '¡La línea de raíces te alcanzó!', new THREE.Vector3(p.pos.x - Math.cos(ang) * 2, 0, p.pos.z + Math.sin(ang) * 2));
                            }
                        });
                        b.data.lane.dispose();
                        exposeCore(b, b.phase >= 3 ? 2.4 : 2.9);
                    }
                } else if (b.attack === 'ondas') {
                    // Anillos que se expanden por toda la arena
                    b.data.emitTimer = (b.data.emitTimer || 0) - delta;
                    if (b.data.emitted < b.data.count && b.data.emitTimer <= 0) {
                        b.data.emitTimer = 1.0;
                        b.data.emitted++;
                        const ox = bp.x, oz = bp.z;
                        const geo = new THREE.RingGeometry(0.1, 1.6, 48);
                        geo.rotateX(-Math.PI / 2);
                        const mat = new THREE.MeshBasicMaterial({ color: 0xff2d7a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
                        const ring = new THREE.Mesh(geo, mat);
                        ring.position.set(ox, 0.2, oz);
                        scene.add(ring);
                        createShockwaveVisual(ox, oz, 0xc04ad6, 4);
                        if (window.gameAudio) window.gameAudio.playShockwave();
                        b.data.waves.push({ ring, geo, mat, ox, oz, r: 1.5, hit: false });
                    }
                    b.data.waves.forEach(w => {
                        w.r += delta * 15;
                        w.geo.dispose();
                        w.geo = new THREE.RingGeometry(Math.max(0.1, w.r - 1.4), w.r, 64);
                        w.geo.rotateX(-Math.PI / 2);
                        w.ring.geometry = w.geo;
                        w.mat.opacity = 0.85 * Math.max(0.2, 1 - w.r / (ARENA_RADIUS * 2.2));
                        const d = Math.hypot(p.pos.x - w.ox, p.pos.z - w.oz);
                        if (!w.hit && Math.abs(d - (w.r - 0.7)) < 0.9) {
                            w.hit = true;
                            if (playerFeetAboveGround() < 0.6) damagePlayer(1, '¡La onda sísmica te alcanzó!', new THREE.Vector3(w.ox, 0, w.oz));
                            else showDodgedFeedback('✨ ¡Saltaste la onda!');
                        }
                    });
                    const alive = b.data.waves.filter(w => w.r < ARENA_RADIUS * 2.2);
                    b.data.waves.filter(w => w.r >= ARENA_RADIUS * 2.2).forEach(w => { scene.remove(w.ring); w.geo.dispose(); w.mat.dispose(); });
                    b.data.waves = alive;
                    if (b.data.emitted >= b.data.count && alive.length === 0) { hideBossWarning(); finishBossAttack(b, 0.6); }
                } else if (b.attack === 'cruz') {
                    if (!b.data.fired) {
                        b.data.fired = true;
                        const ox = bp.x, oz = bp.z;
                        const angles = [0, 1, 2, 3].map(i => b.data.base + i * Math.PI / 2);
                        let hit = false;
                        angles.forEach(ang => rootWave(ox, oz, ang, 5, dist => {
                            if (hit || GameState.boss !== b) return;
                            const lc = laneCoords(ox, oz, ang, p.pos.x, p.pos.z);
                            if (lc.along > 0 && lc.along < dist && Math.abs(lc.lateral) < 2.9) {
                                hit = true;
                                damagePlayer(1, '¡La cruz de raíces te atrapó!', new THREE.Vector3(ox, 0, oz));
                            }
                        }));
                        b.data.lanes.forEach(l => l.dispose());
                    }
                    if (b.timer > 0.9 && b.data.set === 0) {
                        // Segunda cruz girada 45°
                        b.data.set = 1;
                        b.data.base += Math.PI / 4;
                        b.data.fired = false;
                        b.data.lanes = [0, 1, 2, 3].map(i => addDecal(createDangerLane(bp.x, bp.z, b.data.base + i * Math.PI / 2, ARENA_RADIUS * 2 + 6, 5)));
                        b.state = 'telegraph';
                        b.timer = 0;
                        b.data.tele = BOSS_PHASES[b.phase - 1].tele;
                        showBossWarning('✖️ <strong>¡LA CRUZ GIRA!</strong> ¡Muévete de nuevo entre las líneas!');
                    } else if (b.timer > 1.0 && b.data.set === 1) {
                        hideBossWarning();
                        finishBossAttack(b, 0.6);
                    }
                } else if (b.attack === 'bombardeo') {
                    hover();
                    b.data.dropTimer -= delta;
                    const total = 7;
                    if (b.data.drops < total && b.data.dropTimer <= 0) {
                        b.data.dropTimer = 0.42;
                        b.data.drops++;
                        const lead = 0.6;
                        const v = clampToArena(new THREE.Vector3(p.pos.x + p.vel.x * lead, 0, p.pos.z + p.vel.z * lead));
                        scheduleImpact({ x: v.x, z: v.z, radius: 3.2, tele: 1.0, seed: true, fromY: bp.y, onImpact: inside => {
                            createShockwaveVisual(v.x, v.z, 0xff5577, 3.5);
                            burstParticles(new THREE.Vector3(v.x, 0.5, v.z), 0x8e44ad, 6, 5);
                            if (inside) damagePlayer(1, '¡Te alcanzó el bombardeo!', v);
                        } });
                    }
                    if (b.data.drops >= total && bossTimedEvents.length === 0) { hideBossWarning(); finishBossAttack(b, 0.8); }
                } else if (b.attack === 'picada') {
                    // Recorre la línea en picada hasta el otro extremo
                    const dur = 0.75;
                    const k = Math.min(1, b.timer / dur);
                    const o = b.data.origin, ang = b.data.angle;
                    const dNow = b.data.dEnd * k;
                    bp.x = o.x + Math.sin(ang) * dNow;
                    bp.z = o.z + Math.cos(ang) * dNow;
                    bp.y = b.data.start.y * (1 - Math.min(1, k * 2.2)) + 0.2;
                    M.neck.rotation.x = 0.9;
                    const lc = laneCoords(o.x, o.z, ang, p.pos.x, p.pos.z);
                    if (!b.data.hitDone && k > 0.15 && Math.abs(lc.lateral) < 3.6 && Math.abs(lc.along - dNow) < 4) {
                        b.data.hitDone = true;
                        damagePlayer(1, '¡La picada del Titán te arrolló!', bp);
                    }
                    if (k >= 1) {
                        bp.y = 0;
                        b.data.lane.dispose();
                        createShockwaveVisual(bp.x, bp.z, 0xffb300, 10);
                        burstParticles(new THREE.Vector3(bp.x, 1, bp.z), 0x6d4c41, 16, 9);
                        if (window.gameAudio) window.gameAudio.playBossHit();
                        M.neck.rotation.x = 1.25;
                        exposeCore(b, 2.6);
                    }
                }
                break;
            }
            case 'stunned': {
                M.jawUpper.rotation.x = -0.75 + Math.sin(t * 6) * 0.05;
                M.jawLower.rotation.x = 0.55;
                b.mesh.rotation.z = Math.sin(t * 18) * 0.015;
                if (b.timer > b.data.stunTime) {
                    b.exposed = false;
                    b.mesh.rotation.z = 0;
                    hideBossWarning();
                    finishBossAttack(b, flying ? 1.4 : 0.9);
                }
                break;
            }
            case 'burrowed': {
                bp.y = -14;
                b.data.waveTimer -= delta;
                // Oleadas: tablero A, tablero B y luego dos erupciones sobre el jugador
                if (b.data.wave < 4 && b.data.waveTimer <= 0 && bossTimedEvents.length === 0) {
                    const w = b.data.wave++;
                    b.data.waveTimer = 0.25;
                    const eruptCb = (x, z) => inside => {
                        spawnRootSpikes(x, z, 1.05);
                        if (inside) damagePlayer(1, '¡Raíces espinosas brotaron bajo tus pies!', new THREE.Vector3(x, 0, z));
                    };
                    if (w < 2) {
                        const step = 7.2;
                        for (let gx = -6; gx <= 6; gx++) {
                            for (let gz = -6; gz <= 6; gz++) {
                                if (((gx + gz) & 1) !== w) continue;
                                const x = gx * step, z = gz * step;
                                if (Math.hypot(x, z) > ARENA_RADIUS - 2) continue;
                                scheduleImpact({ x, z, radius: 3.7, tele: 1.25, onImpact: eruptCb(x, z) });
                            }
                        }
                        if (window.gameAudio) window.gameAudio.playShockwave();
                    } else {
                        const x = p.pos.x, z = p.pos.z;
                        scheduleImpact({ x, z, radius: 3.4, tele: 0.85, onImpact: eruptCb(x, z) });
                    }
                }
                if (b.data.wave >= 4 && bossTimedEvents.length === 0) {
                    let best = null;
                    for (let i = 0; i < 12; i++) {
                        const a = Math.random() * Math.PI * 2, r = Math.random() * (ARENA_RADIUS - 16);
                        const x = Math.cos(a) * r, z = Math.sin(a) * r;
                        const d = Math.hypot(p.pos.x - x, p.pos.z - z);
                        if (d > 13 && (!best || Math.abs(d - 18) < Math.abs(best.d - 18))) best = { x, z, d };
                    }
                    if (!best) best = { x: 0, z: 0 };
                    bp.x = best.x; bp.z = best.z;
                    b.data.emergeRing = addDecal(createDangerRing(bp.x, bp.z, 0.5, 12));
                    b.state = 'emerging';
                    b.timer = 0;
                    showBossWarning('⚠️ <strong>¡VA A EMERGER!</strong> ¡SALTA o aléjate del anillo rojo!');
                }
                break;
            }
            case 'emerging': {
                const k = Math.min(1, b.timer / 1.0);
                b.data.emergeRing.setProgress(k);
                bp.y = -14 + 6 * k;
                if (k >= 1) {
                    bp.y = 0;
                    clearBossDecals();
                    createShockwaveVisual(bp.x, bp.z, 0xc04ad6, 10);
                    burstParticles(new THREE.Vector3(bp.x, 1, bp.z), 0x4a1a52, 16, 10);
                    if (window.gameAudio) window.gameAudio.playShockwave();
                    const d = Math.hypot(p.pos.x - bp.x, p.pos.z - bp.z);
                    if (d < 12.5 && playerFeetAboveGround() < 0.6) damagePlayer(1, '¡La onda de la emersión te alcanzó!', bp);
                    else if (d < 14) showDodgedFeedback('✨ ¡Esquivaste la emersión!');
                    b.facing = toPlayerAngle; b.mesh.rotation.y = b.facing;
                    exposeCore(b, 1.9);
                }
                break;
            }
            case 'recover': {
                const k = Math.min(1, b.timer / b.data.recoverTime);
                M.neck.rotation.x *= (1 - Math.min(1, delta * 6));
                M.vines.forEach(v => {
                    v.scale.x = Math.max(0.0001, v.scale.x * (1 - Math.min(1, delta * 5)));
                    v.scale.y += (1 - v.scale.y) * Math.min(1, delta * 5);
                    v.scale.z = v.scale.y;
                });
                if (flying) hover(); else bp.y += (0 - bp.y) * Math.min(1, delta * 5);
                turnTo(toPlayerAngle, 2);
                if (k >= 1) { b.state = 'idle'; b.timer = 0; b.attack = null; M.vines.forEach(v => v.visible = true); }
                break;
            }
            case 'phaseShift': {
                M.jawUpper.rotation.x = -1.0; M.jawLower.rotation.x = 0.7;
                M.neck.rotation.x = -0.35;
                b.mesh.rotation.z = Math.sin(t * 40) * 0.04;
                if (b.timer > 0.3 && !b.data.shiftWave) {
                    b.data.shiftWave = true;
                    createShockwaveVisual(bp.x, bp.z, 0xff2d7a, 20);
                    pushPlayerFrom(bp, 18);
                }
                if (b.timer > 2.2) {
                    b.mesh.rotation.z = 0;
                    M.neck.rotation.x = 0;
                    hideBossWarning();
                    b.state = 'idle';
                    b.timer = 0;
                }
                break;
            }
            case 'transform': {
                updateTransformation(b, delta);
                break;
            }
        }

        // Mantener al Boss dentro de la arena
        const dc = Math.hypot(bp.x, bp.z);
        const lim = ARENA_RADIUS - (flying ? 6 : 12);
        if (dc > lim) { bp.x *= lim / dc; bp.z *= lim / dc; }

        // Colisión física jugador-boss (solo si está en el suelo)
        if (bp.y > -4 && bp.y < 3) {
            const dx = p.pos.x - bp.x, dz = p.pos.z - bp.z, d = Math.hypot(dx, dz);
            const minD = 5.2;
            if (d < minD && d > 0.01) { p.pos.x = bp.x + (dx / d) * minD; p.pos.z = bp.z + (dz / d) * minD; }
        }

        updateAllySwarms(delta);
    }

    function pushPlayerFrom(pos, radius) {
        const p = GameState.player;
        const dx = p.pos.x - pos.x, dz = p.pos.z - pos.z, d = Math.max(0.1, Math.hypot(dx, dz));
        if (d < radius) { p.vel.x = (dx / d) * 14; p.vel.z = (dz / d) * 14; p.vel.y = 6; p.knockTimer = 0.35; }
    }

    // ---- Transformación: absorbe a la Reina, regenera vida y le salen alas ----
    function startTransformation(b) {
        b.phase = 4;
        b.state = 'transform';
        b.timer = 0;
        b.exposed = false;
        b.hp = 0;
        clearBossDecals();
        clearShockRings(b);
        b.data = { sinceSlam: 1 };
        b.model.vines.forEach(v => { v.scale.set(0.0001, 1, 1); v.visible = true; });
        sporeProjectiles.forEach(s => scene.remove(s.mesh));
        sporeProjectiles = [];
        document.getElementById('boss-hud').classList.add('final-phase');
        if (window.gameAudio) window.gameAudio.playBossRoar();
        showBossWarning('👑 <strong>¡EL TITÁN ABSORBIÓ A LA ABEJA REINA!</strong> Regenera su vida, le brotan alas y ahora <strong>ataca desde el aire</strong>. ¡Las zonas rojas marcan dónde caerán sus golpes!', 'info');
        const qPos = new THREE.Vector3();
        b.model.queen.getWorldPosition(qPos);
        b.data.qFrom = qPos;
    }

    function updateTransformation(b, delta) {
        const M = b.model;
        const t = b.timer;
        const bp = b.mesh.position;
        b.mesh.rotation.z = Math.sin(clock.getElapsedTime() * 30) * 0.03 * Math.max(0, 1 - t / 3.5);
        // 1) La jaula se hunde en el cuerpo y la Reina es absorbida por el núcleo
        if (t < 1.4) {
            M.cage.position.lerp(new THREE.Vector3(0, 8.5, 0.2), Math.min(1, delta * 3));
            M.cage.scale.setScalar(Math.max(0.05, 1 - t / 1.4));
        } else if (M.cage.visible) {
            M.cage.visible = false;
            burstParticles(new THREE.Vector3(bp.x, bp.y + 8, bp.z), 0xffd54f, 24, 9);
            createShockwaveVisual(bp.x, bp.z, 0xffb300, 22);
            pushPlayerFrom(bp, 18);
        }
        // 2) Regenera la vida
        b.hp = Math.min(b.maxHp, b.maxHp * Math.max(0, (t - 0.8) / 2.4));
        updateBossBar();
        // 3) Brotan las alas y se eleva
        if (t > 1.6) {
            const k = Math.min(1, (t - 1.6) / 1.6);
            M.bossWings.forEach(w => { w.visible = true; w.scale.setScalar(Math.max(0.001, k * 1.9)); });
            bp.y = FLY_HEIGHT * k * k;
        }
        if (t > 4.0) {
            b.hp = b.maxHp;
            updateBossBar();
            b.state = 'idle';
            b.timer = 0;
            b.orbit = Math.atan2(bp.z, bp.x);
            hideBossWarning();
        }
    }

    function showDodgedFeedback(msg) {
        const b = GameState.boss;
        if (b && b.state === 'stunned') return;
        showBossWarning(msg, 'success');
        clearTimeout(showDodgedFeedback._t);
        showDodgedFeedback._t = setTimeout(() => {
            const bb = GameState.boss;
            if (bb && bb.state !== 'stunned' && bb.state !== 'transform') hideBossWarning();
        }, 900);
    }

    // ---- Disparo de polen (munición limitada, con ayuda de puntería) ----
    function getBossHitTargets() {
        const b = GameState.boss;
        const M = b.model;
        const targets = [];
        const v = new THREE.Vector3();
        const core = new THREE.Vector3();
        M.core.getWorldPosition(core);
        if (b.exposed) targets.push({ pos: core.clone(), r: 2.2, core: true });
        targets.push({ pos: b.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)), r: 4.6, core: false });
        [2.5, 5.5, 8.5].forEach(y => { M.neck.localToWorld(v.set(0, y, 0.3)); targets.push({ pos: v.clone(), r: 1.9, core: false }); });
        if (!b.exposed) targets.push({ pos: core.clone(), r: 2.8, core: false });
        return targets;
    }

    let lastNoAmmoToast = 0;
    function playerAttackBoss() {
        if (!GameState.inBossArena) return;
        const b = GameState.boss;
        if (!b || !b.active || b.defeated || GameState.isDefeated) return;
        const p = GameState.player;
        if (p.attackCooldown > 0) return;
        if ((p.pollen || 0) <= 0) {
            const now = clock.getElapsedTime();
            if (now - lastNoAmmoToast > 2) {
                lastNoAmmoToast = now;
                const allClaimed = arenaNests.length && arenaNests.every(n => n.userData.claimed);
                showToast(allClaimed ? '🌼 ¡Sin polen! Recarga 5 en cualquier nido con [F / 🌸].' : '🌼 ¡Sin polen! Calma un nido silvestre del borde con [F / 🌸] para obtener 5.', 'info');
            }
            return;
        }
        p.attackCooldown = 0.3;
        p.pollen--;
        updatePollenHUD();

        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        const aimPoint = camera.position.clone().addScaledVector(camDir, 60);
        const origin = GameState.thirdPerson
            ? p.pos.clone().add(new THREE.Vector3(0, -0.1, 0))
            : camera.position.clone().addScaledVector(camDir, 0.8).add(new THREE.Vector3(0, -0.25, 0));
        const dir = aimPoint.sub(origin).normalize();

        let homing = null;
        if (b.mesh.position.y > -4) {
            const assist = GameState.deviceMode === 'mobile' ? 0.42 : 0.2;
            let best = assist;
            getBossHitTargets().forEach(tg => {
                const to = tg.pos.clone().sub(origin);
                const ang = to.angleTo(dir) - (tg.core ? 0.08 : 0);
                if (ang < best) { best = ang; homing = tg.core ? 'core' : 'body'; }
            });
        }

        const mesh = new THREE.Mesh(LP.pollenGeometry(), LP.material());
        const glow = new THREE.Mesh(LP.G.ico(0.55), new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0.3 }));
        mesh.add(glow);
        mesh.position.copy(origin);
        scene.add(mesh);
        sporeProjectiles.push({ mesh, vel: dir.clone().multiplyScalar(46), life: 1.6, homing, trail: 0 });
        if (window.gameAudio) window.gameAudio.playCollect();
    }

    function updateSpores(delta) {
        const b = GameState.boss;
        for (let i = sporeProjectiles.length - 1; i >= 0; i--) {
            const s = sporeProjectiles[i];
            s.life -= delta;
            if (s.homing && b && b.mesh && !b.defeated) {
                const targets = getBossHitTargets();
                const tg = (s.homing === 'core' ? targets.find(t => t.core) : null) || targets[0];
                if (tg) {
                    const desired = tg.pos.clone().sub(s.mesh.position).normalize().multiplyScalar(s.vel.length());
                    s.vel.lerp(desired, Math.min(1, delta * 6));
                }
            }
            s.mesh.position.addScaledVector(s.vel, delta);
            s.mesh.rotation.x += delta * 6; s.mesh.rotation.y += delta * 4;
            // Estela de polen
            s.trail -= delta;
            if (s.trail <= 0) { s.trail = 0.05; burstParticles(s.mesh.position, 0xffe082, 1, 0.8); }

            let remove = s.life <= 0 || s.mesh.position.y < -0.3 || Math.hypot(s.mesh.position.x, s.mesh.position.z) > ARENA_RADIUS + 4;
            if (!remove && b && b.active && !b.defeated && b.mesh.position.y > -4) {
                for (const tg of getBossHitTargets()) {
                    if (s.mesh.position.distanceTo(tg.pos) < tg.r) {
                        remove = true;
                        damageBoss(tg.core ? 4.5 : 1.2, tg.core, s.mesh.position.clone());
                        break;
                    }
                }
            }
            if (remove) {
                if (s.life > 0) burstParticles(s.mesh.position, 0xffd54f, 6, 4);
                scene.remove(s.mesh);
                sporeProjectiles.splice(i, 1);
            }
        }
    }

    function damageBoss(amount, critical, hitPos) {
        const b = GameState.boss;
        if (!b || b.defeated || !b.active) return;
        if (['intro', 'phaseShift', 'burrowed', 'transform'].includes(b.state)) return;
        b.hp = Math.max(0, b.hp - amount);
        b.flash = 0.12;
        if (window.gameAudio) window.gameAudio.playBossHit();
        if (hitPos) burstParticles(hitPos, critical ? 0xff2d7a : 0xffe14d, critical ? 10 : 5, critical ? 7 : 4);
        flashHitMarker(critical);
        updateBossBar();

        if (b.hp <= 0) {
            if (b.phase < 4) startTransformation(b);
            else defeatBoss();
            return;
        }
        if (b.phase >= 4) return;
        const newPhase = b.hp <= 33 ? 3 : (b.hp <= 66 ? 2 : 1);
        if (newPhase > b.phase) {
            b.phase = newPhase;
            b.exposed = false;
            clearBossDecals();
            clearShockRings(b);
            b.data = { sinceSlam: 1 };
            b.state = 'phaseShift';
            b.timer = 0;
            b.mesh.position.y = 0;
            b.model.vines.forEach(v => { v.scale.set(0.0001, 1, 1); v.visible = true; });
            if (window.gameAudio) window.gameAudio.playBossRoar();
            showBossWarning(newPhase === 2
                ? '🔥 <strong>FASE 2:</strong> ¡El Titán se enfurece! Avanza hacia ti y suma la lluvia de semillas y la cruz de raíces.'
                : '💀 <strong>FASE 3:</strong> ¡Furia total! Ahora también se entierra y hace brotar raíces en toda la arena.', 'info');
            updateBossBar();
        }
    }

    function flashHitMarker(critical) {
        const ch = document.getElementById('crosshair');
        if (!ch) return;
        ch.classList.remove('hit', 'hit-crit');
        void ch.offsetWidth;
        ch.classList.add(critical ? 'hit-crit' : 'hit');
    }

    // ---- Nidos silvestres: munición de polen, corazones y abejas aliadas ----
    function claimArenaNest(nest) {
        const ud = nest.userData;
        if (ud.claimed) return;
        ud.claimed = true;
        ud.refillCooldown = 4;
        ud.bodyMat.color.setHex(0xffffff);
        ud.beeMat.color.setHex(0xffffff);
        const p = GameState.player;
        p.pollen = (p.pollen || 0) + POLLEN_PER_NEST;
        updatePollenHUD();
        if (window.gameAudio) window.gameAudio.playPacify();
        burstParticles(nest.position.clone().add(new THREE.Vector3(0, 2, 0)), 0xffd54f, 14, 6);
        const claimedCount = arenaNests.filter(n => n.userData.claimed).length;
        const extra = claimedCount >= arenaNests.length ? ' ¡Todos calmados: ya puedes recargar polen en cualquier nido!' : ` (${claimedCount}/${arenaNests.length} nidos)`;
        const healed = healPlayer(1, `🐝 Nido calmado: +${POLLEN_PER_NEST} 🌼 de polen.${extra}`);
        if (!healed) showToast(`🐝 Nido calmado: +${POLLEN_PER_NEST} 🌼 de polen y abejas aliadas.${extra}`, 'success');

        const count = 10;
        const mesh = new THREE.InstancedMesh(LP.beeGeometry(), LP.material(), count);
        mesh.frustumCulled = false;
        scene.add(mesh);
        const data = [];
        for (let i = 0; i < count; i++) data.push({ angle: Math.random() * 6.28, radius: 1.4 + Math.random() * 1.2, speed: 2 + Math.random() * 2, yBase: -0.6 + Math.random() * 1.0, wobble: Math.random() * 10 });
        allySwarms.push({ mesh, data, timer: Math.random() * 1.5, attackT: -1, from: new THREE.Vector3() });
    }

    function refillFromNest(nest) {
        const ud = nest.userData;
        const p = GameState.player;
        if (!ud.claimed || (p.pollen || 0) > 0 || ud.refillCooldown > 0) return;
        ud.refillCooldown = 6;
        p.pollen = POLLEN_PER_NEST;
        updatePollenHUD();
        if (window.gameAudio) window.gameAudio.playHoney();
        burstParticles(nest.position.clone().add(new THREE.Vector3(0, 2, 0)), 0xffd54f, 10, 5);
        showToast(`🌼 +${POLLEN_PER_NEST} de polen recolectado del nido.`, 'success');
    }

    function updateAllySwarms(delta) {
        const b = GameState.boss;
        const p = GameState.player;
        const t = clock.getElapsedTime();
        allySwarms.forEach(s => {
            s.timer += delta;
            if (s.attackT < 0) {
                s.mesh.position.copy(p.pos);
                LP.updateBees(s.mesh, s.data, delta, t, false);
                const canHit = b && b.active && !b.defeated && b.mesh.position.y > -4 && b.state !== 'transform';
                if (s.timer > 3.2 && canHit) { s.timer = 0; s.attackT = 0; s.from.copy(p.pos); }
            } else {
                s.attackT += delta;
                const target = new THREE.Vector3();
                b.model.core.getWorldPosition(target);
                const k = Math.min(1, s.attackT / 0.6);
                const back = s.attackT > 0.8 ? Math.min(1, (s.attackT - 0.8) / 0.5) : 0;
                if (back === 0) s.mesh.position.lerpVectors(s.from, target, k);
                else s.mesh.position.lerpVectors(target, p.pos, back);
                LP.updateBees(s.mesh, s.data, delta, t, true);
                // Daño pequeño: las abejas le bajan vida poco a poco
                if (k >= 1 && !s.hit) { s.hit = true; damageBoss(0.6, false, target); }
                if (back >= 1) { s.attackT = -1; s.hit = false; }
            }
        });
    }

    function updateArenaNests(delta) {
        const t = clock.getElapsedTime();
        arenaNests.forEach(n => {
            if (n.userData.refillCooldown > 0) n.userData.refillCooldown -= delta;
            LP.updateBees(n.userData.bees, n.userData.beeData, delta, t, !n.userData.claimed);
        });
    }

    // ---- Derrota final y liberación de la Reina ----
    function defeatBoss() {
        const b = GameState.boss;
        b.defeated = true;
        b.exposed = false;
        b.state = 'dying';
        b.timer = 0;
        clearBossDecals();
        clearShockRings(b);
        sporeProjectiles.forEach(s => scene.remove(s.mesh));
        sporeProjectiles = [];
        showBossWarning('🏆 <strong>¡El Titán cae!</strong> La Abeja Reina escapa de su núcleo...', 'success');
        if (window.gameAudio) window.gameAudio.playVictory();
        updateBossBar();
    }

    function updateBossDeath(b, delta) {
        const M = b.model;
        const t = b.timer;
        const bp = b.mesh.position;
        b.mesh.rotation.z = Math.sin(t * 25) * 0.05 * Math.max(0, 1 - t / 2.5);
        M.neck.rotation.x = Math.min(1.3, t * 0.8);
        M.jawUpper.rotation.x = -0.05; M.jawLower.rotation.x = 0.05;
        M.bossMat.emissive.setHex(Math.floor(t * 8) % 2 ? 0x552244 : 0x000000);
        M.bossWings.forEach(w => w.scale.setScalar(Math.max(0.001, w.scale.x - delta * 0.5)));
        if (bp.y > 0.05 && t < 1.2) bp.y = Math.max(0, bp.y - delta * 14);
        if (t > 1.2) bp.y = -(t - 1.2) * 4;

        if (t > 0.8 && !b.data.freed) {
            b.data.freed = true;
            const qPos = new THREE.Vector3();
            M.core.getWorldPosition(qPos);
            if (M.queen.parent) M.queen.parent.remove(M.queen);
            M.queen.position.copy(qPos);
            M.queen.scale.setScalar(1.4);
            M.queen.visible = true;
            scene.add(M.queen);
            b.data.queen = M.queen;
            M.cage.visible = false;
            burstParticles(qPos, 0xffd54f, 20, 8);
            const ql = new THREE.PointLight(0xffd54f, 2.5, 14);
            M.queen.add(ql);
        }
        if (b.data.queen) {
            const q = b.data.queen;
            q.position.y += delta * 2.2;
            q.rotation.y += delta * 1.5;
            const flap = Math.sin(clock.getElapsedTime() * 40) * 0.5;
            M.wingL.rotation.z = flap; M.wingR.rotation.z = -flap;
        }
        if (t > 4.2 && !b.data.endShown) {
            b.data.endShown = true;
            GameState.boss.active = false;
            hideBossWarning();
            document.getElementById('boss-hud').style.display = 'none';
            if (document.exitPointerLock) document.exitPointerLock();
            document.getElementById('modal-ending-good').classList.add('open');
        }
    }

    window.chooseInvasivePact = function () {
        if (!GameState.inBossArena) return;
        if (window.gameAudio) window.gameAudio.playDefeat();
        if (document.exitPointerLock) document.exitPointerLock();
        document.getElementById('modal-ending-bad').classList.add('open');
    };

    // ------------------------------------------------------------------------
    // 9. CORAZONES, HOSPITAL Y SISTEMA DE DERROTA
    // ------------------------------------------------------------------------
    // El jugador tiene 3 corazones. Cada golpe quita 1 corazón (con unos
    // instantes de invulnerabilidad). Los corazones se recuperan domesticando
    // nidos de abejas nuevos (en los biomas y en la arena del Boss).
    function damagePlayer(amount, reason, sourcePos) {
        const p = GameState.player;
        if (GameState.isDefeated || p.invuln > 0) return false;

        p.hearts = Math.max(0, p.hearts - 1);
        p.invuln = 1.4;

        if (sourcePos) {
            const dx = p.pos.x - sourcePos.x, dz = p.pos.z - sourcePos.z;
            const d = Math.max(0.1, Math.hypot(dx, dz));
            p.vel.x = (dx / d) * 10;
            p.vel.z = (dz / d) * 10;
            p.vel.y = 5;
            p.onGround = false;
            p.knockTimer = 0.3;
        }

        const overlay = document.getElementById('sting-overlay');
        overlay.classList.remove('active');
        void overlay.offsetWidth;
        overlay.classList.add('active');
        setTimeout(() => overlay.classList.remove('active'), 450);

        if (window.gameAudio) window.gameAudio.playSting();
        animateHeart(p.hearts, 'lose');
        updateHUD();
        if (reason) showToast(`💔 ${reason}`, 'danger');

        if (p.hearts <= 0 && !GameState.isDefeated) {
            triggerHospitalization();
        }
        return true;
    }

    function healPlayer(n, reason) {
        const p = GameState.player;
        if (p.hearts >= p.maxHearts) return false;
        const before = p.hearts;
        p.hearts = Math.min(p.maxHearts, p.hearts + (n || 1));
        if (window.gameAudio) window.gameAudio.playHeal();
        for (let i = before; i < p.hearts; i++) animateHeart(i, 'gain');
        updateHUD();
        if (reason) showToast(`❤️ +1 corazón · ${reason}`, 'heal');
        return true;
    }

    function animateHeart(index, kind) {
        const hearts = document.querySelectorAll('#hearts-row .heart');
        const el = hearts[index];
        if (!el) return;
        el.classList.remove('heart-lose', 'heart-gain');
        void el.offsetWidth;
        el.classList.add(kind === 'lose' ? 'heart-lose' : 'heart-gain');
    }

    function showToast(text, kind) {
        const stack = document.getElementById('toast-stack');
        if (!stack) return;
        const el = document.createElement('div');
        el.className = 'toast toast-' + (kind || 'info');
        el.innerHTML = text;
        stack.appendChild(el);
        while (stack.children.length > 4) stack.removeChild(stack.firstChild);
        setTimeout(() => el.classList.add('toast-out'), 2800);
        setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 3300);
    }

    function triggerHospitalization() {
        GameState.isDefeated = true;
        if (document.exitPointerLock) document.exitPointerLock();
        if (window.gameAudio) window.gameAudio.playAmbulanceSiren();
        document.getElementById('modal-hospital').classList.add('open');
    }

    window.recoverFromHospital = function () {
        GameState.isDefeated = false;
        GameState.player.hearts = GameState.player.maxHearts;
        GameState.player.invuln = 2;
        GameState.player.stamina = 100;

        if (window.gameAudio) {
            window.gameAudio.stopAmbulanceSiren();
            window.gameAudio.playHeal();
        }

        document.getElementById('modal-hospital').classList.remove('open');

        if (GameState.inBossArena) {
            // Revancha inmediata contra el Titán
            startBossArena();
        } else {
            GameState.player.pos.set(0, getTerrainHeight(0, 4) + 1.8, 4);
            GameState.player.vel.set(0, 0, 0);
        }

        updateHUD();
        if (GameState.deviceMode === 'pc') renderer.domElement.requestPointerLock();
    };

    window.returnToValley = function () {
        document.getElementById('modal-ending-good').classList.remove('open');
        document.getElementById('modal-ending-bad').classList.remove('open');
        GameState.player.hearts = GameState.player.maxHearts;
        loadMap(1);
    };

    // ------------------------------------------------------------------------
    // 10. ENTRADA DE USUARIO, CONTROLES TÁCTILES MÓVILES Y FÍSICAS
    // ------------------------------------------------------------------------
    window.setDeviceMode = function(mode) {
        GameState.deviceMode = mode;
        const mobileControls = document.getElementById('mobile-controls');
        const pcHint = document.getElementById('pc-controls-hint');
        const btnToggle = document.getElementById('btn-toggle-device');
        const btnModePc = document.getElementById('btn-mode-pc');
        const btnModeMobile = document.getElementById('btn-mode-mobile');
        const orientationBanner = document.getElementById('orientation-banner');

        if (mode === 'mobile') {
            if (mobileControls) mobileControls.style.display = 'block';
            if (pcHint) pcHint.style.display = 'none';
            if (btnToggle) btnToggle.innerHTML = '🖥️ Modo PC';
            if (btnModePc) btnModePc.classList.remove('active');
            if (btnModeMobile) btnModeMobile.classList.add('active');

            if (document.exitPointerLock) {
                try { document.exitPointerLock(); } catch(e) {}
            }
            checkDeviceOrientation();
        } else {
            if (mobileControls) mobileControls.style.display = 'none';
            if (pcHint) pcHint.style.display = 'block';
            if (btnToggle) btnToggle.innerHTML = '📱 Modo Móvil';
            if (btnModePc) btnModePc.classList.add('active');
            if (btnModeMobile) btnModeMobile.classList.remove('active');
            if (orientationBanner) orientationBanner.style.display = 'none';
        }
    };

    window.startGameDirectly = function(mode, autoStart = true) {
        const portal = document.getElementById('portal-landing');
        if (portal) {
            portal.classList.add('hidden');
            setTimeout(() => { portal.style.display = 'none'; }, 400);
        }

        window.setDeviceMode(mode);

        if (window.gameAudio) {
            window.gameAudio.resume();
        }

        const mapModal = document.getElementById('modal-map-selector');
        if (autoStart) {
            if (mapModal) mapModal.classList.remove('open');
        } else {
            if (mapModal) mapModal.classList.add('open');
        }
    };

    function initPortalDetection() {
        const isTouch = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
            || ('ontouchstart' in window) 
            || (window.innerWidth <= 900);

        const cardPc = document.getElementById('portal-card-pc');
        const cardMobile = document.getElementById('portal-card-mobile');
        const badgePc = document.getElementById('portal-badge-pc');
        const badgeMobile = document.getElementById('portal-badge-mobile');

        if (isTouch) {
            if (cardMobile) cardMobile.classList.add('active-device');
            if (badgeMobile) badgeMobile.style.display = 'block';
        } else {
            if (cardPc) cardPc.classList.add('active-device');
            if (badgePc) badgePc.style.display = 'block';
        }
    }

    function checkDeviceOrientation() {
        const orientationBanner = document.getElementById('orientation-banner');
        if (!orientationBanner) return;
        if (GameState.deviceMode === 'mobile' && window.innerHeight > window.innerWidth) {
            orientationBanner.style.display = 'flex';
        } else {
            orientationBanner.style.display = 'none';
        }
    }

    function setupInputHandlers() {
        // Teclado
        window.addEventListener('keydown', e => {
            if (e.ctrlKey && !e.shiftKey && !e.altKey && (e.code === 'KeyL')) {
                e.preventDefault();
                e.stopPropagation();
                toggleWarpPanel();
                return;
            }
            const tag = e.target && e.target.tagName;
            if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
            const key = e.key.toLowerCase();
            GameState.keys[key] = true;

            if (['1', '2', '3', '4', '5'].includes(key)) {
                selectSlot(parseInt(key) - 1);
            }
            if (key === 'b') toggleJournal();
            if (key === 'v') {
                GameState.thirdPerson = !GameState.thirdPerson;
                playerMesh.visible = GameState.thirdPerson;
            }
            if (key === 'e') handleInteract();
            if (key === 'f') handleOfferPlant();
            if (key === 'p' && GameState.inBossArena) chooseInvasivePact();
        });

        window.addEventListener('keyup', e => {
            GameState.keys[e.key.toLowerCase()] = false;
        });

        // Ratón para PC
        const canvas = renderer.domElement;
        canvas.addEventListener('click', () => {
            if (GameState.deviceMode === 'pc') {
                if (document.pointerLockElement !== canvas) {
                    canvas.requestPointerLock();
                    if (window.gameAudio) window.gameAudio.resume();
                } else if (GameState.inBossArena) {
                    playerAttackBoss();
                }
            } else if (window.gameAudio) {
                window.gameAudio.resume();
            }
        });

        document.addEventListener('mousemove', e => {
            if (GameState.deviceMode === 'pc' && document.pointerLockElement === canvas && !GameState.isDefeated) {
                const sensitivity = 0.0022;
                GameState.player.rot.y -= e.movementX * sensitivity;
                GameState.player.rot.x -= e.movementY * sensitivity;
                GameState.player.rot.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, GameState.player.rot.x));
            }
        });

        // Botón selector de mapas
        const btnMapSwitch = document.getElementById('btn-open-map-selector');
        if (btnMapSwitch) {
            btnMapSwitch.addEventListener('click', openMapSelector);
        }

        // Botón alternador de dispositivo (PC / Celular)
        const btnDeviceSwitch = document.getElementById('btn-toggle-device');
        if (btnDeviceSwitch) {
            btnDeviceSwitch.addEventListener('click', () => {
                const nextMode = GameState.deviceMode === 'pc' ? 'mobile' : 'pc';
                window.setDeviceMode(nextMode);
            });
        }

        window.addEventListener('resize', checkDeviceOrientation);
        window.addEventListener('orientationchange', checkDeviceOrientation);

        // Inicializar controles táctiles para celulares
        setupTouchControls();

        // Autodetección o lectura de parámetro de URL / localStorage
        let initialMode = null;
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const urlMode = urlParams.get('mode');
            if (urlMode === 'mobile' || urlMode === 'pc') {
                initialMode = urlMode;
            } else {
                const storedMode = localStorage.getItem('ecobotanica_device_mode');
                if (storedMode === 'mobile' || storedMode === 'pc') {
                    initialMode = storedMode;
                }
            }
        } catch(e) {}

        if (!initialMode) {
            const isTouchScreen = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 900);
            initialMode = isTouchScreen ? 'mobile' : 'pc';
        }

        window.setDeviceMode(initialMode);
    }

    function setupTouchControls() {
        const joystickZone = document.getElementById('joystick-zone');
        const joystickBase = document.getElementById('joystick-base');
        const joystickKnob = document.getElementById('joystick-knob');
        const lookZone = document.getElementById('touch-look-zone');

        let joyTouchId = null;
        let joyCenter = { x: 0, y: 0 };
        const joyMaxRadius = 45;

        // --- JOYSTICK TÁCTIL (MOVIMIENTO ANALÓGICO) ---
        if (joystickZone && joystickBase && joystickKnob) {
            joystickZone.addEventListener('touchstart', e => {
                e.preventDefault();
                if (window.gameAudio) window.gameAudio.resume();
                if (joyTouchId !== null) return;

                const t = e.changedTouches[0];
                joyTouchId = t.identifier;
                const rect = joystickBase.getBoundingClientRect();
                joyCenter = {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2
                };
                handleJoyMove(t.clientX, t.clientY);
            }, { passive: false });

            window.addEventListener('touchmove', e => {
                if (joyTouchId === null) return;
                for (let i = 0; i < e.changedTouches.length; i++) {
                    const t = e.changedTouches[i];
                    if (t.identifier === joyTouchId) {
                        e.preventDefault();
                        handleJoyMove(t.clientX, t.clientY);
                        break;
                    }
                }
            }, { passive: false });

            const resetJoystick = e => {
                for (let i = 0; i < e.changedTouches.length; i++) {
                    if (e.changedTouches[i].identifier === joyTouchId) {
                        joyTouchId = null;
                        joystickKnob.style.transform = 'translate(0px, 0px)';
                        GameState.touchMove.x = 0;
                        GameState.touchMove.y = 0;
                        break;
                    }
                }
            };

            window.addEventListener('touchend', resetJoystick);
            window.addEventListener('touchcancel', resetJoystick);

            function handleJoyMove(clientX, clientY) {
                let dx = clientX - joyCenter.x;
                let dy = clientY - joyCenter.y;
                const dist = Math.hypot(dx, dy);

                if (dist > joyMaxRadius) {
                    dx = (dx / dist) * joyMaxRadius;
                    dy = (dy / dist) * joyMaxRadius;
                }

                joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
                GameState.touchMove.x = dx / joyMaxRadius;
                GameState.touchMove.y = dy / joyMaxRadius;
            }
        }

        // --- ÁREA TÁCTIL DE GIRO DE CÁMARA (SWIPE 360°) ---
        if (lookZone) {
            let lookTouchId = null;
            let lastLookX = 0;
            let lastLookY = 0;

            lookZone.addEventListener('touchstart', e => {
                e.preventDefault();
                if (window.gameAudio) window.gameAudio.resume();
                if (lookTouchId !== null) return;

                const t = e.changedTouches[0];
                lookTouchId = t.identifier;
                lastLookX = t.clientX;
                lastLookY = t.clientY;
            }, { passive: false });

            window.addEventListener('touchmove', e => {
                if (lookTouchId === null || GameState.isDefeated) return;
                for (let i = 0; i < e.changedTouches.length; i++) {
                    const t = e.changedTouches[i];
                    if (t.identifier === lookTouchId) {
                        e.preventDefault();
                        const dx = t.clientX - lastLookX;
                        const dy = t.clientY - lastLookY;
                        lastLookX = t.clientX;
                        lastLookY = t.clientY;

                        const sens = 0.0055;
                        GameState.player.rot.y -= dx * sens;
                        GameState.player.rot.x -= dy * sens;
                        GameState.player.rot.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, GameState.player.rot.x));
                        break;
                    }
                }
            }, { passive: false });

            const resetLook = e => {
                for (let i = 0; i < e.changedTouches.length; i++) {
                    if (e.changedTouches[i].identifier === lookTouchId) {
                        lookTouchId = null;
                        break;
                    }
                }
            };
            window.addEventListener('touchend', resetLook);
            window.addEventListener('touchcancel', resetLook);
        }

        // --- BOTONES DE ACCIÓN TÁCTILES ---
        const btnAction = document.getElementById('btn-touch-action');
        if (btnAction) {
            btnAction.addEventListener('touchstart', e => {
                e.preventDefault();
                if (window.gameAudio) window.gameAudio.resume();
                if (GameState.inBossArena) {
                    playerAttackBoss();
                } else {
                    handleInteract();
                }
            }, { passive: false });
        }

        const btnJump = document.getElementById('btn-touch-jump');
        if (btnJump) {
            btnJump.addEventListener('touchstart', e => {
                e.preventDefault();
                if (GameState.player.onGround) {
                    GameState.player.vel.y = 8.5;
                    GameState.player.onGround = false;
                }
            }, { passive: false });
        }

        const btnSprint = document.getElementById('btn-touch-sprint');
        if (btnSprint) {
            btnSprint.addEventListener('touchstart', e => {
                e.preventDefault();
                GameState.touchSprinting = !GameState.touchSprinting;
                btnSprint.classList.toggle('active', GameState.touchSprinting);
            }, { passive: false });
        }

        const btnCalm = document.getElementById('btn-touch-calm');
        if (btnCalm) {
            btnCalm.addEventListener('touchstart', e => {
                e.preventDefault();
                handleOfferPlant();
            }, { passive: false });
        }

        const btnCam = document.getElementById('btn-touch-cam');
        if (btnCam) {
            btnCam.addEventListener('touchstart', e => {
                e.preventDefault();
                GameState.thirdPerson = !GameState.thirdPerson;
                playerMesh.visible = GameState.thirdPerson;
            }, { passive: false });
        }

        const btnJournal = document.getElementById('btn-touch-journal');
        if (btnJournal) {
            btnJournal.addEventListener('touchstart', e => {
                e.preventDefault();
                toggleJournal();
            }, { passive: false });
        }
    }

    function selectSlot(idx) {
        GameState.player.selectedSlot = idx;
        document.querySelectorAll('.hotbar-slot').forEach((s, i) => s.classList.toggle('selected', i === idx));
    }

    function updatePhysics(delta) {
        if (GameState.isDefeated) return;

        const p = GameState.player;
        const keys = GameState.keys;

        if (p.attackCooldown > 0) p.attackCooldown -= delta;
        if (p.invuln > 0) p.invuln -= delta;
        if (p.knockTimer > 0) p.knockTimer -= delta;

        p.isSprinting = (keys['shift'] || GameState.touchSprinting) && p.stamina > 5;
        if (p.isSprinting) {
            p.stamina = Math.max(0, p.stamina - 28 * delta);
        } else {
            p.stamina = Math.min(100, p.stamina + 18 * delta);
        }

        const speed = (p.isSprinting ? 13.0 : 7.0);
        let moveX = 0;
        let moveZ = 0;

        if (keys['w'] || keys['arrowup']) moveZ -= 1;
        if (keys['s'] || keys['arrowdown']) moveZ += 1;
        if (keys['a'] || keys['arrowleft']) moveX -= 1;
        if (keys['d'] || keys['arrowright']) moveX += 1;

        // Incorporar entrada de joystick virtual táctil
        if (GameState.touchMove) {
            moveX += GameState.touchMove.x;
            moveZ += GameState.touchMove.y;
        }

        const moveDir = new THREE.Vector3(moveX, 0, moveZ);
        const len = moveDir.length();
        let moving = false;

        if (p.knockTimer > 0) {
            // Durante el retroceso por golpe el jugador no controla su velocidad
            p.vel.x *= 0.97;
            p.vel.z *= 0.97;
        } else if (len > 0.05) {
            if (len > 1.0) moveDir.normalize();
            moveDir.applyEuler(new THREE.Euler(0, p.rot.y, 0, 'YXZ'));
            p.vel.x = moveDir.x * speed;
            p.vel.z = moveDir.z * speed;
            moving = true;

            if (p.onGround && Math.random() < 0.12 && window.gameAudio) {
                window.gameAudio.playStep();
            }
        } else {
            p.vel.x *= 0.8;
            p.vel.z *= 0.8;
        }

        if (keys[' '] && p.onGround) {
            p.vel.y = 8.5;
            p.onGround = false;
        }

        p.vel.y -= 22 * delta;

        const nextX = p.pos.x + p.vel.x * delta;
        const nextZ = p.pos.z + p.vel.z * delta;
        let nextY = p.pos.y + p.vel.y * delta;

        const maxDist = GameState.inBossArena ? (ARENA_RADIUS - 1.5) : (MOUNTAIN_START + 8);
        const distFromCenter = Math.sqrt(nextX * nextX + nextZ * nextZ);
        if (distFromCenter > maxDist) {
            const pushAngle = Math.atan2(nextZ, nextX);
            p.vel.x *= 0.2; p.vel.z *= 0.2;
            p.pos.x = Math.cos(pushAngle) * (maxDist - 0.05);
            p.pos.z = Math.sin(pushAngle) * (maxDist - 0.05);
        } else {
            // Pendientes: si el desnivel es muy brusco hay que saltar
            const targetGroundY = getTerrainHeight(nextX, nextZ);
            const playerFootY = p.pos.y - 1.8;
            const stepDelta = targetGroundY - playerFootY;
            const MAX_WALK_STEP = 0.55;

            let canWalkHorizontal = true;
            if (stepDelta > MAX_WALK_STEP) {
                if (p.onGround || playerFootY < targetGroundY - 0.08) {
                    canWalkHorizontal = false;
                    p.vel.x = 0;
                    p.vel.z = 0;
                }
            }

            if (canWalkHorizontal) {
                if (stepDelta > 0.04 && p.onGround) {
                    p.vel.x *= Math.max(0.68, 1 - stepDelta * 0.35);
                    p.vel.z *= Math.max(0.68, 1 - stepDelta * 0.35);
                }
                p.pos.x = nextX;
                p.pos.z = nextZ;
            }
        }

        const groundY = getTerrainHeight(p.pos.x, p.pos.z);
        if (nextY <= groundY + 1.8) {
            p.pos.y = groundY + 1.8;
            p.vel.y = 0;
            p.onGround = true;
        } else {
            p.pos.y = nextY;
            p.onGround = false;
        }

        // Colisiones sólidas: campamento, rocas, troncos y colmenas
        const pushOut = (cx, cz, r) => {
            const dx = p.pos.x - cx;
            const dz = p.pos.z - cz;
            const d = Math.hypot(dx, dz);
            const minD = r + 0.5;
            if (d < minD && d > 0.001) {
                p.pos.x = cx + (dx / d) * minD;
                p.pos.z = cz + (dz / d) * minD;
            }
        };
        for (const c of staticColliders) pushOut(c.x, c.z, c.r);
        for (const ho of hiveObjects) if (ho.visible) pushOut(ho.position.x, ho.position.z, 0.85);
        for (const n of arenaNests) pushOut(n.position.x, n.position.z, 1.7);
        for (const t of treeInstances) {
            if (!t.userData || !t.userData.radius) continue;
            pushOut(t.userData.x, t.userData.z, t.userData.radius);
        }

        // Avatar y animación de caminata
        playerMesh.position.copy(p.pos);
        playerMesh.position.y -= 1.8;
        playerMesh.rotation.y = p.rot.y;
        const hSpeed = Math.hypot(p.vel.x, p.vel.z);
        if (playerRig) {
            if (p.onGround && hSpeed > 0.5) p.walkCycle += delta * hSpeed * 1.4;
            const swing = p.onGround ? Math.sin(p.walkCycle) * Math.min(0.8, hSpeed * 0.08) : 0.35;
            playerRig.legL.rotation.x = swing;
            playerRig.legR.rotation.x = p.onGround ? -swing : -0.35;
            playerRig.armL.rotation.x = -swing * 0.8;
            playerRig.armR.rotation.x = swing * 0.8;
        }

        if (GameState.thirdPerson) {
            // Parpadeo durante la invulnerabilidad
            playerMesh.visible = !(p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0);
            const camOffset = new THREE.Vector3(0.7, 2.2, 4.6);
            camOffset.applyEuler(new THREE.Euler(p.rot.x * 0.5, p.rot.y, 0, 'YXZ'));
            camera.position.copy(p.pos).add(camOffset);
            const camGround = getTerrainHeight(camera.position.x, camera.position.z) + 0.4;
            if (camera.position.y < camGround) camera.position.y = camGround;
            const look = new THREE.Vector3(0, 0, -6).applyEuler(new THREE.Euler(p.rot.x, p.rot.y, 0, 'YXZ'));
            camera.lookAt(p.pos.x + look.x, p.pos.y + 0.3 + look.y, p.pos.z + look.z);
        } else {
            playerMesh.visible = false;
            camera.position.copy(p.pos);
            camera.rotation.copy(p.rot);
        }

        // La sombra sigue al jugador para mantener nitidez
        dirLight.position.set(p.pos.x + 60, p.pos.y + 110, p.pos.z + 45);
        dirLight.target.position.set(p.pos.x, p.pos.y - 2, p.pos.z);
    }

    // ------------------------------------------------------------------------
    // 11. DETECCIÓN DE INTERACCIONES Y EXAMEN BOTÁNICO
    // ------------------------------------------------------------------------
    function checkInteractions() {
        if (GameState.inBossArena) {
            const pp = GameState.player.pos;
            const nearNest = arenaNests.find(n => Math.hypot(n.position.x - pp.x, n.position.z - pp.z) < 5);
            const allClaimed = arenaNests.length && arenaNests.every(n => n.userData.claimed);
            if (nearNest && !nearNest.userData.claimed) {
                showPrompt('F', 'Calmar nido silvestre: +5 🌼 polen, +1 ❤ y abejas aliadas');
                GameState.activePrompt = { type: 'arena_nest', obj: nearNest };
            } else if (nearNest && allClaimed && (GameState.player.pollen || 0) <= 0) {
                const cd = nearNest.userData.refillCooldown;
                showPrompt(cd > 0 ? '…' : 'F', cd > 0 ? `El nido está produciendo polen (${Math.ceil(cd)} s)` : 'Recoger 5 🌼 de polen del nido');
                GameState.activePrompt = { type: 'arena_refill', obj: nearNest };
            } else if (nearNest && !allClaimed && (GameState.player.pollen || 0) <= 0) {
                showPrompt('!', 'Calma TODOS los nidos para poder recargar polen en ellos');
                GameState.activePrompt = { type: 'boss_attack' };
            } else {
                document.getElementById('prompt-box').style.display = 'none';
                GameState.activePrompt = { type: 'boss_attack' };
            }
            return;
        }

        const p = GameState.player;
        const promptBox = document.getElementById('prompt-box');
        const crosshair = document.getElementById('crosshair');
        GameState.activePrompt = null;
        let found = false;

        if (p.pos.distanceTo(new THREE.Vector3(3.7, getTerrainHeight(3.7, -2), -2)) < 2.5) {
            showPrompt('E', 'Abrir Bitácora de Campo');
            GameState.activePrompt = { type: 'desk_journal' };
            found = true;
        }

        if (!found && p.pos.distanceTo(new THREE.Vector3(4.6, getTerrainHeight(4.6, -2), -2)) < 2.5) {
            showPrompt('E', 'Caja apícola: ¿cómo recuperar corazones?');
            GameState.activePrompt = { type: 'first_aid' };
            found = true;
        }

        if (!found && p.pos.distanceTo(new THREE.Vector3(0, getTerrainHeight(0, -8.5), -8.5)) < 3.2) {
            showPrompt('E', 'Examinar Cartel de la Expedición');
            GameState.activePrompt = { type: 'poster' };
            found = true;
        }

        if (!found) {
            for (const po of plantObjects) {
                if (po.userData.harvested) continue;
                if (p.pos.distanceTo(po.position) < 3.5) {
                    const plantData = po.userData.plantData;
                    const isAlreadyDisc = GameState.totalPlantsDiscovered.has(plantData.id);
                    const promptTag = isAlreadyDisc ? 'Recolectar flor (Ya registrada en Bitácora)' : 'Registrar nueva especie botánica';
                    showPrompt('E', `${promptTag}: ${plantData.cientifico}`);
                    GameState.activePrompt = { type: 'plant', obj: po, data: plantData };
                    found = true;
                    break;
                }
            }
        }

        if (!found) {
            for (const ho of hiveObjects) {
                const d = p.pos.distanceTo(ho.position);
                const hData = ho.userData.hiveData;
                if (d < 4.8) {
                    const favPlant = window.EXCEL_PLANTS ? window.EXCEL_PLANTS.find(pl => pl.id === hData.favPlantId) : null;
                    const favName = favPlant ? favPlant.cientifico : 'Flor nativa del bioma';
                    const curMapProg = GameState.mapProgress[GameState.currentMapId];
                    const pacifiedCount = curMapProg ? curMapProg.hivesPacified.size : 0;

                    if (!hData.pacified) {
                        const selItem = p.inventory[p.selectedSlot];
                        if (selItem) {
                            if (selItem.id === hData.favPlantId || selItem.name.toLowerCase() === favName.toLowerCase()) {
                                showPrompt('F', `Ofrecer ${favName} para domesticar el panal (${pacifiedCount}/5) · +1 ❤`);
                                GameState.activePrompt = { type: 'pacify_hive', obj: ho, data: hData, favName: favName };
                                found = true;
                            } else {
                                showPrompt('!', `Flor incorrecta (${selItem.name}). Este panal requiere: ${favName}`);
                                found = true;
                            }
                        } else {
                            showPrompt('!', `¡Abejas hostiles! Requiere néctar de: ${favName}`);
                            found = true;
                        }
                    } else {
                        if (hData.honeyReady && !hData.honeyHarvested) {
                            showPrompt('E', 'Cosechar 1 Tarro de Miel Fresca (Único por panal domesticado)');
                            GameState.activePrompt = { type: 'harvest_honey', obj: ho, data: hData };
                            found = true;
                        } else if (!p.carryingHive) {
                            showPrompt('E', 'Colmena Domesticada (Miel ya recolectada) • [E] Reubicar');
                            GameState.activePrompt = { type: 'pickup_hive', obj: ho, data: hData };
                            found = true;
                        }
                    }
                    if (found) break;
                }
            }
        }

        if (!found && p.carryingHive) {
            showPrompt('E', 'Colocar Colmena en esta ubicación');
            GameState.activePrompt = { type: 'place_hive' };
            found = true;
        }

        if (!found) {
            for (const to of treeInstances) {
                if (!to.userData || !to.userData.treeId) continue;
                const d = p.pos.distanceTo(new THREE.Vector3(to.userData.x, p.pos.y, to.userData.z));
                if (d < to.userData.radius + 3.0) {
                    const treeData = TREE_DATABASE.find(t => t.id === to.userData.treeId);
                    if (treeData) {
                        const tag = treeData.discovered ? 'Árbol ya registrado' : 'Registrar árbol nativo';
                        showPrompt('E', `${tag}: ${treeData.name} (${treeData.scientific})`);
                        GameState.activePrompt = { type: 'tree', data: treeData };
                        found = true;
                        break;
                    }
                }
            }
        }

        if (!found) {
            promptBox.style.display = 'none';
            crosshair.classList.remove('active');
        } else {
            crosshair.classList.add('active');
        }
    }

    function showPrompt(key, text) {
        const promptBox = document.getElementById('prompt-box');
        let displayKey = key;
        if (GameState.deviceMode === 'mobile') {
            if (key === 'E') displayKey = '⚔️ ACCIÓN';
            else if (key === 'F') displayKey = '🌸 FLOR';
            else if (key === 'Clic Izq / E') displayKey = '⚔️ ATACAR';
        }
        promptBox.innerHTML = `<span class="key-badge">[${displayKey}]</span> ${text}`;
        promptBox.style.display = 'flex';
    }

    function handleInteract() {
        const act = GameState.activePrompt;
        if (!act) return;

        if (act.type === 'boss_attack' || act.type === 'arena_nest' || act.type === 'arena_refill') {
            playerAttackBoss();
        } else if (act.type === 'desk_journal') {
            toggleJournal();
        } else if (act.type === 'first_aid') {
            showToast('🐝 Tus <strong>corazones</strong> se recuperan al <strong>domesticar nidos de abejas nuevos</strong> con su flor favorita. ¡Cuida a las abejas y ellas te cuidarán!', 'info');
            if (window.gameAudio) window.gameAudio.playPage();
        } else if (act.type === 'poster') {
            document.getElementById('modal-poster').classList.add('open');
            document.exitPointerLock();
        } else if (act.type === 'plant') {
            openPlantInspection(act.data, act.obj);
        } else if (act.type === 'tree') {
            registerTree(act.data);
        } else if (act.type === 'harvest_honey') {
            harvestHoney(act.obj, act.data);
        } else if (act.type === 'pickup_hive') {
            pickUpHive(act.obj, act.data);
        } else if (act.type === 'place_hive') {
            placeHive();
        }
    }

    function handleOfferPlant() {
        const act = GameState.activePrompt;
        if (act && act.type === 'arena_nest') { claimArenaNest(act.obj); return; }
        if (act && act.type === 'arena_refill') { refillFromNest(act.obj); return; }
        if (!act || act.type !== 'pacify_hive') return;

        const p = GameState.player;
        const selItem = p.inventory[p.selectedSlot];
        if (!selItem) return;

        // Comprobar flor exacta
        const favPlant = window.EXCEL_PLANTS ? window.EXCEL_PLANTS.find(pl => pl.id === act.data.favPlantId) : null;
        const favName = favPlant ? favPlant.cientifico : '';
        if (selItem.id !== act.data.favPlantId && selItem.name.toLowerCase() !== favName.toLowerCase()) {
            showToast(`🌸 Flor no adecuada. Este panal busca néctar de: <em>${favName}</em>`, 'info');
            return;
        }

        selItem.count--;
        if (selItem.count <= 0) p.inventory[p.selectedSlot] = null;

        act.data.pacified = true;
        act.data.honeyReady = true;
        act.data.honeyHarvested = false;
        act.obj.userData.honeyJarMesh.visible = true;
        setHiveVisual(act.obj, true);
        burstParticles(act.obj.position.clone().add(new THREE.Vector3(0, 2, 0)), 0xffd54f, 14, 6);

        GameState.pacifiedHives.add(act.data.id);
        const curMap = GameState.mapProgress[GameState.currentMapId];
        if (curMap) curMap.hivesPacified.add(act.data.id);

        if (window.gameAudio) window.gameAudio.playPacify();
        
        const count = curMap ? curMap.hivesPacified.size : 1;
        const healed = healPlayer(1, `¡Panal domesticado! (${count}/5 en este bioma)`);
        if (!healed) showToast(`🐝 ¡Panal domesticado! (${count}/5 en este bioma) · 🍯 1 tarro de miel disponible`, 'success');

        checkMapCompletion();
        updateHUD();
        renderJournal();
    }

    function harvestHoney(hiveObj, hiveData) {
        if (hiveData.honeyHarvested) return;
        hiveData.honeyHarvested = true;
        hiveData.honeyReady = false;
        hiveObj.userData.honeyJarMesh.visible = false;
        GameState.honeyCollected++;
        if (window.gameAudio) window.gameAudio.playHoney();
        showToast(`🍯 ¡Miel cosechada! Total: ${GameState.honeyCollected}`, 'success');
        updateHUD();
        renderJournal();
    }

    function pickUpHive(hiveObj, hiveData) {
        GameState.player.carryingHive = { obj: hiveObj, data: hiveData };
        hiveObj.visible = false;
        carriedHiveMesh.visible = true;
        if (window.gameAudio) window.gameAudio.playCollect();
    }

    function placeHive() {
        const carried = GameState.player.carryingHive;
        if (!carried) return;
        const p = GameState.player;
        const newX = p.pos.x + Math.sin(p.rot.y) * 1.6;
        const newZ = p.pos.z - Math.cos(p.rot.y) * 1.6;
        const newY = getTerrainHeight(newX, newZ);

        carried.obj.position.set(newX, newY, newZ);
        carried.obj.visible = true;
        carriedHiveMesh.visible = false;
        GameState.player.carryingHive = null;

        if (window.gameAudio) window.gameAudio.playCollect();
        renderJournal();
    }

    function registerTree(treeData) {
        if (treeData.discovered) {
            const discTrees = TREE_DATABASE.filter(t => t.discovered).length;
            showToast(`🌲 ${treeData.name} ya está registrado en tu Bitácora (${discTrees}/6)`, 'info');
            return;
        }

        treeData.discovered = true;
        const curMap = GameState.mapProgress[GameState.currentMapId];
        if (curMap) curMap.treesExamined.add(treeData.id);

        if (window.gameAudio) window.gameAudio.playScan();
        showToast(`🌲 Árbol registrado: <strong>${treeData.name}</strong> <em>(${treeData.scientific})</em> · ${TREE_DATABASE.filter(t => t.discovered).length}/6`, 'success');
        renderJournal();
        updateHUD();
    }

    let currentInspectedPlant = null;
    let currentInspectedObject = null;

    function initInspectionViewport() {
        const specCanvas = document.getElementById('specimen-canvas');
        if (!specCanvas) return;

        inspectionScene = new THREE.Scene();
        inspectionScene.background = new THREE.Color(0x0c1912);

        inspectionCamera = new THREE.PerspectiveCamera(45, specCanvas.clientWidth / specCanvas.clientHeight, 0.1, 20);
        inspectionCamera.position.set(0, 1.25, 3.6);
        inspectionCamera.lookAt(0, 0.85, 0);

        inspectionRenderer = new THREE.WebGLRenderer({ canvas: specCanvas, antialias: true });
        inspectionRenderer.setSize(specCanvas.clientWidth, specCanvas.clientHeight);

        const l1 = new THREE.DirectionalLight(0xffffff, 1.2); l1.position.set(3, 4, 3);
        const l2 = new THREE.DirectionalLight(0xa3e4d7, 0.6); l2.position.set(-3, -2, -2);
        inspectionScene.add(l1, l2, new THREE.AmbientLight(0x667766, 0.9));
    }

    function openPlantInspection(plantData, plantObj) {
        currentInspectedPlant = plantData;
        currentInspectedObject = plantObj;
        document.exitPointerLock();

        const modal = document.getElementById('modal-inspection');
        modal.classList.add('open');

        document.getElementById('insp-scientific').innerText = plantData.cientifico;
        document.getElementById('insp-name').innerText = `${plantData.genero} ${plantData.epiteto}`;
        document.getElementById('insp-family').innerText = `Familia: ${plantData.familia} (${plantData.clado || 'Flora Nativa'})`;
        document.getElementById('insp-desc').innerText = plantData.descCorta;
        document.getElementById('insp-affinity').innerText = plantData.beeEffect;
        document.getElementById('insp-sugar').innerText = plantData.sugarConc;
        document.getElementById('insp-pollen').innerText = plantData.pollenDensity;
        document.getElementById('insp-type-badge').innerText = plantData.tipo_raw || 'Nectarífera y Polinífera';
        const isAlreadyReg = GameState.totalPlantsDiscovered.has(plantData.id);
        const btnReg = document.getElementById('btn-register-journal');
        if (btnReg) {
            if (isAlreadyReg) {
                btnReg.innerText = '✅ Ya Registrada en Bitácora';
                btnReg.style.opacity = '0.6';
                btnReg.style.pointerEvents = 'none';
            } else {
                btnReg.innerText = '📖 Registrar en Bitácora';
                btnReg.style.opacity = '1';
                btnReg.style.pointerEvents = 'auto';
            }
        }

        if (inspectionMesh) inspectionScene.remove(inspectionMesh);
        const clone = plantObj.clone();
        clone.position.set(0, 0, 0);
        clone.rotation.set(0, 0, 0);
        clone.scale.set(1.0, 1.0, 1.0);
        if (clone.userData && clone.userData.haloMesh) {
            clone.children.forEach(ch => { if (ch.geometry && ch.geometry.type === 'OctahedronGeometry') ch.visible = false; });
        }
        inspectionScene.add(clone);
        inspectionMesh = clone;

        // El canvas está oculto al iniciar: ajustar su tamaño real al abrir el modal
        requestAnimationFrame(() => {
            const cv = document.getElementById('specimen-canvas');
            const box = cv && cv.parentElement;
            if (cv && box && inspectionRenderer && box.clientWidth > 0 && box.clientHeight > 0) {
                inspectionRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                inspectionRenderer.setSize(box.clientWidth, box.clientHeight);
                inspectionCamera.aspect = box.clientWidth / box.clientHeight;
                inspectionCamera.updateProjectionMatrix();
            }
        });

        if (window.gameAudio) window.gameAudio.playScan();
    }

    document.getElementById('btn-collect-sample').addEventListener('click', () => {
        if (!currentInspectedPlant || !currentInspectedObject) return;

        const inv = GameState.player.inventory;
        let slot = inv.find(s => s && s.name === currentInspectedPlant.cientifico);
        if (slot) {
            slot.count++;
        } else {
            const emptyIdx = inv.findIndex(s => s === null);
            if (emptyIdx !== -1) {
                inv[emptyIdx] = {
                    id: currentInspectedPlant.id,
                    name: currentInspectedPlant.cientifico,
                    count: 1,
                    type: currentInspectedPlant.tipo,
                    icon: currentInspectedPlant.tipo === 'nectar' ? '🪻' : (currentInspectedPlant.tipo === 'pollen' ? '🌻' : '🌸')
                };
            }
        }

        const wasAlreadyDiscovered = GameState.totalPlantsDiscovered.has(currentInspectedPlant.id);
        currentInspectedPlant.discovered = true;
        currentInspectedObject.userData.harvested = true;
        currentInspectedObject.visible = false;
        GameState.totalPlantsDiscovered.add(currentInspectedPlant.id);

        const curMap = GameState.mapProgress[GameState.currentMapId];
        if (curMap) curMap.plantsExamined.add(currentInspectedPlant.id);

        if (window.gameAudio) window.gameAudio.playCollect();
        closeModal('modal-inspection');
        if (!wasAlreadyDiscovered) {
            showToast(`🌿 Nueva especie: <em>${currentInspectedPlant.cientifico}</em> (${GameState.totalPlantsDiscovered.size}/286)`, 'success');
        } else {
            showToast(`🌱 Muestra guardada en la mochila: <em>${currentInspectedPlant.cientifico}</em>`, 'info');
        }
        checkMapCompletion();
        updateHUD();
        renderJournal();
    });

    document.getElementById('btn-register-journal').addEventListener('click', () => {
        if (currentInspectedPlant) {
            currentInspectedPlant.discovered = true;
            GameState.totalPlantsDiscovered.add(currentInspectedPlant.id);
            const curMap = GameState.mapProgress[GameState.currentMapId];
            if (curMap) curMap.plantsExamined.add(currentInspectedPlant.id);

            if (window.gameAudio) window.gameAudio.playScan();
            checkMapCompletion();
            renderJournal();
            updateHUD();
        }
    });

    // ------------------------------------------------------------------------
    // 12. GESTIÓN DE MAPAS Y PROGRESIÓN HACIA EL BOSS
    // ------------------------------------------------------------------------
    let selectedMapIdx = 1;

    window.selectMap = function(mapId) {
        if (!GameState.unlockedMaps.has(mapId)) {
            showToast(`🔒 El Mapa ${mapId} aún está bloqueado. Domestica los 5 panales del Mapa ${mapId - 1} para acceder.`, 'info');
            return;
        }
        selectedMapIdx = mapId;
        document.querySelectorAll('.map-card').forEach((card, idx) => {
            card.classList.toggle('active', (idx + 1) === mapId);
        });
        if (window.gameAudio) window.gameAudio.playPage();
    };

    window.selectRandomMap = function() {
        const unlockedArr = Array.from(GameState.unlockedMaps);
        const randId = unlockedArr[Math.floor(Math.random() * unlockedArr.length)];
        selectMap(randId);
    };

    window.confirmMapSelection = function() {
        closeModal('modal-map-selector');
        loadMap(selectedMapIdx);
    };

    window.openMapSelector = function() {
        document.exitPointerLock();
        const modal = document.getElementById('modal-map-selector');
        if (!modal) return;
        modal.classList.add('open');

        // Actualizar visualmente las tarjetas de mapas reflejando mapas desbloqueados y completados
        const cards = modal.querySelectorAll('.map-card');
        cards.forEach((card, idx) => {
            const mapNum = idx + 1;
            const isUnlocked = GameState.unlockedMaps.has(mapNum);
            const mapProg = GameState.mapProgress[mapNum];
            const pacified = mapProg ? mapProg.hivesPacified.size : 0;

            card.classList.toggle('active', mapNum === selectedMapIdx);
            card.classList.toggle('unlocked-map', isUnlocked);
            card.classList.toggle('locked-map', !isUnlocked);

            let badge = card.querySelector('.map-card-badge');
            if (!badge) {
                badge = document.createElement('div');
                badge.className = 'map-card-badge';
                card.appendChild(badge);
            }

            if (mapNum === GameState.currentMapId) {
                badge.innerHTML = `📍 Bioma Actual &bull; Panales: ${pacified}/5`;
                badge.style.background = 'rgba(46, 204, 113, 0.4)';
            } else if (mapProg && mapProg.completed) {
                badge.innerHTML = `✅ Completado (5/5 Panales) &bull; Volver a explorar flora`;
                badge.style.background = 'rgba(244, 196, 48, 0.35)';
            } else if (isUnlocked) {
                badge.innerHTML = `🔓 Desbloqueado &bull; Panales: ${pacified}/5`;
                badge.style.background = 'rgba(52, 152, 219, 0.35)';
            } else {
                badge.innerHTML = `🔒 Bloqueado (Domestica 5 panales del Mapa ${mapNum - 1})`;
                badge.style.background = 'rgba(100, 100, 100, 0.45)';
            }
        });
    };

    window.startBossArena = startBossArena;

    // Panel de viaje rápido entre mapas (sin interfaz visible ni ayuda en pantalla)
    function toggleWarpPanel() {
        let panel = document.getElementById('xw-panel');
        if (panel) { panel.remove(); if (GameState.deviceMode === 'pc') renderer.domElement.requestPointerLock(); return; }
        if (document.exitPointerLock) document.exitPointerLock();
        panel = document.createElement('div');
        panel.id = 'xw-panel';
        panel.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(5,12,8,0.72);backdrop-filter:blur(3px);font-family:Segoe UI,sans-serif;';
        const box = document.createElement('div');
        box.style.cssText = 'background:#14241a;border:2px solid #4caf50;border-radius:14px;padding:18px 20px;min-width:320px;max-width:92vw;color:#e8f5e9;box-shadow:0 10px 40px rgba(0,0,0,0.6);';
        box.innerHTML = '<div style="font-weight:800;margin-bottom:10px;letter-spacing:.5px">🧭 Viaje rápido</div>';
        const mk = (label, fn) => {
            const b = document.createElement('button');
            b.textContent = label;
            b.style.cssText = 'display:block;width:100%;text-align:left;margin:5px 0;padding:9px 12px;border-radius:9px;border:1px solid #2e7d32;background:#1d3526;color:#e8f5e9;font-size:14px;cursor:pointer;';
            b.onmouseenter = () => b.style.background = '#2e5a3a';
            b.onmouseleave = () => b.style.background = '#1d3526';
            b.onclick = () => { panel.remove(); GameState.isDefeated = false; fn(); if (GameState.deviceMode === 'pc') renderer.domElement.requestPointerLock(); };
            box.appendChild(b);
        };
        MAP_CONFIGS.forEach(cfg => mk(`${cfg.id}. ${cfg.shortTitle}`, () => loadMap(cfg.id)));
        mk('⚔️ Arena del Titán', () => startBossArena());
        const close = document.createElement('div');
        close.textContent = 'Esc / Ctrl+L para cerrar';
        close.style.cssText = 'font-size:11px;opacity:.55;margin-top:8px;text-align:right;';
        box.appendChild(close);
        panel.appendChild(box);
        panel.addEventListener('click', ev => { if (ev.target === panel) panel.remove(); });
        document.addEventListener('keydown', function esc(ev) { if (ev.key === 'Escape') { const p = document.getElementById('xw-panel'); if (p) p.remove(); document.removeEventListener('keydown', esc); } });
        document.body.appendChild(panel);
    }

    function checkMapCompletion() {
        const cur = GameState.mapProgress[GameState.currentMapId];
        if (!cur || cur.completed) return;

        // Requiere domesticar los 5 panales con sus respectivas plantas
        if (cur.hivesPacified.size >= 5) {
            cur.completed = true;
            if (GameState.currentMapId < MAP_CONFIGS.length) {
                GameState.unlockedMaps.add(GameState.currentMapId + 1);
            }
            if (window.gameAudio) window.gameAudio.playVictory();

            const completedCount = Object.values(GameState.mapProgress).filter(m => m.completed).length;
            if (completedCount >= MAP_CONFIGS.length) {
                showToast(`👑 ¡FELICIDADES! Domesticaste los ${TOTAL_HIVES} panales de la reserva. ¡La señal de la Abeja Reina te lleva hacia el Titán Phyto-Invasor!`, 'success');
                setTimeout(startBossArena, 3500);
            } else {
                showToast(`🎉 ¡BIOMA COMPLETADO! El Mapa ${GameState.currentMapId + 1} ha sido desbloqueado. Ábrelo desde 🗺️ Cambiar Mapa.`, 'success');
            }
        }
    }

    // ------------------------------------------------------------------------
    // 13. BITÁCORA (REGISTRO DE PLANTAS, ÁRBOLES Y NIDOS) Y HUD
    // ------------------------------------------------------------------------
    const journalUI = {
        tab: 'tab-plants',
        search: '',
        status: 'all',      // all | found | missing
        map: 'all',
        type: 'all',
        family: 'all',
        selectedId: null,
        initialized: false
    };

    function toggleJournal() {
        const modal = document.getElementById('modal-journal');
        if (modal.classList.contains('open')) {
            modal.classList.remove('open');
            if (GameState.deviceMode === 'pc') renderer.domElement.requestPointerLock();
        } else {
            modal.classList.add('open');
            if (document.exitPointerLock) document.exitPointerLock();
            renderJournal();
            if (window.gameAudio) window.gameAudio.playPage();
        }
    }

    const hex = c => '#' + ('000000' + (c >>> 0).toString(16)).slice(-6);
    const escapeHtml = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

    // Ilustración low poly de una flor (SVG facetado)
    function flowerSVG(plant, locked, size) {
        const c1 = locked ? '#a49c8e' : hex(plant.color);
        const c2 = locked ? '#c4bcae' : hex(plant.lightColor || plant.color);
        const cx = 50, cy = 40;
        let petals = '';
        const n = 6;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            const p = (r, da) => `${(cx + Math.cos(a + da) * r).toFixed(1)},${(cy + Math.sin(a + da) * r).toFixed(1)}`;
            petals += `<polygon points="${cx},${cy} ${p(15, -0.5)} ${p(32, 0)}" fill="${c1}"/>`;
            petals += `<polygon points="${cx},${cy} ${p(32, 0)} ${p(15, 0.5)}" fill="${c2}"/>`;
        }
        const center = locked ? '#8d867a' : '#ffd54f';
        const center2 = locked ? '#7a7468' : '#f9a825';
        return `<svg viewBox="0 0 100 100" width="${size || 44}" height="${size || 44}" aria-hidden="true">
            <polygon points="50,52 47,98 53,98" fill="${locked ? '#9a937f' : '#558b2f'}"/>
            <polygon points="50,78 30,66 36,80" fill="${locked ? '#b0a993' : '#7cb342'}"/>
            <polygon points="50,72 72,60 66,76" fill="${locked ? '#a49d88' : '#689f38'}"/>
            ${petals}
            <polygon points="${cx - 7},${cy} ${cx - 3.5},${cy - 6} ${cx + 3.5},${cy - 6} ${cx + 7},${cy} ${cx + 3.5},${cy + 6} ${cx - 3.5},${cy + 6}" fill="${center}"/>
            <polygon points="${cx},${cy} ${cx + 3.5},${cy - 6} ${cx + 7},${cy} ${cx + 3.5},${cy + 6}" fill="${center2}"/>
            ${locked ? `<text x="50" y="47" text-anchor="middle" font-size="16" font-weight="800" fill="#fffaf0">?</text>` : ''}
        </svg>`;
    }

    function treeSVG(tree, locked, size) {
        const st = TREE_STYLE[tree.id];
        const leafD = locked ? '#9d9686' : hex(st.leafDark), leafL = locked ? '#bdb6a6' : hex(st.leafLight);
        const bark = locked ? '#8a8375' : hex(st.bark);
        const acc = locked ? '#cfc8b8' : hex(st.accent[0]);
        return `<svg viewBox="0 0 100 100" width="${size || 64}" height="${size || 64}" aria-hidden="true">
            <polygon points="45,62 55,62 57,96 43,96" fill="${bark}"/>
            <polygon points="50,8 18,48 50,40" fill="${leafL}"/>
            <polygon points="50,8 82,48 50,40" fill="${leafD}"/>
            <polygon points="50,40 12,70 50,64" fill="${leafD}"/>
            <polygon points="50,40 88,70 50,64" fill="${leafL}"/>
            <polygon points="30,52 36,46 38,54" fill="${acc}"/>
            <polygon points="62,30 68,26 67,34" fill="${acc}"/>
            <polygon points="70,58 76,54 75,62" fill="${acc}"/>
            ${locked ? '<text x="50" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#fffaf0">?</text>' : ''}
        </svg>`;
    }

    function hiveSVG(pacified, size) {
        const a = pacified ? '#e0b04a' : '#a8643f', b = pacified ? '#c8932f' : '#8a4f31';
        return `<svg viewBox="0 0 100 100" width="${size || 48}" height="${size || 48}" aria-hidden="true">
            <polygon points="20,86 80,86 74,70 26,70" fill="${a}"/>
            <polygon points="26,70 74,70 70,54 30,54" fill="${b}"/>
            <polygon points="30,54 70,54 62,38 38,38" fill="${a}"/>
            <polygon points="38,38 62,38 54,24 46,24" fill="${b}"/>
            <polygon points="46,24 54,24 50,16" fill="${a}"/>
            <rect x="44" y="74" width="12" height="8" fill="#2a1a0c"/>
            ${pacified ? '<circle cx="80" cy="30" r="5" fill="#ffd54f"/><circle cx="20" cy="40" r="4" fill="#ffd54f"/>' : '<polygon points="78,26 86,30 78,34" fill="#ff7043"/><polygon points="22,36 14,40 22,44" fill="#ff7043"/>'}
        </svg>`;
    }

    function plantIsDiscovered(p) {
        return GameState.totalPlantsDiscovered.has(p.id) || !!p.discovered;
    }

    function hiveForPlant(plantId) {
        for (const cfg of MAP_CONFIGS) {
            const h = cfg.hives.find(hv => hv.favPlantId === plantId);
            if (h) return { hive: h, map: cfg };
        }
        return null;
    }

    function typeLabel(p) {
        if (p.tipo === 'pollen') return { text: 'Polinífera', cls: 'type-pollen', icon: '🌼' };
        if (p.tipo === 'nectar') return { text: 'Nectarífera', cls: 'type-nectar', icon: '🍯' };
        return { text: 'Néctar y polen', cls: 'type-mixed', icon: '🌸' };
    }

    function initJournalControls() {
        if (journalUI.initialized) return;
        journalUI.initialized = true;

        const search = document.getElementById('flora-search');
        if (search) search.addEventListener('input', () => { journalUI.search = search.value.trim().toLowerCase(); renderPlantList(); });

        document.querySelectorAll('#flora-status-chips .chip').forEach(ch => {
            ch.addEventListener('click', () => {
                journalUI.status = ch.dataset.status;
                document.querySelectorAll('#flora-status-chips .chip').forEach(c => c.classList.toggle('active', c === ch));
                renderPlantList();
            });
        });

        const mapSel = document.getElementById('flora-map');
        if (mapSel) mapSel.addEventListener('change', () => { journalUI.map = mapSel.value; renderPlantList(); });
        const typeSel = document.getElementById('flora-type');
        if (typeSel) typeSel.addEventListener('change', () => { journalUI.type = typeSel.value; renderPlantList(); });
        const famSel = document.getElementById('flora-family');
        if (famSel && window.EXCEL_PLANTS) {
            const fams = Array.from(new Set(window.EXCEL_PLANTS.map(p => p.familia))).sort();
            famSel.innerHTML = '<option value="all">Todas las familias</option>' + fams.map(f => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join('');
            famSel.addEventListener('change', () => { journalUI.family = famSel.value; renderPlantList(); });
        }

        const list = document.getElementById('journal-plants-grid');
        if (list) list.addEventListener('click', e => {
            const row = e.target.closest('[data-plant-id]');
            if (!row) return;
            journalUI.selectedId = parseInt(row.dataset.plantId, 10);
            list.querySelectorAll('.flora-row').forEach(r => r.classList.toggle('selected', r === row));
            renderPlantDetail();
            if (window.gameAudio) window.gameAudio.playPage();
        });

        const mapProg = document.getElementById('flora-map-progress');
        if (mapProg) mapProg.addEventListener('click', e => {
            const b = e.target.closest('[data-map]');
            if (!b) return;
            journalUI.map = b.dataset.map === journalUI.map ? 'all' : b.dataset.map;
            if (mapSel) mapSel.value = journalUI.map;
            renderPlantList();
        });

        document.querySelectorAll('.journal-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                journalUI.tab = tab.dataset.target;
                applyJournalTab();
                if (window.gameAudio) window.gameAudio.playPage();
            });
        });
        applyJournalTab();
    }

    function applyJournalTab() {
        document.querySelectorAll('.journal-tab').forEach(t => t.classList.toggle('active', t.dataset.target === journalUI.tab));
        document.querySelectorAll('.journal-tab-content').forEach(c => c.style.display = c.id === journalUI.tab ? '' : 'none');
    }

    function filteredPlants() {
        const all = window.EXCEL_PLANTS || [];
        const q = journalUI.search;
        return all.filter(p => {
            const disc = plantIsDiscovered(p);
            if (journalUI.status === 'found' && !disc) return false;
            if (journalUI.status === 'missing' && disc) return false;
            if (journalUI.map !== 'all' && String(mapIdForPlant(p.id)) !== journalUI.map) return false;
            if (journalUI.type !== 'all' && p.tipo !== journalUI.type) return false;
            if (journalUI.family !== 'all' && p.familia !== journalUI.family) return false;
            if (q) {
                const hay = (disc ? `${p.cientifico} ${p.genero} ${p.epiteto} ${p.familia} ${p.autor}` : `${p.familia} ${p.id}`).toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }

    function renderPlantList() {
        const list = document.getElementById('journal-plants-grid');
        if (!list) return;
        const rows = filteredPlants();
        const info = document.getElementById('flora-result-info');
        if (info) info.textContent = rows.length === 1 ? '1 especie' : `${rows.length} especies`;

        if (!rows.length) {
            list.innerHTML = `<div class="flora-empty">🔎 No hay especies con esos filtros.</div>`;
        } else {
            list.innerHTML = rows.map(p => {
                const disc = plantIsDiscovered(p);
                const mapId = mapIdForPlant(p.id);
                const tl = typeLabel(p);
                const sel = p.id === journalUI.selectedId ? ' selected' : '';
                return `<button class="flora-row${disc ? '' : ' locked'}${sel}" data-plant-id="${p.id}">
                    <span class="flora-row-icon">${flowerSVG(p, !disc, 38)}</span>
                    <span class="flora-row-text">
                        <span class="flora-row-name">${disc ? `<em>${escapeHtml(p.cientifico)}</em>` : `Especie nº ${p.id}`}</span>
                        <span class="flora-row-sub">${escapeHtml(p.familia)}${disc ? ` · ${tl.icon} ${tl.text}` : ' · sin registrar'}</span>
                    </span>
                    <span class="flora-row-map">M${mapId || '–'}</span>
                    <span class="flora-row-status">${disc ? '✔' : ''}</span>
                </button>`;
            }).join('');
        }

        // Mantener una especie seleccionada
        if (!journalUI.selectedId || !(window.EXCEL_PLANTS || []).some(p => p.id === journalUI.selectedId)) {
            journalUI.selectedId = rows.length ? rows[0].id : null;
            const first = list.querySelector('.flora-row');
            if (first) first.classList.add('selected');
        }
        renderPlantDetail();
    }

    function meterPercent(str, max) {
        const v = parseFloat(String(str || '').replace(/[^0-9.]/g, ''));
        if (isNaN(v)) return 0;
        return Math.max(0, Math.min(100, (v / max) * 100));
    }

    function renderPlantDetail() {
        const panel = document.getElementById('flora-detail');
        if (!panel) return;
        const p = (window.EXCEL_PLANTS || []).find(pl => pl.id === journalUI.selectedId);
        if (!p) { panel.innerHTML = '<div class="flora-detail-empty">Selecciona una especie de la lista.</div>'; return; }

        const disc = plantIsDiscovered(p);
        const mapId = mapIdForPlant(p.id);
        const mapCfg = MAP_CONFIGS.find(m => m.id === mapId);
        const hiveInfo = hiveForPlant(p.id);
        const inv = GameState.player.inventory.find(s => s && s.id === p.id);
        const tl = typeLabel(p);

        const habitat = mapCfg ? `<div class="fd-habitat">📍 Hábitat: <strong>${escapeHtml(mapCfg.shortTitle)}</strong> (Mapa ${mapId})</div>` : '';
        const hiveLine = hiveInfo ? `<div class="fd-hive">🐝 Flor favorita de la <strong>${escapeHtml(hiveInfo.hive.name)}</strong>${GameState.pacifiedHives.has(hiveInfo.hive.id) ? ' · ✅ domesticada' : ' · entrégala con [F] para domesticarla (+1 ❤)'}</div>` : '';

        if (!disc) {
            panel.innerHTML = `
                <div class="fd-illustration locked">${flowerSVG(p, true, 150)}</div>
                <div class="fd-stamp pending">PENDIENTE</div>
                <h3 class="fd-name">Especie nº ${p.id}</h3>
                <div class="fd-sci">Nombre científico desconocido</div>
                <div class="fd-tags"><span class="fd-tag">Familia: ${escapeHtml(p.familia)}</span></div>
                ${habitat}
                ${hiveLine}
                <p class="fd-hint">Busca en el mapa el <strong>marcador flotante</strong> de color sobre las plantas silvestres y examínala con <kbd>E</kbd> para registrarla.</p>`;
            return;
        }

        const sugarPct = meterPercent(p.sugarConc, 100);
        const pollenPct = meterPercent(p.pollenDensity, 100);
        const taxo = [
            ['Clado', p.clado], ['Familia', p.familia], ['Subfamilia', p.subfamilia], ['Tribu', p.tribu],
            ['Género', p.genero], ['Epíteto', p.epiteto], ['Autor', p.autor]
        ].filter(r => r[1]);
        panel.innerHTML = `
            <div class="fd-illustration" style="--plant:${hex(p.color)}">${flowerSVG(p, false, 150)}</div>
            <div class="fd-stamp done">REGISTRADA</div>
            <h3 class="fd-name"><em>${escapeHtml(p.cientifico)}</em></h3>
            <div class="fd-sci">${escapeHtml(p.autor || '')}</div>
            <div class="fd-tags">
                <span class="fd-tag ${tl.cls}">${tl.icon} ${escapeHtml(p.tipo_raw || tl.text)}</span>
                ${inv ? `<span class="fd-tag fd-tag-inv">🎒 En mochila ×${inv.count}</span>` : ''}
            </div>
            <div class="fd-meters">
                <div class="fd-meter"><span>Azúcar del néctar</span><strong>${escapeHtml(p.sugarConc)}</strong><div class="fd-bar"><i style="width:${sugarPct}%"></i></div></div>
                <div class="fd-meter"><span>Densidad de polen</span><strong>${escapeHtml(p.pollenDensity)}</strong><div class="fd-bar pollen"><i style="width:${pollenPct}%"></i></div></div>
            </div>
            <p class="fd-desc">${escapeHtml(p.descCorta)}</p>
            <div class="fd-bee">🐝 ${escapeHtml(p.beeEffect)}</div>
            ${habitat}
            ${hiveLine}
            <table class="fd-taxo">${taxo.map(r => `<tr><th>${r[0]}</th><td>${escapeHtml(r[1])}</td></tr>`).join('')}</table>`;
    }

    function renderJournalHeader() {
        const all = window.EXCEL_PLANTS || [];
        const found = GameState.totalPlantsDiscovered.size;
        const trees = TREE_DATABASE.filter(t => t.discovered).length;
        const hives = GameState.pacifiedHives.size;
        const el = document.getElementById('journal-progress');
        if (el) {
            const pill = (icon, label, v, max) => `<div class="jp-pill"><span class="jp-icon">${icon}</span><div class="jp-text"><span>${label}</span><strong>${v}${max ? `/${max}` : ''}</strong></div>${max ? `<div class="jp-bar"><i style="width:${Math.round((v / max) * 100)}%"></i></div>` : ''}</div>`;
            el.innerHTML = pill('🌸', 'Flora', found, all.length) + pill('🌲', 'Árboles', trees, 6) + pill('🐝', 'Nidos', hives, TOTAL_HIVES) + pill('🍯', 'Miel', GameState.honeyCollected, 0);
        }
        const setCount = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
        setCount('tabcount-plants', `${found}/${all.length}`);
        setCount('tabcount-trees', `${trees}/6`);
        setCount('tabcount-hives', `${hives}/${TOTAL_HIVES}`);

        const mp = document.getElementById('flora-map-progress');
        if (mp) {
            mp.innerHTML = MAP_CONFIGS.map(cfg => {
                const inMap = all.filter(p => p.id >= cfg.plantRange[0] && p.id <= cfg.plantRange[1]);
                const f = inMap.filter(plantIsDiscovered).length;
                const pct = inMap.length ? Math.round((f / inMap.length) * 100) : 0;
                const active = journalUI.map === String(cfg.id) ? ' active' : '';
                return `<button class="map-prog${active}" data-map="${cfg.id}" title="${escapeHtml(cfg.shortTitle)}">
                    <span>Mapa ${cfg.id}</span><strong>${f}/${inMap.length}</strong><div class="jp-bar"><i style="width:${pct}%"></i></div></button>`;
            }).join('');
        }
    }

    function renderTreeTab() {
        const treeGrid = document.getElementById('journal-trees-grid');
        if (!treeGrid) return;
        treeGrid.innerHTML = TREE_DATABASE.map(t => `
            <div class="tree-card ${t.discovered ? '' : 'locked'}">
                <div class="tree-card-art">${treeSVG(t, !t.discovered, 86)}</div>
                <div class="tree-card-body">
                    <div class="fd-stamp ${t.discovered ? 'done' : 'pending'}">${t.discovered ? 'REGISTRADO' : 'NO EXPLORADO'}</div>
                    <div class="tree-card-title">${t.discovered ? escapeHtml(t.name) : 'Árbol silvestre ?'}</div>
                    <div class="tree-card-sub">${t.discovered ? `<em>${escapeHtml(t.scientific)}</em> · ${escapeHtml(t.family)}` : 'Especie endémica sin registrar'}</div>
                    ${t.discovered ? `
                        <div class="tree-card-facts"><span>🌼 ${escapeHtml(t.flowering)}</span><span>🍯 ${escapeHtml(t.nectarYield)}</span></div>
                        <p>${escapeHtml(t.description)}</p>` :
                        `<p class="fd-hint">Acércate a este árbol en el bosque y presiona <kbd>E</kbd> para registrarlo.</p>`}
                </div>
            </div>`).join('');
    }

    function renderHiveTab() {
        const hiveGrid = document.getElementById('journal-hives-grid');
        if (!hiveGrid) return;
        hiveGrid.innerHTML = MAP_CONFIGS.map(cfg => {
            const unlocked = GameState.unlockedMaps.has(cfg.id);
            const done = cfg.hives.filter(h => GameState.pacifiedHives.has(h.id)).length;
            const cards = cfg.hives.map(h => {
                const liveObj = cfg.id === GameState.currentMapId && !GameState.inBossArena ? hiveObjects.find(ho => ho.userData.hiveId === h.id) : null;
                const pacified = GameState.pacifiedHives.has(h.id);
                const honeyReady = liveObj ? liveObj.userData.hiveData.honeyReady && !liveObj.userData.hiveData.honeyHarvested : false;
                const favPlant = window.EXCEL_PLANTS ? window.EXCEL_PLANTS.find(pl => pl.id === h.favPlantId) : null;
                const favName = favPlant ? favPlant.cientifico : 'Flor nativa';
                const has = GameState.player.inventory.some(s => s && s.id === h.favPlantId);
                return `<div class="hive-card ${pacified ? 'tamed' : ''}">
                    <div class="hive-card-art">${hiveSVG(pacified, 46)}</div>
                    <div class="hive-card-body">
                        <div class="hive-card-title">${escapeHtml(h.name)}</div>
                        <div class="hive-card-state">${pacified ? (honeyReady ? '🍯 Miel lista para cosechar' : '✅ Domesticada') : '⚠️ Salvaje · hostil'}</div>
                        <div class="hive-card-flower">🌸 <em>${escapeHtml(favName)}</em> ${has ? '<span class="have">🎒 la tienes</span>' : ''}</div>
                    </div>
                </div>`;
            }).join('');
            return `<section class="hive-map ${unlocked ? '' : 'locked'}">
                <header><span>${unlocked ? '🗺️' : '🔒'} Mapa ${cfg.id} · ${escapeHtml(cfg.shortTitle)}</span><strong>${done}/5</strong></header>
                <div class="hive-map-grid">${cards}</div>
            </section>`;
        }).join('') + `<p class="hive-tip">❤ Cada nido que domesticas por primera vez te devuelve <strong>1 corazón</strong>.</p>`;
    }

    const FAUNA_ICONS = { conejo: '🐇', ardilla: '🐿️', venado: '🦌', coati: '🦝', armadillo: '🦔', iguana: '🦎', chachalaca: '🐦', urraca: '🐦‍⬛', cascabel: '🐍' };
    function renderFaunaTab() {
        const grid = document.getElementById('journal-fauna-grid');
        if (!grid) return;
        grid.innerHTML = FAUNA_DB.map(f => {
            const seen = faunaSeen.has(f.key);
            const maps = MAP_CONFIGS.filter(m => (m.fauna || []).some(([k]) => k === f.key)).map(m => `Mapa ${m.id}`).join(', ');
            return `<div class="tree-card ${seen ? '' : 'locked'}">
                <div class="fauna-art">${FAUNA_ICONS[f.key] || '🐾'}</div>
                <div class="tree-card-body">
                    <div class="fd-stamp ${seen ? 'done' : 'pending'}">${seen ? 'AVISTADO' : 'SIN AVISTAR'}</div>
                    <div class="tree-card-title">${seen ? escapeHtml(f.name) : 'Animal silvestre ?'}</div>
                    <div class="tree-card-sub">${seen ? `<em>${escapeHtml(f.sci)}</em>` : 'Acércate a menos de 10 m para observarlo'}</div>
                    <span class="fauna-tag">${escapeHtml(f.tag)}</span>
                    ${seen ? `<p>${escapeHtml(f.desc)}</p>` : ''}
                    <div class="fauna-maps">📍 Se encuentra en: ${maps}</div>
                </div>
            </div>`;
        }).join('');
        const c = document.getElementById('tabcount-fauna');
        if (c) c.textContent = `${faunaSeen.size}/${FAUNA_DB.length}`;
    }

    function renderJournal() {
        initJournalControls();
        renderJournalHeader();
        renderPlantList();
        renderTreeTab();
        renderHiveTab();
        renderFaunaTab();

        const discTrees = TREE_DATABASE.filter(t => t.discovered).length;
        document.getElementById('stat-trees').innerText = `${discTrees}/6`;
        document.getElementById('stat-plants').innerText = `${GameState.totalPlantsDiscovered.size}/286`;
        document.getElementById('stat-honey').innerText = GameState.honeyCollected;
    }

    // ---- HUD: corazones, energía e inventario ----
    const HEART_SVG = `<svg viewBox="0 0 32 30" aria-hidden="true">
        <polygon class="h1" points="16,29 2,13 9,9"/>
        <polygon class="h2" points="16,29 9,9 16,12"/>
        <polygon class="h3" points="16,29 16,12 23,9"/>
        <polygon class="h4" points="16,29 23,9 30,13"/>
        <polygon class="h5" points="2,13 2,6 9,9"/>
        <polygon class="h6" points="2,6 7,1 9,9"/>
        <polygon class="h7" points="7,1 13,3 9,9"/>
        <polygon class="h8" points="13,3 16,12 9,9"/>
        <polygon class="h5" points="30,13 30,6 23,9"/>
        <polygon class="h6" points="30,6 25,1 23,9"/>
        <polygon class="h7" points="25,1 19,3 23,9"/>
        <polygon class="h8" points="19,3 16,12 23,9"/>
    </svg>`;

    function renderHearts() {
        const row = document.getElementById('hearts-row');
        if (!row) return;
        const p = GameState.player;
        if (row.children.length !== p.maxHearts) {
            row.innerHTML = '';
            for (let i = 0; i < p.maxHearts; i++) {
                const d = document.createElement('div');
                d.className = 'heart';
                d.innerHTML = HEART_SVG;
                row.appendChild(d);
            }
        }
        Array.from(row.children).forEach((el, i) => el.classList.toggle('empty', i >= p.hearts));
        row.classList.toggle('low', p.hearts === 1);
    }

    function updateHUD() {
        const p = GameState.player;
        renderHearts();
        document.getElementById('stamina-bar').style.width = `${Math.max(0, p.stamina)}%`;

        const slots = document.querySelectorAll('.hotbar-slot');
        p.inventory.forEach((item, idx) => {
            const slotEl = slots[idx];
            if (slotEl) {
                if (item) {
                    slotEl.querySelector('.slot-icon').innerText = item.icon;
                    slotEl.querySelector('.slot-count').innerText = item.count > 1 ? `x${item.count}` : '';
                    slotEl.title = item.name;
                } else {
                    slotEl.querySelector('.slot-icon').innerText = '';
                    slotEl.querySelector('.slot-count').innerText = '';
                    slotEl.title = '';
                }
            }
        });
    }

    window.closeModal = function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
        if (GameState.deviceMode === 'pc') renderer.domElement.requestPointerLock();
    };

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);

        const specCanvas = document.getElementById('specimen-canvas');
        const box = specCanvas && specCanvas.parentElement;
        if (box && inspectionCamera && inspectionRenderer && box.clientWidth > 0 && box.clientHeight > 0) {
            inspectionCamera.aspect = box.clientWidth / box.clientHeight;
            inspectionCamera.updateProjectionMatrix();
            inspectionRenderer.setSize(box.clientWidth, box.clientHeight);
        }
    }

    function createPlayerAvatar() {
        playerRig = LP.player();
        playerMesh = playerRig.group;
        carriedHiveMesh = playerRig.carry;
        playerMesh.traverse(c => { if (c.isMesh) c.castShadow = true; });
        scene.add(playerMesh);
    }


    function updateBeeSwarmBehavior(delta) {
        if (GameState.inBossArena) return;

        const p = GameState.player;
        const t = clock.getElapsedTime();
        let anyHostile = false;
        let minHiveDist = 999;

        hiveObjects.forEach(h => {
            if (!h.visible) return;
            const hiveData = h.userData.hiveData;
            const dist = p.pos.distanceTo(h.position);
            if (dist < minHiveDist) minHiveDist = dist;

            const near = dist < 60;
            if (near) LP.updateBees(h.userData.bees, h.userData.beeData, delta, t, !hiveData.pacified && dist < 9);

            if (!hiveData.pacified) {
                if (dist < 9.0) {
                    anyHostile = true;
                    if (dist < 4.2 && p.stingCooldown <= 0) {
                        if (damagePlayer(1, '¡Picadura de enjambre hostil! Ofrécele su flor favorita con [F].', h.position)) {
                            p.stingCooldown = 1.8;
                        }
                    }
                }
            } else {
                // Panal domesticado: 1 sola cosecha de miel por panal
                if (!hiveData.honeyHarvested && !hiveData.honeyReady) {
                    hiveData.honeyReady = true;
                    h.userData.honeyJarMesh.visible = true;
                }
            }
        });

        if (p.stingCooldown > 0) p.stingCooldown -= delta;

        if (minHiveDist < 18 && window.gameAudio) {
            if (!window.gameAudio.isBuzzing) window.gameAudio.startBeeBuzz(anyHostile);
            window.gameAudio.updateBeeBuzz(Math.max(0, 1 - (minHiveDist / 18)), anyHostile);
        } else if (window.gameAudio && window.gameAudio.isBuzzing) {
            window.gameAudio.stopBeeBuzz();
        }
    }

    function updateAmbient(delta) {
        const t = clock.getElapsedTime();
        // Marcadores flotantes de las plantas
        plantObjects.forEach(po => {
            const m = po.userData.haloMesh;
            if (m && po.visible) {
                m.rotation.y += delta * 1.6;
                m.position.y = m.userData.baseY + Math.sin(t * 2.2 + po.position.x) * 0.12;
            }
        });
        // Nubes a la deriva
        cloudObjects.forEach(c => {
            c.position.x += c.userData.speed * delta;
            if (c.position.x > 360) c.position.x = -360;
        });
        // Agua ondulante
        if (waterMesh) waterMesh.position.y = waterMesh.userData.baseY + Math.sin(t * 0.8) * 0.06;
        // Fogata
        if (campFlames) {
            campFlames.children.forEach((f, i) => {
                const s = 0.85 + Math.sin(t * (9 + i * 3) + i) * 0.15 + Math.random() * 0.05;
                f.scale.set(s, 0.9 + Math.sin(t * (11 + i * 2)) * 0.2, s);
                f.rotation.y += delta * (1 + i);
            });
        }
        if (campfireLight && !GameState.inBossArena) {
            campfireLight.intensity = 1.8 + Math.sin(t * 8) * 0.35;
        }
        // Colmena cargada visible en la mano
        if (carriedHiveMesh) carriedHiveMesh.visible = !!GameState.player.carryingHive;
    }

    // ------------------------------------------------------------------------
    // 14. BUCLE PRINCIPAL DE ANIMACIÓN
    // ------------------------------------------------------------------------
    function animate() {
        requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.1);

        updatePhysics(delta);
        updateBeeSwarmBehavior(delta);
        checkInteractions();
        updateAmbient(delta);
        updateFauna(delta);
        updateWeather(delta);

        if (GameState.inBossArena) {
            updateBoss(delta);
            updateArenaNests(delta);
            updateSpores(delta);
        }
        updateFx(delta);

        // Energía en el HUD cada cuadro (corazones solo cambian por eventos)
        const st = document.getElementById('stamina-bar');
        if (st) st.style.width = `${Math.max(0, GameState.player.stamina)}%`;

        skyDome.position.copy(camera.position);

        if (inspectionMesh) {
            inspectionMesh.rotation.y += delta * 0.8;
            inspectionRenderer.render(inspectionScene, inspectionCamera);
        }

        renderer.render(scene, camera);
    }

    // Ganchos de prueba (útiles para depurar desde la consola del navegador)
    window.__eco = {
        state: GameState,
        loadMap: id => loadMap(id),
        boss: () => startBossArena(),
        damage: () => damagePlayer(1, 'Prueba', null),
        heal: () => healPlayer(1, 'Prueba'),
        hitBoss: (n, crit) => damageBoss(n || 10, !!crit, null),
        shoot: () => { GameState.player.attackCooldown = 0; playerAttackBoss(); },
        aimBoss: () => {
            const b = GameState.boss; if (!b || !b.model) return;
            const c = new THREE.Vector3(); b.model.core.getWorldPosition(c);
            const p = GameState.player.pos;
            GameState.player.rot.y = Math.atan2(-(c.x - p.x), -(c.z - p.z));
            GameState.player.rot.x = Math.atan2(c.y - p.y, Math.hypot(c.x - p.x, c.z - p.z));
        },
        forceAttack: n => beginBossAttack(GameState.boss, n),
        zoo: () => {
            const p = GameState.player.pos;
            FAUNA_DB.forEach((f, i) => {
                const b = LP.animal(f.key); b.group.scale.setScalar(f.scale);
                const x = p.x - 14 + i * 3.5, z = p.z - 7;
                b.group.position.set(x, getTerrainHeight(x, z) + (f.kind === 'bird' ? 1.2 : 0), z);
                b.group.rotation.y = Math.PI * 0.75;
                addMapObject(b.group);
            });
        },
        info: () => { const i = renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries }; },
        plants: () => plantObjects.map(p => [p.userData.plantId, +p.position.x.toFixed(1), +p.position.z.toFixed(1)]),
        nest: i => claimArenaNest(arenaNests[i || 0]),
        get camera() { return camera; }
    };

    window.addEventListener('DOMContentLoaded', () => {
        initEngine();
        initPortalDetection();
        animate();
    });

})();
