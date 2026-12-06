// Escena 3D: la tostadora por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.3, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });

  caja(9, 0.15, 5, mat('#d8c7a8', { roughness: 0.9 }), 0, 0.07, 0);
  const T = grupo(0, 0.15, 0);
  sb(caja(4.2, 2.9, 2.6, tr('#d9dee4', 0.2), 0, 1.6, 0, T));
  caja(4.3, 0.3, 2.7, mat('#2b3038'), 0, 0.15, 0, T);
  // tres paredes de mica con alambre de nicrom (z = -0.75, 0, 0.75); dos ranuras entre ellas
  const hilos = [];
  [-0.95, 0, 0.95].forEach(z => {
    sb(caja(3.2, 2.1, 0.04, tr('#cdbf9e', 0.35), 0, 1.65, z, T));
    [-0.07, 0.07].forEach(dz => {
      if (Math.abs(z + dz) > 1.0) return;
      const pts = []; for (let i = 0; i < 9; i++) { const y = 0.75 + i * 0.22; pts.push(new THREE.Vector3(i % 2 ? 1.5 : -1.5, y, z + dz), new THREE.Vector3(i % 2 ? -1.5 : 1.5, y, z + dz)); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.02), 300, 0.022, 5), mat('#9a8f86', { emissive: '#ff4a12', emissiveIntensity: 0 })); T.add(m); hilos.push(m);
    });
  });
  // carro con los panes
  const carro = grupo(0, 0, 0, T);
  caja(3.4, 0.06, 2.3, acero, 0, 0.55, 0, carro);
  const panMat = [0, 1].map(() => mat('#f1dfb6', { roughness: 0.95 }));
  const corteza = mat('#b98549', { roughness: 0.9 });
  const panes = [-0.475, 0.475].map((z, i) => { const g = grupo(0, 0.6, z, carro); caja(2.5, 1.5, 0.42, panMat[i], 0, 0.75, 0, g); const a = cil(1.25, 1.25, 0.42, panMat[i], 0, 1.5, 0, g); a.rotation.x = Math.PI / 2; a.scale.set(1, 1, 0.35); return g; });
  // palanca, resorte y pestillo con electroimán
  const palanca = grupo(2.35, 0, 0, carro);
  caja(0.5, 0.08, 0.3, acero, -0.15, 0.55, 0, palanca); caja(0.35, 0.3, 0.7, mat('#22262c'), 0.2, 0.55, 0, palanca);
  const placa = caja(0.3, 0.06, 0.4, mat('#8d96a1', { metalness: 0.8 }), -0.1, 0.45, 0.6, palanca);
  const rpts = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * Math.PI * 16; rpts.push(new THREE.Vector3(Math.cos(a) * 0.1, k / 80, Math.sin(a) * 0.1)); }
  const resorte = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rpts), 200, 0.02, 5), acero); resorte.position.set(1.95, 0.6, -0.6); T.add(resorte);
  cil(0.04, 0.04, 2.6, acero, 1.95, 1.75, 0, T); // guía
  const iman = grupo(2.25, 0.42, 0.6, T);
  cil(0.16, 0.16, 0.3, mat('#c47a3a', { metalness: 0.6, emissive: '#39a8ff', emissiveIntensity: 0 }), 0, 0, 0, iman);
  cil(0.07, 0.07, 0.36, mat('#59616c'), 0, 0, 0, iman);
  // circuito temporizador y perilla
  caja(0.9, 0.7, 0.05, mat('#1f7a4a'), 2.0, 1.6, -1.1, T);
  cil(0.1, 0.1, 0.28, mat('#2d4f9e'), 1.8, 1.75, -1.02, T).rotation.x = Math.PI / 2;
  const perilla = cil(0.25, 0.25, 0.12, mat('#f4f6f8'), 2.18, 1.3, 0.9, T); perilla.rotation.z = Math.PI / 2;
  const barra = caja(0.02, 0.1, 0.8, mat('#ffd23f', { emissive: '#ffd23f', emissiveIntensity: 0.8 }), 2.2, 2.2, 0, T);
  caja(0.02, 0.14, 0.84, mat('#3a3f47'), 2.19, 2.2, 0, T);
  // rayos infrarrojos y migas
  const rayos = []; for (let i = 0; i < 40; i++) rayos.push(sb(esfera(0.045, basic('#ff7a3a'), 0, 0, 0, T)));
  const bandeja = caja(3.6, 0.04, 2.3, acero, 0, 0.34, 0, T);
  for (let i = 0; i < 18; i++) esfera(0.03, corteza, -1.5 + hash(i) * 3, 0.38, -1 + hash(i + 5) * 2, T);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Alambres de nicrom', -2.9, 2.6, 0.4, G), e('Carro', -2.7, 0.7, 1.2, G), e('Palanca', 3.3, 1.2, 0.4, G), e('Resorte', 3.0, 2.2, -1.0, G), e('Electroimán', 3.3, 0.3, 1.4, G), e('Temporizador', 3.1, 3.3, -1.0, G)],
    palanca: [e('Bajas la palanca: el resorte se estira', 2.0, 3.6, 0)],
    iman: [e('Un electroimán la sujeta abajo', 2.3, -0.2, 1.6)],
    nicrom: [e('Nicrom al rojo: unos 600 °C', 0, 3.7, 0.4)],
    tostado: [e('El calor dora la superficie', 0, 3.7, 0.6)],
    temporizador: [e('El temporizador corta la corriente', 2.2, 3.5, -0.6)],
    salto: [e('Sin imán, el resorte la dispara', 1.6, 4.9, 0)],
    resumen: [e('1. Palanca e imán', 2.6, 0.0, 1.4), e('2. Nicrom al rojo', -1.2, 3.7, 0.5), e('3. Corte y salto', 1.8, 4.7, -0.4)],
  };
  const poses = {
    inicio: { pos: [5.5, 4.4, 8], obj: [0, 1.8, 0] },
    intro: { pos: [4.0, 3.7, 5.8], obj: [0, 1.8, 0] },
    plano: { pos: [10, 9, 14], obj: [0.3, 1.7, 0], fov: 26 },
    palanca: { pos: [6.0, 2.6, 4.6], obj: [1.6, 1.5, 0] },
    iman: { pos: [4.6, 1.2, 3.6], obj: [2.1, 0.6, 0.4] },
    nicrom: { pos: [-1.2, 4.6, 4.8], obj: [0, 1.7, 0] },
    tostado: { pos: [-2.6, 3.0, 4.4], obj: [0, 1.8, 0.2] },
    temporizador: { pos: [5.0, 3.0, -3.6], obj: [1.9, 1.6, -0.8] },
    salto: { pos: [5.0, 4.2, 6.6], obj: [0, 2.4, 0] },
    dato: { pos: [4.6, 4.6, 7.2], obj: [0, 1.8, 0] },
    resumen: { pos: [5.5, 4.4, 8], obj: [0, 1.8, 0] },
    cierre: { pos: [6, 7.4, 9.5], obj: [0, 3.6, 0] },
  };
  const ORD = ['intro', 'plano', 'palanca', 'iman', 'nicrom', 'tostado', 'temporizador', 'salto', 'dato', 'resumen', 'cierre'];

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    // carro: 1 = arriba, 0 = abajo
    let alto = 1, calor = 0, dorado = 0, tiempo = 0, extra = 0;
    if (c === 'intro') { alto = 0; calor = 1; dorado = 0.3; tiempo = 0.3; }
    if (c === 'palanca') { alto = 1 - suave(0.3, 1.8, dt); }
    if (c === 'iman') { alto = 0; calor = suave(0.5, 2, dt) * 0.4; }
    if (c === 'nicrom') { alto = 0; calor = 0.4 + suave(0, 2, dt) * 0.6; dorado = suave(1, 6, dt) * 0.3; tiempo = 0.2; }
    if (c === 'tostado') { alto = 0; calor = 1; dorado = 0.3 + suave(0, 5, dt) * 0.6; tiempo = 0.3 + suave(0, 5, dt) * 0.5; }
    if (c === 'temporizador') { alto = 0; calor = 1 - suave(2.5, 3.2, dt); dorado = 0.9; tiempo = 0.8 + suave(0, 2.5, dt) * 0.2; }
    if (c === 'salto') { const u = suave(0.4, 0.75, dt); alto = u; extra = Math.sin(Math.min(1, Math.max(0, (dt - 0.4) / 0.9)) * Math.PI) * 0.45; dorado = 0.9; tiempo = 1; }
    if (['dato', 'resumen', 'cierre'].includes(c)) { alto = 1; dorado = 0.9; tiempo = 1; }
    if (c === 'resumen') { const u = (t * 0.25) % 1; alto = u < 0.2 ? 1 - u / 0.2 : u < 0.8 ? 0 : (u - 0.8) / 0.2; calor = u > 0.2 && u < 0.8 ? 1 : 0; }
    carro.position.y = alto * 1.25 + extra;
    resorte.scale.y = 0.35 + (1 - alto) * 1.25 + 0.0; resorte.position.y = 0.6 + alto * 1.25; resorte.scale.y = Math.max(0.2, 2.9 - resorte.position.y);
    hilos.forEach(h => h.material.emissiveIntensity = calor * 2.4);
    const sujeta = alto < 0.02 && calor > 0.05 || c === 'iman';
    iman.children[0].material.emissiveIntensity = sujeta ? 0.9 + 0.3 * Math.sin(t * 8) : 0;
    const col = new THREE.Color('#f1dfb6').lerp(new THREE.Color('#a8672a'), dorado);
    panMat.forEach(m => { m.color.copy(col); m.emissive = new THREE.Color('#ff5a1f'); m.emissiveIntensity = calor * 0.12; });
    barra.scale.z = Math.max(0.02, 1 - tiempo); barra.position.z = -0.4 * tiempo;
    rayos.forEach((p, i) => { const f = (t * 1.2 + hash(i)) % 1, lado = i % 4; const z0 = [-0.88, -0.07, 0.07, 0.88][lado], dir = [1, -1, 1, -1][lado]; p.position.set(-1.3 + hash(i + 9) * 2.6, 0.9 + hash(i + 4) * 1.8, z0 + dir * f * 0.3); p.material.opacity = (c === 'nicrom' || c === 'tostado') ? calor * (1 - f) * 0.9 : 0; });
  }
  return { poses, etiquetas, actualizar };
}
