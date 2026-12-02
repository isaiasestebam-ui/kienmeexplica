// Escena 3D: el GPS (trilateración con satélites)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, textura, hash, suave, mat } = H;
  const R = 3;
  // Tierra con continentes simples
  const texT = textura(1024, 512, (k, w, h) => {
    k.fillStyle = '#1f5fa8'; k.fillRect(0, 0, w, h);
    const blobs = [[0.28, 0.32, 0.09, 0.12], [0.31, 0.62, 0.06, 0.16], [0.52, 0.3, 0.07, 0.08], [0.54, 0.55, 0.07, 0.15], [0.72, 0.32, 0.14, 0.1], [0.83, 0.68, 0.06, 0.05], [0.5, 0.92, 0.4, 0.04]];
    k.fillStyle = '#3f9b5a';
    blobs.forEach(([x, y, rx, ry], i) => { for (let j = 0; j < 14; j++) { k.beginPath(); k.ellipse((x + (hash(i * 20 + j) - 0.5) * rx) * w, (y + (hash(i * 20 + j + 7) - 0.5) * ry) * h, rx * w * 0.55, ry * h * 0.5, hash(j) * 3, 0, 7); k.fill(); } });
  });
  const tierra = esfera(R, new THREE.MeshStandardMaterial({ map: texT, roughness: 0.8 }));
  tierra.geometry = new THREE.SphereGeometry(R, 64, 40);
  const atm = esfera(R * 1.04, new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }));
  atm.userData.sinBorde = true;

  // estrellas
  const est3 = []; for (let i = 0; i < 900; i++) { const v = new THREE.Vector3(hash(i) - 0.5, hash(i + 1000) - 0.5, hash(i + 2000) - 0.5).normalize().multiplyScalar(80 + hash(i + 3000) * 40); est3.push(v.x, v.y, v.z); }
  const gEst = new THREE.BufferGeometry(); gEst.setAttribute('position', new THREE.Float32BufferAttribute(est3, 3));
  const estrellas = new THREE.Points(gEst, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false }));
  estrellas.userData.sinBorde = true; H.scene.add(estrellas);
  // receptor (Lima aprox.)
  const lat = -12 * Math.PI / 180, lon = -77 * Math.PI / 180;
  const rec = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(R * 1.01);
  tierra.rotation.y = -0.6;
  const recW = rec.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.6);
  const cel = caja(0.12, 0.22, 0.02, mat('#20242b', { emissive: '#3fa9f5', emissiveIntensity: 0.6 }), recW.x, recW.y, recW.z);
  cel.lookAt(recW.clone().multiplyScalar(2));
  const pin = esfera(0.08, new THREE.MeshBasicMaterial({ color: '#ff4d4d' }), recW.x, recW.y, recW.z); pin.userData.sinBorde = true;
  const anillo = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 32), new THREE.MeshBasicMaterial({ color: '#ff4d4d', transparent: true, side: THREE.DoubleSide }));
  anillo.position.copy(recW.clone().multiplyScalar(1.005)); anillo.lookAt(recW.clone().multiplyScalar(2)); anillo.userData.sinBorde = true; H.scene.add(anillo);
  // estación de control
  const estW = new THREE.Vector3(Math.cos(0.5) * 0.7, 0.55, Math.sin(0.5) * 0.7).normalize().multiplyScalar(R * 1.01);
  const est = cil(0.06, 0.1, 0.18, '#d0d6de', estW.x, estW.y, estW.z); est.lookAt(estW.clone().multiplyScalar(2)); est.rotateX(Math.PI / 2);

  // satélites
  const sats = [];
  const RS = 6.2;
  for (let i = 0; i < 6; i++) {
    const g = grupo();
    caja(0.28, 0.28, 0.28, mat('#d9dee5', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, g);
    caja(0.9, 0.02, 0.3, mat('#1d3f8f', { metalness: 0.3, roughness: 0.4, emissive: '#0b2a66', emissiveIntensity: 0.4 }), 0.6, 0, 0, g);
    caja(0.9, 0.02, 0.3, mat('#1d3f8f', { metalness: 0.3, roughness: 0.4, emissive: '#0b2a66', emissiveIntensity: 0.4 }), -0.6, 0, 0, g);
    g.userData = { incl: 0.95 * (i % 3 - 1) + 0.3, nodo: i * 1.05, fase: i * 1.7 };
    sats.push(g);
  }
  // órbitas
  sats.forEach(g => {
    const pts = []; for (let k = 0; k <= 128; k++) pts.push(posOrb(g.userData, k / 128 * Math.PI * 2));
    const l = H.linea(pts, '#8fb8e8'); l.material.opacity = 0.35;
  });
  function posOrb(o, a) {
    const p = new THREE.Vector3(Math.cos(a) * RS, 0, Math.sin(a) * RS);
    p.applyAxisAngle(new THREE.Vector3(1, 0, 0), o.incl); p.applyAxisAngle(new THREE.Vector3(0, 1, 0), o.nodo); return p;
  }
  // pulsos de señal y esferas de distancia
  const pulsos = [], esferas = [];
  const colores = ['#ffd23f', '#3fd18b', '#ff7a3d', '#b07cff'];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) { const p = esfera(0.07, new THREE.MeshBasicMaterial({ color: colores[i], transparent: true, opacity: 0 })); p.userData = { sinBorde: true, sat: i, k: j }; pulsos.push(p); }
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: colores[i], transparent: true, opacity: 0, wireframe: true, depthWrite: false }));
    s.userData.sinBorde = true; H.scene.add(s); esferas.push(s);
  }
  const rayos = [0, 1, 2, 3].map(i => { const l = H.linea([new THREE.Vector3(), new THREE.Vector3()], colores[i]); l.material.opacity = 0; return l; });

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.55 };
  const lRec = e('Tu celular', recW.x * 1.25, recW.y * 1.25 + 0.3, recW.z * 1.25, { alto: 0.42 });
  const lReloj = e('+38 millonésimas de s por día', 0, 0, 0, { alto: 0.5, fondo: 'rgba(255,210,63,0.95)' });
  const etiquetas = {
    plano: [e('Satélites (≈20 000 km)', 0, -4.3, 0, G), e('Estación de control', estW.x * 1.35, estW.y * 1.35 + 0.4, estW.z * 1.35, G), e('Receptor', recW.x * 1.3, recW.y * 1.3 + 0.4, recW.z * 1.3, G)],
    satelites: [e('Relojes atómicos a bordo', 0, -4.3, 0, G)],
    senales: [lRec, e('«Soy el satélite 3, son las 12:00:00,000»', 0, -4.3, 0, { alto: 0.5 })],
    esferas: [lRec, e('Distancia = retraso × velocidad de la luz', 0, -4.3, 0, G)],
    cruce: [lRec, e('Aquí estás', recW.x * 1.25, recW.y * 1.25 - 0.4, recW.z * 1.25, { alto: 0.5, fondo: 'rgba(255,77,77,0.95)', color: '#fff' })],
    relojes: [lReloj],
    einstein: [lReloj, e('Sin corrección: ≈10 km de error al día', 0, -4.2, 0, G)],
    resumen: [lRec, e('4 satélites → tu posición', 0, -4.3, 0, G)],
  };

  const recDir = recW.clone().normalize();
  const cerca = recDir.clone().multiplyScalar(13).add(new THREE.Vector3(0, 3, 0));
  const poses = {
    inicio: { pos: [cerca.x, cerca.y, cerca.z], obj: [0, 0.5, 0] }, intro: { pos: [cerca.x * 0.55, cerca.y * 0.55, cerca.z * 0.55], obj: [recW.x * 0.8, recW.y * 0.8, recW.z * 0.8] },
    plano: { pos: [cerca.x * 1.5, cerca.y * 1.5 + 6, cerca.z * 1.5], obj: [0, 0.5, 0], fov: 30 },
    satelites: { pos: [cerca.x * 1.1, cerca.y + 5, cerca.z * 1.1], obj: [0, 1, 0] },
    senales: { pos: [cerca.x, cerca.y + 2, cerca.z], obj: [0, 0.5, 0] },
    esferas: { pos: [cerca.x * 1.3, cerca.y + 4, cerca.z * 1.3], obj: [0, 0.5, 0] },
    cruce: { pos: [recDir.x * 5.2, recDir.y * 5.2 + 1.2, recDir.z * 5.2], obj: [recW.x * 0.9, recW.y * 0.9, recW.z * 0.9] },
    relojes: { pos: [0, 0, 0], obj: [0, 0, 0] },
    einstein: { pos: [cerca.x * 1.2, cerca.y + 3, cerca.z * 1.2], obj: [0, 0.5, 0] },
    resumen: { pos: [cerca.x, cerca.y + 2, cerca.z], obj: [0, 0.5, 0] },
    cierre: { pos: [cerca.x * 1.1, cerca.y + 7, cerca.z * 1.1], obj: [0, 3.2, 0] },
  };

  const tmp = new THREE.Vector3();
  function actualizar(t, s) {
    const vel = s.cue === 'relojes' || s.cue === 'einstein' ? 0.02 : 0.05;
    sats.forEach(g => { g.position.copy(posOrb(g.userData, g.userData.fase + t * vel)); g.lookAt(0, 0, 0); });
    // los 4 satélites más cercanos al receptor
    const orden = sats.map((g, i) => [g.position.distanceTo(recW), i]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);
    // pose del reloj: sigue al satélite más cercano
    const s0 = sats[orden[0]].position;
    poses.relojes.pos = [s0.x * 1.6 + 1.5, s0.y * 1.6 + 1.0, s0.z * 1.6 + 1.5]; poses.relojes.obj = [s0.x, s0.y, s0.z];
    lReloj.position.set(s0.x, s0.y + 0.8, s0.z);
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const vp = Math.max(en('senales'), en('esferas') * 0.6, en('cruce') * 0.6, en('resumen'), en('intro') * 0.6);
    pulsos.forEach(p => {
      const sp = sats[orden[p.userData.sat]].position, f = (t * 0.6 + p.userData.k / 3 + p.userData.sat * 0.13) % 1;
      p.position.copy(sp).lerp(recW, f); p.material.opacity = vp * (s.enPlano > 0.5 ? 0 : 1);
    });
    rayos.forEach((l, i) => { const sp = sats[orden[i]].position; const a = l.geometry.attributes.position; a.setXYZ(0, sp.x, sp.y, sp.z); a.setXYZ(1, recW.x, recW.y, recW.z); a.needsUpdate = true; l.material.opacity = vp * 0.45; });
    const ve = Math.max(en('esferas'), en('cruce'));
    esferas.forEach((sf, i) => {
      const sp = sats[orden[i]].position; sf.position.copy(sp);
      const d = sp.distanceTo(recW);
      const cuantas = s.cue === 'esferas' ? Math.min(4, 1 + Math.floor((t - s.ini) / Math.max(0.5, (s.fin - s.ini) / 3))) : 4;
      const crece = s.cue === 'esferas' ? suave(0, 1.2, t - s.ini - i * (s.fin - s.ini) / 3.2) : 1;
      sf.scale.setScalar(d * Math.max(0.01, crece));
      sf.material.opacity = (i < cuantas ? 0.16 : 0) * ve;
    });
    const brillo = 0.5 + 0.5 * Math.sin(t * 6);
    anillo.scale.setScalar(1 + (en('cruce') + en('resumen')) * brillo * 1.5);
    anillo.material.opacity = 0.4 + 0.6 * Math.max(en('cruce'), en('resumen'));
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
