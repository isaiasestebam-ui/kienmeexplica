// Escena 3D: el micrófono dinámico (rejilla, diafragma, bobina, imán; el sonido se vuelve corriente)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.4, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // micrófono horizontal: cabeza en +X, mango hacia -X
  const Mi = grupo(0, 1.8, 0);
  const rej = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16, 0, PI), new THREE.MeshStandardMaterial({ color: '#c4cbd4', metalness: 0.7, roughness: 0.3, wireframe: true })); rej.rotation.y = 0; rej.position.x = 1.2; sb(rej); Mi.add(rej);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.35, 3.2, 28, 1, false, 0, PI), mat('#22262c', { roughness: 0.6 })); mango.rotation.z = PI / 2; mango.position.x = -1.5; Mi.add(mango);
  // cápsula: imán fijo
  const iman = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 30, 1, false, 0, PI), mat('#3a4048', { metalness: 0.5 })); iman.rotation.z = -PI / 2; iman.position.x = 0.5; Mi.add(iman);
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.6, 20, 1, false, 0, PI), mat('#8d96a1', { metalness: 0.7 })); polo.rotation.z = -PI / 2; polo.position.x = 0.75; Mi.add(polo);
  // parte móvil: diafragma + bobina
  const D = grupo(0, 0, 0, Mi);
  const diaf = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 12, 0, PI, 0, 0.5), mat('#f2c94c', { roughness: 0.4, side: THREE.DoubleSide })); diaf.rotation.z = -PI / 2; diaf.position.x = 0.55; D.add(diaf);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.35, 20, 1, true, 0, PI), mat('#d9a521', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); bob.rotation.z = -PI / 2; bob.position.x = 0.95; D.add(bob);
  // cable y señal saliente
  const cable = cil(0.05, 0.05, 2.5, mat('#15171b'), -4.3, 0, 0, Mi); cable.rotation.z = PI / 2;
  const sale = []; for (let i = 0; i < 14; i++) sale.push(sb(esfera(0.05, basic('#ffb020', 0), 0, 0, 0, Mi)));
  const ondaE = []; for (let i = 0; i < 40; i++) ondaE.push(sb(esfera(0.04, basic('#ffb020', 0), 0, 0, 0)));
  // voz entrante (ondas de aire desde la derecha)
  const aire = []; for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) aire.push({ m: sb(esfera(0.05, basic('#9fd8ff', 0), 0, 0, 0)), x0: 2.6 + i * 0.4, y0: 0.6 + j * 0.42 });
  const boca = esfera(0.35, mat('#e07a5f'), 7.6, 1.8, 0); boca.scale.set(0.5, 0.7, 0.9);
  const campo = []; for (let i = 0; i < 3; i++) { const m = sb(new THREE.Mesh(new THREE.TorusGeometry(0.35 + i * 0.1, 0.012, 6, 30, PI), basic('#b06cf0', 0))); m.rotation.y = PI / 2; m.position.x = 0.85; Mi.add(m); campo.push(m); }
  // parlante pequeño (comparación)
  const par = grupo(-3.5, 3.6, 0); par.visible = false; const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.2, 0.4, 24, 1, true), mat('#22262c', { side: THREE.DoubleSide })); cp.rotation.z = PI / 2; par.add(cp);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Rejilla', 1.6, 3.4, 0.6, G), e('Diafragma', 0.6, 0.4, 1.0, G), e('Imán', 0.2, 3.0, 0.6, G), e('Cable', -3.6, 1.2, 0.4, G)],
    voz: [e('Tu voz son ondas de presión en el aire', 4.4, 3.8, 0.4)],
    diafragma: [e('El diafragma vibra con tu voz', 0.6, 2.6, 0.6)],
    bobina: [e('La bobina se mueve dentro del imán', 0.9, 2.6, 0.6)],
    corriente: [e('Eso genera una corriente diminuta', -2.0, 3.4, 0.4)],
    copia: [e('La corriente copia la forma de tu voz', -2.4, 4.0, 0)],
    reves: [e('Es un parlante funcionando al revés', 0.4, 3.6, 0.6)],
    resumen: [e('1. La voz mueve el diafragma', 2.6, 3.6, 0.4), e('2. La bobina corta el campo', 0.9, 0.2, 0.8), e('3. Sale una corriente', -2.6, 3.4, 0.4)],
  };
  const poses = {
    inicio: { pos: [3, 4, 7], obj: [0.5, 1.8, 0] },
    intro: { pos: [6, 3.2, 6], obj: [1.5, 1.8, 0] },
    plano: { pos: [0.5, 3.2, 9], obj: [0.2, 1.8, 0], fov: 32 },
    voz: { pos: [4.4, 3.2, 8], obj: [3.8, 1.8, 0] },
    diafragma: { pos: [1.4, 2.4, 3.6], obj: [0.7, 1.8, 0] },
    bobina: { pos: [1.4, 2.4, 3.6], obj: [0.8, 1.8, 0] },
    corriente: { pos: [-1.6, 2.8, 6.4], obj: [-1.6, 1.8, 0] },
    copia: { pos: [-1.2, 3.6, 8], obj: [-1.6, 2.4, 0] },
    reves: { pos: [0.5, 3.4, 9], obj: [0.2, 2.0, 0] },
    resumen: { pos: [0.8, 3.4, 11], obj: [0.6, 1.9, 0] },
    cierre: { pos: [0.8, 5.5, 12], obj: [0.6, 3.4, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const f = 1.6 + 0.8 * Math.sin(t * 0.7), ph = t * f * 2 * PI + Math.sin(t * 3.1) * 1.2;
    let ai = 1, A = 0.06, cam = 0, sig = 0, wv = 0;
    if (c === 'plano') { ai = 0.3; A = 0.02; }
    if (c === 'voz') { ai = 1; A = 0.03; }
    if (c === 'diafragma') { ai = 0.8; A = 0.09; }
    if (c === 'bobina') { A = 0.09; cam = 1; }
    if (c === 'corriente') { A = 0.06; sig = 1; }
    if (c === 'copia') { A = 0.06; sig = 1; wv = 1; }
    if (c === 'reves') { A = 0.06; sig = 0.5; }
    if (c === 'resumen' || c === 'intro' || c === 'cierre') { A = 0.06; sig = 0.8; wv = c === 'resumen' ? 1 : 0; }
    const amp = A * (0.6 + 0.4 * Math.sin(t * 2.3));
    D.position.x = -amp * Math.sin(ph);
    diaf.material.emissive = new THREE.Color('#f2c94c'); diaf.material.emissiveIntensity = c === 'diafragma' ? 0.4 + 0.3 * Math.abs(Math.sin(ph)) : 0;
    bob.material.emissive = new THREE.Color('#ffb020'); bob.material.emissiveIntensity = (cam || sig) ? 0.3 + 0.5 * Math.abs(Math.sin(ph)) : 0;
    campo.forEach((m, i) => m.material.opacity = cam * (0.35 + 0.3 * Math.sin(ph + i)));
    const k = 2 * PI / 1.6;
    aire.forEach(a => { const x = a.x0 - 0.16 * ai * Math.sin(ph + k * (a.x0 - 2.6)); a.m.position.set(x, a.y0, 0); a.m.material.opacity = ai * 0.75; });
    sale.forEach((p, i) => { const u = (t * 0.9 + i / 14) % 1; p.position.set(0.5 - u * 5.8, 0.12 * Math.sin(ph + u * 10), 0.05); p.material.opacity = sig * 0.95; });
    ondaE.forEach((p, i) => { const u = i / 40; p.position.set(-3.8 + u * 3.0, 3.2 + 0.32 * Math.sin(ph - u * 14) * (0.6 + 0.4 * Math.sin(t * 2.3 - u * 3)), 0); p.material.opacity = wv * 0.9; });
    par.visible = c === 'reves';
    void rej; void mango; void cable; void boca; void hash; void suave; void caja; void tr; void dt;
  }
  return { poses, etiquetas, actualizar };
}
