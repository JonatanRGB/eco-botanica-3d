// ============================================================================
// ECO-BOTÁNICA 3D · FÁBRICA DE MODELOS LOW POLY
// Todos los modelos se construyen con geometría facetada (caras planas) y
// color por cara, para que encajen con la estética low poly de los árboles.
// ============================================================================
(function () {
    'use strict';

    const LP = {};

    // ------------------------------------------------------------------
    // Utilidades: azar con semilla, color y fusión de geometrías
    // ------------------------------------------------------------------
    LP.seeded = function (seed) {
        let a = (seed >>> 0) || 1;
        return function () {
            a |= 0; a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    };

    let R = Math.random;
    LP.setRandom = function (fn) { R = fn || Math.random; };
    LP.rand = function () { return R(); };
    LP.range = function (a, b) { return a + R() * (b - a); };
    LP.pick = function (arr) { return arr[Math.floor(R() * arr.length)]; };

    const _c = new THREE.Color();
    LP.mix = function (a, b, t) {
        const ca = new THREE.Color(a), cb = new THREE.Color(b);
        return ca.lerp(cb, Math.max(0, Math.min(1, t)));
    };

    function jitterGeo(g, amt) {
        const pa = g.attributes.position;
        const seen = new Map();
        for (let i = 0; i < pa.count; i++) {
            const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
            const k = Math.round(x * 997) + '|' + Math.round(y * 997) + '|' + Math.round(z * 997);
            let o = seen.get(k);
            if (!o) {
                o = [(R() - 0.5) * 2 * amt, (R() - 0.5) * 2 * amt, (R() - 0.5) * 2 * amt];
                seen.set(k, o);
            }
            pa.setXYZ(i, x + o[0], y + o[1], z + o[2]);
        }
    }

    const _m = new THREE.Matrix4();
    const _q = new THREE.Quaternion();
    const _e = new THREE.Euler();
    const _v = new THREE.Vector3();
    const _s = new THREE.Vector3();

    // part = { geo, color, pos, rot, scale, shade, jitter, colorFn }
    LP.merge = function (parts) {
        const prepared = [];
        let total = 0;
        for (const part of parts) {
            let g = part.geo.clone();
            if (part.jitter) jitterGeo(g, part.jitter);
            if (g.index) g = g.toNonIndexed();
            const pos = part.pos || [0, 0, 0];
            const rot = part.rot || [0, 0, 0];
            const sc = part.scale == null ? [1, 1, 1] : (typeof part.scale === 'number' ? [part.scale, part.scale, part.scale] : part.scale);
            _e.set(rot[0], rot[1], rot[2], part.order || 'XYZ');
            _q.setFromEuler(_e);
            _m.compose(_v.set(pos[0], pos[1], pos[2]), _q, _s.set(sc[0], sc[1], sc[2]));
            g.applyMatrix4(_m);
            if (part.matrix) g.applyMatrix4(part.matrix);
            prepared.push({ g, part });
            total += g.attributes.position.count;
        }

        const P = new Float32Array(total * 3);
        const C = new Float32Array(total * 3);
        let o = 0;
        const base = new THREE.Color();
        for (const { g, part } of prepared) {
            const pa = g.attributes.position.array;
            base.set(part.color == null ? 0xffffff : part.color);
            const shadeAmt = part.shade == null ? 0.07 : part.shade;
            for (let i = 0; i + 8 < pa.length; i += 9) {
                if (part.colorFn) {
                    const cx = (pa[i] + pa[i + 3] + pa[i + 6]) / 3;
                    const cy = (pa[i + 1] + pa[i + 4] + pa[i + 7]) / 3;
                    const cz = (pa[i + 2] + pa[i + 5] + pa[i + 8]) / 3;
                    _c.set(part.colorFn(cx, cy, cz, R));
                } else {
                    _c.copy(base);
                }
                const s = 1 + (R() - 0.5) * 2 * shadeAmt;
                const r = Math.min(1, Math.max(0, _c.r * s));
                const gg = Math.min(1, Math.max(0, _c.g * s));
                const b = Math.min(1, Math.max(0, _c.b * s));
                for (let k = 0; k < 3; k++) {
                    P[o * 3] = pa[i + k * 3];
                    P[o * 3 + 1] = pa[i + k * 3 + 1];
                    P[o * 3 + 2] = pa[i + k * 3 + 2];
                    C[o * 3] = r; C[o * 3 + 1] = gg; C[o * 3 + 2] = b;
                    o++;
                }
            }
            g.dispose();
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        return geo;
    };

    // Material compartido facetado con color por vértice
    const sharedMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    LP.material = function (opts) {
        if (!opts) return sharedMat;
        return new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, opts));
    };

    LP.mesh = function (parts, mat, shadows) {
        const m = new THREE.Mesh(LP.merge(parts), mat || sharedMat);
        if (shadows !== false) { m.castShadow = true; m.receiveShadow = true; }
        return m;
    };

    // Geometrías base low poly (pocos segmentos)
    const G = {
        ico: (r, d) => new THREE.IcosahedronGeometry(r, d || 0),
        dode: r => new THREE.DodecahedronGeometry(r, 0),
        oct: r => new THREE.OctahedronGeometry(r, 0),
        tet: r => new THREE.TetrahedronGeometry(r, 0),
        cyl: (rt, rb, h, s) => new THREE.CylinderGeometry(rt, rb, h, s || 6, 1),
        cone: (r, h, s) => new THREE.ConeGeometry(r, h, s || 5, 1),
        box: (x, y, z) => new THREE.BoxGeometry(x, y, z),
        // Prisma triangular "de casa de campaña": largo en X, base en Z, vértice arriba
        prism: (len, width, height) => {
            const L = len / 2, W = width / 2, H = height;
            const A1 = [-L, 0, -W], B1 = [-L, 0, W], C1 = [-L, H, 0];
            const A2 = [L, 0, -W], B2 = [L, 0, W], C2 = [L, H, 0];
            const tris = [A1, B1, C1, A2, C2, B2, A1, C1, C2, A1, C2, A2, B1, B2, C2, B1, C2, C1];
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(...tris), 3));
            return g;
        }
    };
    LP.G = G;

    // ------------------------------------------------------------------
    // PLANTAS (forma según familia botánica)
    // ------------------------------------------------------------------
    function plantFlowerParts(plant, parts) {
        const fam = plant.familia || '';
        const petal = new THREE.Color(plant.color);
        const light = new THREE.Color(plant.lightColor || plant.color);
        const center = 0xffd54f;

        if (fam === 'Cactaceae' || fam === 'Agavaceae') {
            const green = 0x3f9b62;
            parts.push({ geo: G.cyl(0.2, 0.24, 1.0, 6), color: green, pos: [0, 0.5, 0], shade: 0.1 });
            parts.push({ geo: G.cyl(0.11, 0.13, 0.5, 6), color: green, pos: [0.28, 0.55, 0], rot: [0, 0, -0.6], shade: 0.1 });
            parts.push({ geo: G.cyl(0.1, 0.1, 0.35, 6), color: green, pos: [0.42, 0.8, 0], shade: 0.1 });
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                parts.push({ geo: G.cone(0.07, 0.2, 4), color: petal, pos: [Math.cos(a) * 0.1, 1.07, Math.sin(a) * 0.1], rot: [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7] });
            }
            parts.push({ geo: G.ico(0.06), color: center, pos: [0, 1.06, 0] });
            return 1.15;
        }

        // Tallo y hojas basales comunes
        const stemGreen = 0x4e8f2f;
        parts.push({ geo: G.cyl(0.035, 0.05, 0.85, 4), color: stemGreen, pos: [0, 0.42, 0] });
        const leafCount = 3 + Math.floor(R() * 2);
        for (let i = 0; i < leafCount; i++) {
            const a = (i / leafCount) * Math.PI * 2 + R();
            parts.push({
                geo: G.oct(1), color: LP.mix(0x5aa33a, 0x2f7a2a, R()),
                pos: [Math.cos(a) * 0.18, 0.12 + R() * 0.2, Math.sin(a) * 0.18],
                rot: [0, -a, 0.5], scale: [0.22, 0.025, 0.08]
            });
        }

        if (fam === 'Asteraceae') {
            parts.push({ geo: G.cyl(0.09, 0.09, 0.07, 6), color: 0x6d4c2f, pos: [0, 0.88, 0] });
            for (let p = 0; p < 9; p++) {
                const a = (p / 9) * Math.PI * 2;
                parts.push({ geo: G.oct(1), color: petal, pos: [Math.cos(a) * 0.2, 0.87, Math.sin(a) * 0.2], rot: [0, -a, 0], scale: [0.13, 0.02, 0.05] });
            }
            return 0.95;
        }

        if (fam === 'Lamiaceae' || fam === 'Acanthaceae' || fam === 'Verbenaceae' || fam === 'Amaranthaceae' || fam === 'Boraginaceae') {
            for (let k = 0; k < 6; k++) {
                const r = 0.11 - k * 0.013;
                parts.push({ geo: G.oct(r), color: k % 2 ? petal : light, pos: [0, 0.62 + k * 0.1, 0], rot: [0, k * 0.6, 0] });
            }
            return 1.25;
        }

        if (fam === 'Fabaceae' || fam === 'Mimosaceae' || fam === 'Caesalpiniaceae') {
            parts.push({ geo: G.ico(0.17, 1), color: petal, pos: [0, 0.9, 0], jitter: 0.02 });
            for (let k = 0; k < 6; k++) {
                const a = (k / 6) * Math.PI * 2;
                parts.push({ geo: G.cone(0.025, 0.12, 3), color: light, pos: [Math.cos(a) * 0.17, 0.92, Math.sin(a) * 0.17], rot: [Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4] });
            }
            return 1.1;
        }

        if (fam === 'Poaceae' || fam === 'Commelinaceae') {
            for (let k = 0; k < 7; k++) {
                const a = R() * Math.PI * 2;
                parts.push({ geo: G.cone(0.03, 0.9, 3), color: LP.mix(0x8bc34a, 0x558b2f, R()), pos: [Math.cos(a) * 0.06, 0.45, Math.sin(a) * 0.06], rot: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] });
            }
            for (let p = 0; p < 3; p++) {
                const a = (p / 3) * Math.PI * 2;
                parts.push({ geo: G.oct(1), color: petal, pos: [Math.cos(a) * 0.11, 0.95, Math.sin(a) * 0.11], rot: [0, -a, 0.3], scale: [0.12, 0.02, 0.09] });
            }
            parts.push({ geo: G.ico(0.04), color: center, pos: [0, 0.97, 0] });
            return 1.05;
        }

        // Flor en copa (por defecto): 5 pétalos + centro
        for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            parts.push({ geo: G.cone(0.1, 0.24, 3), color: petal, pos: [Math.cos(a) * 0.11, 0.95, Math.sin(a) * 0.11], rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] });
        }
        parts.push({ geo: G.ico(0.07), color: center, pos: [0, 0.9, 0] });
        return 1.05;
    }

    LP.plant = function (plant) {
        const group = new THREE.Group();
        const parts = [];
        const topY = plantFlowerParts(plant, parts);
        const body = LP.mesh(parts);
        body.scale.setScalar(1.6);
        group.add(body);

        // Indicador flotante facetado (marca de especie recolectable)
        const marker = new THREE.Mesh(G.oct(0.17), new THREE.MeshBasicMaterial({ color: plant.lightColor || 0xffffff }));
        marker.scale.set(1, 1.5, 1);
        marker.position.y = topY * 1.6 + 0.6;
        marker.userData.baseY = marker.position.y;
        group.add(marker);

        return { group, marker };
    };

    // ------------------------------------------------------------------
    // COLMENA TRADICIONAL (skep) SOBRE TOCÓN
    // ------------------------------------------------------------------
    LP.beeGeometry = (function () {
        let cache = null;
        return function () {
            if (cache) return cache;
            cache = LP.merge([
                { geo: G.ico(0.07), color: 0xffc107, scale: [1, 1, 1.5], shade: 0 },
                { geo: G.box(0.15, 0.03, 0.03), color: 0x212121, pos: [0, 0, 0.02], shade: 0 },
                { geo: G.box(0.15, 0.03, 0.03), color: 0x212121, pos: [0, 0, -0.05], shade: 0 },
                { geo: G.oct(1), color: 0xf5f5f5, pos: [0.08, 0.06, 0], scale: [0.08, 0.01, 0.05], shade: 0 },
                { geo: G.oct(1), color: 0xf5f5f5, pos: [-0.08, 0.06, 0], scale: [0.08, 0.01, 0.05], shade: 0 }
            ]);
            cache.userData.shared = true;
            return cache;
        };
    })();

    LP.hive = function (opts) {
        opts = opts || {};
        const group = new THREE.Group();

        // Tocón
        const stump = LP.mesh([
            { geo: G.cyl(0.62, 0.78, 0.8, 7), color: 0x6b4a2f, pos: [0, 0.4, 0], jitter: 0.03 },
            { geo: G.cyl(0.6, 0.6, 0.04, 7), color: 0xc9a06a, pos: [0, 0.81, 0] },
            { geo: G.cone(0.25, 0.5, 4), color: 0x5a3d25, pos: [0.65, 0.12, 0.1], rot: [0, 0, -1.2] },
            { geo: G.cone(0.22, 0.45, 4), color: 0x5a3d25, pos: [-0.55, 0.1, -0.35], rot: [0.5, 0, 1.2] }
        ]);
        group.add(stump);

        // Cuerpo trenzado de paja en anillos
        const straw = [0xe0b04a, 0xc8932f];
        const rings = [0.7, 0.68, 0.6, 0.48, 0.32];
        const bodyParts = [];
        let y = 0.95;
        rings.forEach((r, i) => {
            const rNext = rings[i + 1] != null ? rings[i + 1] : 0.15;
            bodyParts.push({ geo: G.cyl(rNext + 0.04, r, 0.3, 9), color: straw[i % 2], pos: [0, y, 0], shade: 0.05 });
            y += 0.28;
        });
        bodyParts.push({ geo: G.cone(0.2, 0.25, 9), color: straw[1], pos: [0, y - 0.05, 0] });
        bodyParts.push({ geo: G.box(0.3, 0.18, 0.12), color: 0x2a1a0c, pos: [0, 0.95, 0.66], shade: 0 });
        const bodyMat = LP.material({ color: opts.wild ? 0xb56a45 : 0xffffff });
        const body = LP.mesh(bodyParts, bodyMat);
        group.add(body);

        // Tarro de miel
        const jar = LP.mesh([
            { geo: G.cyl(0.16, 0.15, 0.32, 6), color: 0xffa000, shade: 0.05 },
            { geo: G.cyl(0.13, 0.13, 0.06, 6), color: 0x8d6e63, pos: [0, 0.19, 0] },
            { geo: G.box(0.2, 0.1, 0.01), color: 0xfff3e0, pos: [0, 0, 0.15] }
        ]);
        jar.position.set(0.55, 0.98, 0.45);
        jar.visible = false;
        group.add(jar);

        // Enjambre de abejas instanciado
        const beeCount = opts.beeCount || 18;
        const beeMat = LP.material({ color: opts.wild ? 0xff8a65 : 0xffffff });
        const bees = new THREE.InstancedMesh(LP.beeGeometry(), beeMat, beeCount);
        bees.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        bees.frustumCulled = false;
        group.add(bees);

        const beeData = [];
        for (let b = 0; b < beeCount; b++) {
            beeData.push({
                angle: R() * Math.PI * 2,
                radius: 0.8 + R() * 1.8,
                speed: (1.2 + R() * 1.8) * (R() < 0.5 ? -1 : 1),
                yBase: 1.0 + R() * 1.2,
                wobble: R() * 10
            });
        }

        return { group, body, bodyMat, jar, bees, beeMat, beeData };
    };

    const _bm = new THREE.Matrix4();
    const _bq = new THREE.Quaternion();
    const _bp = new THREE.Vector3();
    const _bs = new THREE.Vector3(1, 1, 1);
    const _be = new THREE.Euler();
    LP.updateBees = function (bees, data, delta, time, excited) {
        const speedMul = excited ? 2.2 : 1;
        for (let i = 0; i < data.length; i++) {
            const d = data[i];
            d.angle += d.speed * delta * speedMul;
            const r = d.radius * (excited ? 1.3 : 1);
            _bp.set(Math.cos(d.angle) * r, d.yBase + Math.sin(time * 3 + d.wobble) * 0.18, Math.sin(d.angle) * r);
            _be.set(0, -d.angle + (d.speed > 0 ? 0 : Math.PI), Math.sin(time * 40 + d.wobble) * 0.3);
            _bq.setFromEuler(_be);
            _bm.compose(_bp, _bq, _bs);
            bees.setMatrixAt(i, _bm);
        }
        bees.instanceMatrix.needsUpdate = true;
    };

    // ------------------------------------------------------------------
    // CAMPAMENTO
    // ------------------------------------------------------------------
    LP.campsite = function (heightAt) {
        const group = new THREE.Group();
        const h = (x, z) => (heightAt ? heightAt(x, z) : 0);
        const parts = [];

        // Tienda de campaña (prisma triangular)
        const tx = -7, tz = -5, ty = h(tx, tz);
        parts.push({ geo: G.prism(5, 4.2, 2.9), color: 0xe07b39, pos: [tx, ty + 0.02, tz], shade: 0.05 });
        parts.push({ geo: G.prism(0.06, 1.7, 1.6), color: 0x6e3a17, pos: [tx + 2.53, ty + 0.03, tz], shade: 0 });
        parts.push({ geo: G.cyl(0.05, 0.05, 3.3, 4), color: 0x5d4037, pos: [tx + 2.6, ty + 1.65, tz] });
        parts.push({ geo: G.cyl(0.05, 0.05, 3.3, 4), color: 0x5d4037, pos: [tx - 2.6, ty + 1.65, tz] });
        parts.push({ geo: G.cyl(0.04, 0.04, 5.4, 4), color: 0x5d4037, pos: [tx, ty + 2.95, tz], rot: [0, 0, Math.PI / 2] });
        parts.push({ geo: G.cyl(0.02, 0.02, 2.6, 3), color: 0xd7ccc8, pos: [tx + 3.3, ty + 1.4, tz], rot: [0, 0, 1.0] });
        parts.push({ geo: G.cyl(0.02, 0.02, 2.6, 3), color: 0xd7ccc8, pos: [tx - 3.3, ty + 1.4, tz], rot: [0, 0, -1.0] });
        parts.push({ geo: G.box(5.6, 0.04, 4.6), color: 0x7c6a45, pos: [tx, ty + 0.01, tz] });

        // Fogata: piedras y troncos
        const fx = 0, fz = -2, fy = h(fx, fz);
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            parts.push({ geo: G.dode(0.22), color: LP.mix(0x8a8a8a, 0x5f5f5f, R()), pos: [fx + Math.cos(a) * 0.8, fy + 0.12, fz + Math.sin(a) * 0.8], jitter: 0.04 });
        }
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2 + 0.4;
            parts.push({ geo: G.cyl(0.09, 0.11, 1.2, 5), color: 0x4e342e, pos: [fx + Math.cos(a) * 0.25, fy + 0.25, fz + Math.sin(a) * 0.25], rot: [0, -a, 1.1], order: 'YXZ' });
        }
        // Troncos para sentarse
        [[-2.4, 0.4, 0.3], [2.3, -0.2, -0.4], [0.2, 0.6, 2.1]].forEach(([dx, rotY, dz]) => {
            parts.push({ geo: G.cyl(0.28, 0.3, 1.8, 6), color: 0x6d4c41, pos: [fx + dx, fy + 0.28, fz + dz], rot: [0, rotY, Math.PI / 2], order: 'YXZ', jitter: 0.02 });
        });

        // Mesa de campo (bitácora) y caja apícola
        const dx = 4, dz = -2, dy = h(dx, dz);
        parts.push({ geo: G.box(2.6, 0.12, 1.3), color: 0x8d6e63, pos: [dx, dy + 0.85, dz] });
        [[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].forEach(([lx, lz]) => {
            parts.push({ geo: G.box(0.12, 0.85, 0.12), color: 0x5d4037, pos: [dx + lx, dy + 0.42, dz + lz] });
        });
        // Bitácora abierta
        parts.push({ geo: G.box(0.36, 0.05, 0.5), color: 0x8d5524, pos: [dx - 0.48, dy + 0.94, dz], rot: [0, 0, 0.08] });
        parts.push({ geo: G.box(0.36, 0.05, 0.5), color: 0x8d5524, pos: [dx - 0.12, dy + 0.94, dz], rot: [0, 0, -0.08] });
        parts.push({ geo: G.box(0.33, 0.02, 0.45), color: 0xfff3d6, pos: [dx - 0.47, dy + 0.975, dz], rot: [0, 0, 0.08] });
        parts.push({ geo: G.box(0.33, 0.02, 0.45), color: 0xfff3d6, pos: [dx - 0.13, dy + 0.975, dz], rot: [0, 0, -0.08] });
        // Caja apícola de madera con techo
        parts.push({ geo: G.box(0.5, 0.36, 0.42), color: 0xf0c05a, pos: [dx + 0.6, dy + 1.09, dz] });
        parts.push({ geo: G.box(0.58, 0.06, 0.5), color: 0x795548, pos: [dx + 0.6, dy + 1.3, dz] });
        parts.push({ geo: G.box(0.3, 0.05, 0.02), color: 0x3e2723, pos: [dx + 0.6, dy + 0.98, dz + 0.22] });
        // Linterna
        parts.push({ geo: G.cyl(0.08, 0.1, 0.22, 6), color: 0xffe082, pos: [dx + 1.05, dy + 1.03, dz + 0.35] });
        parts.push({ geo: G.cone(0.11, 0.1, 6), color: 0x37474f, pos: [dx + 1.05, dy + 1.2, dz + 0.35] });

        // Tablón del cartel
        const bx = 0, bz = -8.5, by = h(bx, bz);
        parts.push({ geo: G.box(0.18, 3.2, 0.18), color: 0x6d4c41, pos: [bx - 1.4, by + 1.6, bz] });
        parts.push({ geo: G.box(0.18, 3.2, 0.18), color: 0x6d4c41, pos: [bx + 1.4, by + 1.6, bz] });
        parts.push({ geo: G.box(3.1, 2.3, 0.1), color: 0x8d6e63, pos: [bx, by + 2.0, bz] });
        parts.push({ geo: G.cone(1.9, 0.6, 4), color: 0x5d4037, pos: [bx, by + 3.45, bz], rot: [0, Math.PI / 4, 0], scale: [1.1, 1, 0.25] });

        // Cajas y barril
        [[-3.5, 3.5], [-2.7, 4.1]].forEach(([cx, cz], i) => {
            parts.push({ geo: G.box(0.8, 0.7, 0.8), color: i ? 0xa1887f : 0x8d6e63, pos: [cx, h(cx, cz) + 0.35 + i * 0.0, cz], rot: [0, i * 0.5, 0] });
        });
        parts.push({ geo: G.cyl(0.38, 0.38, 0.9, 7), color: 0x6d4c41, pos: [-3.3, h(-3.3, 5.2) + 0.45, 5.2] });
        parts.push({ geo: G.cyl(0.4, 0.4, 0.06, 7), color: 0x37474f, pos: [-3.3, h(-3.3, 5.2) + 0.7, 5.2] });

        group.add(LP.mesh(parts));

        // Llamas animadas
        const flames = new THREE.Group();
        const flameMatA = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
        const flameMatB = new THREE.MeshBasicMaterial({ color: 0xffd54f });
        const f1 = new THREE.Mesh(G.cone(0.32, 1.0, 5), flameMatA); f1.position.y = 0.55;
        const f2 = new THREE.Mesh(G.cone(0.2, 0.7, 5), flameMatB); f2.position.set(0.08, 0.5, 0.05);
        const f3 = new THREE.Mesh(G.cone(0.16, 0.55, 4), flameMatA); f3.position.set(-0.14, 0.4, -0.08);
        flames.add(f1, f2, f3);
        flames.position.set(fx, fy, fz);
        group.add(flames);

        // Cartel (plano para textura)
        const posterMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const poster = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.95), posterMat);
        poster.position.set(bx, by + 2.0, bz + 0.06);
        group.add(poster);

        return { group, flames, posterMat, firePos: new THREE.Vector3(fx, fy, fz) };
    };

    // ------------------------------------------------------------------
    // JUGADOR (explorador low poly)
    // ------------------------------------------------------------------
    LP.player = function () {
        const group = new THREE.Group();
        const torso = LP.mesh([
            { geo: G.cyl(0.26, 0.3, 0.62, 6), color: 0xc2a36b, pos: [0, 1.12, 0] },
            { geo: G.cyl(0.29, 0.31, 0.3, 6), color: 0x556b2f, pos: [0, 1.22, 0], scale: [1.02, 1, 1.02] },
            { geo: G.box(0.62, 0.08, 0.36), color: 0x4e342e, pos: [0, 0.84, 0] },
            { geo: G.ico(0.2), color: 0xf1c27d, pos: [0, 1.6, 0], scale: [1, 1.1, 1] },
            { geo: G.cyl(0.42, 0.42, 0.04, 8), color: 0x8d6e63, pos: [0, 1.76, 0] },
            { geo: G.cyl(0.18, 0.22, 0.2, 8), color: 0x8d6e63, pos: [0, 1.86, 0] },
            { geo: G.cyl(0.225, 0.225, 0.05, 8), color: 0x4e342e, pos: [0, 1.8, 0] },
            { geo: G.box(0.42, 0.52, 0.24), color: 0x6d8b3a, pos: [0, 1.15, 0.3] },
            { geo: G.cyl(0.1, 0.1, 0.46, 6), color: 0xb71c1c, pos: [0, 1.45, 0.32], rot: [0, 0, Math.PI / 2] }
        ]);
        group.add(torso);

        function limb(color, len, w) {
            const pivot = new THREE.Group();
            const m = LP.mesh([
                { geo: G.box(w, len, w), color, pos: [0, -len / 2, 0] },
                { geo: G.box(w * 1.15, 0.12, w * 1.5), color: 0x3e2723, pos: [0, -len + 0.04, -0.04] }
            ]);
            pivot.add(m);
            return pivot;
        }
        const legL = limb(0x5d4037, 0.8, 0.16); legL.position.set(-0.13, 0.82, 0);
        const legR = limb(0x5d4037, 0.8, 0.16); legR.position.set(0.13, 0.82, 0);
        const armL = limb(0xc2a36b, 0.6, 0.12); armL.position.set(-0.36, 1.38, 0);
        const armR = limb(0xc2a36b, 0.6, 0.12); armR.position.set(0.36, 1.38, 0);
        group.add(legL, legR, armL, armR);

        // Colmena cargada
        const carry = LP.mesh([
            { geo: G.cyl(0.25, 0.38, 0.25, 9), color: 0xe0b04a, pos: [0, 0, 0] },
            { geo: G.cyl(0.12, 0.25, 0.22, 9), color: 0xc8932f, pos: [0, 0.22, 0] },
            { geo: G.cone(0.12, 0.15, 9), color: 0xe0b04a, pos: [0, 0.4, 0] }
        ]);
        carry.position.set(0, 1.1, -0.55);
        carry.visible = false;
        group.add(carry);

        return { group, legL, legR, armL, armR, carry };
    };

    // ------------------------------------------------------------------
    // DECORACIÓN DE ESCENARIO
    // ------------------------------------------------------------------
    LP.rockParts = function (x, y, z, size, color) {
        return [{ geo: G.dode(size), color: color, pos: [x, y + size * 0.35, z], rot: [R() * 3, R() * 3, R() * 3], scale: [1, 0.6 + R() * 0.4, 1], jitter: size * 0.22, shade: 0.12 }];
    };

    LP.bushParts = function (x, y, z, size, color) {
        const parts = [];
        const n = 2 + Math.floor(R() * 3);
        for (let i = 0; i < n; i++) {
            const a = R() * Math.PI * 2, d = R() * size * 0.6;
            const s = size * (0.55 + R() * 0.45);
            parts.push({ geo: G.ico(s), color: LP.mix(color, 0x1b3d14, R() * 0.35), pos: [x + Math.cos(a) * d, y + s * 0.7, z + Math.sin(a) * d], jitter: s * 0.18, shade: 0.1 });
        }
        return parts;
    };

    LP.grassParts = function (x, y, z, color, h) {
        const parts = [];
        h = h || 0.6;
        for (let i = 0; i < 4; i++) {
            const a = R() * Math.PI * 2;
            parts.push({ geo: G.cone(0.06, h * (0.6 + R() * 0.6), 3), color: LP.mix(color, 0xffffff, R() * 0.15), pos: [x + Math.cos(a) * 0.12, y + h * 0.35, z + Math.sin(a) * 0.12], rot: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], shade: 0.05 });
        }
        return parts;
    };

    LP.flowerPatchParts = function (x, y, z, color) {
        const parts = [];
        for (let i = 0; i < 5; i++) {
            const a = R() * Math.PI * 2, d = R() * 0.6;
            const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
            parts.push({ geo: G.cyl(0.015, 0.015, 0.35, 3), color: 0x558b2f, pos: [px, y + 0.17, pz] });
            parts.push({ geo: G.oct(0.07), color: color, pos: [px, y + 0.37, pz], scale: [1, 0.5, 1] });
        }
        return parts;
    };

    LP.agaveParts = function (x, y, z, size) {
        const parts = [];
        for (let i = 0; i < 9; i++) {
            const a = (i / 9) * Math.PI * 2 + R() * 0.3;
            parts.push({ geo: G.cone(0.12 * size, 1.3 * size, 3), color: LP.mix(0x6f9f8a, 0x4a7d6a, R()), pos: [x + Math.cos(a) * 0.28 * size, y + 0.45 * size, z + Math.sin(a) * 0.28 * size], rot: [Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8], shade: 0.06 });
        }
        return parts;
    };

    LP.fernParts = function (x, y, z, size) {
        const parts = [];
        for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2 + R() * 0.4;
            parts.push({ geo: G.oct(1), color: LP.mix(0x2e7d32, 0x66bb6a, R() * 0.5), pos: [x + Math.cos(a) * 0.6 * size, y + 0.35 * size, z + Math.sin(a) * 0.6 * size], rot: [0, -a, 0.45], scale: [0.8 * size, 0.04, 0.18 * size] });
        }
        return parts;
    };

    LP.logParts = function (x, y, z, rotY) {
        return [
            { geo: G.cyl(0.35, 0.4, 3.2, 6), color: 0x6d4c41, pos: [x, y + 0.35, z], rot: [0, rotY, Math.PI / 2], order: 'YXZ', jitter: 0.04 },
            { geo: G.ico(0.25), color: 0x7cb342, pos: [x, y + 0.7, z], scale: [1.4, 0.5, 1] }
        ];
    };

    LP.cloud = function (size) {
        const parts = [];
        const n = 4 + Math.floor(R() * 3);
        for (let i = 0; i < n; i++) {
            const s = size * (0.5 + R() * 0.5);
            parts.push({ geo: G.ico(s), color: 0xffffff, pos: [(i - n / 2) * size * 0.75, R() * size * 0.3, (R() - 0.5) * size * 0.6], scale: [1, 0.65, 1], jitter: s * 0.12, shade: 0.04 });
        }
        const m = new THREE.Mesh(LP.merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x888888, fog: false }));
        return m;
    };

    // Picos montañosos facetados con nieve en la cima
    LP.peakParts = function (x, y, z, radius, height, palette) {
        const top = y + height;
        return [{
            geo: G.cone(radius, height, 5 + Math.floor(R() * 3)),
            pos: [x, y + height / 2, z], rot: [0, R() * 6, 0],
            jitter: radius * 0.12,
            shade: 0.08,
            colorFn: (cx, cy) => {
                const t = (cy - y) / height;
                if (palette.snow && t > 0.72) return palette.snow;
                if (t > 0.45) return palette.high;
                return palette.low;
            }
        }];
    };

    // Cielo degradado (domo)
    LP.skyDome = function (topColor, horizonColor, bottomColor) {
        const geo = new THREE.SphereGeometry(700, 24, 12);
        const cols = [];
        const pa = geo.attributes.position;
        const top = new THREE.Color(topColor), hor = new THREE.Color(horizonColor), bot = new THREE.Color(bottomColor || horizonColor);
        for (let i = 0; i < pa.count; i++) {
            const t = pa.getY(i) / 700;
            const c = t >= 0 ? hor.clone().lerp(top, Math.pow(t, 0.6)) : hor.clone().lerp(bot, Math.min(1, -t * 3));
            cols.push(c.r, c.g, c.b);
        }
        geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
        const m = new THREE.Mesh(geo, mat);
        m.renderOrder = -10;
        return m;
    };

    LP.setSkyColors = function (dome, topColor, horizonColor, bottomColor) {
        const geo = dome.geometry;
        const pa = geo.attributes.position;
        const col = geo.attributes.color;
        const top = new THREE.Color(topColor), hor = new THREE.Color(horizonColor), bot = new THREE.Color(bottomColor || horizonColor);
        for (let i = 0; i < pa.count; i++) {
            const t = pa.getY(i) / 700;
            const c = t >= 0 ? hor.clone().lerp(top, Math.pow(t, 0.6)) : hor.clone().lerp(bot, Math.min(1, -t * 3));
            col.setXYZ(i, c.r, c.g, c.b);
        }
        col.needsUpdate = true;
    };

    // ------------------------------------------------------------------
    // ABEJA REINA
    // ------------------------------------------------------------------
    LP.queen = function () {
        const group = new THREE.Group();
        const body = LP.mesh([
            { geo: G.ico(0.45), color: 0xffb300, scale: [1, 1, 1.6] },
            { geo: G.cyl(0.46, 0.46, 0.14, 8), color: 0x3e2723, pos: [0, 0, -0.15], rot: [Math.PI / 2, 0, 0] },
            { geo: G.cyl(0.4, 0.4, 0.14, 8), color: 0x3e2723, pos: [0, 0, -0.45], rot: [Math.PI / 2, 0, 0] },
            { geo: G.ico(0.3), color: 0x4e342e, pos: [0, 0.1, 0.65] },
            { geo: G.cone(0.08, 0.25, 4), color: 0x212121, pos: [0, -0.05, -0.85], rot: [-Math.PI / 2, 0, 0] },
            { geo: G.cyl(0.18, 0.15, 0.14, 6), color: 0xffd600, pos: [0, 0.42, 0.62] },
            { geo: G.cone(0.05, 0.12, 4), color: 0xffd600, pos: [0.12, 0.54, 0.62] },
            { geo: G.cone(0.05, 0.12, 4), color: 0xffd600, pos: [-0.12, 0.54, 0.62] },
            { geo: G.cone(0.05, 0.12, 4), color: 0xffd600, pos: [0, 0.54, 0.74] }
        ]);
        group.add(body);
        const wingMat = new THREE.MeshBasicMaterial({ color: 0xe3f2fd, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
        const wingGeo = G.oct(1);
        const wingL = new THREE.Mesh(wingGeo, wingMat); wingL.scale.set(0.7, 0.02, 0.32); wingL.position.set(-0.55, 0.38, 0);
        const wingR = new THREE.Mesh(wingGeo, wingMat); wingR.scale.set(0.7, 0.02, 0.32); wingR.position.set(0.55, 0.38, 0);
        group.add(wingL, wingR);
        return { group, wingL, wingR };
    };

    // ------------------------------------------------------------------
    // BOSS: TITÁN PHYTO-INVASOR (planta carnívora gigante low poly)
    // ------------------------------------------------------------------
    LP.boss = function () {
        const root = new THREE.Group();
        const bossMat = LP.material({ emissive: 0x000000 });
        bossMat.userData = { baseEmissive: 0x1a0612 };
        bossMat.emissive.setHex(0x1a0612);

        const darkPurple = 0x3b1747, purple = 0x5e2a6e, magenta = 0xb0306a, thorn = 0xf0d27a, sickGreen = 0x5f7f2a;

        // Base de raíces
        const baseParts = [
            { geo: G.dode(4.2), color: darkPurple, pos: [0, 0.6, 0], scale: [1.25, 0.45, 1.25], jitter: 0.5, shade: 0.12 }
        ];
        for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 + R() * 0.2;
            const len = 5 + R() * 3;
            baseParts.push({ geo: G.cone(0.9, len, 5), color: LP.mix(darkPurple, purple, R()), pos: [Math.cos(a) * (3.4 + len * 0.35), 0.4, Math.sin(a) * (3.4 + len * 0.35)], rot: [0, -a, -Math.PI / 2 + 0.12], order: 'YXZ', jitter: 0.15 });
        }
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2 + 0.6;
            baseParts.push({ geo: G.oct(1), color: sickGreen, pos: [Math.cos(a) * 4.5, 1.4, Math.sin(a) * 4.5], rot: [0, -a, 0.35], scale: [3.4, 0.25, 1.4], shade: 0.1 });
        }
        for (let i = 0; i < 14; i++) {
            const a = R() * Math.PI * 2, d = 2 + R() * 2.5;
            baseParts.push({ geo: G.cone(0.25, 1.2, 4), color: thorn, pos: [Math.cos(a) * d, 1.6 + R() * 0.6, Math.sin(a) * d], rot: [R() - 0.5, 0, R() - 0.5] });
        }
        const base = LP.mesh(baseParts, bossMat);
        root.add(base);

        // Cuello articulado (pivote para el golpe)
        const neck = new THREE.Group();
        neck.position.y = 2.0;
        root.add(neck);
        const neckMesh = LP.mesh([
            { geo: G.cyl(1.1, 1.5, 3.2, 7), color: purple, pos: [0, 1.6, 0], jitter: 0.1 },
            { geo: G.cyl(0.85, 1.1, 3.0, 7), color: darkPurple, pos: [0, 4.6, 0.25], rot: [0.12, 0, 0], jitter: 0.1 },
            { geo: G.cyl(0.75, 0.85, 2.4, 7), color: purple, pos: [0, 7.2, 0.6], rot: [0.2, 0, 0], jitter: 0.08 },
            { geo: G.cone(0.3, 1.4, 4), color: thorn, pos: [0.9, 3, 0], rot: [0, 0, -1.2] },
            { geo: G.cone(0.3, 1.4, 4), color: thorn, pos: [-0.9, 4.2, 0.2], rot: [0, 0, 1.2] },
            { geo: G.cone(0.28, 1.2, 4), color: thorn, pos: [0.2, 5.6, -0.9], rot: [-1.2, 0, 0] },
            { geo: G.oct(1), color: sickGreen, pos: [1.4, 3.8, 0], rot: [0, 0, -0.6], scale: [1.6, 0.15, 0.7] },
            { geo: G.oct(1), color: sickGreen, pos: [-1.3, 5.4, 0.3], rot: [0, 0, 0.6], scale: [1.5, 0.15, 0.7] }
        ], bossMat);
        neck.add(neckMesh);

        // Cabeza tipo atrapamoscas
        const head = new THREE.Group();
        head.position.set(0, 8.6, 0.9);
        neck.add(head);

        const jawGeoParts = (upper) => {
            const sign = upper ? 1 : -1;
            const parts = [
                { geo: G.ico(2.3, 1), color: upper ? purple : darkPurple, pos: [0, sign * 0.15, 1.4], scale: [1.15, 0.5, 1.1], jitter: 0.15, shade: 0.1,
                  colorFn: (x, y) => (sign * y < 0.15 ? 0xc2185b : (upper ? purple : darkPurple)) }
            ];
            for (let i = 0; i < 9; i++) {
                const a = -Math.PI * 0.9 + (i / 8) * Math.PI * 0.8 + Math.PI * 0.05;
                const tx = Math.cos(a + Math.PI / 2) * 2.3;
                const tz = 1.4 + Math.sin(a + Math.PI / 2) * 2.1;
                parts.push({ geo: G.cone(0.2, 0.9, 4), color: 0xfff8e1, pos: [tx * 0.98, -sign * 0.2, tz], rot: [upper ? Math.PI : 0, 0, 0] });
            }
            for (let i = 0; i < 5; i++) {
                const a = (i / 4) * Math.PI - Math.PI / 2;
                parts.push({ geo: G.cone(0.18, 1.1, 4), color: thorn, pos: [Math.sin(a) * 2.1, sign * 0.9, 1.4 + Math.cos(a) * 1.5], rot: [sign * -0.4, 0, Math.sin(a) * -0.6] });
            }
            return parts;
        };
        const jawUpper = new THREE.Group();
        const jawLower = new THREE.Group();
        jawUpper.add(LP.mesh(jawGeoParts(true), bossMat));
        jawLower.add(LP.mesh(jawGeoParts(false), bossMat));
        head.add(jawUpper, jawLower);

        // Núcleo (punto débil)
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xff2d7a });
        const core = new THREE.Mesh(G.ico(0.95, 0), coreMat);
        core.position.set(0, 0, 1.6);
        head.add(core);
        const coreShell = new THREE.Mesh(G.ico(1.25, 0), new THREE.MeshBasicMaterial({ color: 0xff6fa8, wireframe: true, transparent: true, opacity: 0.5 }));
        coreShell.position.copy(core.position);
        head.add(coreShell);

        // Zarcillos de barrido (cadena de segmentos con espinas)
        const vines = [];
        for (let i = 0; i < 4; i++) {
            const pivot = new THREE.Group();
            pivot.rotation.y = (i / 4) * Math.PI * 2 + Math.PI / 4;
            pivot.position.y = 1.3;
            const vParts = [];
            for (let s = 0; s < 6; s++) {
                const r = 0.55 - s * 0.07;
                vParts.push({ geo: G.cyl(r * 0.95, r * 1.15, 2.2, 5), color: s % 2 ? magenta : purple, pos: [3.5 + s * 2.0, 0.2 + Math.sin(s) * 0.15, 0], rot: [0, 0, Math.PI / 2], jitter: 0.05 });
                vParts.push({ geo: G.cone(0.16, 0.8, 4), color: thorn, pos: [3.5 + s * 2.0, 0.65, 0], rot: [0, 0, 0] });
                vParts.push({ geo: G.cone(0.14, 0.7, 4), color: thorn, pos: [3.5 + s * 2.0, 0.2, 0.5], rot: [Math.PI / 2, 0, 0] });
            }
            vParts.push({ geo: G.cone(0.35, 1.4, 5), color: magenta, pos: [3.5 + 6 * 2.0 - 0.6, 0.2, 0], rot: [0, 0, -Math.PI / 2] });
            pivot.add(LP.mesh(vParts, bossMat));
            pivot.scale.set(0.0001, 1, 1); // ocultos hasta el barrido
            root.add(pivot);
            vines.push(pivot);
        }

        // Jaula de espinas con la Abeja Reina (en la espalda)
        const cage = new THREE.Group();
        cage.position.set(0, 7.5, -4.2);
        const cageParts = [];
        for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            cageParts.push({ geo: G.cyl(0.08, 0.1, 3.0, 4), color: 0x8e5b3a, pos: [Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3], rot: [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12] });
            cageParts.push({ geo: G.cone(0.08, 0.4, 3), color: thorn, pos: [Math.cos(a) * 1.4, 0.5, Math.sin(a) * 1.4], rot: [0, 0, -Math.cos(a) * 1.4] });
        }
        cageParts.push({ geo: G.cyl(1.45, 1.45, 0.15, 7), color: 0x5d3a24, pos: [0, -1.5, 0] });
        cageParts.push({ geo: G.cone(1.7, 1.4, 7), color: 0x4a154b, pos: [0, 2.1, 0] });
        cageParts.push({ geo: G.cyl(0.3, 0.6, 3.6, 5), color: darkPurple, pos: [0, -3.1, 1.0], rot: [0.45, 0, 0] });
        cage.add(LP.mesh(cageParts, bossMat));
        const queen = LP.queen();
        queen.group.scale.setScalar(0.9);
        cage.add(queen.group);
        const queenLight = new THREE.PointLight(0xffd54f, 1.6, 9);
        cage.add(queenLight);
        root.add(cage);

        // Alas de pétalo (ocultas hasta la fase final, al absorber a la Reina)
        const bossWings = [];
        [-1, 1].forEach(side => {
            const pivot = new THREE.Group();
            pivot.position.set(side * 0.9, 5.2, -0.4);
            const wParts = [];
            for (let k = 0; k < 3; k++) {
                const len = 6.5 - k * 1.4;
                const ang = 0.35 - k * 0.45;
                wParts.push({ geo: G.oct(1), color: k === 0 ? 0xff4f9a : (k === 1 ? 0xd17bff : 0xffd54f), pos: [side * Math.cos(ang) * len * 0.55, Math.sin(ang) * len * 0.55, -0.3], rot: [0, 0, side * ang], scale: [len * 0.55, 0.12, 1.4 - k * 0.25], shade: 0.08 });
                wParts.push({ geo: G.cyl(0.07, 0.12, len, 4), color: 0x4a154b, pos: [side * Math.cos(ang) * len * 0.5, Math.sin(ang) * len * 0.5, -0.25], rot: [0, 0, side * ang - side * Math.PI / 2] });
            }
            pivot.add(LP.mesh(wParts, bossMat));
            pivot.scale.setScalar(0.001);
            pivot.visible = false;
            neck.add(pivot);
            bossWings.push(pivot);
        });

        return {
            root, bossMat, base, neck, head, jawUpper, jawLower, core, coreMat, coreShell,
            vines, cage, queen: queen.group, wingL: queen.wingL, wingR: queen.wingR, bossWings
        };
    };

    // ------------------------------------------------------------------
    // ARENA DEL BOSS
    // ------------------------------------------------------------------
    LP.arena = function (radius) {
        const group = new THREE.Group();
        // Suelo facetado en anillos
        const rings = 9, segs = 36;
        const verts = [];
        const ringR = i => (i / rings) * radius;
        const pt = (i, j) => {
            if (i === 0) return [0, 0, 0];
            const a = (j / segs) * Math.PI * 2 + (i % 2) * (Math.PI / segs);
            const r = ringR(i);
            const jit = i < rings ? (Math.sin(i * 12.9 + j * 78.2) * 0.5) : 0;
            return [Math.cos(a) * (r + jit), 0, Math.sin(a) * (r + jit)];
        };
        const tri = (p, q, r) => {
            // Asegura normales hacia arriba
            const ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
            if (ny >= 0) verts.push(...p, ...q, ...r); else verts.push(...p, ...r, ...q);
        };
        for (let i = 0; i < rings; i++) {
            for (let j = 0; j < segs; j++) {
                const a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j), d = pt(i + 1, j + 1);
                if (i === 0) { tri(a, d, c); continue; }
                if (i % 2 === 0) { tri(a, c, b); tri(b, c, d); }
                else { tri(a, d, b); tri(a, c, d); }
            }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        const ground = LP.mesh([{ geo: g, shade: 0.1, colorFn: (x, y, z, rnd) => {
            const d = Math.hypot(x, z) / radius;
            if (rnd() < 0.06) return 0x6a2c70;
            return LP.mix(0x3a1d44, 0x241130, d);
        } }], null, false);
        ground.receiveShadow = true;
        group.add(ground);

        // Muro de espinas y cristales
        const wall = [];
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * Math.PI * 2 + R() * 0.05;
            const r = radius + 2 + R() * 3;
            const h = 10 + R() * 14;
            wall.push({ geo: G.cone(2.2 + R() * 1.5, h, 5), color: LP.mix(0x3d0c42, 0x6a1b5a, R()), pos: [Math.cos(a) * r, h / 2 - 0.5, Math.sin(a) * r], rot: [(R() - 0.5) * 0.4, R() * 3, (R() - 0.5) * 0.4], jitter: 0.4 });
        }
        for (let i = 0; i < 28; i++) {
            const a = R() * Math.PI * 2, r = radius - 6 + R() * 6;
            wall.push({ geo: G.oct(0.8 + R() * 0.8), color: 0xc04ad6, pos: [Math.cos(a) * r, 0.6, Math.sin(a) * r], scale: [0.6, 2.2, 0.6], rot: [(R() - 0.5) * 0.6, 0, (R() - 0.5) * 0.6] });
        }
        // Raíces corruptas por el suelo
        for (let i = 0; i < 16; i++) {
            const a = R() * Math.PI * 2, r = 12 + R() * (radius - 18);
            wall.push({ geo: G.cyl(0.35, 0.5, 6 + R() * 6, 5), color: 0x4a1a52, pos: [Math.cos(a) * r, 0.15, Math.sin(a) * r], rot: [0, R() * 6, Math.PI / 2], order: 'YXZ', jitter: 0.1 });
        }
        group.add(LP.mesh(wall));
        return group;
    };


    // ------------------------------------------------------------------
    // FAUNA DE AUTLÁN Y LA SIERRA (modelos low poly mirando hacia +Z)
    // ------------------------------------------------------------------
    function leg(color, len, w, x, y, z) {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, z);
        pivot.add(LP.mesh([{ geo: G.box(w, len, w), color, pos: [0, -len / 2, 0], shade: 0.05 }]));
        return pivot;
    }
    function wing(color, span, side, x, y, z) {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, z);
        pivot.add(LP.mesh([{ geo: G.oct(1), color, pos: [side * span * 0.5, 0, 0], scale: [span * 0.5, 0.03, span * 0.28], shade: 0.06 }]));
        return pivot;
    }

    LP.animal = function (kind) {
        const group = new THREE.Group();
        const legs = [], wings = [];
        let tail = null, height = 0.6;
        const P = [];
        switch (kind) {
            case 'conejo': { // Sylvilagus floridanus
                const fur = 0x9c8468;
                P.push({ geo: G.ico(0.26), color: fur, pos: [0, 0.28, 0], scale: [0.95, 0.85, 1.3] });
                P.push({ geo: G.ico(0.17), color: fur, pos: [0, 0.44, 0.3] });
                P.push({ geo: G.cone(0.05, 0.32, 4), color: 0x8a7258, pos: [0.06, 0.68, 0.26], rot: [-0.25, 0, -0.15] });
                P.push({ geo: G.cone(0.05, 0.32, 4), color: 0x8a7258, pos: [-0.06, 0.68, 0.26], rot: [-0.25, 0, 0.15] });
                P.push({ geo: G.ico(0.08), color: 0xf5f5f0, pos: [0, 0.32, -0.34] });
                P.push({ geo: G.ico(0.025), color: 0x1b1b1b, pos: [0.09, 0.48, 0.42] });
                P.push({ geo: G.ico(0.025), color: 0x1b1b1b, pos: [-0.09, 0.48, 0.42] });
                P.push({ geo: G.box(0.1, 0.12, 0.3), color: 0x8a7258, pos: [0.13, 0.07, -0.05] });
                P.push({ geo: G.box(0.1, 0.12, 0.3), color: 0x8a7258, pos: [-0.13, 0.07, -0.05] });
                height = 0.8; break;
            }
            case 'ardilla': { // Sciurus colliaei
                const fur = 0x8e8e86;
                P.push({ geo: G.ico(0.17), color: fur, pos: [0, 0.24, 0], scale: [0.9, 0.9, 1.3] });
                P.push({ geo: G.ico(0.12), color: 0xe8e4d8, pos: [0, 0.2, 0.08], scale: [0.8, 0.8, 1] });
                P.push({ geo: G.ico(0.12), color: fur, pos: [0, 0.36, 0.22] });
                P.push({ geo: G.cone(0.04, 0.1, 3), color: fur, pos: [0.06, 0.48, 0.2] });
                P.push({ geo: G.cone(0.04, 0.1, 3), color: fur, pos: [-0.06, 0.48, 0.2] });
                for (let i = 0; i < 4; i++) P.push({ geo: G.ico(0.11 + i * 0.015), color: i % 2 ? fur : 0x7a7a72, pos: [0, 0.22 + i * 0.13, -0.24 - Math.sin(i * 0.6) * 0.12], scale: [0.8, 1, 0.8] });
                legs.push(leg(0x6f6f68, 0.14, 0.05, 0.08, 0.14, 0.1), leg(0x6f6f68, 0.14, 0.05, -0.08, 0.14, 0.1), leg(0x6f6f68, 0.14, 0.05, 0.08, 0.14, -0.1), leg(0x6f6f68, 0.14, 0.05, -0.08, 0.14, -0.1));
                height = 0.7; break;
            }
            case 'venado': { // Odocoileus virginianus
                const fur = 0xa47448;
                P.push({ geo: G.cyl(0.3, 0.32, 1.25, 6), color: fur, pos: [0, 1.05, 0], rot: [Math.PI / 2, 0, 0], jitter: 0.02 });
                P.push({ geo: G.box(0.4, 0.3, 1.0), color: 0xf2e8d8, pos: [0, 0.86, 0] });
                P.push({ geo: G.cyl(0.13, 0.18, 0.7, 5), color: fur, pos: [0, 1.4, 0.6], rot: [0.6, 0, 0] });
                P.push({ geo: G.box(0.24, 0.24, 0.45), color: fur, pos: [0, 1.72, 0.85] });
                P.push({ geo: G.box(0.14, 0.12, 0.16), color: 0x2b1d14, pos: [0, 1.67, 1.1] });
                P.push({ geo: G.cone(0.07, 0.22, 3), color: fur, pos: [0.15, 1.88, 0.75], rot: [0, 0, -0.8] });
                P.push({ geo: G.cone(0.07, 0.22, 3), color: fur, pos: [-0.15, 1.88, 0.75], rot: [0, 0, 0.8] });
                [-1, 1].forEach(sd => {
                    P.push({ geo: G.cyl(0.025, 0.03, 0.5, 3), color: 0xd7c4a0, pos: [sd * 0.12, 2.05, 0.78], rot: [0.3, 0, sd * -0.4] });
                    P.push({ geo: G.cyl(0.02, 0.025, 0.28, 3), color: 0xd7c4a0, pos: [sd * 0.22, 2.18, 0.92], rot: [1.0, 0, sd * -0.2] });
                });
                P.push({ geo: G.cone(0.1, 0.25, 4), color: 0xffffff, pos: [0, 1.18, -0.68], rot: [-2.2, 0, 0] });
                legs.push(leg(0x7a5634, 0.85, 0.09, 0.18, 0.88, 0.45), leg(0x7a5634, 0.85, 0.09, -0.18, 0.88, 0.45), leg(0x7a5634, 0.85, 0.09, 0.18, 0.88, -0.45), leg(0x7a5634, 0.85, 0.09, -0.18, 0.88, -0.45));
                height = 2.1; break;
            }
            case 'coati': { // Nasua narica
                const fur = 0x8a5a36;
                P.push({ geo: G.ico(0.28), color: fur, pos: [0, 0.38, 0], scale: [0.85, 0.75, 1.5] });
                P.push({ geo: G.ico(0.16), color: fur, pos: [0, 0.45, 0.42] });
                P.push({ geo: G.cone(0.08, 0.32, 5), color: 0x5d3a22, pos: [0, 0.42, 0.66], rot: [Math.PI / 2, 0, 0] });
                P.push({ geo: G.ico(0.07), color: 0xeeeeee, pos: [0, 0.48, 0.52], scale: [1.4, 0.6, 0.6] });
                for (let i = 0; i < 6; i++) P.push({ geo: G.cyl(0.07 - i * 0.006, 0.075 - i * 0.006, 0.14, 5), color: i % 2 ? 0x3e2a1a : 0xb98a5e, pos: [0, 0.5 + i * 0.13, -0.48 - i * 0.015], rot: [-0.15, 0, 0] });
                legs.push(leg(0x3e2a1a, 0.26, 0.07, 0.13, 0.27, 0.22), leg(0x3e2a1a, 0.26, 0.07, -0.13, 0.27, 0.22), leg(0x3e2a1a, 0.26, 0.07, 0.13, 0.27, -0.22), leg(0x3e2a1a, 0.26, 0.07, -0.13, 0.27, -0.22));
                height = 1.3; break;
            }
            case 'armadillo': { // Dasypus novemcinctus
                for (let i = 0; i < 5; i++) P.push({ geo: G.cyl(0.24, 0.24, 0.13, 8, 1), color: i % 2 ? 0xa8957a : 0xc2ae90, pos: [0, 0.2, -0.26 + i * 0.13], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.75] });
                P.push({ geo: G.box(0.4, 0.1, 0.7), color: 0xd8c4a8, pos: [0, 0.08, 0] });
                P.push({ geo: G.cone(0.1, 0.32, 5), color: 0xb8a48a, pos: [0, 0.2, 0.48], rot: [Math.PI / 2, 0, 0] });
                P.push({ geo: G.cone(0.035, 0.1, 3), color: 0xb8a48a, pos: [0.05, 0.32, 0.36] });
                P.push({ geo: G.cone(0.035, 0.1, 3), color: 0xb8a48a, pos: [-0.05, 0.32, 0.36] });
                P.push({ geo: G.cone(0.06, 0.45, 5), color: 0xa8957a, pos: [0, 0.16, -0.56], rot: [-Math.PI / 2, 0, 0] });
                legs.push(leg(0x8a7860, 0.1, 0.06, 0.14, 0.1, 0.18), leg(0x8a7860, 0.1, 0.06, -0.14, 0.1, 0.18), leg(0x8a7860, 0.1, 0.06, 0.14, 0.1, -0.18), leg(0x8a7860, 0.1, 0.06, -0.14, 0.1, -0.18));
                height = 0.5; break;
            }
            case 'iguana': { // Ctenosaura pectinata
                const skin = 0x3e463a;
                P.push({ geo: G.ico(0.2), color: skin, pos: [0, 0.18, 0], scale: [0.9, 0.6, 1.8] });
                P.push({ geo: G.box(0.2, 0.14, 0.28), color: 0x4f5a48, pos: [0, 0.22, 0.44] });
                P.push({ geo: G.box(0.14, 0.1, 0.12), color: 0x4f5a48, pos: [0, 0.2, 0.62] });
                for (let i = 0; i < 6; i++) P.push({ geo: G.cone(0.03, 0.12, 3), color: 0xd9c38a, pos: [0, 0.3, 0.3 - i * 0.12] });
                for (let i = 0; i < 6; i++) P.push({ geo: G.cyl(0.08 - i * 0.012, 0.09 - i * 0.012, 0.2, 5), color: i % 2 ? skin : 0x6b6b4a, pos: [0, 0.14, -0.4 - i * 0.18], rot: [Math.PI / 2, 0, 0] });
                [[0.18, 0.28], [-0.18, 0.28], [0.18, -0.22], [-0.18, -0.22]].forEach(([x, z]) => P.push({ geo: G.box(0.2, 0.05, 0.06), color: skin, pos: [x, 0.08, z], rot: [0, 0, x > 0 ? -0.4 : 0.4] }));
                height = 0.5; break;
            }
            case 'chachalaca': { // Ortalis poliocephala
                P.push({ geo: G.ico(0.3), color: 0x8a7a66, pos: [0, 0.66, 0], scale: [0.85, 0.85, 1.3] });
                P.push({ geo: G.ico(0.12), color: 0xb5b2aa, pos: [0, 0.86, 0.22] });
                P.push({ geo: G.cone(0.04, 0.12, 3), color: 0x8d8d8d, pos: [0, 0.85, 0.36], rot: [Math.PI / 2, 0, 0] });
                P.push({ geo: G.box(0.05, 0.08, 0.04), color: 0xc62828, pos: [0, 0.76, 0.28] });
                P.push({ geo: G.box(0.16, 0.05, 0.6), color: 0x5d4f3f, pos: [0, 0.6, -0.48], rot: [0.35, 0, 0] });
                P.push({ geo: G.box(0.17, 0.02, 0.1), color: 0xe8d9b0, pos: [0, 0.5, -0.74], rot: [0.35, 0, 0] });
                legs.push(leg(0x9e8f7a, 0.42, 0.04, 0.07, 0.44, 0), leg(0x9e8f7a, 0.42, 0.04, -0.07, 0.44, 0));
                wings.push(wing(0x75664f, 0.7, 1, 0.16, 0.66, -0.02), wing(0x75664f, 0.7, -1, -0.16, 0.66, -0.02));
                height = 1.0; break;
            }
            case 'urraca': { // Calocitta colliei
                P.push({ geo: G.ico(0.18), color: 0x3d6fc7, pos: [0, 0, 0], scale: [0.85, 0.85, 1.35] });
                P.push({ geo: G.ico(0.13), color: 0xf5f5f5, pos: [0, -0.05, 0.08], scale: [0.85, 0.8, 1.1] });
                P.push({ geo: G.ico(0.11), color: 0x1d1d1d, pos: [0, 0.13, 0.22] });
                P.push({ geo: G.cone(0.03, 0.12, 3), color: 0x1d1d1d, pos: [0, 0.12, 0.36], rot: [Math.PI / 2, 0, 0] });
                for (let i = 0; i < 3; i++) P.push({ geo: G.cone(0.025, 0.2, 3), color: 0x1d1d1d, pos: [0, 0.27, 0.18 - i * 0.03], rot: [-0.5 - i * 0.2, 0, 0] });
                P.push({ geo: G.box(0.09, 0.03, 0.95), color: 0x2f5aa8, pos: [0, -0.02, -0.62] });
                P.push({ geo: G.box(0.1, 0.03, 0.1), color: 0xffffff, pos: [0, -0.02, -1.08] });
                wings.push(wing(0x2f5aa8, 0.75, 1, 0.12, 0.05, 0), wing(0x2f5aa8, 0.75, -1, -0.12, 0.05, 0));
                height = 0.4; break;
            }
            case 'cascabel': { // Crotalus lannomi
                const segs = [];
                for (let i = 0; i < 9; i++) {
                    const seg = new THREE.Group();
                    const r = i === 0 ? 0.1 : 0.085 - i * 0.006;
                    seg.add(LP.mesh([
                        { geo: i === 0 ? G.box(0.2, 0.1, 0.24) : G.cyl(r, r, 0.26, 5), color: i % 2 ? 0x8b6b43 : 0xc2a070, pos: [0, 0.08, 0], rot: i === 0 ? [0, 0, 0] : [Math.PI / 2, 0, 0] },
                        ...(i === 8 ? [{ geo: G.cone(0.05, 0.14, 4), color: 0xe0d0a0, pos: [0, 0.08, -0.15], rot: [-Math.PI / 2, 0, 0] }] : [])
                    ]));
                    seg.position.z = -i * 0.24;
                    group.add(seg);
                    segs.push(seg);
                }
                tail = segs;
                height = 0.3; break;
            }
        }
        if (P.length) group.add(LP.mesh(P));
        legs.forEach(l => group.add(l));
        wings.forEach(w => group.add(w));
        return { group, legs, wings, tail, height };
    };

    // Grano de polen (proyectil del jugador)
    LP.pollenGeometry = (function () {
        let cache = null;
        return function () {
            if (cache) return cache;
            const parts = [{ geo: G.ico(0.3, 1), color: 0xffd54f, shade: 0.1, jitter: 0.03 }];
            for (let i = 0; i < 14; i++) {
                const a = Math.acos(1 - 2 * (i + 0.5) / 14), b = Math.PI * (1 + Math.sqrt(5)) * i;
                const d = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
                const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
                const e = new THREE.Euler().setFromQuaternion(q);
                parts.push({ geo: G.cone(0.06, 0.16, 4), color: 0xffa000, pos: [d.x * 0.32, d.y * 0.32, d.z * 0.32], rot: [e.x, e.y, e.z] });
            }
            cache = LP.merge(parts);
            cache.userData.shared = true;
            return cache;
        };
    })();

    // Espinas de raíz (geometría compartida para las erupciones)
    LP.rootSpikeGeometry = (function () {
        let cache = null;
        return function () {
            if (cache) return cache;
            const parts = [];
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2, r = i === 0 ? 0 : 1.4;
                parts.push({ geo: G.cone(0.5, 3.4, 5), color: i % 2 ? 0x5e2a6e : 0x3b1747, pos: [Math.cos(a) * r, 1.7, Math.sin(a) * r], rot: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35] });
                parts.push({ geo: G.cone(0.18, 0.6, 4), color: 0xf0d27a, pos: [Math.cos(a) * r * 1.1, 3.2, Math.sin(a) * r * 1.1] });
            }
            cache = LP.merge(parts);
            cache.userData.shared = true;
            return cache;
        };
    })();

    // ------------------------------------------------------------------
    // ÁRBOLES DEL BOSQUE MESÓFILO DE MONTAÑA (ligeros, para bosque denso)
    // ------------------------------------------------------------------
    LP.cloudForestTree = (function () {
        const cache = {};
        return function (kind) {
            if (cache[kind]) return cache[kind];
            const prev = R;
            R = LP.seeded(kind.length * 977 + 13);
            const P = [];
            const moss = 0x5f7d3a;
            if (kind === 'encino') {
                // Encino con musgo y bromelias en el tronco
                P.push({ geo: G.cyl(0.32, 0.5, 5.5, 6), color: 0x4f4236, pos: [0, 2.75, 0], jitter: 0.06, colorFn: (x, y, z, r) => r() < 0.35 ? moss : (y < 1 ? 0x3f342a : 0x5a4a3c) });
                P.push({ geo: G.cyl(0.14, 0.22, 2.6, 5), color: 0x4f4236, pos: [0.9, 4.6, 0.2], rot: [0, 0, -0.7] });
                P.push({ geo: G.cyl(0.12, 0.2, 2.4, 5), color: 0x4f4236, pos: [-0.8, 4.9, -0.3], rot: [0.2, 0, 0.6] });
                for (let i = 0; i < 7; i++) {
                    const a = (i / 7) * Math.PI * 2 + R() * 0.5, d = i === 0 ? 0 : 1.4 + R() * 0.8;
                    const r = 1.5 + R() * 0.7;
                    P.push({ geo: G.ico(r), pos: [Math.cos(a) * d, 6.2 + R() * 1.6 + (i === 0 ? 0.8 : 0), Math.sin(a) * d], scale: [1, 0.78, 1], jitter: r * 0.12, shade: 0.06,
                        colorFn: (x, y, z, rr) => LP.mix(0x1f3a1e, 0x5d8a3a, Math.max(0, Math.min(1, (y - 5.2) / 3.2 + (rr() - 0.5) * 0.35))) });
                }
                for (let i = 0; i < 3; i++) P.push({ geo: G.cone(0.14, 0.3, 4), color: i % 2 ? 0xc62828 : 0xd84315, pos: [0.38 * Math.cos(i * 2), 2.2 + i * 0.9, 0.38 * Math.sin(i * 2)] });
            } else if (kind === 'pino') {
                P.push({ geo: G.cyl(0.18, 0.34, 8.5, 6), color: 0x5a3f2c, pos: [0, 4.25, 0], jitter: 0.04 });
                for (let k = 0; k < 5; k++) {
                    const r = 2.5 - k * 0.42, y = 3.2 + k * 1.45;
                    P.push({ geo: G.cone(r, 2.6, 7), pos: [0, y, 0], rot: [0, k * 0.7, 0], jitter: 0.12, shade: 0.05,
                        colorFn: (x, yy, z, rr) => LP.mix(0x173322, 0x3f6b3e, Math.max(0, Math.min(1, (yy - y + 1.3) / 2.6 + (rr() - 0.5) * 0.3))) });
                }
            } else if (kind === 'helecho') {
                // Helecho arborescente (típico del bosque nublado)
                P.push({ geo: G.cyl(0.16, 0.24, 4.2, 6), color: 0x3b2f22, pos: [0, 2.1, 0], colorFn: (x, y, z, r) => r() < 0.4 ? 0x4a3a28 : 0x2f251b });
                for (let i = 0; i < 10; i++) {
                    const a = (i / 10) * Math.PI * 2;
                    P.push({ geo: G.oct(1), pos: [Math.cos(a) * 1.3, 4.05, Math.sin(a) * 1.3], rot: [0, -a, 0.42], scale: [1.6, 0.04, 0.32], shade: 0.08,
                        colorFn: (x, y, z, r) => LP.mix(0x2f6b2a, 0x7fb04a, r() * 0.6) });
                }
            } else if (kind === 'liquidambar') {
                P.push({ geo: G.cyl(0.25, 0.4, 7, 6), color: 0x5e5248, pos: [0, 3.5, 0], jitter: 0.05 });
                [[0, 7.6, 0, 2.4], [0, 6.0, 0, 2.9], [0, 4.4, 0, 2.4]].forEach(([x, y, z, r]) => {
                    P.push({ geo: G.oct(r), pos: [x, y, z], scale: [1, 0.75, 1], rot: [0, R() * 3, 0], jitter: 0.2, shade: 0.07,
                        colorFn: (xx, yy, zz, rr) => rr() < 0.12 ? 0xb5651d : LP.mix(0x274a22, 0x6e9a3f, Math.max(0, Math.min(1, (yy - 3.8) / 4.6 + (rr() - 0.5) * 0.3))) });
                });
            }
            const geo = LP.merge(P);
            geo.userData.shared = true;
            R = prev;
            cache[kind] = geo;
            return geo;
        };
    })();

    // Banco de nubes bajas (niebla de montaña)
    LP.mistBank = function (size) {
        const parts = [];
        for (let i = 0; i < 6; i++) {
            const s = size * (0.5 + R() * 0.5);
            parts.push({ geo: G.ico(s, 1), color: 0xffffff, pos: [(i - 3) * size * 0.9, R() * size * 0.15, (R() - 0.5) * size * 1.4], scale: [1.5, 0.22, 1.1], shade: 0.02 });
        }
        const m = new THREE.Mesh(LP.merge(parts), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.2, emissive: 0x9aa4a8, depthWrite: false }));
        return m;
    };

    window.LowPoly = LP;
})();
