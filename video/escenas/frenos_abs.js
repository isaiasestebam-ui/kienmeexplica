// Escena 3D: los frenos ABS (rueda con disco, sensor de velocidad y unidad hidráulica)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });
  const PI = Math.PI, YR = 1.5;

  // pista: franjas que se mueven
  const franjas = []; for (let i = 0; i < 14; i++) franjas.push(sb(caja(1.4, 0.02, 0.18, mat('#e9edf2', { roughness: 0.9 }), 0, 0.02, -1.6)));
  const marcas = sb(caja(9, 0.02, 0.5, basic('#050608', 0), -4.5, 0.03, 0));
  const cono = grupo(0, 0, 0); cil(0.05, 0.4, 1.0, mat('#ff6a1a'), 0, 0.5, 0, cono); caja(0.9, 0.08, 0.9, mat('#ff6a1a'), 0, 0.04, 0, cono); cil(0.19, 0.27, 0.22, mat('#ffffff'), 0, 0.55, 0, cono);

  const T = grupo(0, 0, 0);                 // todo el conjunto (se desplaza al esquivar)
  const dir = grupo(0, YR, 0, T);           // gira al doblar
  const rueda = grupo(0, 0, 0, dir);        // gira al rodar
  const llanta = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.35, 20, 64), mat('#2b2f36', { roughness: 0.9 })); rueda.add(llanta);
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; const b = caja(0.12, 0.05, 0.7, mat('#0c0d10'), Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0, rueda); b.rotation.z = a + PI / 2; }
  const aroR = cil(0.82, 0.82, 0.45, mat('#aab3bd', { metalness: 0.8, roughness: 0.3 }), 0, 0, -0.1, rueda, 48); aroR.rotation.x = PI / 2;
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const r = caja(0.75, 0.16, 0.12, acero, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.16, rueda); r.rotation.z = a; }
  // disco (gira con la rueda) con agujeros para notar el giro
  const disco = cil(1.0, 1.0, 0.09, mat('#b9c1cb', { metalness: 0.4, roughness: 0.35 }), 0, 0, 0.6, rueda, 64); disco.rotation.x = PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const h = cil(0.06, 0.06, 0.1, mat('#22262c'), Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0.6, rueda); h.rotation.x = PI / 2; }
  // anillo dentado
  for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; const d = caja(0.05, 0.14, 0.14, mat('#f0cf55', { metalness: 0.4 }), Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.75, rueda); d.rotation.z = a + PI / 2; }
  const anillo = cil(0.4, 0.4, 0.1, mat('#8a6f1f', { metalness: 0.5 }), 0, 0, 0.75, rueda); anillo.rotation.x = PI / 2;
  // partes fijas: mordaza, pastillas, sensor
  const fijo = grupo(0, 0, 0, dir);
  const mord = caja(0.75, 0.6, 0.62, mat('#d6262b', { metalness: 0.3, roughness: 0.4 }), 0.55, 0.72, 0.6, fijo); mord.rotation.z = -0.65;
  const pastA = caja(0.6, 0.34, 0.07, mat('#3a3027'), 0.5, 0.66, 0.6, fijo); pastA.rotation.z = -0.65;
  const pastB = caja(0.6, 0.34, 0.07, mat('#3a3027'), 0.5, 0.66, 0.6, fijo); pastB.rotation.z = -0.65;
  const sensor = cil(0.07, 0.07, 0.34, mat('#111317'), -0.76, 0, 0.75, fijo); sensor.rotation.z = PI / 2;
  const pulso = sb(esfera(0.1, basic('#59e0ff', 0), -0.57, 0, 0.78, fijo));
  // unidad ABS, pedal y tuberías
  const UX = 3.6, UY = 3.2, UZ = 0.6;
  caja(1.3, 0.9, 0.9, acero, UX, UY, UZ, T);
  const ecu = caja(1.3, 0.5, 0.9, mat('#1e4fbf'), UX, UY + 0.7, UZ, T);
  const valv = [0, 1].map(i => cil(0.14, 0.14, 0.4, mat('#f2c94c', { metalness: 0.6 }), UX - 0.3 + i * 0.6, UY - 0.1, UZ + 0.5, T));
  valv.forEach(v => v.rotation.x = PI / 2);
  const cilM = cil(0.22, 0.22, 1.3, acero, 6.3, UY, UZ, T); cilM.rotation.z = PI / 2;
  cil(0.3, 0.3, 0.45, mat('#f1efe2'), 6.1, UY + 0.45, UZ, T);
  const pedal = grupo(7.6, UY + 1.3, UZ, T); caja(0.12, 2.0, 0.2, mat('#3a4048', { metalness: 0.6 }), 0, -1.0, 0, pedal); caja(0.18, 0.5, 0.6, mat('#22262c'), 0.1, -2.0, 0, pedal);
  const vast = caja(0.9, 0.08, 0.08, acero, 7.2, UY, UZ, T);
  const tubo = pts => { const cu = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))); T.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 50, 0.055, 8), mat('#5c6672', { metalness: 0.7 }))); return cu; };
  const c1 = tubo([[5.65, UY, UZ], [4.9, UY, UZ], [4.25, UY, UZ]]);
  const c2 = tubo([[UX - 0.65, UY - 0.2, UZ], [2.2, UY - 0.3, UZ + 0.2], [1.5, 2.9, UZ + 0.3], [0.95, 2.5, 0.9], [0.75, 2.25, 0.85]]);
  const cable = tubo([[-0.93, YR, 0.75], [-1.3, 2.4, 0.9], [-0.4, 3.9, 0.9], [2.2, 4.3, 0.7], [UX - 0.4, UY + 0.95, UZ]]);
  const fluido = []; for (let i = 0; i < 14; i++) fluido.push(sb(esfera(0.085, basic('#ffd23f', 0), 0, 0, 0, T)));
  const dato = []; for (let i = 0; i < 6; i++) dato.push(sb(esfera(0.075, basic('#59e0ff', 0), 0, 0, 0, T)));
  const humo = []; for (let i = 0; i < 40; i++) humo.push(sb(esfera(0.2, basic('#cfd4da', 0), 0, 0, 0)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Disco', 2.0, 1.0, 1.6, G), e('Mordaza y pastillas', 0.9, 3.9, 1.4, G), e('Anillo dentado', 0.2, 0.2, 2.4, G), e('Sensor', -1.2, 4.5, 1.0, G), e('Unidad ABS', 3.6, 5.0, 0.8, G), e('Pedal', 7.4, 5.3, 0.8, G)],
    freno: [e('El líquido empuja las pastillas', 2.6, 4.75, 0.8), e('Aprietan el disco', 0.2, 3.55, 1.4)],
    bloqueo: [e('Sin ABS: la rueda se traba y patina', -0.6, 3.55, 1)],
    sensor: [e('Cada diente es un pulso', -0.3, 2.35, 1.0), e('Así mide la velocidad de la rueda', 0.1, 0.85, 1.2)],
    modulador: [e('Suelta y aprieta ~15 veces por segundo', 1.9, 4.75, 0.8)],
    direccion: [e('La rueda sigue girando: puedes esquivar', 1.5, 4.5, 1.5)],
    dato: [e('¿Vibra el pedal? Es normal: no lo sueltes', 5.4, 4.75, 0.8)],
    resumen: [e('1. Mide cada rueda', 0.0, 3.45, 1.4), e('2. Suelta antes de trabarse', 3.4, 5.1, 0.8), e('3. Frenas y aún diriges', 1.0, 0.3, 1.8)],
  };
  const poses = {
    inicio: { pos: [5, 3.6, 9], obj: [1.2, 2.2, 0.4] },
    intro: { pos: [-2.5, 2.6, 8.5], obj: [0.6, 1.9, 0.3] },
    plano: { pos: [9, 8, 17], obj: [2.8, 2.5, 0.4], fov: 26 },
    freno: { pos: [3.4, 3.4, 8.6], obj: [2.4, 2.6, 0.5] },
    bloqueo: { pos: [-3.5, 2.4, 7.5], obj: [-0.6, 1.5, 0.3] },
    sensor: { pos: [-1.4, 2.0, 3.9], obj: [-0.2, 1.55, 0.6] },
    modulador: { pos: [2.6, 3.8, 8.8], obj: [1.9, 2.8, 0.5] },
    direccion: { pos: [-4.5, 7, 10], obj: [2.2, 1.0, 1.2] },
    dato: { pos: [6.2, 4.0, 8.0], obj: [5.6, 3.2, 0.5] },
    resumen: { pos: [2.6, 3.4, 10.5], obj: [2.4, 2.7, 0.4] },
    cierre: { pos: [2.6, 5.8, 13.5], obj: [2.4, 4.4, 0.4] },
  };

  const V = 3.0;   // rad/s de la rueda en marcha normal
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let ang = V * t, via = V * 1.5 * t, pres = 0, pat = 0, des = 0, giro = 0, conoX = 40, lee = 0;
    if (c === 'freno') { const u = Math.min(1, Math.max(0, (dt - 1) / 4)), I = dt < 1 ? 0 : dt < 5 ? (dt - 1) * (dt - 1) / 8 : 2 + (dt - 5); ang = V * (dt - 0.7 * I); via = 1.5 * ang; pres = suave(0.8, 1.6, dt); void u; }
    if (c === 'bloqueo') { ang = V * Math.min(dt, 1.2); via = V * 1.5 * dt * 0.9; pres = suave(0.6, 1.2, dt); pat = suave(1.2, 1.6, dt); }
    if (c === 'sensor') { ang = 1.2 * dt; via = 1.8 * dt; lee = 1; }
    if (c === 'modulador') { const p = Math.sin(dt * 11) > 0 ? 1 : 0; pres = 0.35 + 0.65 * p; ang = 2.0 * dt - 0.09 * Math.cos(dt * 11); via = 3.4 * dt; lee = 1; }
    if (c === 'direccion') { const p = Math.sin(dt * 11) > 0 ? 1 : 0; pres = 0.35 + 0.65 * p; ang = 2.0 * dt; via = 3.4 * dt; des = 2.6 * suave(1.0, 2.8, dt); giro = -0.38 * (suave(0.8, 1.6, dt) - suave(2.2, 3.2, dt)); conoX = 13 - 3.4 * dt; lee = 1; }
    if (c === 'dato') { const p = Math.sin(dt * 11) > 0 ? 1 : 0; pres = 0.35 + 0.65 * p; ang = 2.0 * dt; via = 3.4 * dt; lee = 1; }
    if (c === 'resumen') { const p = Math.sin(dt * 11) > 0 ? 1 : 0; pres = 0.35 + 0.65 * p; ang = 2.0 * dt; via = 3.4 * dt; lee = 1; }
    if (c === 'intro') { pres = suave(1.5, 2.2, dt); pat = suave(2.2, 2.8, dt); ang = V * Math.min(dt, 2.3); }
    rueda.rotation.z = -ang;
    T.position.z = des; dir.rotation.y = giro;
    franjas.forEach((f, i) => { f.position.x = 14 - ((via + i * 2) % 28); });
    cono.position.set(conoX, 0, 0.2); cono.visible = conoX > -14 && conoX < 14;
    const hol = 0.11 - pres * 0.06;
    pastA.position.z = 0.6 + hol + 0.035; pastB.position.z = 0.6 - hol - 0.035;
    const pis = c === 'modulador' || c === 'direccion' || c === 'dato' || c === 'resumen' ? 1 : (c === 'freno' || c === 'bloqueo' || c === 'intro' ? suave(0, 1, pres) : 0);
    pedal.rotation.z = -pis * 0.3 - (c === 'dato' ? 0.03 * Math.sin(dt * 22) : 0);
    vast.position.x = 7.2 - pis * 0.25;
    const act = pres > 0.5 && pis > 0.5;
    fluido.forEach((p, i) => { const f = (t * 0.9 + i / 14) % 1; if (f < 0.25) p.position.copy(c1.getPointAt(f / 0.25)); else p.position.copy(c2.getPointAt((f - 0.25) / 0.75)); p.material.opacity = pis > 0.5 ? (act ? 0.95 : 0.3) : 0; });
    valv.forEach((v, i) => { v.material.emissive = new THREE.Color('#ffb020'); v.material.emissiveIntensity = lee && pres < 0.5 ? 1.2 : 0; v.position.z = UZ + 0.5 + (lee && pres < 0.5 ? 0.08 : 0); void i; });
    ecu.material.emissive = new THREE.Color('#3b82ff'); ecu.material.emissiveIntensity = lee ? 0.5 + 0.3 * Math.sin(t * 8) : 0.05;
    const diente = (ang * 30 / (2 * PI)) % 1;
    pulso.material.opacity = lee && diente < 0.5 ? 0.95 : 0;
    dato.forEach((p, i) => { const f = (t * 0.8 + i / 6) % 1; p.position.copy(cable.getPointAt(f)); p.material.opacity = lee ? 0.9 : 0; });
    marcas.material.opacity = pat * 0.55; marcas.scale.x = 0.05 + pat * Math.min(1, dt / 5);
    marcas.position.x = -marcas.scale.x * 4.5;
    humo.forEach((p, i) => { const f = (t * 0.7 + hash(i)) % 1; p.position.set(-0.3 - f * 3.2, 0.15 + f * 1.3 * hash(i + 3), (hash(i + 6) - 0.5) * 0.9); p.scale.setScalar(0.6 + f * 2.4); p.material.opacity = pat * (1 - f) * 0.5; });
  }
  return { poses, etiquetas, actualizar };
}
