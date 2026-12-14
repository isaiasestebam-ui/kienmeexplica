// Escena 3D: el parlante (imán, bobina, cono, suspensión; ondas de aire)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.4, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // eje del parlante a lo largo de +X; vista en corte (media pieza)
  const P = grupo(0, 1.8, 0);
  // canasta (marco)
  const marco = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 0.75, 1.6, 40, 1, true, 0, PI), tr('#5c6672', 0.35)); marco.rotation.z = -PI / 2; marco.position.x = 0.2; sb(marco); P.add(marco);
  // imán permanente (anillo) y piezas polares
  const iman = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.6, 40, 1, false, 0, PI), mat('#3a4048', { metalness: 0.5 })); iman.rotation.z = -PI / 2; iman.position.x = -1.0; P.add(iman);
  const ns = null;
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.0, 24, 1, false, 0, PI), mat('#8d96a1', { metalness: 0.7 })); polo.rotation.z = -PI / 2; polo.position.x = -0.8; P.add(polo);
  // parte móvil: bobina + cono + tapa
  const M = grupo(0, 0, 0, P);
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.55, 24, 1, true, 0, PI), mat('#d9a521', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); bob.rotation.z = -PI / 2; bob.position.x = -0.55; M.add(bob);
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 0.42, 1.1, 40, 1, true, 0, PI), mat('#22262c', { roughness: 0.8, side: THREE.DoubleSide })); cono.rotation.z = -PI / 2; cono.position.x = 0.3; M.add(cono);
  const tapa = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 12, 0, PI, 0, PI / 2), mat('#15171b', { side: THREE.DoubleSide })); tapa.rotation.z = -PI / 2; tapa.position.x = -0.25; M.add(tapa);
  const susp = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.09, 8, 40, PI), mat('#3a4048')); susp.rotation.y = PI / 2; susp.position.x = 0.86; P.add(susp);
  // cables
  const cab = []; for (let i = 0; i < 2; i++) cab.push(cil(0.03, 0.03, 1.6, mat(i ? '#d6262b' : '#15171b'), -1.8, -0.9 - i * 0.15, 0.1, P)); cab.forEach(c => c.rotation.z = PI / 2);
  const senal = []; for (let i = 0; i < 12; i++) senal.push(sb(esfera(0.05, basic('#ffb020', 0), 0, 0, 0, P)));
  // líneas de campo magnético
  const campo = []; for (let i = 0; i < 4; i++) { const m = sb(new THREE.Mesh(new THREE.TorusGeometry(0.55 + i * 0.12, 0.015, 6, 30, PI), basic('#b06cf0', 0))); m.rotation.y = PI / 2; m.position.x = -0.75; P.add(m); campo.push(m); }
  // aire: partículas en filas delante del cono
  const aire = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) aire.push({ m: sb(esfera(0.05, basic('#9fd8ff', 0), 0, 0, 0)), x0: 1.4 + i * 0.42, y0: 0.6 + j * 0.42 });
  // oreja (destino)
  const oreja = esfera(0.45, mat('#f2c94c'), 7.8, 1.8, 0); oreja.scale.set(0.4, 1, 0.8);
  // onda dibujada (señal eléctrica)
  const onda = []; for (let i = 0; i < 40; i++) onda.push(sb(esfera(0.04, basic('#ffb020', 0), 0, 0, 0)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Imán', -1.1, 3.4, 0.6, G), e('Bobina', -0.6, 0.6, 1.0, G), e('Cono', 0.9, 3.9, 0.6, G), e('Suspensión', 1.2, 0.0, 0.8, G), e('Cables', -2.4, 0.4, 0.4, G)],
    senal: [e('La música llega como corriente que va y viene', -1.2, 2.7, 0.4)],
    bobina: [e('La bobina se vuelve un imán', -0.6, 2.75, 0.6)],
    empuje: [e('El imán la empuja y la jala', -0.6, 2.75, 0.6)],
    cono: [e('El cono empuja el aire', 1.0, 3.15, 0.6)],
    ondas: [e('Ondas de presión: eso es el sonido', 3.8, 3.6, 0.4)],
    graves: [e('Graves: el cono se mueve despacio y mucho', 1.2, 3.5, 0.4)],
    resumen: [e('1. Corriente en la bobina', -0.8, 3.6, 0.6), e('2. El imán la mueve', -0.6, 0.2, 0.8), e('3. El cono empuja el aire', 3.4, 3.6, 0.4)],
  };
  const poses = {
    inicio: { pos: [3, 4, 7], obj: [1.0, 1.8, 0] },
    intro: { pos: [-3.5, 3.2, 6.5], obj: [0.5, 1.8, 0] },
    plano: { pos: [1, 3.4, 9.5], obj: [0.5, 1.8, 0], fov: 30 },
    senal: { pos: [-1.6, 2.6, 5.4], obj: [-1.2, 1.4, 0] },
    bobina: { pos: [-0.4, 2.4, 3.8], obj: [-0.6, 1.8, 0] },
    empuje: { pos: [-0.4, 2.4, 3.8], obj: [-0.6, 1.8, 0] },
    cono: { pos: [1.2, 2.6, 5.2], obj: [0.4, 1.8, 0] },
    ondas: { pos: [3.6, 3.4, 9], obj: [3.4, 1.8, 0] },
    graves: { pos: [1.2, 2.6, 6.4], obj: [0.6, 1.8, 0] },
    resumen: { pos: [2.6, 3.4, 10], obj: [2.2, 1.8, 0] },
    cierre: { pos: [2.6, 5.5, 11], obj: [2.2, 3.4, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let f = 2.0, A = 0.12, on = 1, cam = 0, sig = 0, ai = 0;
    if (c === 'senal') { sig = 1; A = 0.06; }
    if (c === 'bobina') { cam = 1; sig = 0.6; A = 0.02; f = 0.8; }
    if (c === 'empuje') { cam = 1; A = 0.16; f = 1.2; }
    if (c === 'cono') { A = 0.14; f = 2.0; ai = 0.6; }
    if (c === 'ondas' || c === 'resumen' || c === 'intro' || c === 'cierre') { A = 0.12; f = 2.4; ai = 1; }
    if (c === 'graves') { A = 0.3; f = 0.9; ai = 0.8; }
    if (c === 'plano') { A = 0.03; f = 1.5; }
    const ph = t * f * 2 * PI, d = A * Math.sin(ph) * on;
    M.position.x = d;
    bob.material.emissive = new THREE.Color('#ffb020'); bob.material.emissiveIntensity = cam * (0.4 + 0.5 * Math.abs(Math.sin(ph)));
    campo.forEach((m, i) => { m.material.opacity = cam * (0.35 + 0.3 * Math.sin(ph + i)); m.scale.setScalar(1 + 0.05 * Math.sin(ph)); });
    senal.forEach((p, i) => { const u = (t * 0.8 + i / 12) % 1; p.position.set(-2.6 + u * 2.0, -0.9 + 0.12 * Math.sin(ph - u * 8), 0.1); p.material.opacity = sig * 0.95; });
    onda.forEach((p, i) => { const u = i / 40; p.position.set(-3.6 + u * 2.4, 0.5 + 0.3 * Math.sin(ph - u * 12), 0); p.material.opacity = sig * 0.9; });
    // aire: compresiones viajan a la derecha (longitudinal)
    const k = 2 * PI / (2.2 / Math.max(0.6, f / 2));
    aire.forEach(a => { const x = a.x0 + 0.18 * ai * Math.sin(ph - k * (a.x0 - 1.4)); a.m.position.set(x, a.y0, 0); a.m.material.opacity = ai * 0.75; });
    void ns; void susp; void cab; void oreja; void hash;
  }
  return { poses, etiquetas, actualizar };
}
