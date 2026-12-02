// Escena 3D: cables submarinos de internet
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  // fondo marino, agua y costas
  const fondo = caja(26, 0.4, 12, mat('#c9b48a', { roughness: 1 }), 0, -0.2, 0);
  const agua = caja(22, 5.5, 12, new THREE.MeshPhysicalMaterial({ color: '#2a7fc0', transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false }), 0, 2.75, 0);
  agua.userData.sinBorde = true;
  const superficie = new THREE.Mesh(new THREE.PlaneGeometry(22, 12, 1, 1), new THREE.MeshBasicMaterial({ color: '#5fb0e8', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
  superficie.rotation.x = -Math.PI / 2; superficie.position.y = 5.5; superficie.userData.sinBorde = true; H.scene.add(superficie);
  [-1, 1].forEach(sx => {
    caja(3, 6.6, 12, mat('#6f9a52', { roughness: 1 }), sx * 12.5, 3.1, 0);
    const est = grupo(sx * 12.2, 6.4, 0);
    caja(1.4, 0.9, 1.2, mat('#e4e8ee'), 0, 0.45, 0, est); caja(1.5, 0.12, 1.3, '#9aa3ae', 0, 0.96, 0, est);
  });
  // cable principal
  const ruta = [[-12, 6.5, 0], [-11, 5.0, 0], [-10.6, 1.2, 0], [-9, 0.12, 0], [-4, 0.12, 0.6], [0, 0.12, 0], [4, 0.12, -0.6], [9, 0.12, 0], [10.6, 1.2, 0], [11, 5.0, 0], [12, 6.5, 0]].map(p => new THREE.Vector3(...p));
  const curva = new THREE.CatmullRomCurve3(ruta);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curva, 300, 0.12, 10), mat('#1c1f24', { roughness: 0.5 }));
  H.scene.add(cable);
  // otros cables (red)
  const otros = [];
  [[-2.5, '#2b2f36'], [2.2, '#2b2f36'], [-4.6, '#2b2f36'], [4.4, '#2b2f36']].forEach(([z]) => {
    const r = ruta.map(p => new THREE.Vector3(p.x, p.y, p.z + z * (1 - Math.abs(p.x) / 26)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r), 200, 0.07, 8), mat('#2b2f36'));
    H.scene.add(m); otros.push({ m, c: new THREE.CatmullRomCurve3(r) });
  });
  // repetidores
  const reps = [-6, -2, 2, 6].map(x => {
    const u = 0.5 + x / 22;
    const p = curva.getPointAt(Math.min(0.99, Math.max(0.01, (x + 12) / 24)));
    const r = cil(0.26, 0.26, 0.9, mat('#8a929e', { metalness: 0.7, emissive: '#3fa9f5', emissiveIntensity: 0 }), p.x, 0.26, p.z);
    r.rotation.z = Math.PI / 2; return r;
  });
  // pulsos de luz
  const colores = ['#ff5a4f', '#3fd18b', '#3fa9f5', '#ffd23f'];
  const pulsos = [];
  for (let i = 0; i < 40; i++) { const p = esfera(0.13, new THREE.MeshBasicMaterial({ color: colores[i % 4] })); p.userData = { sinBorde: true }; pulsos.push(p); }
  const pulsosO = [];
  otros.forEach((o, j) => { for (let i = 0; i < 10; i++) { const p = esfera(0.09, new THREE.MeshBasicMaterial({ color: colores[(i + j) % 4] })); p.userData = { sinBorde: true, o: j }; pulsosO.push(p); } });

  // corte del cable (capas)
  const corte = grupo(0, 3.0, 3.2);
  const capas = [['#f2f2f2', 0.12, 'Fibras de vidrio'], ['#c9ced6', 0.22, 'Tubo'], ['#7d8794', 0.36, 'Alambres de acero'], ['#c47a3a', 0.44, 'Cobre (energía)'], ['#1c1f24', 0.58, 'Plástico']];
  const capasM = capas.map(([c, r], i) => { const m = cil(r, r, 1.6, mat(c, { metalness: i === 2 || i === 3 ? 0.7 : 0.1, roughness: 0.4 }), 0, 0, 0, corte); m.rotation.z = Math.PI / 2; return m; });
  for (let k = 0; k < 8; k++) { const f = cil(0.025, 0.025, 1.7, new THREE.MeshBasicMaterial({ color: colores[k % 4] }), 0, Math.cos(k * 0.785) * 0.07, Math.sin(k * 0.785) * 0.07, corte); f.rotation.z = Math.PI / 2; f.userData.sinBorde = true; }
  corte.visible = false;
  // fibra por dentro: rayo que rebota
  const fibra = grupo(0, 3.0, 3.2);
  const tuboF = cil(0.55, 0.55, 7, new THREE.MeshPhysicalMaterial({ color: '#d8f1ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }), 0, 0, 0, fibra);
  tuboF.rotation.z = Math.PI / 2;
  const rayosF = colores.map(c => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.userData.sinBorde = true; fibra.add(m); return m; });
  fibra.visible = false;
  // manguera para comparar
  const manguera = cil(0.13, 0.13, 6, mat('#3fbf5a', { roughness: 0.5 }), 0, 0.14, 0.55); manguera.rotation.z = Math.PI / 2; manguera.visible = false;
  // barco y ancla
  const barco = grupo(-9, 5.5, 0.4);
  caja(3.2, 0.8, 1.2, mat('#c94b3d'), 0, 0.2, 0, barco); caja(1.2, 0.8, 0.9, mat('#f2f2f2'), -0.4, 0.95, 0, barco);
  const ancla = grupo(0, 0, 0);
  cil(0.06, 0.06, 0.9, '#3a3f48', 0, 0.3, 0, ancla); caja(0.7, 0.1, 0.1, '#3a3f48', 0, -0.1, 0, ancla);
  const cadena = H.linea([new THREE.Vector3(), new THREE.Vector3()], '#3a3f48');
  barco.visible = false; ancla.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.95 };
  const etiquetas = {
    plano: [e('Estación en tierra', -12.2, 8.3, 0, G), e('Estación en tierra', 12.2, 8.3, 0, G), e('Repetidor', -6, 1.4, 0, G), e('Cable en el fondo del mar', 1.5, 1.4, 0, G)],
    mapa: [e('Más de 500 cables', 0, 6.6, 0, G)],
    corte: capas.map(([, r, n], i) => e(n, -1.6 + i * 0.75, 3.0 + 0.95 + (i % 2) * 0.5, 3.2, { alto: 0.28 })),
    fibra: [e('La luz rebota dentro del vidrio', 0, 4.1, 3.2, { alto: 0.36 }), e('Cada color = un canal', 0, 1.9, 3.2, { alto: 0.32 })],
    repetidor: [e('Repetidor: amplifica la luz', -2, 1.25, 0, { alto: 0.4 })],
    grosor: [e('Del grosor de una manguera', 0, 1.0, 0.4, { alto: 0.36 })],
    ancla: [e('¡Un ancla puede romperlo!', -6.5, 3.2, 0.4, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    resumen: [e('Datos = luz', -6, 2, 0, G), e('Viajan por vidrio', 0, 2, 0, G), e('Repetidores la refuerzan', 6, 2, 0, G)],
  };
  const poses = {
    inicio: { pos: [4, 9, 24], obj: [0, 2.6, 0] }, intro: { pos: [4, 9, 24], obj: [0, 2.6, 0] },
    plano: { pos: [0, 5, 24], obj: [0, 3.2, 0], fov: 34 },
    mapa: { pos: [0, 19, 8], obj: [0, 0, 0] },
    corte: { pos: [1.6, 4.4, 8.6], obj: [-0.4, 3.5, 3.2] },
    fibra: { pos: [1.4, 3.6, 8.2], obj: [0, 3.0, 3.2] },
    repetidor: { pos: [-1.2, 1.6, 3.6], obj: [-2, 0.3, 0] },
    grosor: { pos: [2.0, 1.8, 4.2], obj: [0, 0.3, 0.2] },
    ancla: { pos: [-1.5, 5.0, 13.5], obj: [-6, 3.2, 0] },
    resumen: { pos: [3, 7, 20], obj: [0, 2.4, 0] },
    cierre: { pos: [4, 11, 24], obj: [0, 6.2, 0] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const iR = s.linea.findIndex(x => x.cue === 'repetidor');
    pulsos.forEach((p, i) => {
      const f = (i / pulsos.length + t * 0.05) % 1; curva.getPointAt(f, p.position);
      p.scale.setScalar(0.8 + 0.5 * Math.max(0, Math.sin((f * 24) % 6.28)));
      p.visible = !corte.visible && !fibra.visible;
    });
    const vm = Math.max(en('mapa'), en('resumen'), en('intro'));
    otros.forEach(o => o.m.visible = vm > 0.01 || s.cue === 'plano' || s.cue === 'cierre');
    pulsosO.forEach((p, i) => { const f = ((((i % 10) / 10 + t * 0.04 * (p.userData.o % 2 ? 1 : -1)) % 1) + 1) % 1; otros[p.userData.o].c.getPointAt(f, p.position); p.visible = otros[p.userData.o].m.visible; });
    reps.forEach(r => r.material.emissiveIntensity = Math.max(en('repetidor'), en('plano') * 0.3) * (0.5 + 0.5 * Math.sin(t * 6)));
    corte.visible = en('corte') > 0.01; corte.scale.setScalar(Math.max(0.01, en('corte')));
    capasM.forEach((m, i) => m.position.x = -i * 0.32 * en('corte'));
    fibra.visible = en('fibra') > 0.01; fibra.scale.setScalar(Math.max(0.01, en('fibra')));
    if (fibra.visible) rayosF.forEach((m, k) => {
      const pts = []; const per = 1.1 + k * 0.25, ph = t * 2.5 + k;
      for (let j = 0; j <= 120; j++) { const x = -3.4 + j * 6.8 / 120; const tri = (2 / Math.PI) * Math.asin(Math.sin((x / per + ph) * Math.PI)); pts.push(new THREE.Vector3(x, tri * 0.45, (k - 1.5) * 0.12)); }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 240, 0.03, 6);
    });
    manguera.visible = s.cue === 'grosor';
    // ancla
    const va = s.cue === 'ancla';
    barco.visible = va || s.cue === 'cierre'; ancla.visible = va; cadena.visible = va;
    barco.position.x = -9 + (va ? pc * 3.5 : 0);
    const bajada = va ? suave(0.05, 0.45, pc) : 0;
    ancla.position.set(barco.position.x + 1.0 + (va ? suave(0.45, 1, pc) * 1.5 : 0), 5.3 - bajada * 5.0, 0.3);
    const a = cadena.geometry.attributes.position; a.setXYZ(0, barco.position.x + 1, 5.6, 0.4); a.setXYZ(1, ancla.position.x, ancla.position.y + 0.7, 0.3); a.needsUpdate = true;
    cable.material.color.set(va && pc > 0.55 ? '#7a2a24' : '#1c1f24');
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
