// Escena 3D: el código QR
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const N = 25, M = 0.2, S = N * M;            // módulos de 0.2
  const qr = grupo(0, 3.0, 0);
  caja(S + 0.8, S + 0.8, 0.06, mat('#ffffff', { roughness: 0.8 }), 0, 0, -0.04, qr);
  cil(0.06, 0.06, 3.0, '#9aa3ae', 0, -S / 2 - 1.5, -0.1, qr);
  caja(1.4, 0.08, 1.0, '#7d8794', 0, -S / 2 - 3.0, -0.1, qr);

  // patrón: buscadores, sincronía, datos
  const tipo = [];       // 0 blanco, 1 dato, 2 buscador, 3 sincronía
  const enBuscador = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    let v = 0, k = 1;
    if (enBuscador(r, c)) {
      const rr = r < 7 ? r : r - (N - 7), cc = c < 7 ? c : c - (N - 7);
      const d = Math.max(Math.abs(rr - 3), Math.abs(cc - 3));
      v = d === 3 || d <= 1 ? 1 : 0; k = 2;
    } else if ((r === 7 && (c < 8 || c >= N - 8)) || (c === 7 && (r < 8 || r >= N - 8)) || (r < 8 && c === N - 8) || (r >= N - 8 && c === 7)) { v = 0; k = 0; }
    else if (r === 6 || c === 6) { v = (r + c) % 2 === 0 ? 1 : 0; k = 3; }
    else { v = hash(r * 31 + c * 7) > 0.5 ? 1 : 0; k = 1; }
    if (v) tipo.push({ r, c, k });
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(M * 0.98, M * 0.98, 0.1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), tipo.length);
  im.userData.sinBorde = true; qr.add(im);
  const base = tipo.map(m => new THREE.Vector3((m.c - N / 2 + 0.5) * M, (N / 2 - m.r - 0.5) * M, 0.05));
  const NEGRO = new THREE.Color('#111418');
  const dm = new THREE.Object3D(), col = new THREE.Color();
  // orden de lectura en zigzag (columnas de a dos, de abajo hacia arriba)
  const orden = tipo.map((m, i) => i).filter(i => tipo[i].k === 1).sort((a, b) => {
    const A = tipo[a], B = tipo[b], ca = Math.floor((N - 1 - A.c) / 2), cb = Math.floor((N - 1 - B.c) / 2);
    if (ca !== cb) return ca - cb;
    const arriba = ca % 2 === 1;
    return arriba ? A.r - B.r : B.r - A.r;
  });
  const rango = new Map(orden.map((i, k) => [i, k / orden.length]));
  const dano = i => { const m = tipo[i]; return m.r > 13 && m.c > 13 && (m.r - 13) + (m.c - 13) < 13; };

  // logo central
  const logo = caja(1.4, 1.4, 0.16, mat('#ff6b3d', { roughness: 0.4 }), 0, 0, 0.1, qr);
  esfera(0.35, mat('#ffffff'), 0, 0, 0.2, qr).scale.z = 0.3;
  qr.children[qr.children.length - 1].visible = false;
  const logoBola = qr.children[qr.children.length - 1];

  // celular que escanea
  const cel = grupo(-4.2, 1.6, 3.4);
  caja(1.3, 2.6, 0.12, mat('#1d2128', { metalness: 0.4 }), 0, 0, 0, cel);
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.45), new THREE.MeshBasicMaterial({ color: '#0d1b2a' }));
  vista.position.z = 0.065; cel.add(vista);
  cel.lookAt(0, 3, 0); cel.rotateY(Math.PI);
  const laser = caja(S + 0.4, 0.04, 0.02, new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0 }), 0, 0, 0.2, qr);
  laser.userData.sinBorde = true;
  // engranaje (historia)
  const eng = grupo(-4.9, 3.0, 1.2);
  cil(0.9, 0.9, 0.35, mat('#8a929e', { metalness: 0.8, roughness: 0.3 }), 0, 0, 0, eng).rotation.x = Math.PI / 2;
  for (let k = 0; k < 12; k++) { const d = caja(0.3, 0.3, 0.35, mat('#8a929e', { metalness: 0.8, roughness: 0.3 }), Math.cos(k * Math.PI / 6) * 1.0, Math.sin(k * Math.PI / 6) * 1.0, 0, eng); d.rotation.z = k * Math.PI / 6; }
  caja(0.7, 0.7, 0.02, mat('#ffffff'), 0, 0, 0.19, eng);
  for (let k = 0; k < 25; k++) if (hash(k + 50) > 0.45) caja(0.09, 0.09, 0.02, '#111418', -0.27 + (k % 5) * 0.135, -0.27 + Math.floor(k / 5) * 0.135, 0.205, eng);
  eng.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Patrones de posición', -1.8, 6.3, 0.5, G), e('Líneas de sincronía', 2.2, 4.6, 0.5, G), e('Área de datos', 1.2, 1.6, 0.5, G), e('Formato', -2.0, 1.1, 0.5, G)],
    esquinas: [e('¿Dónde está y cómo está girado?', 0, 5.95, 0.6, G)],
    sincronia: [e('Una regla: negro, blanco, negro…', 0, 5.95, 0.6, G)],
    datos: [e('Negro = 1 · Blanco = 0', 0, 5.95, 0.6, G)],
    dano: [e('¡Hasta 30 % dañado y se lee igual!', 0, 5.95, 0.6, { alto: 0.5, fondo: 'rgba(63,209,139,0.95)' })],
    logo: [e('El respaldo reconstruye lo tapado', 0, 5.95, 0.6, G)],
    historia: [e('Denso Wave, Japón, 1994', -4.9, 4.6, 1.4, G)],
    resumen: [e('1. Ubicar', -1.8, 5.95, 0.6, G), e('2. Leer bits', 1.8, 5.95, 0.6, G), e('3. Corregir errores', 0, 0.05, 0.8, G)],
  };
  const poses = {
    inicio: { pos: [5.5, 4.2, 9.5], obj: [0.6, 3.0, 0] }, intro: { pos: [3.5, 3.8, 10.0], obj: [-0.6, 2.8, 0] },
    plano: { pos: [0, 3.4, 13], obj: [0, 3.2, 0], fov: 32 },
    esquinas: { pos: [1.2, 3.4, 9.0], obj: [0, 3.1, 0] },
    sincronia: { pos: [0.5, 3.4, 9.0], obj: [0, 3.1, 0] },
    datos: { pos: [2.0, 3.3, 8.6], obj: [0.4, 3.2, 0] },
    dano: { pos: [3.6, 3.0, 9.8], obj: [0.8, 2.9, 0] },
    logo: { pos: [-1.5, 3.2, 9.2], obj: [-0.6, 3.0, 0] },
    historia: { pos: [-1.6, 3.6, 10.5], obj: [-2.2, 3.0, 0] },
    resumen: { pos: [0, 3.4, 9.6], obj: [0, 3.1, 0] },
    cierre: { pos: [4.5, 6.2, 10.5], obj: [0.5, 4.6, 0] },
  };

  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (s.fin > s.ini) ? (t - s.ini) / (s.fin - s.ini) : 0;
    const vEsq = Math.max(en('esquinas'), en('resumen') * 0.6), vSin = en('sincronia'), vDat = en('datos');
    // daño: se activa en «dano» y queda reparado visualmente en «logo»
    const iD = s.linea.findIndex(x => x.cue === 'dano');
    const caida = iD >= 0 && t >= s.linea[iD].ini ? suave(0.8, 2.2, t - s.linea[iD].ini) * (s.cue === 'dano' ? 1 : 0) : 0;
    tipo.forEach((m, i) => {
      dm.position.copy(base[i]); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1);
      col.copy(NEGRO);
      if (m.k === 2) { dm.position.z += vEsq * 0.35; col.lerp(new THREE.Color('#ffb020'), vEsq * 0.85); }
      if (m.k === 3) { dm.position.z += vSin * 0.25; col.lerp(new THREE.Color('#2bb7d9'), vSin); }
      if (m.k === 1 && vDat > 0) {
        const f = rango.get(i), cur = (pc * 1.3) % 1;
        const g = Math.max(0, 1 - Math.abs(f - cur) * 12);
        col.lerp(new THREE.Color('#3fd18b'), Math.min(1, g * 1.5) * vDat); dm.position.z += g * 0.3 * vDat;
      }
      if (dano(i) && caida > 0) {
        const h1 = hash(i * 3), h2 = hash(i * 5);
        dm.position.x += caida * (1 + h1 * 3); dm.position.y -= caida * caida * (2 + h2 * 4); dm.position.z += caida * (1 + h2 * 2);
        dm.rotation.set(caida * h1 * 6, caida * h2 * 6, 0); dm.scale.setScalar(1 - caida * 0.3);
      }
      dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); im.setColorAt(i, col);
    });
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    const vl = Math.max(en('logo'), en('resumen'), en('cierre'));
    logo.visible = vl > 0.01; logoBola.visible = logo.visible; logo.scale.setScalar(Math.max(0.01, vl));
    // celular y láser
    const vc = Math.max(en('intro'), en('esquinas') * 0.001);
    const vl2 = Math.max(en('esquinas'), en('dano'), en('logo'));
    cel.visible = vc > 0.01;
    vista.material.color.set(vc > 0.5 && (s.cue === 'dano' || s.cue === 'logo') ? '#1f8f5a' : '#0d1b2a');
    laser.material.opacity = Math.max(vc, vl2) * 0.8; laser.position.y = Math.sin(t * 2.4) * S * 0.48;
    eng.visible = s.cue === 'historia'; eng.rotation.z = t * 0.4;
    im.rotation.z = s.cue === 'esquinas' ? Math.PI * suave(0.5, 0.8, pc) : 0;
  }
  return { poses, etiquetas, actualizar };
}
