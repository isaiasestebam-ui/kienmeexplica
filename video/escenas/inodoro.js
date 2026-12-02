// Escena 3D: el inodoro (sifón y sello de agua), vista en corte
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const porc = new THREE.MeshPhysicalMaterial({ color: '#f4f6f8', transparent: true, opacity: 0.32, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const aguaM = new THREE.MeshPhysicalMaterial({ color: '#3fa9f5', transparent: true, opacity: 0.75, roughness: 0.1, depthWrite: false });
  caja(8, 0.1, 6, mat('#d9d4cb', { roughness: 0.9 }), 0, -0.05, 0);
  // taza (torno)
  const R = y => 0.35 + (1.2 - 0.35) * Math.pow((y - 1.0) / 1.4, 0.7);
  const perfil = []; for (let k = 0; k <= 20; k++) { const y = 1.0 + k * 1.4 / 20; perfil.push(new THREE.Vector2(R(y), y)); }
  const taza = new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), porc); H.scene.add(taza);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.08, 10, 48), mat('#f4f6f8', { roughness: 0.3 })); borde.rotation.x = Math.PI / 2; borde.position.y = 2.42; H.scene.add(borde);
  cil(0.55, 0.75, 1.0, porc, -0.5, 0.5, 0);   // pedestal
  // tanque
  caja(0.9, 1.9, 2.0, porc, -1.95, 3.75, 0);
  caja(1.0, 0.12, 2.1, mat('#f4f6f8', { roughness: 0.3 }), -1.95, 4.76, 0);
  const aguaT = caja(0.82, 1, 1.92, aguaM, -1.95, 0, 0);
  const tapon = cil(0.22, 0.22, 0.06, mat('#d64545'), -1.95, 2.86, 0.4);
  const palanca = caja(0.08, 0.08, 0.6, mat('#9aa3ae', { metalness: 0.7 }), -1.45, 4.5, 0.9);
  const valvula = cil(0.06, 0.06, 1.6, mat('#9aa3ae', { metalness: 0.5, emissive: '#000' }), -1.95, 3.6, -0.6);
  const flot = esfera(0.22, mat('#ffb020'), -1.95, 4.2, -0.1);
  const brazo = H.linea([new THREE.Vector3(), new THREE.Vector3()], '#9aa3ae');
  // sifón
  const ruta = [[0.0, 1.02, 0], [-0.35, 0.82, 0], [-0.72, 1.15, 0], [-0.86, 1.72, 0], [-1.05, 1.86, 0], [-1.25, 1.6, 0], [-1.2, 0.7, 0], [-1.05, -0.2, 0], [-1.05, -1.2, 0]].map(p => new THREE.Vector3(...p));
  const curva = new THREE.CatmullRomCurve3(ruta);
  const sifon = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, 0.2, 12), new THREE.MeshPhysicalMaterial({ color: '#e9eef3', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  H.scene.add(sifon);
  const aguaS = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, 0.17, 12), aguaM); H.scene.add(aguaS);
  const nIdx = aguaS.geometry.index.count;
  const sello = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ruta.slice(0, 4)), 40, 0.17, 12), aguaM); H.scene.add(sello);
  // agua en la taza
  const aguaB = new THREE.Mesh(new THREE.BufferGeometry(), aguaM); aguaB.userData.sinBorde = true; H.scene.add(aguaB);
  // partículas: chorro, burbujas, gases
  const chorro = [], burbujas = [], gases = [];
  for (let i = 0; i < 50; i++) { const p = esfera(0.05, new THREE.MeshBasicMaterial({ color: '#7cc8ff', transparent: true, opacity: 0 })); p.userData.sinBorde = true; chorro.push(p); }
  for (let i = 0; i < 16; i++) { const p = esfera(0.07, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); p.userData.sinBorde = true; burbujas.push(p); }
  for (let i = 0; i < 20; i++) { const p = esfera(0.08, new THREE.MeshBasicMaterial({ color: '#8bc34a', transparent: true, opacity: 0 })); p.userData.sinBorde = true; gases.push(p); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.36 };
  const etiquetas = {
    plano: [e('Tanque', -1.95, 5.2, 0, G), e('Flotador', -0.9, 4.2, 0.2, G), e('Taza', 1.4, 2.8, 0.6, G), e('Sifón', -1.6, 1.4, 0.6, G), e('Desagüe', -0.2, -0.4, 0.8, G)],
    tanque: [e('El tanque se vacía de golpe', -1.6, 5.2, 0.4, G)],
    sifon: [e('El sifón se llena y jala el agua', -0.6, 2.3, 1.0, { alto: 0.36, fondo: 'rgba(63,169,245,0.95)', color: '#fff' })],
    gorgoteo: [e('Entra aire: ¡glu, glu!', -0.6, 2.3, 1.0, G)],
    trampa: [e('Sello de agua: bloquea los olores', -0.2, 0.3, 1.0, { alto: 0.36, fondo: 'rgba(63,209,139,0.95)' })],
    flotador: [e('El flotador sube y cierra la válvula', -1.6, 5.2, 0.4, G)],
    ahorro: [e('Hoy: 4 a 6 litros por descarga', 0, 3.4, 1.0, G)],
    resumen: [e('Tanque → sifón → sello de agua', 0, 3.4, 1.0, G)],
  };
  const poses = {
    inicio: { pos: [2.8, 3.2, 6.5], obj: [-0.6, 2.0, 0] }, intro: { pos: [2.8, 3.2, 6.5], obj: [-0.6, 2.0, 0] },
    plano: { pos: [0, 2.5, 9.5], obj: [-0.6, 2.0, 0], fov: 34 },
    tanque: { pos: [1.2, 4.6, 5.0], obj: [-1.3, 3.2, 0] },
    sifon: { pos: [0.4, 1.8, 5.2], obj: [-0.6, 1.2, 0] },
    gorgoteo: { pos: [0.4, 1.8, 5.2], obj: [-0.6, 1.2, 0] },
    trampa: { pos: [0.6, 1.2, 4.6], obj: [-0.6, 0.9, 0] },
    flotador: { pos: [0.6, 4.8, 4.4], obj: [-1.7, 3.8, 0] },
    ahorro: { pos: [2.8, 3.2, 6.5], obj: [-0.6, 2.2, 0] },
    resumen: { pos: [2.8, 3.2, 6.8], obj: [-0.6, 2.0, 0] },
    cierre: { pos: [3, 5.4, 8], obj: [-0.6, 3.6, 0] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pTan = s.prog('tanque', t), pSif = s.prog('sifon', t), pGor = s.prog('gorgoteo', t), pTra = s.prog('trampa', t), pFlo = s.prog('flotador', t);
    const ciclo = !['plano', 'intro'].includes(s.cue) || false;
    // nivel del tanque
    const descarga = suave(0.05, 0.5, pTan);
    const llenado = s.linea.some(x => x.cue === 'flotador') ? suave(0.1, 0.8, pFlo) : suave(0.2, 0.9, pTra);
    const nivT = 1.75 * (1 - descarga * 0.92) + 1.6 * descarga * llenado;
    aguaT.scale.y = Math.max(0.02, nivT); aguaT.position.y = 2.88 + nivT / 2;
    tapon.rotation.x = s.cue === 'tanque' ? -0.9 * (1 - suave(0.7, 1, pTan)) : 0;
    palanca.rotation.x = s.cue === 'tanque' ? 0.5 * (1 - suave(0.3, 0.5, pTan)) : 0;
    flot.position.y = 2.95 + nivT * 0.95; const bp = brazo.geometry.attributes.position; bp.setXYZ(0, -1.95, 4.4, -0.6); bp.setXYZ(1, flot.position.x, flot.position.y, flot.position.z); bp.needsUpdate = true;
    valvula.material.emissive.set(s.cue === 'flotador' && pFlo > 0.75 ? '#3fd18b' : '#000');
    // nivel de la taza
    let nivB = 1.72;
    nivB += 0.5 * suave(0.1, 0.5, pTan) * (1 - pSif);
    nivB -= 0.65 * suave(0.05, 0.7, pSif);
    nivB = Math.max(1.05, nivB);
    if (pGor > 0) nivB = 1.1;
    if (pTra > 0) nivB = 1.1 + 0.62 * suave(0.1, 0.6, pTra);
    if (['intro', 'plano'].includes(s.cue) && pTan === 0) nivB = 1.72;
    const r = R(nivB);
    aguaB.geometry.dispose(); aguaB.geometry = new THREE.CylinderGeometry(r * 0.97, 0.33, nivB - 1.0, 40); aguaB.position.y = 1.0 + (nivB - 1.0) / 2;
    // sifón lleno
    const lleno = Math.max(0, Math.min(1, suave(0, 0.35, pSif) - suave(0.0, 0.6, pGor)));
    aguaS.geometry.setDrawRange(0, Math.floor(nIdx * lleno / 3) * 3); aguaS.visible = lleno > 0.01;
    sello.visible = true;
    // chorro del tanque a la taza
    const vc = s.cue === 'tanque' ? suave(0.05, 0.2, pTan) * (1 - suave(0.6, 0.9, pTan)) : 0;
    chorro.forEach((p, i) => { const f = (t * 1.2 + hash(i)) % 1, a = hash(i + 4) * 6.28; p.position.set(Math.cos(a) * 1.0 * f - 1.3 * (1 - f), 2.9 - f * 0.6 + (1 - f) * 0.0, Math.sin(a) * 1.0 * f); p.material.opacity = vc; });
    const vb = en('gorgoteo');
    burbujas.forEach((p, i) => { const f = (t * 0.7 + hash(i)) % 1; curva.getPointAt(0.25 + f * 0.35, p.position); p.position.x += Math.sin(t * 9 + i) * 0.05; p.material.opacity = vb * (1 - f); });
    const vg = en('trampa');
    gases.forEach((p, i) => { const f = (t * 0.5 + hash(i)) % 1; curva.getPointAt(1 - f * 0.45, p.position); p.position.x += Math.sin(t * 3 + i) * 0.06; p.material.opacity = vg * 0.8 * (f < 0.92 ? 1 : 0); });
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
