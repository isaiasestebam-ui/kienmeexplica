// Escena 3D: el auto eléctrico (batería, inversor, motor, freno regenerativo, carga)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  caja(30, 0.1, 8, mat('#5c6672', { roughness: 0.95 }), 0, -0.05, 0);
  const rayas = []; for (let i = 0; i < 10; i++) rayas.push(sb(caja(1.2, 0.02, 0.18, mat('#e9edf2'), 0, 0.02, 2.4)));
  const C = grupo(0, 0, 0);
  // carrocería translúcida
  sb(caja(5.6, 1.0, 2.4, tr('#4aa8ff', 0.18), 0, 1.0, 0, C));
  sb(caja(3.0, 0.8, 2.2, tr('#4aa8ff', 0.15), -0.3, 1.9, 0, C));
  // ruedas
  const ruedas = [[1.9, 1.2], [1.9, -1.2], [-1.9, 1.2], [-1.9, -1.2]].map(([x, z]) => { const g = grupo(x, 0.5, z, C); const l = cil(0.5, 0.5, 0.3, mat('#22262c', { roughness: 0.9 }), 0, 0, 0, g, 28); l.rotation.x = PI / 2; const ra = caja(0.7, 0.08, 0.32, mat('#c4cbd4'), 0, 0, 0, g); void ra; return g; });
  // batería en el piso (celdas)
  const celdas = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) celdas.push(caja(0.42, 0.22, 0.5, mat('#3ecf8e', { roughness: 0.5 }), -1.5 + i * 0.43, 0.55, -0.55 + j * 0.55, C));
  // inversor y motor (atrás)
  const inv = caja(0.6, 0.35, 0.7, mat('#f2c94c'), -1.2, 1.0, 0, C);
  const motor = grupo(-1.9, 0.5, 0, C); const est = cil(0.38, 0.38, 0.8, mat('#8d96a1', { metalness: 0.6 }), 0, 0, 0, motor, 24); est.rotation.x = PI / 2;
  const rotor = grupo(0, 0, 0, motor); for (let i = 0; i < 4; i++) { const b = caja(0.08, 0.5, 0.82, mat('#d6262b'), 0, 0, 0, rotor); b.rotation.x = 0; b.rotation.z = i * PI / 4; }
  const eje = cil(0.06, 0.06, 2.6, mat('#c4cbd4', { metalness: 0.7 }), -1.9, 0.5, 0, C); eje.rotation.x = PI / 2;
  // cargador
  const carg = grupo(-4.2, 0, -2.2); caja(0.5, 1.6, 0.4, mat('#e9edf2'), 0, 0.8, 0, carg); caja(0.3, 0.2, 0.05, mat('#3ecf8e', { emissive: '#3ecf8e', emissiveIntensity: 0.6 }), 0, 1.3, 0.22, carg);
  const pts = [new THREE.Vector3(-4.0, 1.0, -2.0), new THREE.Vector3(-3.5, 0.3, -1.4), new THREE.Vector3(-2.9, 1.0, -1.1)];
  const curva = new THREE.CatmullRomCurve3(pts); const cablec = new THREE.Mesh(new THREE.TubeGeometry(curva, 20, 0.04, 8), mat('#22262c'));
  // flujo de energía
  const flujo = []; for (let i = 0; i < 14; i++) flujo.push(sb(esfera(0.07, basic('#59e0ff', 0), 0, 0, 0, C)));
  const flujoC = []; for (let i = 0; i < 10; i++) flujoC.push(sb(esfera(0.07, basic('#3ecf8e', 0), 0, 0, 0)));
  // campo magnético (anillos)
  const campo = []; for (let i = 0; i < 3; i++) { const m = sb(new THREE.Mesh(new THREE.TorusGeometry(0.5 + i * 0.12, 0.02, 6, 32), basic('#b06cf0', 0))); m.rotation.y = PI / 2; motor.add(m); campo.push(m); }
  // motor a gasolina para comparar (piezas)
  const gasol = grupo(5.5, 0, 0); const piezas = []; for (let i = 0; i < 40; i++) piezas.push(caja(0.12 + hash(i) * 0.2, 0.12 + hash(i + 1) * 0.2, 0.12 + hash(i + 2) * 0.2, mat(['#8d96a1', '#5c6672', '#c4cbd4'][i % 3], { metalness: 0.6 }), (hash(i + 3) - 0.5) * 1.6, 0.6 + hash(i + 4) * 1.2, (hash(i + 5) - 0.5) * 1.2, gasol));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Batería', 0.2, 0.1, 1.9, G), e('Inversor', -1.2, 2.2, 0.6, G), e('Motor eléctrico', -3.1, 1.6, 0.4, G), e('Cargador', -4.2, 2.3, -2.2, G)],
    bateria: [e('Miles de celdas como las de tu celular', 0.4, 1.9, 1.4)],
    inversor: [e('Convierte la corriente para el motor', -1.0, 2.8, 0.6)],
    motor: [e('Imanes que se empujan: gira', -1.7, 1.8, 0.6)],
    piezas: [e('Eléctrico: unas 20 piezas móviles', -0.4, 2.6, 0.6), e('A gasolina: cientos', 5.5, 2.6, 0.4)],
    regenera: [e('Al frenar, el motor carga la batería', 0, 2.8, 0.8)],
    carga: [e('Se recarga enchufado', -3.6, 2.6, -1.6)],
    resumen: [e('1. La batería guarda energía', 0.2, 0.1, 1.9), e('2. El inversor la prepara', -1.2, 2.6, 0.6), e('3. El motor la vuelve giro', -2.6, 1.8, 1.4)],
  };
  const poses = {
    inicio: { pos: [6, 4.5, 9], obj: [0, 1.0, 0] },
    intro: { pos: [-6, 3.2, 8], obj: [0, 1.0, 0] },
    plano: { pos: [4, 7, 12], obj: [-0.6, 0.8, 0], fov: 26 },
    bateria: { pos: [2.2, 3.6, 5.2], obj: [0, 0.6, 0] },
    inversor: { pos: [0.4, 2.8, 4.6], obj: [-1.3, 0.9, 0] },
    motor: { pos: [-0.2, 2.6, 4.4], obj: [-1.7, 0.7, 0] },
    piezas: { pos: [1.8, 4.2, 13], obj: [1.8, 1.2, 0] },
    regenera: { pos: [3, 3.4, 7.4], obj: [-0.4, 0.8, 0] },
    carga: { pos: [-1.2, 3.2, 5], obj: [-3.0, 0.9, -1.2] },
    resumen: { pos: [3.2, 3.6, 8], obj: [-0.6, 0.9, 0] },
    cierre: { pos: [3.2, 6, 10], obj: [-0.6, 2.8, 0] },
  };

  const B = new THREE.Vector3(0, 0.7, 0), I = new THREE.Vector3(-1.2, 1.0, 0), M = new THREE.Vector3(-1.9, 0.5, 0);
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let v = 3, fl = 1, dir = 1, carga = 0, nivel = 0.7, mag = 0, comp = 0;
    if (c === 'plano') { v = 0.5; fl = 0.4; }
    if (c === 'bateria') { v = 0.5; fl = 0.3; nivel = 0.7; }
    if (c === 'inversor') { v = 2; fl = 1; }
    if (c === 'motor') { v = 2; mag = 1; }
    if (c === 'piezas') { v = 0.4; comp = suave(0.5, 1.5, dt); fl = 0; }
    if (c === 'regenera') { v = 3 * (1 - suave(0.5, 5, dt)); dir = -1; fl = v > 0.2 ? 1 : 0; nivel = 0.6 + 0.12 * suave(0.5, 5, dt); }
    if (c === 'carga') { v = 0; fl = 0; carga = 1; nivel = 0.2 + 0.7 * suave(0.5, 7, dt); }
    if (c === 'resumen') { v = 2.5; mag = 0.6; }
    C.position.x = c === 'carga' ? 0 : 0;
    ruedas.forEach(r => r.rotation.z = -v * t);
    rotor.rotation.x = -v * t * 3; eje.rotation.y = 0;
    rayas.forEach((r, i) => { r.position.x = 15 - ((v * t * 1.2 + i * 3) % 30); });
    celdas.forEach((m, i) => { const lit = (i / celdas.length) < nivel; m.material.emissive = new THREE.Color('#3ecf8e'); m.material.emissiveIntensity = lit ? 0.35 + (carga ? 0.25 * Math.sin(t * 6 - i * 0.3) : 0) : 0; m.material.color.set(lit ? '#3ecf8e' : '#2b4a3a'); });
    inv.material.emissive = new THREE.Color('#f2c94c'); inv.material.emissiveIntensity = fl * (c === 'inversor' ? 0.8 + 0.3 * Math.sin(t * 25) : 0.2);
    flujo.forEach((p, i) => { let f = (t * 1.4 + i / 14) % 1; if (dir < 0) f = 1 - f; p.position.copy(f < 0.5 ? B.clone().lerp(I, f * 2) : I.clone().lerp(M, (f - 0.5) * 2)); p.material.opacity = fl * 0.9; p.material.color.set(dir < 0 ? '#3ecf8e' : '#59e0ff'); });
    flujoC.forEach((p, i) => { const f = (t * 1.2 + i / 10) % 1; p.position.copy(curva.getPointAt(f)); p.material.opacity = carga * 0.9; });
    cablec.visible = carga > 0; if (!cablec.parent) H.scene.add(cablec);
    campo.forEach((m, i) => { const k = (t * 1.5 + i / 3) % 1; m.scale.setScalar(0.7 + k * 0.8); m.material.opacity = mag * (1 - k) * 0.8; });
    gasol.visible = comp > 0; piezas.forEach((p, i) => { p.rotation.set(t * hash(i), t * hash(i + 1), 0); p.position.y = 0.6 + hash(i + 4) * 1.2 + 0.05 * Math.sin(t * 2 + i); });
  }
  return { poses, etiquetas, actualizar };
}
