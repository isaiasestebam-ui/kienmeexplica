// Escena 3D: la impresora 3D (filamento, extrusor, boquilla caliente, capa por capa, laminado)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // marco
  const fr = mat('#3a4048', { metalness: 0.6, roughness: 0.4 });
  [[-2.2, -1.4], [2.2, -1.4]].forEach(([x, z]) => caja(0.18, 4.6, 0.18, fr, x, 2.3, z));
  caja(4.6, 0.18, 0.18, fr, 0, 4.6, -1.4);
  caja(4.8, 0.2, 3.2, mat('#2a2f36'), 0, 0.1, 0);
  // cama
  const cama = caja(3.4, 0.08, 2.6, mat('#5a6370', { metalness: 0.5 }), 0, 0.5, 0);
  const B0 = 0.54;
  // pieza: un jarrón hecho de capas
  const NC = 22, ALT = 0.085, R = k => 0.75 + 0.22 * Math.sin(k * 0.32) - 0.006 * k;
  const capas = []; for (let k = 0; k < NC; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(R(k + 1), R(k), ALT * 0.92, 48, 1, true), mat('#ff7a3c', { roughness: 0.6, side: THREE.DoubleSide })); m.position.set(0, B0 + ALT * (k + 0.5), 0); H.scene.add(m); capas.push(m); }
  // capa en curso: cordón que se va dibujando
  const NB = 60, cordon = []; for (let i = 0; i < NB; i++) cordon.push(sb(esfera(0.05, new THREE.MeshStandardMaterial({ color: '#ff7a3c', transparent: true, opacity: 0, emissive: new THREE.Color('#ff3c00'), emissiveIntensity: 0.4 }), 0, 0, 0)));

  // cabezal: extrusor + bloque calefactor + boquilla
  const CAB = grupo(0, 0, 0);
  caja(0.7, 0.55, 0.6, mat('#1f242b', { metalness: 0.3 }), 0, 0.95, 0, CAB);
  const engr = []; for (const x of [-0.14, 0.14]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), mat('#d8b24a', { metalness: 0.8 })); g.rotation.x = PI / 2; g.position.set(x, 0.98, 0.32); CAB.add(g); engr.push(g); }
  const bloque = caja(0.42, 0.26, 0.42, new THREE.MeshStandardMaterial({ color: '#b8bec6', metalness: 0.7, emissive: new THREE.Color('#ff3300'), emissiveIntensity: 0 }), 0, 0.45, 0, CAB);
  const boq = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 16), mat('#d8b24a', { metalness: 0.8 })); boq.rotation.x = PI; boq.position.y = 0.22; CAB.add(boq);
  const fil = cil(0.04, 0.04, 2.2, mat('#ff7a3c'), 0, 2.3, 0, CAB);
  const gota = sb(esfera(0.06, basic('#ff5a1c', 0), 0, 0.1, 0, CAB));
  // carrete
  const car = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 12, 30), mat('#ff7a3c', { roughness: 0.7 })); car.position.set(2.9, 4.2, -1.4); H.scene.add(car);
  cil(0.18, 0.18, 0.6, mat('#2d3440'), 2.9, 4.2, -1.4).rotation.x = PI / 2;
  // calor
  const calor = []; for (let i = 0; i < 3; i++) { const m = sb(new THREE.Mesh(new THREE.TorusGeometry(0.28 + i * 0.1, 0.015, 6, 30), basic('#ff5a1c', 0))); m.rotation.x = PI / 2; CAB.add(m); m.position.y = 0.45; calor.push(m); }

  // modelo digital y sus cortes (laminado)
  const MOD = grupo(4.6, 0.6, 0); MOD.visible = false;
  const fant = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 1.9, 24, 8, true), new THREE.MeshBasicMaterial({ color: '#7fd0ff', wireframe: true, transparent: true, opacity: 0.5 })); fant.position.y = 0.95; sb(fant); MOD.add(fant);
  const cortes = []; for (let k = 0; k < 8; k++) { const r = 0.9 - 0.15 * k / 7; const m = sb(new THREE.Mesh(new THREE.RingGeometry(r - 0.04, r + 0.04, 40), basic('#7fd0ff', 0.9))); m.rotation.x = -PI / 2; m.position.y = 0.15 + k * 0.24; MOD.add(m); cortes.push(m); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Carrete de filamento', 1.8, 5.2, -1.2, G), e('Extrusor', -1.3, 3.0, 0.4, G), e('Boquilla caliente', 1.5, 1.95, 0.6, G), e('Cama', -2.3, 0.75, 1.4, G)],
    filamento: [e('Unos engranajes empujan el plástico', 0.2, 3.4, 0.4)],
    boquilla: [e('La boquilla lo derrite a unos 200 °C', 0.2, 3.0, 0.4)],
    capa: [e('Dibuja una capa muy delgada', 0.0, 2.85, 0.4)],
    capas: [e('Sube un poco y dibuja la siguiente', 0.0, 3.05, 0.4)],
    archivo: [e('El programa corta el modelo en capas', 3.4, 3.6, 0.4)],
    resumen: [e('1. El modelo se corta en capas', 1.4, 5.3, 0), e('2. El plástico se derrite', -1.6, 3.2, 0.4), e('3. Capa sobre capa', -2.2, 1.3, 1.4)],
  };
  const poses = {
    inicio: { pos: [5, 4.5, 8], obj: [0, 1.8, 0] },
    intro: { pos: [3.4, 3.0, 6], obj: [0, 1.4, 0] },
    plano: { pos: [0.4, 3.0, 11], obj: [0.4, 2.4, 0], fov: 36 },
    filamento: { pos: [1.6, 3.0, 4.4], obj: [0.3, 2.4, 0] },
    boquilla: { pos: [1.4, 2.0, 4.2], obj: [0.3, 1.7, 0] },
    capa: { pos: [1.8, 3.0, 4.6], obj: [0, 1.6, 0] },
    capas: { pos: [2.6, 2.6, 5.8], obj: [0, 1.7, 0] },
    archivo: { pos: [3.4, 2.6, 6.6], obj: [3.4, 1.8, 0] },
    resumen: { pos: [1.4, 3.4, 11], obj: [1.2, 2.4, 0] },
    cierre: { pos: [0.5, 5.6, 12], obj: [0.5, 3.6, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    // cuántas capas terminadas y avance de la capa actual
    let n = 12, f = (t * 0.35) % 1;
    if (c === 'capas' || c === 'resumen' || c === 'cierre') { const v = dt * 1.6; n = Math.min(NC - 1, 6 + Math.floor(v)); f = v % 1; }
    if (c === 'archivo') { n = NC - 1; f = 1; }
    capas.forEach((m, k) => m.visible = k < n);
    const yTop = B0 + ALT * n, r = R(n);
    const a = f * 2 * PI;
    CAB.position.set(r * Math.cos(a), yTop - 0.07, r * Math.sin(a));
    cordon.forEach((p, i) => { const u = i / NB; const aa = u * 2 * PI; p.position.set(r * Math.cos(aa), yTop + 0.04, r * Math.sin(aa)); p.material.opacity = u <= f && c !== 'archivo' ? 1 : 0; });
    const caliente = ['boquilla', 'capa', 'capas', 'resumen'].includes(c);
    bloque.material.emissiveIntensity = caliente ? 0.5 + 0.2 * Math.sin(t * 6) : 0.15;
    calor.forEach((m, i) => { m.material.opacity = c === 'boquilla' ? 0.5 + 0.35 * Math.sin(t * 5 - i) : 0; m.scale.setScalar(1 + 0.15 * ((t * 1.5 + i / 3) % 1)); });
    gota.material.opacity = caliente ? 0.9 : 0;
    engr.forEach((g, i) => g.rotation.y = (i ? -1 : 1) * t * (c === 'filamento' ? 4 : 1.2));
    fil.position.y = 2.3 + 0.05 * Math.sin(t * 3);
    car.rotation.z = t * 0.3;
    MOD.visible = c === 'archivo' || c === 'resumen';
    cortes.forEach((m, k) => { m.material.opacity = 0.9; m.position.x = c === 'archivo' ? 0.0 : 0; m.position.y = 0.15 + k * 0.24 + (c === 'archivo' ? 0.08 * k * (0.5 + 0.5 * Math.sin(t * 1.5)) : 0); });
    void cama; void boq; void dt;
  }
  return { poses, etiquetas, actualizar };
}
