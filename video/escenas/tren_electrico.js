// Escena 3D: el tren eléctrico y el frenado regenerativo
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  caja(80, 0.1, 22, mat('#8a8070', { roughness: 1 }), 0, -0.06, 0);
  // vías
  [0, -3.4].forEach(z => {
    [-0.72, 0.72].forEach(dz => caja(80, 0.12, 0.1, mat('#9aa3ae', { metalness: 0.8, emissive: '#000' }), 0, 0.12, z + dz));
    for (let x = -40; x < 40; x += 0.9) caja(0.25, 0.08, 2.0, mat('#5b4a3a'), x, 0.04, z);
  });
  const rieles = [];
  H.scene.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 80 && o.geometry.parameters.height === 0.12) rieles.push(o); });
  // postes y catenaria
  const YC = 5.4;
  for (let x = -36; x <= 36; x += 8) { cil(0.12, 0.14, 6.2, mat('#6b7380', { metalness: 0.5 }), x, 3.1, 1.8); caja(0.12, 0.12, 6.0, mat('#6b7380'), x, 5.9, -1.0); }
  const cat = [0, -3.4].map(z => cil(0.04, 0.04, 80, mat('#c47a3a', { metalness: 0.8, emissive: '#000' }), 0, YC, z));
  cat.forEach(c => c.rotation.z = Math.PI / 2);
  // subestación
  const sub = grupo(-6, 0, 7);
  caja(4, 2.4, 3, mat('#d9dee5'), 0, 1.2, 0, sub); caja(1.2, 1.6, 1.2, mat('#5b6370', { emissive: '#000' }), 2.8, 0.8, 0, sub);
  for (let k = 0; k < 3; k++) cil(0.12, 0.12, 0.8, mat('#c9ced6'), 2.4 + k * 0.4, 1.9, 0, sub);
  // trenes
  function tren(color, z) {
    const g = grupo(0, 0, z);
    const motores = [];
    [-5.2, 0, 5.2].forEach((x, i) => {
      caja(5, 2.4, 2.6, mat(i === 1 ? '#f2f2f2' : '#f2f2f2', { roughness: 0.4, metalness: 0.2 }), x, 1.85, 0, g);
      caja(5.02, 0.4, 2.62, mat(color, { roughness: 0.4 }), x, 1.2, 0, g);
      for (let k = 0; k < 4; k++) caja(0.8, 0.7, 2.64, mat('#2a3340', { roughness: 0.1 }), x - 1.6 + k * 1.05, 2.3, 0, g);
      [-1.6, 1.6].forEach(dx => { const m = cil(0.25, 0.25, 1.6, mat('#3a414d', { metalness: 0.6, emissive: '#000' }), x + dx, 0.45, 0, g); m.rotation.x = Math.PI / 2; motores.push(m); });
    });
    // pantógrafo
    const pan = grupo(0, 3.05, 0, g);
    const brazo = (a, b) => { const v = new THREE.Vector3().subVectors(b, a); const m = cil(0.04, 0.04, v.length(), mat('#3a414d'), 0, 0, 0, pan); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
    brazo(new THREE.Vector3(-0.8, 0, 0), new THREE.Vector3(0.3, 1.2, 0)); brazo(new THREE.Vector3(0.3, 1.2, 0), new THREE.Vector3(-0.2, 2.3, 0));
    caja(0.3, 0.06, 1.6, mat('#3a414d'), -0.2, 2.32, 0, pan);
    return { g, motores };
  }
  const T1 = tren('#d64545', 0), T2 = tren('#2d6cdf', -3.4);
  // energía: partículas
  const NP = 50, ener = [];
  for (let i = 0; i < NP; i++) { const p = esfera(0.1, new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0 })); p.userData = { sinBorde: true, f: i / NP }; ener.push(p); }
  const ret = [];
  for (let i = 0; i < 20; i++) { const p = esfera(0.08, new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true, opacity: 0 })); p.userData = { sinBorde: true, f: i / 20 }; ret.push(p); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 1.0 };
  const lT1 = e('', 0, 0, 0), etiquetas = {
    plano: [e('Subestación', -6, 3.4, 7, { alto: 1.0 }), e('Catenaria', 10, 6.4, 0, { alto: 1.0 }), e('Pantógrafo', 0, 6.8, 0, { alto: 1.0 }), e('Motores', 5.2, -0.4, 1.6, { alto: 1.0 }), e('Rieles', -12, 0.8, 1.2, { alto: 1.0 })],
    subestacion: [e('Transforma la electricidad de la red', -6, 3.6, 7, G)],
    catenaria: [e('El pantógrafo toca la catenaria', 0, 7.0, 0, G)],
    motor: [e('Más energía = más fuerza', 0, 4.4, 2.2, G)],
    frenado: [e('Al frenar: motor → generador', 0, 7.0, 0, { alto: 1.0, fondo: 'rgba(63,169,245,0.95)', color: '#fff' })],
    devuelve: [e('La energía vuelve a la línea…', 0, 7.0, 0, G), e('…y la usa otro tren', 6, 7.0, -3.4, { alto: 1.0, fondo: 'rgba(63,209,139,0.95)' })],
    lima: [e('Metro de Lima: catenaria', 0, 7.2, 0, G)],
    resumen: [e('Catenaria → motores → frenado que devuelve', 0, 7.4, 0, G)],
  };
  const poses = {
    inicio: { pos: [14, 9, 18], obj: [0, 2.6, 0] }, intro: { pos: [14, 9, 18], obj: [0, 2.6, 0] },
    plano: { pos: [0, 5, 28], obj: [0, 3, 0], fov: 36 },
    subestacion: { pos: [4, 6, 18], obj: [-4, 2.4, 5] },
    catenaria: { pos: [6, 7.5, 9], obj: [0, 5, 0] },
    motor: { pos: [7, 3.4, 11], obj: [0, 1.6, 0] },
    frenado: { pos: [12, 8, 16], obj: [0, 3, -1] },
    devuelve: { pos: [10, 10, 18], obj: [2, 3, -1.7] },
    lima: { pos: [14, 9, 18], obj: [0, 3, 0] },
    resumen: { pos: [14, 9, 19], obj: [0, 3, -1] },
    cierre: { pos: [14, 12, 20], obj: [0, 5, -1] },
  };
  let ultT = -1, x1 = -4, v1 = 0, x2 = 14, v2 = 0;
  function actualizar(t, s) {
    const dt = (ultT < 0 || t < ultT || t - ultT > 0.5) ? 0 : t - ultT; ultT = t;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    // velocidades objetivo
    let vt1 = 1.6, vt2 = 0;
    if (s.cue === 'frenado') vt1 = 1.6 * (1 - suave(0.1, 0.9, pc));
    if (s.cue === 'devuelve') { vt1 = 0.6 * (1 - suave(0, 0.8, pc)); vt2 = 2.2 * suave(0.2, 1, pc); }
    if (['lima', 'resumen', 'cierre'].includes(s.cue)) { vt1 = 1.6; vt2 = 1.6; }
    if (dt === 0) { v1 = vt1; v2 = vt2; }
    v1 += (vt1 - v1) * Math.min(1, dt * 2); v2 += (vt2 - v2) * Math.min(1, dt * 2);
    x1 += v1 * dt; x2 -= v2 * dt;
    if (x1 > 14) x1 = -14; if (x2 < -14) x2 = 14;
    T1.g.position.x = x1; T2.g.position.x = x2;
    const frenando = s.cue === 'frenado' || s.cue === 'devuelve';
    T1.motores.forEach(m => { m.rotation.y += v1 * dt * 2; m.material.emissive.set(frenando ? '#3fa9f5' : '#ffb020').multiplyScalar(Math.max(en('motor'), en('frenado'), en('devuelve')) * 0.8); });
    T2.motores.forEach(m => m.material.emissive.set('#ffb020').multiplyScalar(en('devuelve') * 0.8));
    // flujo de energía: subestación → catenaria → tren (o al revés al frenar)
    const vE = Math.max(en('subestacion'), en('catenaria'), en('intro') * 0.6, en('motor'), en('frenado'), en('devuelve'), en('resumen'), en('lima') * 0.6);
    const A = new THREE.Vector3(-3.2, 2.2, 7), B = new THREE.Vector3(-3.2, YC, 0), C = new THREE.Vector3(x1 - 0.2, YC, 0), D = new THREE.Vector3(x1, 1.2, 0);
    const E2 = new THREE.Vector3(x2 - 0.2, YC, -3.4), F2 = new THREE.Vector3(x2, 1.2, -3.4);
    ener.forEach(p => {
      let f = (p.userData.f + t * 0.35) % 1;
      if (frenando) {
        // del tren 1 a la catenaria y luego al tren 2
        const q = [D, C, new THREE.Vector3(x1 - 0.2, YC, -3.4), E2, F2];
        const seg = Math.min(3, Math.floor(f * 4)), u = f * 4 - seg; p.position.copy(q[seg]).lerp(q[seg + 1], u);
        p.material.color.set('#3fd18b'); p.material.opacity = vE * (s.cue === 'frenado' && seg >= 2 ? 0.2 : 1);
      } else {
        const q = [A, B, C, D]; const seg = Math.min(2, Math.floor(f * 3)), u = f * 3 - seg; p.position.copy(q[seg]).lerp(q[seg + 1], u);
        p.material.color.set('#ffd23f'); p.material.opacity = vE;
      }
    });
    ret.forEach(p => { const f = (p.userData.f + t * 0.3) % 1; p.position.set(x1 + (-3.2 - x1) * f, 0.25, 0.72); p.material.opacity = Math.max(en('catenaria'), en('plano') * 0.5) * 0.9; });
    cat.forEach(c => c.material.emissive.set('#ffd23f').multiplyScalar(en('catenaria') * 0.6));
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
