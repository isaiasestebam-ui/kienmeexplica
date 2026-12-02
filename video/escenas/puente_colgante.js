// Escena 3D: el puente colgante
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: '#2a6f9e', roughness: 0.3, metalness: 0.1 }));
  agua.rotation.x = -Math.PI / 2; agua.position.y = 0.02; agua.userData.sinBorde = true; H.scene.add(agua);
  [-1, 1].forEach(sx => caja(10, 3.6, 14, mat('#6f8f52', { roughness: 1 }), sx * 22, 1.8, 0));
  const XT = 8, YT = 12, YD = 4, ZC = 1.5, XA = 17.5;
  const naranja = mat('#c8452f', { roughness: 0.5, metalness: 0.3, emissive: '#000' });
  // torres
  const torres = [-1, 1].map(sx => {
    const g = grupo(sx * XT, 0, 0);
    [-1, 1].forEach(sz => caja(0.6, YT + 0.5, 0.6, naranja, 0, (YT + 0.5) / 2, sz * ZC, g));
    [5, 8.5, 11.8].forEach(y => caja(0.4, 0.5, ZC * 2, naranja, 0, y, 0, g));
    return g;
  });
  // anclajes
  const anclas = [-1, 1].map(sx => caja(3, 3, 5, mat('#a7a39a', { roughness: 0.9, emissive: '#000' }), sx * (XA + 1.2), 3.6 + 1.5 - 1.5, 0));
  // tablero en tramos
  const NT = 48, tramos = [];
  for (let i = 0; i < NT; i++) { const x = -XA + (i + 0.5) * (2 * XA / NT); const m = caja(2 * XA / NT * 1.01, 0.35, ZC * 2 + 0.6, mat('#5b6370', { roughness: 0.7, emissive: '#000' }), x, YD, 0); m.userData.x = x; tramos.push(m); }
  // cable principal (parábola)
  const yCable = x => {
    const ax = Math.abs(x);
    if (ax <= XT) return 5.2 + (YT - 5.2) * (x / XT) ** 2;
    const f = (ax - XT) / (XA - XT); return YT + (3.8 - YT) * f + 1.2 * f * (1 - f);
  };
  const cableM = mat('#d24a32', { metalness: 0.4, emissive: '#000' });
  const cables = [-1, 1].map(sz => { const p = []; for (let i = 0; i <= 120; i++) { const x = -XA - 0.2 + i * (2 * XA + 0.4) / 120; p.push(new THREE.Vector3(x, yCable(x), sz * ZC)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 240, 0.12, 8), cableM); m.userData.sinBorde = false; H.scene.add(m); return m; });
  // péndolas
  const pendM = new THREE.LineBasicMaterial({ color: '#e8d6c0', transparent: true });
  const pendolas = [];
  for (let x = -XT + 0.5; x < XT; x += 0.8) for (const sz of [-1, 1]) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, yCable(x), sz * ZC), new THREE.Vector3(x, YD, sz * ZC)]), pendM); l.userData = { sinBorde: true, x, sz }; H.scene.add(l); pendolas.push(l); }
  // autos
  const autos = [0, 1, 2, 3, 4].map(i => { const g = grupo(0, YD + 0.35, i % 2 ? 0.6 : -0.6); caja(1.0, 0.4, 0.55, mat(['#ffd23f', '#3fa9f5', '#f2f2f2', '#3fd18b', '#ff7a3d'][i]), 0, 0, 0, g); g.userData.f = i / 5; g.userData.dir = i % 2 ? -1 : 1; return g; });
  // flechas de fuerzas
  const flT = [-1, 1].map(sx => H.flecha(new THREE.Vector3(0, -1, 0), new THREE.Vector3(sx * XT, YT + 2.6, 0), 2.2, '#3fa9f5'));
  const flA = [-1, 1].map(sx => H.flecha(new THREE.Vector3(-sx, 0.5, 0), new THREE.Vector3(sx * (XA - 2), 7, 0), 2.4, '#ff5a4f'));
  // corte del cable: miles de alambres
  const corte = grupo(0, 6, 30);
  const nw = 600, alamb = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6), mat('#c9ced6', { metalness: 0.8, roughness: 0.3 }), nw);
  const dm = new THREE.Object3D();
  for (let i = 0; i < nw; i++) { const r = Math.sqrt(i / nw) * 1.7, a = i * 2.39996; dm.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); dm.rotation.set(Math.PI / 2, 0, 0); dm.updateMatrix(); alamb.setMatrixAt(i, dm.matrix); }
  alamb.userData.sinBorde = true; corte.add(alamb);
  const funda = cil(1.85, 1.85, 0.9, new THREE.MeshPhysicalMaterial({ color: '#c8452f', transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, -0.2, corte); funda.rotation.x = Math.PI / 2;
  corte.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 1.0 }, P = { alto: 1.7 };
  const etiquetas = {
    plano: [e('Torre', -XT, YT + 1.6, 0, P), e('Cable principal', 0, 6.6, 0, P), e('Péndolas', 4, 8.5, 2, P), e('Tablero', 0, 2.6, 2, P), e('Anclaje', XA + 1.2, 6.6, 0, P)],
    tablero: [e('La pista cuelga de las péndolas', 0, 2.6, 3, G)],
    cables: [e('Cables a tracción', 0, 6.4, 2, G)],
    torres: [e('Torres a compresión', XT, YT + 1.4, 2, G)],
    anclajes: [e('Anclaje de concreto', XA + 1.2, 6.8, 2, G)],
    viento: [e('Tacoma, 1940: ¡el viento lo hizo ondular!', 0, 9.8, 0, { alto: 1.1, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    dato: [e('Golden Gate: más de 27 000 alambres por cable', 0, 8.3, 30, { alto: 0.5 })],
    resumen: [e('Tablero → péndolas → cables → torres y anclajes', 0, 14.6, 0, G)],
  };
  const poses = {
    inicio: { pos: [16, 11, 28], obj: [0, 6, 0] }, intro: { pos: [16, 11, 28], obj: [0, 6, 0] },
    plano: { pos: [0, 7.5, 44], obj: [0, 7, 0], fov: 34 },
    tablero: { pos: [6, 6.5, 11], obj: [0, 4.6, 0] },
    cables: { pos: [-6, 9.5, 16], obj: [0, 7.5, 0] },
    torres: { pos: [15, 9, 14], obj: [XT, 7.5, 0] },
    anclajes: { pos: [26, 8, 14], obj: [XA, 4.5, 0] },
    viento: { pos: [14, 12, 26], obj: [0, 5.5, 0] },
    dato: { pos: [1.5, 6.8, 37.5], obj: [0, 6.6, 30] },
    resumen: { pos: [16, 12, 30], obj: [0, 7, 0] },
    cierre: { pos: [16, 15, 30], obj: [0, 10, 0] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const brillo = (n) => en(n) * (0.5 + 0.5 * Math.sin(t * 5));
    const vv = en('viento');
    tramos.forEach(m => {
      const x = m.userData.x, w = vv * Math.sin(x / XA * Math.PI * 2 - t * 3);
      m.position.y = YD + w * 0.8 * (Math.abs(x) < XT ? Math.cos(x / XT * Math.PI / 2) : 0.2); m.rotation.x = w * 0.25;
      m.material.emissive.set('#ffb020').multiplyScalar(brillo('tablero') * 0.6);
    });
    pendM.color.set(s.cue === 'tablero' ? '#ffd23f' : '#e8d6c0');
    cableM.emissive.set('#3fa9f5').multiplyScalar(brillo('cables') * 0.8);
    naranja.emissive.set('#ffd23f').multiplyScalar(brillo('torres') * 0.6);
    anclas.forEach(a => a.material.emissive.set('#ffd23f').multiplyScalar(brillo('anclajes') * 0.6));
    flT.forEach(f => f.visible = en('torres') > 0.1 || en('resumen') > 0.1);
    flA.forEach(f => f.visible = en('anclajes') > 0.1 || en('resumen') > 0.1);
    autos.forEach(a => { const f = (a.userData.f + t * 0.03 * a.userData.dir + 10) % 1; a.position.x = -XA + 1 + f * (2 * XA - 2); a.rotation.y = a.userData.dir > 0 ? 0 : Math.PI; a.visible = vv < 0.1; });
    corte.visible = s.cue === 'dato'; corte.rotation.z = t * 0.1;
  }
  return { poses, etiquetas, actualizar };
}
