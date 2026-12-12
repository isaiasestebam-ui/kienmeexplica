// Escena 3D: el cohete (tanques, cámara de combustión, tobera, acción y reacción, etapas)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // plataforma y torre
  const suelo = caja(16, 0.2, 10, mat('#5c6672', { roughness: 0.9 }), 0, -0.1, 0);
  const torre = grupo(-2.4, 0, 0); for (let i = 0; i < 8; i++) caja(0.9, 0.08, 0.9, mat('#d6262b'), 0, 0.6 + i * 1.2, 0, torre); [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(p => caja(0.08, 9.6, 0.08, mat('#d6262b'), p[0], 4.8, p[1], torre));
  // estrellas (se ven al subir)
  const estr = []; for (let i = 0; i < 60; i++) estr.push(sb(esfera(0.05, basic('#ffffff', 0), (hash(i) - 0.5) * 30, 6 + hash(i + 1) * 20, -8 - hash(i + 2) * 4)));

  const R = grupo(0, 0, 0);
  // etapa 1 (abajo) con tanques visibles en corte, etapa 2 y cápsula
  const E1 = grupo(0, 0, 0, R), E2 = grupo(0, 0, 0, R);
  sb(cil(0.9, 0.9, 5.2, tr('#e9edf2', 0.3), 0, 3.3, 0, E1, 32));
  const tqC = cil(0.75, 0.75, 2.2, mat('#4aa8ff', { roughness: 0.4 }), 0, 4.6, 0, E1, 24);
  const tqO = cil(0.75, 0.75, 1.8, mat('#7cc4ff', { roughness: 0.4 }), 0, 2.4, 0, E1, 24);
  const camara = cil(0.42, 0.42, 0.6, mat('#5c6672', { metalness: 0.6 }), 0, 1.05, 0, E1);
  const tob = cil(0.32, 0.75, 1.0, mat('#3a4048', { metalness: 0.7, roughness: 0.3 }), 0, 0.3, 0, E1, 24);
  [0, 1, 2, 3].forEach(i => { const a = i * PI / 2; caja(0.06, 0.9, 0.6, mat('#22262c'), Math.cos(a) * 0.95, 1.1, Math.sin(a) * 0.95, E1).rotation.y = -a; });
  const tub1 = cil(0.06, 0.06, 1.6, mat('#ff8a3c'), 0.35, 1.9, 0.3, E1), tub2 = cil(0.06, 0.06, 0.9, mat('#3ecf8e'), -0.35, 1.5, 0.3, E1);
  caja(1.9, 0.12, 0.12, mat('#22262c'), 0, 6.0, 0, E1);
  cil(0.8, 0.8, 2.4, mat('#e9edf2', { roughness: 0.5 }), 0, 7.2, 0, E2, 32);
  const tob2 = cil(0.25, 0.45, 0.6, mat('#3a4048', { metalness: 0.7 }), 0, 5.8, 0, E2, 24);
  cil(0.25, 0.8, 1.4, mat('#d6262b', { roughness: 0.5 }), 0, 9.1, 0, E2, 32);
  cil(0.02, 0.25, 0.6, mat('#d6262b'), 0, 10.1, 0, E2);
  // fuego y humo
  const llama = sb(cil(0.6, 0.15, 2.4, basic('#ffb020', 0), 0, -1.0, 0, E1, 16)); const nucleo = sb(cil(0.38, 0.05, 1.6, basic('#fff2b0', 0), 0, -0.6, 0, E1, 16));
  const llama2 = sb(cil(0.38, 0.08, 1.6, basic('#7cc4ff', 0), 0, 4.8, 0, E2, 16));
  const comb = sb(esfera(0.36, basic('#ffcf40', 0), 0, 1.05, 0, E1));
  const humo = []; for (let i = 0; i < 70; i++) humo.push(sb(esfera(0.4, basic('#d5d9de', 0), 0, 0, 0)));
  const gas = []; for (let i = 0; i < 24; i++) gas.push(sb(esfera(0.08, basic('#ff8a3c', 0), 0, 0, 0, E1)));
  // flechas acción (gases abajo) y reacción (cohete arriba)
  const fl = (col) => { const g = grupo(0, 0, 0); const t = sb(caja(0.2, 1, 0.2, basic(col, 0), 0, 0.5, 0, g)); const p = sb(cil(0.001, 0.4, 0.6, basic(col, 0), 0, 1.3, 0, g)); return { g, t, p }; };
  const fA = fl('#ff5a5a'), fR = fl('#3ecf8e'); fA.g.rotation.z = PI;
  // globo (comparación)
  const globo = grupo(4.5, 3.5, 0); const gb = esfera(0.7, mat('#ff5a8a', { roughness: 0.4 }), 0, 0, 0, globo); gb.scale.set(0.8, 1.1, 0.8); cil(0.08, 0.15, 0.3, mat('#ff5a8a'), 0, -0.85, 0, globo);
  const aireG = []; for (let i = 0; i < 12; i++) aireG.push(sb(esfera(0.07, basic('#e9f6ff', 0), 0, 0, 0)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Combustible', 1.8, 4.9, 0.6, G), e('Oxígeno', 1.8, 2.6, 0.6, G), e('Cámara de combustión', -2.2, 1.4, 1.2, G), e('Tobera', 1.6, 0.2, 0.8, G), e('Segunda etapa', -1.8, 7.4, 0.6, G), e('Cápsula', 1.6, 9.4, 0.4, G)],
    tanques: [e('Lleva su propio oxígeno: en el espacio no hay aire', 0, 5.3, 1.2)],
    combustion: [e('Se mezclan y arden a más de 3000 °C', 0, 2.4, 1.2)],
    tobera: [e('La tobera acelera los gases', 0, 1.2, 1.4)],
    reaccion: [e('Gases hacia abajo…', 2.2, -0.1, 1.4), e('…cohete hacia arriba', 2.2, 8.4, 1)],
    globo: [e('Como un globo que se suelta', 4.5, 5.2, 0.6)],
    etapas: [e('Se suelta la etapa vacía', 1.6, 2.6, 1), e('Menos peso que cargar', 1.6, 8.6, 1)],
    resumen: [e('1. Combustible + oxígeno', 2.2, 3.8, 0.6), e('2. Gases a gran velocidad', 2.2, -0.1, 1.4), e('3. Empuje hacia arriba', 2.2, 9.4, 0.6)],
  };
  const poses = {
    inicio: { pos: [6, 5, 12], obj: [0, 4.4, 0] },
    intro: { pos: [-6, 3, 13], obj: [0, 5, 0] },
    plano: { pos: [6, 7, 18], obj: [0, 4.6, 0], fov: 26 },
    tanques: { pos: [4, 4.6, 8.5], obj: [0, 3.6, 0] },
    combustion: { pos: [3.2, 1.8, 6.4], obj: [0, 1.0, 0] },
    tobera: { pos: [3.2, 0.6, 6.4], obj: [0, 0.4, 0] },
    reaccion: { pos: [7, 4.2, 17], obj: [0, 3.8, 0] },
    globo: { pos: [8, 4, 10], obj: [3.0, 3.8, 0] },
    etapas: { pos: [6, 4, 15], obj: [0, 4.6, 0] },
    resumen: { pos: [7, 4.6, 18], obj: [0, 4.4, 0] },
    cierre: { pos: [6, 7, 16], obj: [0, 6.4, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let on = 0, alt = 0, sep = 0, on2 = 0, fl_ = 0, cam = 0, gl = 0, tq = 0;
    if (c === 'intro') { on = suave(0.8, 1.4, dt); alt = Math.max(0, dt - 2) ** 2 * 0.35; }
    if (c === 'tanques') tq = 1;
    if (c === 'combustion') { cam = suave(0.6, 1.4, dt); on = cam; tq = 1; }
    if (c === 'tobera') { on = 1; cam = 1; }
    if (c === 'reaccion') { on = 1; fl_ = suave(0.8, 1.8, dt); alt = Math.max(0, dt - 2.5) ** 2 * 0.1; }
    if (c === 'globo') gl = 1;
    if (c === 'etapas') { sep = suave(1.2, 1.8, dt); on = 1 - sep; on2 = suave(2.0, 2.4, dt); }
    if (c === 'resumen') { on = 1; fl_ = suave(2.5, 3.5, dt); tq = 1 - suave(0, 1, dt); }
    if (c === 'cierre') { on = 1; alt = 0.4 * dt; }
    R.position.y = alt; R.rotation.z = c === 'cierre' ? -0.05 : 0;
    // separación de etapas: E1 cae y se aparta
    const ts = c === 'etapas' ? Math.min(3.2, Math.max(0, dt - 1.2)) : 0;
    E1.position.set(-0.6 * ts * ts * 0.3, -sep * (0.4 * ts * ts + 0.2), 0); E1.rotation.z = sep * 0.25 * ts;
    E2.position.y = sep * 0.5 * ts;
    const fx = on * (0.85 + 0.15 * Math.sin(t * 30));
    llama.material.opacity = fx * 0.85; nucleo.material.opacity = fx * 0.95; llama.scale.y = 0.8 + 0.4 * fx + 0.1 * Math.sin(t * 23);
    llama2.material.opacity = on2 * (0.8 + 0.15 * Math.sin(t * 27));
    comb.material.opacity = cam * (0.5 + 0.4 * Math.sin(t * 20));
    camara.material.emissive = new THREE.Color('#ff6a1a'); camara.material.emissiveIntensity = cam * 0.9; tob.material.emissive = new THREE.Color('#ff6a1a'); tob.material.emissiveIntensity = on * 0.4;
    tqC.material.emissive = new THREE.Color('#4aa8ff'); tqC.material.emissiveIntensity = tq * 0.25 * (1 + Math.sin(t * 3)); tqO.material.emissive = new THREE.Color('#7cc4ff'); tqO.material.emissiveIntensity = tq * 0.25 * (1 + Math.sin(t * 3 + 1.5));
    tub1.material.emissive = new THREE.Color('#ff8a3c'); tub1.material.emissiveIntensity = cam * 0.8; tub2.material.emissive = new THREE.Color('#3ecf8e'); tub2.material.emissiveIntensity = cam * 0.8;
    gas.forEach((g, i) => { const f = (t * 2.2 + hash(i)) % 1; g.position.set((hash(i + 1) - 0.5) * (0.3 + f * 0.8), 1.0 - f * 2.6, (hash(i + 2) - 0.5) * (0.3 + f * 0.8)); g.material.opacity = (c === 'tobera' ? 0.95 : 0) * (1 - f * 0.6); g.scale.setScalar(0.6 + f * 1.4); });
    humo.forEach((h, i) => { const f = (t * 0.35 + hash(i)) % 1, a = hash(i + 3) * 6.28; h.position.set(Math.cos(a) * f * 5, 0.3 + f * 1.2 + hash(i + 5) * 0.6, Math.sin(a) * f * 3); h.scale.setScalar(0.6 + f * 2.6); h.material.opacity = (on && alt < 6 && c !== 'tobera' && c !== 'combustion' ? 0.45 : 0) * (1 - f); });
    const L = 2.6;
    fA.g.position.set(0.8, -1.0 + alt, 1.0); fR.g.position.set(0.9, 6.2 + alt, 1.0);
    [fA, fR].forEach(f => { f.t.scale.y = L * fl_; f.t.position.y = (L * fl_) / 2; f.p.position.y = L * fl_ + 0.25; f.t.material.opacity = fl_ * 0.9; f.p.material.opacity = fl_ * 0.9; });
    globo.visible = gl > 0;
    if (gl) { const tg = Math.max(0, dt - 1.2); globo.position.set(4.5 + Math.sin(tg * 5) * 0.15 * Math.min(1, tg), 3.5 + tg * 1.1, 0); gb.scale.set(0.8 * (1 - 0.25 * Math.min(1, tg / 4)), 1.1 * (1 - 0.25 * Math.min(1, tg / 4)), 0.8); aireG.forEach((a, i) => { const f = (t * 2 + hash(i)) % 1; a.position.set(globo.position.x + (hash(i + 1) - 0.5) * 0.3, globo.position.y - 0.9 - f * 1.5, (hash(i + 2) - 0.5) * 0.3); a.material.opacity = tg > 0 ? 0.8 * (1 - f) : 0; }); }
    else aireG.forEach(a => a.material.opacity = 0);
    const cielo = Math.min(1, alt / 12);
    estr.forEach(x => x.material.opacity = cielo * 0.9);
    suelo.visible = alt < 30; torre.visible = alt < 30;
  }
  return { poses, etiquetas, actualizar };
}
