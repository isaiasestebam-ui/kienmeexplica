// Escena 3D: el microondas por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, textura, hash, suave, mat } = H;
  const metal = mat('#c9ced6', { metalness: 0.6, roughness: 0.35 });
  const interior = mat('#e9edf2', { metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide });
  const T = 0.08;

  // ----- carcasa (cavidad a la izquierda, sección de control a la derecha) -----
  const mw = grupo();
  caja(6, T, 4, metal, 0, T / 2, 0, mw);                 // base
  caja(6, T, 4, metal, 0, 3.4 - T / 2, 0, mw);           // techo
  caja(6, 3.4, T, interior, 0, 1.7, -2 + T / 2, mw);     // fondo
  caja(T, 3.4, 4, interior, -3 + T / 2, 1.7, 0, mw);     // pared izquierda
  caja(T, 3.4, 4, interior, 1.3, 1.7, 0, mw);            // divisor
  const vidrioLado = new THREE.MeshPhysicalMaterial({ color: '#9fb8d0', transparent: true, opacity: 0.18, roughness: 0.1 });
  caja(T, 3.4, 4, vidrioLado, 3 - T / 2, 1.7, 0, mw);   // lateral derecho en corte

  // panel de control
  const panel = caja(1.7, 3.3, 0.12, mat('#1c2129', { roughness: 0.4 }), 2.15, 1.7, 1.98, mw);
  caja(1.2, 0.45, 0.04, mat('#0b3d2c', { emissive: '#19e38a', emissiveIntensity: 0.6 }), 2.15, 2.75, 2.06, mw);
  for (let i = 0; i < 9; i++) cil(0.12, 0.12, 0.06, '#3a414d', 1.8 + (i % 3) * 0.35, 2.15 - Math.floor(i / 3) * 0.4, 2.06, mw).rotation.x = Math.PI / 2;
  caja(0.9, 0.3, 0.06, '#d64545', 2.15, 0.7, 2.06, mw);

  // ----- magnetrón -----
  const mag = grupo(2.15, 2.3, -0.2, mw);
  const cuerpo = cil(0.34, 0.34, 0.55, mat('#c47a3a', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, mag);
  for (let i = 0; i < 6; i++) caja(0.95, 0.03, 0.95, mat('#b9c0c9', { metalness: 0.8, roughness: 0.3 }), 0, -0.25 + i * 0.1, 0, mag);
  cil(0.4, 0.4, 0.08, '#2e333b', 0, 0.36, 0, mag);
  cil(0.4, 0.4, 0.08, '#2e333b', 0, -0.36, 0, mag);
  cil(0.06, 0.06, 0.45, '#d8dde3', 0, 0.62, 0, mag);
  const brillo = new THREE.PointLight('#ffb347', 0, 3);
  brillo.position.set(0, 0.6, 0); mag.add(brillo);

  // guía de ondas
  caja(0.95, 0.42, 0.7, mat('#aeb5bf', { metalness: 0.7, roughness: 0.35 }), 1.78, 2.95, -0.2, mw);
  caja(0.03, 0.4, 0.62, '#e2d3b0', 1.25, 2.95, -0.2, mw); // tapa de mica

  // fuente de alto voltaje
  const tr = grupo(2.15, 0.6, -0.4, mw);
  caja(0.8, 0.7, 0.7, mat('#3b424d', { metalness: 0.4 }), 0, 0, 0, tr);
  cil(0.3, 0.3, 0.5, mat('#b56a2b', { metalness: 0.6 }), 0, 0.12, 0, tr).rotation.z = Math.PI / 2;
  cil(0.16, 0.16, 0.6, '#2b6fb3', 0.05, 0.35, 0.75, tr).rotation.z = Math.PI / 2;

  // ----- puerta con rejilla perforada -----
  const bisagra = grupo(-3, 0, 2.02, mw);
  const texRejilla = textura(512, 512, (k, w, h) => {
    k.fillStyle = '#202630'; k.fillRect(0, 0, w, h);
    k.globalCompositeOperation = 'destination-out';
    for (let y = 8; y < h; y += 16) for (let x = 8 + (y / 16 % 2) * 8; x < w; x += 16) { k.beginPath(); k.arc(x, y, 5, 0, 7); k.fill(); }
  });
  texRejilla.wrapS = texRejilla.wrapT = THREE.RepeatWrapping; texRejilla.repeat.set(5, 4);
  const marco = mat('#1c2129', { roughness: 0.4 });
  caja(4.3, 0.25, 0.1, marco, 2.15, 0.15, 0, bisagra);
  caja(4.3, 0.25, 0.1, marco, 2.15, 3.25, 0, bisagra);
  caja(0.25, 3.3, 0.1, marco, 0.12, 1.7, 0, bisagra);
  caja(0.25, 3.3, 0.1, marco, 4.18, 1.7, 0, bisagra);
  const rejilla = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.85), new THREE.MeshStandardMaterial({ map: texRejilla, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }));
  rejilla.position.set(2.15, 1.7, 0); bisagra.add(rejilla);
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.85), new THREE.MeshPhysicalMaterial({ color: '#2a3340', transparent: true, opacity: 0.25, roughness: 0.05 }));
  vidrio.position.set(2.15, 1.7, 0.04); bisagra.add(vidrio);
  caja(0.12, 1.6, 0.18, '#8a929e', 4.0, 1.7, 0.12, bisagra);

  // ----- plato, taza y sopa -----
  const plato = grupo(-0.8, 0.14, 0);
  cil(1.5, 1.5, 0.05, new THREE.MeshPhysicalMaterial({ color: '#cfe3ee', transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0, 0, plato, 64);
  const ceramica = mat('#f4f1ea', { roughness: 0.35, side: THREE.DoubleSide });
  cil(0.75, 0.55, 0.6, new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.35, side: THREE.DoubleSide }), 0, 0.33, 0, plato, 48).geometry.dispose();
  plato.children[1].geometry = new THREE.CylinderGeometry(0.75, 0.55, 0.6, 48, 1, true);
  cil(0.55, 0.55, 0.03, ceramica, 0, 0.04, 0, plato, 48);
  const sopaMat = mat('#4f7fd0', { roughness: 0.25, emissive: '#000000' });
  const sopa = cil(0.71, 0.71, 0.04, sopaMat, 0, 0.55, 0, plato, 48);
  const FRIO = new THREE.Color('#4f86d0'), TIBIO = new THREE.Color('#f2c94c'), CALIENTE = new THREE.Color('#ff5a24');
  const rampa = (h, c) => h < 0.5 ? c.copy(FRIO).lerp(TIBIO, h * 2) : c.copy(TIBIO).lerp(CALIENTE, (h - 0.5) * 2);

  // mapa de zonas calientes y frías (ondas estacionarias)
  const texMapa = textura(256, 256, (k, w, h) => {
    const img = k.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = Math.abs(Math.cos(x / w * Math.PI * 4) * Math.cos(y / h * Math.PI * 3.4));
      const i = (y * w + x) * 4;
      img.data[i] = 60 + 195 * v; img.data[i + 1] = 70 + 60 * v; img.data[i + 2] = 230 - 200 * v; img.data[i + 3] = 255;
    }
    k.putImageData(img, 0, 0);
  });
  const mapa = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 3.8), new THREE.MeshBasicMaterial({ map: texMapa, transparent: true, opacity: 0, depthWrite: false }));
  mapa.rotation.x = -Math.PI / 2; mapa.position.set(-0.8, 0.95, -0.05); mapa.userData.sinBorde = true;
  H.scene.add(mapa);

  // luz interior
  const luz = new THREE.PointLight('#ffe2a8', 0, 6); luz.position.set(-0.8, 3.0, 0.5); H.scene.add(luz);

  // ----- ondas -----
  const ondaMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false });
  const anillos = [0, 1, 2].map(() => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 64), ondaMat.clone());
    a.rotation.y = Math.PI / 2; a.position.set(1.2, 2.95, -0.2); a.userData.sinBorde = true; H.scene.add(a); return a;
  });
  const rebotes = [[1.22, 2.95, -0.2], [-2.9, 1.9, 1.0], [-0.2, 0.12, -1.9], [1.22, 1.3, 1.4], [-2.0, 3.3, -0.6], [-2.9, 0.6, -1.2]].map(p => new THREE.Vector3(...p));
  const N = 360;
  const rayo = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0 }));
  rayo.userData.sinBorde = true; H.scene.add(rayo);
  const ptsRayo = Array.from({ length: N }, () => new THREE.Vector3());

  // ----- moléculas de agua -----
  const molGrupo = grupo(-0.8, 0.95, 0.15);
  const oMat = mat('#e8412f', { roughness: 0.3, emissive: '#000000' }), hMat = mat('#ffffff', { roughness: 0.3 });
  const mols = [];
  for (let i = 0; i < 16; i++) {
    const m = grupo((hash(i) - 0.5) * 1.0, (hash(i + 40) - 0.5) * 0.5, (hash(i + 80) - 0.5) * 0.5, molGrupo);
    esfera(0.075, oMat, 0, 0, 0, m);
    const a = 52.25 * Math.PI / 180;
    esfera(0.048, hMat, Math.sin(a) * 0.1, -Math.cos(a) * 0.1, 0, m);
    esfera(0.048, hMat, -Math.sin(a) * 0.1, -Math.cos(a) * 0.1, 0, m);
    m.userData.base = m.position.clone(); m.userData.fase = hash(i + 7) * 6.28;
    mols.push(m);
  }
  molGrupo.visible = false;
  const campo = H.flecha(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1.15, 1.36, 0.15), 0.7, '#ffd23f');
  campo.visible = false;

  // vapor
  const vapMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  const vapor = [];
  for (let i = 0; i < 28; i++) { const v = esfera(0.06 + hash(i) * 0.06, vapMat.clone(), 0, 0, 0); v.userData.sinBorde = true; vapor.push(v); }

  // detalle de la rejilla: la microonda rebota y la luz atraviesa
  const detalle = grupo(12, 0, 0);
  const texDet = texRejilla.clone(); texDet.repeat.set(1.6, 1.6); texDet.needsUpdate = true;
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshStandardMaterial({ map: texDet, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }));
  placa.rotation.y = Math.PI / 2; placa.position.set(0, 1.7, 0); detalle.add(placa);
  caja(0.08, 3.3, 0.12, marco, 0, 1.7, 1.65, detalle); caja(0.08, 3.3, 0.12, marco, 0, 1.7, -1.65, detalle);
  caja(0.08, 0.12, 3.4, marco, 0, 3.35, 0, detalle); caja(0.08, 0.12, 3.4, marco, 0, 0.05, 0, detalle);
  const tuboMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 });
  const ondaRoja = new THREE.Mesh(new THREE.BufferGeometry(), tuboMat('#ff5a4f'));
  const luces = [0, 1, 2].map(() => new THREE.Mesh(new THREE.BufferGeometry(), tuboMat('#ffe66b')));
  [ondaRoja, ...luces].forEach(m => { m.userData.sinBorde = true; detalle.add(m); });
  const tubo = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length, r, 6);

  // chocolate de Percy Spencer
  const choco = caja(0.9, 0.12, 0.4, mat('#5a3420', { roughness: 0.6 }), 0.4, 3.47, 0.4);
  choco.visible = false;

  // ----- etiquetas -----
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.62 };
  const etiquetas = {
    plano: [e('Magnetrón', 2.6, 4.3, -0.2, P), e('Guía de ondas', 0.4, 4.0, -0.6, P), e('Cavidad', -1.2, 2.5, -0.5, P), e('Fuente de alto voltaje', 3.0, 1.1, 1.2, P), e('Plato giratorio', -0.6, 0.55, 1.9, P), e('Puerta con rejilla', -3.6, 3.9, 2.4, P)],
    magnetron: [e('Magnetrón', 2.15, 3.15, 0.3), e('Guía de ondas', 1.6, 3.55, -0.2), e('Fuente de alto voltaje', 2.15, 1.25, 0.5)],
    ondas: [e('Microondas: 2,45 GHz', -0.6, 3.0, 0.8)],
    moleculas: [e('Molécula de agua', -1.25, 0.72, 0.5, { alto: 0.1 }), e('El campo cambia de sentido', -0.8, 1.52, 0.15, { alto: 0.1 })],
    calor: [e('Roce = calor', -0.8, 1.9, 0.3)],
    plato: [e('Zona caliente', 0.4, 1.25, -0.3), e('Zona fría', -2.3, 1.25, 1.3)],
    rejilla: [e('Agujeros de unos 2 mm', 12, 3.75, 0), e('Microonda de 12 cm: rebota', 9.6, 2.75, -0.6, { fondo: 'rgba(255,90,79,0.95)', color: '#fff' }), e('Luz visible: atraviesa', 13.5, 0.5, 0.2, { fondo: 'rgba(255,230,107,0.95)' })],
    dato: [e('Percy Spencer, 1945', 0.4, 4.2, 0.4)],
    resumen: [e('1. Magnetrón', 2.15, 3.3, 0.6), e('2. Ondas', -0.2, 3.0, 0.8), e('3. Agua que gira', -0.8, 1.6, 0.8), e('4. Calor', -0.8, 2.2, 0.8)],
  };

  const poses = {
    inicio: { pos: [5.5, 4.2, 9], obj: [0, 1.7, 0] },
    intro: { pos: [5.5, 4.2, 9], obj: [0, 1.7, 0] },
    plano: { pos: [13, 11, 19], obj: [0, 1.7, 0], fov: 24, kv: 1.7 },
    magnetron: { pos: [7.2, 3.8, 4.8], obj: [2.1, 2.1, 0], kv: 1.5 },
    ondas: { pos: [2.6, 3.8, 7.6], obj: [-0.6, 1.7, 0], kv: 1.6 },
    moleculas: { pos: [-0.8, 1.2, 2.0], obj: [-0.8, 0.98, 0.1], kv: 1.25 },
    calor: { pos: [0.8, 2.3, 4.4], obj: [-0.8, 0.9, 0], kv: 1.5 },
    plato: { pos: [-0.8, 5.0, 3.6], obj: [-0.8, 0.4, 0], kv: 1.45 },
    rejilla: { pos: [15.2, 3.6, 6.8], obj: [11.6, 1.8, 0], kv: 1.55 },
    dato: { pos: [3.2, 5.4, 6.2], obj: [0.4, 3.3, 0.4], kv: 1.4 },
    resumen: { pos: [5.2, 4.4, 8.4], obj: [0, 1.8, 0] },
    cierre: { pos: [6.2, 6.9, 10.5], obj: [0, 3.9, 0] },
  };

  const ABIERTA = new Set(['plano', 'magnetron', 'ondas', 'moleculas', 'calor', 'plato', 'resumen']);
  const ENCENDIDO = new Set(['magnetron', 'ondas', 'moleculas', 'calor', 'plato', 'rejilla', 'resumen']);
  const ONDAS = new Set(['ondas', 'plato', 'resumen']);
  const MOLS = new Set(['moleculas', 'calor']);

  function transicion(set, s, t) {
    const i = s.linea.findIndex(x => x.cue === s.cue && x.ini === s.ini);
    const antes = i > 0 ? set.has(s.linea[i - 1].cue) : set.has(s.cue);
    const ahora = set.has(s.cue);
    const m = suave(0, 1, t - s.ini);
    return (antes ? 1 : 0) * (1 - m) + (ahora ? 1 : 0) * m;
  }

  function actualizar(t, s) {
    bisagra.rotation.y = -1.75 * transicion(ABIERTA, s, t);
    const on = transicion(ENCENDIDO, s, t);
    luz.intensity = on * 6; brillo.intensity = on * 4;
    const ini = (s.linea.find(x => ENCENDIDO.has(x.cue)) || { ini: 1e9 }).ini;
    plato.rotation.y = Math.max(0, t - ini) * 0.55;

    // calor acumulado
    const heat = Math.max(s.prog('calor', t), s.prog('moleculas', t) * 0.2, (s.linea.some(x => x.cue === 'calor') ? 0 : s.prog('plato', t)));
    rampa(heat, sopaMat.color);
    sopaMat.emissive.copy(CALIENTE).multiplyScalar(heat * 0.25);

    // ondas
    const vo = transicion(ONDAS, s, t) * on * (1 - s.enPlano);
    anillos.forEach((a, k) => {
      const f = ((t * 0.7 + k / 3) % 1);
      a.scale.setScalar(0.15 + f * 0.75); a.position.x = 1.2 - f * 1.4;
      a.material.opacity = (1 - f) * 0.85 * vo;
    });
    let largo = 0; const segs = [];
    for (let i = 0; i < rebotes.length - 1; i++) { const d = rebotes[i].distanceTo(rebotes[i + 1]); segs.push(d); largo += d; }
    for (let j = 0; j < N; j++) {
      let u = j / (N - 1) * largo, i = 0;
      while (i < segs.length - 1 && u > segs[i]) { u -= segs[i]; i++; }
      const a = rebotes[i], b = rebotes[i + 1], f = Math.min(1, u / segs[i]);
      const p = a.clone().lerp(b, f);
      const dir = b.clone().sub(a).normalize(), perp = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
      if (perp.lengthSq() < 0.01) perp.set(1, 0, 0);
      p.addScaledVector(perp, Math.sin(j * 0.55 - t * 9) * 0.09);
      ptsRayo[j].copy(p);
    }
    rayo.material.opacity = vo * 0.9;
    if (vo > 0.01) { rayo.geometry.dispose(); rayo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsRayo), N, 0.028, 6); }

    // moléculas
    const vm = transicion(MOLS, s, t);
    molGrupo.visible = vm > 0.02; campo.visible = vm > 0.5;
    const sentido = Math.sin(t * Math.PI * 2 * 1.1);
    campo.setDirection(new THREE.Vector3(sentido >= 0 ? 1 : -1, 0, 0));
    campo.position.x = sentido >= 0 ? -1.15 : -0.45;
    const agit = s.cue === 'calor' ? 1 : 0.3;
    mols.forEach((m, i) => {
      m.scale.setScalar(vm);
      m.rotation.z = Math.sin(t * Math.PI * 2 * 1.1 + 0.3) * 1.2 + Math.sin(t * 7 + m.userData.fase) * 0.15;
      m.position.copy(m.userData.base);
      m.position.x += Math.sin(t * 13 + i) * 0.02 * agit; m.position.y += Math.cos(t * 11 + i * 2) * 0.02 * agit;
    });
    oMat.emissive.set('#ff5a1f').multiplyScalar(heat * 0.5);

    // vapor
    const vv = Math.max(0, heat - 0.35) / 0.65;
    vapor.forEach((v, i) => {
      const f = (t * 0.32 + hash(i)) % 1, ang = plato.rotation.y + i;
      v.position.set(-0.8 + Math.cos(ang) * 0.35 * hash(i + 3) + Math.sin(t + i) * 0.08, 0.75 + f * 1.8, Math.sin(ang) * 0.35 * hash(i + 5));
      v.material.opacity = (1 - f) * 0.45 * vv * (1 - s.enPlano);
    });

    // zonas calientes y frías
    mapa.material.opacity = (s.cue === 'plato' ? suave(0.5, 1.5, t - s.ini) * (1 - suave(s.fin - 0.4, s.fin, t)) : 0) * 0.75;

    // rejilla: la microonda rebota, la luz atraviesa
    const vr = s.cue === 'rejilla' ? suave(0.2, 1.0, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    detalle.visible = vr > 0.01;
    if (detalle.visible) {
      const pts = [];
      for (let j = 0; j <= 160; j++) {
        const u = j / 160, ida = u < 0.5, x = ida ? -4 + u * 2 * 3.93 : -0.07 - (u - 0.5) * 2 * 3.93;
        pts.push(new THREE.Vector3(x, 1.7 + Math.sin((x * 2 * Math.PI) / 1.8 - t * 5) * 0.5, ida ? -0.55 : 0.55));
      }
      ondaRoja.geometry.dispose(); ondaRoja.geometry = tubo(pts, 0.05); ondaRoja.material.opacity = vr;
      luces.forEach((l, i) => {
        const q = [];
        for (let j = 0; j <= 220; j++) { const x = -3 + j / 220 * 6.5; q.push(new THREE.Vector3(x, 0.9 + i * 0.35 + Math.sin(x * 40 - t * 12) * 0.035, -0.9 + i * 0.25)); }
        l.geometry.dispose(); l.geometry = tubo(q, 0.018); l.material.opacity = vr * 0.95;
      });
    }

    // chocolate que se derrite
    const vd = s.cue === 'dato' ? 1 : 0;
    choco.visible = vd > 0;
    const fd = suave(1, s.fin - s.ini - 0.5, t - s.ini);
    choco.scale.set(1 + fd * 0.6, 1 - fd * 0.75, 1 + fd * 0.8); choco.position.y = 3.47 - fd * 0.04;
  }

  return { poses, etiquetas, actualizar };
}
