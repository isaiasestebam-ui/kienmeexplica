// Escena 3D: la caja de cambios manual (dos marchas simplificadas, embrague y collar)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.6, roughness: 0.3 });
  const PI = Math.PI, YA = 3.4, YB = 1.8;

  const X = grupo(0, 0, 0);
  // engranaje: grupo que gira sobre el eje X
  function engr(r, ancho, color, x, y) {
    const g = grupo(x, y, 0, X), m = mat(color, { metalness: 0.5, roughness: 0.35 });
    cil(r, r, ancho, m, 0, 0, 0, g, 40).rotation.z = PI / 2;
    const n = Math.round(r * 18);
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const d = caja(ancho, 0.16, 0.13, m, 0, Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), g); d.rotation.x = a; }
    cil(0.2, 0.2, ancho + 0.04, mat('#5c6672'), 0, 0, 0, g).rotation.z = PI / 2;
    return g;
  }
  const eje = (x0, x1, y, r = 0.13) => { const m = cil(r, r, x1 - x0, acero, (x0 + x1) / 2, y, 0, X); m.rotation.z = PI / 2; return m; };
  // motor (bloque), volante y embrague
  caja(1.3, 2.0, 1.8, mat('#66727f', { metalness: 0.3 }), -5.6, YA, 0, X);
  const volante = grupo(-4.75, YA, 0, X); cil(1.0, 1.0, 0.22, mat('#5c6672', { metalness: 0.6 }), 0, 0, 0, volante, 40).rotation.z = PI / 2; caja(0.24, 0.4, 0.2, mat('#f2c94c'), 0, 0.7, 0, volante);
  const disco = grupo(-4.45, YA, 0, X); cil(0.85, 0.85, 0.12, mat('#b5622a', { roughness: 0.8 }), 0, 0, 0, disco, 40).rotation.z = PI / 2; caja(0.14, 0.35, 0.2, mat('#f2c94c'), 0, 0.55, 0, disco);
  // ejes
  const ejeEnt = grupo(0, 0, 0, X); eje(-4.4, -2.4, YA);
  eje(-3.2, 3.4, YB);
  eje(-2.1, 5.2, YA);
  // engranajes: entrada A, intermedios A2, C1, C2; salida (libres) O1, O2
  const gA = engr(0.6, 0.4, '#4aa8ff', -2.7, YA), gA2 = engr(1.0, 0.4, '#8fa0b3', -2.7, YB);
  const gC1 = engr(0.5, 0.45, '#8fa0b3', 0, YB), gC2 = engr(1.0, 0.45, '#8fa0b3', 2.2, YB);
  const gO1 = engr(1.1, 0.45, '#3ecf8e', 0, YA), gO2 = engr(0.6, 0.45, '#ff8a3c', 2.2, YA);
  // collar deslizante y palanca
  const collar = grupo(1.1, YA, 0, X); cil(0.42, 0.42, 0.36, mat('#f2c94c', { metalness: 0.5 }), 0, 0, 0, collar, 32).rotation.z = PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; caja(0.5, 0.1, 0.1, mat('#c99a1a'), 0, Math.cos(a) * 0.36, Math.sin(a) * 0.36, collar).rotation.x = a; }
  const horq = caja(0.1, 1.5, 0.1, acero, 1.1, YA + 1.0, 0, X);
  const palanca = grupo(1.1, YA + 1.75, 0, X); caja(0.12, 1.5, 0.12, mat('#22262c'), 0, 0.75, 0, palanca); esfera(0.24, mat('#15171b'), 0, 1.55, 0, palanca);
  // rueda en la salida
  const rueda = grupo(5.3, YA, 0, X);
  const ll = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.3, 16, 48), mat('#2b2f36', { roughness: 0.9 })); ll.rotation.y = PI / 2; rueda.add(ll);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; caja(0.14, 0.95, 0.14, acero, 0, Math.cos(a) * 0.45, Math.sin(a) * 0.45, rueda).rotation.x = a; }
  caja(0.16, 0.3, 0.3, mat('#ff3b3b'), 0.32, 0.85, 0, rueda);
  // carcasa translúcida
  sb(caja(7.2, 3.9, 2.6, tr('#8f9aa8', 0.1), 0.1, 2.75, 0, X));
  caja(7.2, 0.2, 2.6, mat('#3a4048'), 0.1, 0.65, 0, X);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Motor', -5.6, 5.0, 0.4, G), e('Embrague', -4.4, 1.6, 1.2, G), e('Eje de entrada', -2.9, 5.0, 0.6, G), e('Eje intermedio', 1.0, 0.2, 1.4, G), e('Engranajes de salida', 1.0, 5.6, -0.6, G), e('Collar', 1.1, 2.75, 1.5, G), e('A las ruedas', 4.5, 5.3, 0.4, G)],
    problema: [e('El motor gira rápido… pero con poca fuerza', -1.2, 5.6, 0)],
    primera: [e('Primera: chico mueve a grande', 0, 5.6, 0), e('Lento, pero con fuerza', 4.2, 1.6, 1.2)],
    alta: [e('Marcha alta: grande mueve a chico', 2.2, 5.6, 0), e('Rápido, con menos fuerza', 4.0, 1.6, 1.2)],
    collar: [e('Los engranajes giran libres', 1.1, 5.7, 0), e('El collar engancha uno al eje', 1.1, 1.9, 1.6)],
    embrague: [e('Embrague: desconecta el motor', -4.0, 5.5, 0.4)],
    neutro: [e('Neutro: nada enganchado', 1.1, 5.6, 0), e('La rueda no gira', 5.0, 1.7, 1.2)],
    resumen: [e('1. Embrague', -4.5, 5.3, 0.4), e('2. Collar elige el engranaje', 1.1, 6.0, 0), e('3. Fuerza o velocidad', 4.6, 1.6, 1.2)],
  };
  const poses = {
    inicio: { pos: [6, 6, 11], obj: [0.2, 2.9, 0] },
    intro: { pos: [-4, 4.6, 11.5], obj: [0.2, 2.9, 0] },
    plano: { pos: [7, 9, 17], obj: [0, 2.9, 0], fov: 26 },
    problema: { pos: [-5.5, 4.4, 9.5], obj: [-2.6, 3.1, 0] },
    primera: { pos: [1.5, 4.2, 9.5], obj: [1.6, 3.0, 0] },
    alta: { pos: [4.5, 4.2, 9.5], obj: [2.6, 3.0, 0] },
    collar: { pos: [2.2, 5.0, 7.0], obj: [1.1, 3.3, 0] },
    embrague: { pos: [-6.5, 4.6, 7.5], obj: [-3.9, 3.3, 0] },
    neutro: { pos: [3.2, 4.4, 10.5], obj: [2.0, 3.1, 0] },
    resumen: { pos: [0.2, 4.4, 11.8], obj: [0.2, 3.2, 0] },
    cierre: { pos: [0.2, 7, 15], obj: [0.2, 5.0, 0] },
  };

  const W = 3.2, R1 = 0.6 * 0.5 / 1.1, R2 = 0.6 * 1.0 / 0.6;
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let ent = W * t, sal = 0, col = 0, emb = 0;
    const marcha = { intro: 2, primera: 1, alta: 2, resumen: 2, cierre: 2, inicio: 2 }[c] || 0;
    if (marcha === 1) { sal = R1 * ent; col = -1; }
    if (marcha === 2) { sal = R2 * ent; col = 1; }
    if (c === 'collar') { col = -suave(2.2, 3.4, dt); const t0 = s.ini + 3.4; sal = t > t0 ? R1 * W * (t - t0) : 0; }
    if (c === 'embrague') {
      emb = suave(0.6, 1.2, dt) * (1 - suave(4.2, 4.8, dt));
      const f = dt < 1 ? dt : dt < 4.4 ? 1 : 1 + (dt - 4.4); ent = W * (s.ini + f);
      const cong = W * (s.ini + 1);
      col = -1 + 2 * suave(2.0, 3.4, dt);
      sal = dt < 2.7 ? R1 * ent : R1 * cong + R2 * (ent - cong);
    }
    volante.rotation.x = W * t;
    disco.rotation.x = ent; disco.position.x = -4.45 + emb * 0.3;
    gA.rotation.x = ent; gA2.rotation.x = -0.6 * ent + 0.17;
    gC1.rotation.x = -0.6 * ent; gC2.rotation.x = -0.6 * ent;
    gO1.rotation.x = R1 * ent + 0.14; gO2.rotation.x = R2 * ent + 0.26;
    rueda.rotation.x = sal; collar.rotation.x = sal;
    const xc = 1.1 + col * 0.52;
    collar.position.x = xc; horq.position.x = xc; palanca.position.x = xc; palanca.rotation.z = col * 0.35;
    void ejeEnt; void hash;
  }
  return { poses, etiquetas, actualizar };
}
