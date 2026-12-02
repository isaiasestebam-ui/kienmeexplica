// Escena 3D: el ascensor (cables, contrapeso y freno de seguridad)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const ALTO = 14;
  const acero = mat('#9aa3ae', { metalness: 0.7, roughness: 0.35 });
  // pozo: columnas y rieles
  [[-1.6, 1.4], [1.6, 1.4], [-1.6, -2.4], [1.6, -2.4]].forEach(([x, z]) => caja(0.12, ALTO, 0.12, mat('#5b6370', { metalness: 0.4 }), x, ALTO / 2, z));
  const rieles = [-1.25, 1.25].map(x => caja(0.1, ALTO, 0.18, acero, x, ALTO / 2, 0.4));
  [-0.5, 0.5].forEach(x => caja(0.08, ALTO, 0.12, acero, x, ALTO / 2, -1.6));
  for (let y = 2; y < ALTO; y += 3) caja(3.3, 0.06, 0.06, '#5b6370', 0, y, -2.4);
  // cabina
  const cab = grupo(0, 2, 0.4);
  const panel = (w, h, d, x, y, z, c) => caja(w, h, d, mat(c, { metalness: 0.4, roughness: 0.4 }), x, y, z, cab);
  panel(2.2, 0.12, 2.0, 0, 0, 0, '#3a414d'); panel(2.2, 0.12, 2.0, 0, 2.6, 0, '#3a414d');
  panel(0.08, 2.6, 2.0, -1.1, 1.3, 0, '#c9ced6'); panel(0.08, 2.6, 2.0, 1.1, 1.3, 0, '#c9ced6'); panel(2.2, 2.6, 0.08, 0, 1.3, -1.0, '#c9ced6');
  caja(1.0, 2.4, 0.05, new THREE.MeshPhysicalMaterial({ color: '#b8c6d6', metalness: 0.6, roughness: 0.25, transparent: true, opacity: 0.55 }), -0.5, 1.3, 1.0, cab);
  caja(1.0, 2.4, 0.05, new THREE.MeshPhysicalMaterial({ color: '#b8c6d6', metalness: 0.6, roughness: 0.25, transparent: true, opacity: 0.55 }), 0.5, 1.3, 1.0, cab);
  // personas dentro
  [-0.45, 0.4].forEach((x, i) => { cil(0.2, 0.22, 1.0, mat(i ? '#e85d4a' : '#2d6cdf'), x, 0.65, -0.1, cab); esfera(0.17, mat('#d9a27e'), x, 1.35, -0.1, cab); });
  // cuñas de seguridad
  const cunas = [-1, 1].map(sx => caja(0.16, 0.35, 0.3, mat('#d64545', { emissive: '#000' }), sx * 1.05, -0.15, 0, cab));
  // contrapeso
  const cp = grupo(0, 8, -1.6);
  caja(1.1, 0.12, 0.45, '#3a414d', 0, 1.6, 0, cp);
  for (let k = 0; k < 10; k++) caja(1.0, 0.28, 0.4, mat('#6b4f3a', { roughness: 0.8 }), 0, -1.3 + k * 0.3, 0, cp);
  // polea y motor arriba
  const polea = cil(1.0, 1.0, 0.5, acero, 0, ALTO + 0.4, -0.6); polea.rotation.z = Math.PI / 2;
  for (let k = 0; k < 6; k++) caja(0.1, 0.56, 1.9, '#6b7380', 0, 0, 0, polea).rotation.y = k * Math.PI / 6;
  const motor = cil(0.6, 0.6, 1.2, mat('#2d6cdf', { metalness: 0.4 }), -1.0, ALTO + 0.4, -0.6); motor.rotation.z = Math.PI / 2;
  caja(3.6, 0.2, 3.8, mat('#5b6370'), 0, ALTO - 0.7, -0.5);
  // limitador de velocidad
  const lim = cil(0.35, 0.35, 0.12, mat('#ffb020', { metalness: 0.5 }), 1.4, ALTO + 0.1, 0.9); lim.rotation.z = Math.PI / 2;
  // amortiguadores en el foso
  const amort = [-0.6, 0.6].map(x => cil(0.22, 0.22, 0.8, mat('#d64545'), x, 0.4, 0.4));
  // cables
  const NC = 4, cables = [];
  for (let k = 0; k < NC; k++) { const l = H.linea([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], '#1c1f24'); l.userData.dz = (k - 1.5) * 0.12; cables.push(l); }
  const cablesT = cables.map(c => { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat('#2a2e35', { metalness: 0.6 })); m.userData.sinBorde = true; H.scene.add(m); c.visible = false; return m; });

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.55 }, P = { alto: 1.0 };
  const etiquetas = {
    plano: [e('Polea y motor', -3.6, ALTO + 1.6, -0.6, P), e('Cables de acero', 3.6, 11.5, 0.4, P), e('Cabina', 3.4, 4.0, 1.2, P), e('Contrapeso', -3.6, 8.0, -1.6, P), e('Rieles guía', 3.6, 7.2, 0.4, P), e('Limitador de velocidad', 4.2, ALTO + 1.6, 0.9, P)],
    cables: [e('4 a 8 cables: cada uno aguanta solo', 2.5, 0, 0.4, { alto: 0.5 })],
    contrapeso: [e('Contrapeso', -2.3, 0, -1.6, G), e('Como un sube y baja', 0, ALTO + 2.4, -0.6, G)],
    motor: [e('El motor gira la polea', -2.2, ALTO + 1.6, -0.6, G)],
    freno: [e('¡Las cuñas muerden los rieles!', 2.6, 0, 0.4, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    foso: [e('Amortiguadores', 2.2, 1.2, 0.4, G)],
    otis: [e('Elisha Otis, 1854', 2.6, 0, 0.4, G)],
    resumen: [e('Cables + contrapeso + frenos', 0, ALTO + 2.4, -0.6, G)],
  };
  const lCab = [etiquetas.cables[0], etiquetas.freno[0], etiquetas.otis[0]], lCp = etiquetas.contrapeso[0];
  const poses = {
    inicio: { pos: [12, 10, 20], obj: [0, 7.5, 0] }, intro: { pos: [12, 10, 20], obj: [0, 7.5, 0] },
    plano: { pos: [0, 8, 26], obj: [0, 7.5, -0.6], fov: 36 },
    cables: { pos: [5, 0, 7.5], obj: [0, 0, 0] },
    contrapeso: { pos: [9, 9, 9], obj: [0, 7.5, -0.8] },
    motor: { pos: [5, ALTO + 3, 6], obj: [0, ALTO, -0.6] },
    freno: { pos: [6, 0, 6.5], obj: [0, 0, 0.4] },
    foso: { pos: [5, 3.0, 6.0], obj: [0, 1.0, 0.4] },
    otis: { pos: [6.5, 0, 8], obj: [0, 0, 0.4] },
    resumen: { pos: [10, 9, 16], obj: [0, 7, 0] },
    cierre: { pos: [9, 13, 18], obj: [0, 10.5, 0] },
  };
  const pts = [new THREE.Vector3(), new THREE.Vector3()];
  function actualizar(t, s) {
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const caida = s.cue === 'freno' || s.cue === 'otis';
    // posición de la cabina
    let y = 5.5 + 4 * Math.sin(t * 0.35);
    let rotos = false, frena = 0;
    if (caida) {
      const y0 = 9.5, f = Math.max(0, pc - 0.2);
      const tf = f * (s.fin - s.ini);
      const dy = Math.min(4.5 * tf * tf, 2.2 + 0.0 * tf);
      y = y0 - (pc > 0.2 ? Math.min(dy, 2.2) : 0);
      rotos = pc > 0.2; frena = suave(0.2, 0.3, pc) && dy >= 2.2 ? 1 : 0;
    }
    if (s.cue === 'foso') y = 1.2 + suave(0.1, 0.6, pc) * -0.3;
    cab.position.y = y;
    cunas.forEach((c, i) => { c.position.x = (i ? 1 : -1) * (1.05 + frena * 0.12); c.material.emissive.set(frena ? '#ff3b3b' : '#000000'); });
    const yc = ALTO + 0.4 - 1.0 - (y + 2.6) + 8 + 1.6;   // contrapeso: lado opuesto
    cp.position.y = Math.max(1.8, Math.min(ALTO - 2.2, 2 * 5.5 + 2.6 - y));
    polea.rotation.x = -y * 1.0;
    // cables
    cables.forEach((c, k) => {
      const dz = c.userData.dz;
      const a = new THREE.Vector3(dz, y + 2.66, 0.4), b = new THREE.Vector3(dz, ALTO + 0.4, 0.4), c2 = new THREE.Vector3(dz, ALTO + 0.4, -1.6), d = new THREE.Vector3(dz, cp.position.y + 1.66, -1.6);
      const curva = new THREE.CurvePath();
      curva.add(new THREE.LineCurve3(a, b));
      const arco = []; for (let j = 0; j <= 12; j++) { const th = j / 12 * Math.PI; arco.push(new THREE.Vector3(dz, ALTO + 0.4 + Math.sin(th) * 1.0, -0.6 + Math.cos(th) * 1.0)); }
      for (let j = 0; j < 12; j++) curva.add(new THREE.LineCurve3(arco[j], arco[j + 1]));
      curva.add(new THREE.LineCurve3(c2, d));
      const m = cablesT[k]; m.geometry.dispose();
      m.geometry = new THREE.TubeGeometry(curva, 64, 0.035, 5);
      m.visible = !(rotos && k >= 0);
    });
    // si los cables se rompen, cuelga un trozo
    lCab.forEach(l => l.position.y = y + 1.4); lCp.position.y = cp.position.y;
    poses.cables.pos[1] = poses.cables.obj[1] = 0; // se ajusta abajo
    for (const n of ['cables', 'freno', 'otis']) { poses[n].obj[1] = (n === 'cables' ? y + 2.2 : 8.4); poses[n].pos[1] = poses[n].obj[1] + 1.8; }
    lim.rotation.x = t * 2 * (caida && frena ? 0 : 1);
    amort.forEach(a => a.scale.y = s.cue === 'foso' ? 1 - suave(0.4, 0.6, pc) * 0.35 : 1);
  }
  return { poses, etiquetas, actualizar };
}
