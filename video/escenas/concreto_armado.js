// Escena 3D: el concreto armado (compresión, tracción y flexión)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const concreto = () => new THREE.MeshStandardMaterial({ color: '#b9b4aa', roughness: 0.95, transparent: true, opacity: 1 });
  const L = 8, NS = 20, AN = 0.7, AL = 1.0, Y0 = 2.2;
  // ----- viga en tramos -----
  const viga = grupo(0, Y0, 0);
  const tramos = [];
  const mc = concreto();
  for (let i = 0; i < NS; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(L / NS * 1.001, AL, AN), mc); viga.add(m); tramos.push(m); }
  // apoyos
  [-1, 1].forEach(sx => {
    const g = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.5, 0.8, 3), mat('#6b7380', { metalness: 0.4 }));
    g.position.set(sx * 3.6, Y0 - AL / 2 - 0.4, 0); g.rotation.y = Math.PI / 6; H.scene.add(g);
    caja(1.4, 0.2, 1.4, mat('#5b6370'), sx * 3.6, 0.1, 0); caja(0.3, Y0 - AL / 2 - 0.9, 0.3, mat('#5b6370'), sx * 3.6, (Y0 - AL / 2 - 0.8) / 2, 0);
  });
  // carga
  const carga = H.flecha(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, Y0 + 2.6, 0), 1.8, '#ff5a4f');
  const peso = caja(1.0, 0.6, 0.8, mat('#3a414d', { metalness: 0.5 }), 0, Y0 + 0.8, 0);
  // acero de refuerzo
  const aceroM = mat('#8a5a3c', { metalness: 0.6, roughness: 0.4, emissive: '#000000' });
  const barras = [[-0.36, -0.2], [-0.36, 0], [-0.36, 0.2], [0.36, -0.2], [0.36, 0.2]].map(([dy, dz]) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), dy < 0 ? aceroM : mat('#8a5a3c', { metalness: 0.6, roughness: 0.4 })); m.userData = { sinBorde: true, dy, dz }; H.scene.add(m); return m; });
  const estribos = [];
  for (let k = 0; k < 15; k++) {
    const x = -3.5 + k * 0.5;
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 6, 4), mat('#8a5a3c', { metalness: 0.6 }));
    r.rotation.y = Math.PI / 2; r.rotation.x = Math.PI / 4; r.scale.set(0.75, 1.15, 1); r.userData = { sinBorde: true, x }; H.scene.add(r); estribos.push(r);
  }
  // flechas de compresión (arriba) y tracción (abajo)
  const flC = [-1, 1].map(sx => H.flecha(new THREE.Vector3(-sx, 0, 0), new THREE.Vector3(sx * 2.2, Y0 + 0.75, 0.6), 1.1, '#3fa9f5'));
  const flT = [-1, 1].map(sx => H.flecha(new THREE.Vector3(sx, 0, 0), new THREE.Vector3(sx * 1.1, Y0 - 0.75, 0.6), 1.1, '#ff5a4f'));
  // ----- probetas: compresión y tracción -----
  const P = grupo(16, 0, 0);
  const prensaA = caja(1.6, 0.25, 1.6, mat('#3a414d', { metalness: 0.6 }), 0, 0, 0, P), prensaB = caja(1.6, 0.25, 1.6, mat('#3a414d', { metalness: 0.6 }), 0, 0, 0, P);
  const probeta = cil(0.5, 0.5, 2.0, concreto(), 0, 1.25, 0, P);
  const barraT = [cil(0.3, 0.3, 1.3, concreto(), 0, 0, 0, P), cil(0.3, 0.3, 1.3, concreto(), 0, 0, 0, P)];
  barraT.forEach(b => b.rotation.z = Math.PI / 2);
  const mordazas = [caja(0.4, 0.8, 0.8, mat('#3a414d', { metalness: 0.6 }), 0, 0, 0, P), caja(0.4, 0.8, 0.8, mat('#3a414d', { metalness: 0.6 }), 0, 0, 0, P)];
  const flP = [H.flecha(new THREE.Vector3(0, -1, 0), new THREE.Vector3(16, 4.3, 0), 1, '#3fa9f5'), H.flecha(new THREE.Vector3(1, 0, 0), new THREE.Vector3(18.4, 1.25, 3), 1, '#ff5a4f'), H.flecha(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(13.6, 1.25, 3), 1, '#ff5a4f')];
  // sol para la dilatación
  const sol = esfera(0.6, new THREE.MeshBasicMaterial({ color: '#ffd23f' }), -3, 6.5, -1); sol.userData.sinBorde = true;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 }, PG = { alto: 0.75 };
  const etiquetas = {
    plano: [e('Concreto', -2.4, Y0 + 1.1, 0.4, PG), e('Varillas de acero', 2.6, Y0 - 1.15, 0.4, PG), e('Estribos', -2.0, Y0 - 1.3, 0.4, PG), e('Recubrimiento', 2.6, Y0 + 1.1, 0.4, PG)],
    compresion: [e('Aplastarlo: ¡aguanta muchísimo!', 16, 3.6, 1.2, { alto: 0.5, fondo: 'rgba(63,169,245,0.95)', color: '#fff' })],
    traccion: [e('Estirarlo: se parte', 16, 2.6, 3, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    flexion: [e('Arriba se aprieta', 0, Y0 + 1.4, 0.6, G), e('Abajo se estira… ¡y se agrieta!', 0, Y0 - 1.5, 0.6, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    acero: [e('El acero toma el estirón', 0, Y0 - 1.4, 0.6, { alto: 0.5, fondo: 'rgba(138,90,60,0.95)', color: '#fff' })],
    estribos: [e('Estribos: amarran y resisten el corte', 0, Y0 + 1.4, 0.6, G)],
    dilatacion: [e('Se dilatan casi igual con el calor', 0, Y0 + 1.5, 0.6, G)],
    corrosion: [e('El recubrimiento protege al acero', 2.6, Y0 + 1.3, 0.6, G)],
    resumen: [e('Concreto: compresión', -2.2, Y0 + 1.4, 0.6, G), e('Acero: tracción', 2.2, Y0 - 1.4, 0.6, G)],
  };
  const poses = {
    inicio: { pos: [6, 5, 10], obj: [0, 2.2, 0] }, intro: { pos: [6, 5, 10], obj: [0, 2.2, 0] },
    plano: { pos: [0, 2.6, 15], obj: [0, 2.2, 0], fov: 34 },
    compresion: { pos: [19.5, 3.6, 7.5], obj: [16, 2.1, 0] },
    traccion: { pos: [18, 3.0, 8.5], obj: [16, 1.6, 2.5] },
    flexion: { pos: [3.5, 3.4, 9.5], obj: [0, 2.0, 0] },
    acero: { pos: [3.5, 2.8, 8], obj: [0, 2.0, 0] },
    estribos: { pos: [-5.5, 3.6, 5.5], obj: [-1.5, 2.2, 0] },
    dilatacion: { pos: [4, 4.2, 10], obj: [0, 2.6, 0] },
    corrosion: { pos: [7.5, 3.6, 5.0], obj: [2.6, 2.4, 0] },
    resumen: { pos: [5, 4, 10.5], obj: [0, 2.2, 0] },
    cierre: { pos: [6, 7.2, 12], obj: [0, 4.4, 0] },
  };
  const ARM = new Set(['plano', 'acero', 'estribos', 'dilatacion', 'corrosion', 'resumen', 'cierre']);
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const armado = ARM.has(s.cue);
    // flexión y grieta
    let d = 0, grieta = 0;
    if (s.cue === 'flexion' || s.cue === 'traccion' && false) { d = 0.12 * suave(0.1, 0.4, pc); grieta = suave(0.45, 0.8, pc); }
    if (s.cue === 'acero' || s.cue === 'resumen') d = 0.14 * suave(0.1, 0.5, pc);
    if (s.cue === 'intro') d = 0.06 * (0.5 + 0.5 * Math.sin(t * 2));
    const th = grieta * 0.12;
    mc.opacity = armado ? 0.32 : 1; mc.depthWrite = !armado;
    const yDef = (x) => -d * (1 - (x / 3.6) ** 2);
    tramos.forEach((m, i) => {
      const x = -L / 2 + (i + 0.5) * L / NS, lado = x < 0 ? -1 : 1;
      m.position.set(x, yDef(x), 0); m.rotation.z = 2 * d * x / (3.6 * 3.6);
      if (grieta > 0) {   // bisagra en el centro superior
        const px = x, py = 0 - AL / 2;
        const ang = lado * th, c = Math.cos(ang), sn = Math.sin(ang);
        const rx = px - 0, ry = (m.position.y) - AL / 2;
        m.position.set(rx * c - ry * sn, rx * sn + ry * c + AL / 2 - grieta * 0.25, 0); m.rotation.z = ang;
      }
    });
    const visV = s.cue !== 'compresion' && s.cue !== 'traccion';
    viga.visible = true;
    peso.position.y = Y0 + 0.8 + yDef(0) - grieta * 0.3; carga.position.y = Y0 + 2.6 + yDef(0);
    barras.forEach(b => {
      const pts = []; for (let j = 0; j <= 30; j++) { const x = -3.9 + j * 7.8 / 30; const dl = s.cue === 'dilatacion' ? 1 + 0.03 * (0.5 + 0.5 * Math.sin(t * 3)) : 1; pts.push(new THREE.Vector3(x * dl, Y0 + yDef(x) + b.userData.dy, b.userData.dz)); }
      b.geometry.dispose(); b.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.055, 6); b.visible = armado;
    });
    aceroM.emissive.set('#ff3b1f').multiplyScalar(s.cue === 'acero' ? 0.6 * suave(0.3, 0.6, pc) : 0);
    estribos.forEach(r => { r.position.set(r.userData.x, Y0 + yDef(r.userData.x), 0); r.visible = armado; r.material.emissive = r.material.emissive || new THREE.Color(); r.material.emissive.set(s.cue === 'estribos' ? '#ffb020' : '#000').multiplyScalar(0.5); });
    const vF = Math.max(en('flexion'), en('resumen'));
    flC.forEach(f => f.visible = vF > 0.1); flT.forEach(f => f.visible = vF > 0.1);
    const vD = en('dilatacion');
    sol.visible = vD > 0.05; tramos.forEach(m => m.scale.x = 1 + (s.cue === 'dilatacion' ? 0.03 * (0.5 + 0.5 * Math.sin(t * 3)) : 0));
    // probetas
    const vc = s.cue === 'compresion', vt = s.cue === 'traccion';
    P.visible = vc || vt;
    probeta.visible = vc; prensaA.visible = vc; prensaB.visible = vc;
    const ap = vc ? suave(0.2, 0.6, pc) * 0.06 : 0;
    prensaA.position.y = 0.125; prensaB.position.y = 2.375 - ap; probeta.scale.y = 1 - ap / 2; probeta.position.y = 0.25 + (2 - ap) / 2;
    flP[0].visible = vc; flP[1].visible = vt; flP[2].visible = vt;
    const sep = vt ? suave(0.4, 0.7, pc) * 0.9 : 0;
    barraT.forEach((b, i) => { b.visible = vt; b.position.set((i ? 0.65 : -0.65) + (i ? sep : -sep), 1.25, 3); });
    mordazas.forEach((m, i) => { m.visible = vt; m.position.set((i ? 1.5 : -1.5) + (i ? sep : -sep), 1.25, 3); });
  }
  return { poses, etiquetas, actualizar };
}
