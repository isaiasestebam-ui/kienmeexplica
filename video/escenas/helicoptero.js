// Escena 3D: el helicóptero (rotor principal, paso colectivo y cíclico, rotor de cola)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.3, depthWrite: false });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.6, roughness: 0.3 });
  const PI = Math.PI;

  // suelo de referencia
  caja(16, 0.04, 10, mat('#2f3a33', { roughness: 0.95 }), 0, 0.02, 0);
  const marca = []; for (let i = 0; i < 10; i++) marca.push(sb(caja(0.9, 0.02, 0.2, mat('#e9edf2'), 0, 0.05, 2.6)));
  cil(1.9, 1.9, 0.03, mat('#e9edf2', { roughness: 0.9 }), 0, 0.05, 0, undefined, 48); cil(1.7, 1.7, 0.035, mat('#2f3a33', { roughness: 0.95 }), 0, 0.055, 0, undefined, 48);

  const Hg = grupo(0, 0, 0);
  // fuselaje, cabina, cola y patines
  const cab = esfera(1, mat('#f2c94c', { roughness: 0.45 }), 0.2, 2.2, 0, Hg); cab.scale.set(2.1, 1.25, 1.2);
  const vid = sb(esfera(1, tr('#7cc4ff', 0.55), 1.15, 2.35, 0, Hg)); vid.scale.set(1.25, 1.0, 1.05);
  const botal = cil(0.3, 0.14, 4.6, mat('#f2c94c', { roughness: 0.45 }), -3.7, 2.45, 0, Hg); botal.rotation.z = PI / 2;
  const aleta = caja(0.9, 1.5, 0.1, mat('#d6262b'), -5.75, 3.0, 0, Hg); aleta.rotation.z = 0.35;
  caja(0.5, 0.08, 1.3, mat('#d6262b'), -5.0, 2.5, 0, Hg);
  [-0.8, 0.8].forEach(z => { const p = cil(0.07, 0.07, 3.6, acero, 0.2, 0.5, z, Hg); p.rotation.z = PI / 2; caja(0.07, 0.75, 0.07, acero, -0.7, 0.9, z, Hg); caja(0.07, 0.75, 0.07, acero, 1.1, 0.9, z, Hg); });
  // mástil, plato oscilante y rotor principal
  cil(0.1, 0.1, 1.3, acero, 0, 3.9, 0, Hg);
  cil(0.5, 0.6, 0.5, mat('#5c6672', { metalness: 0.5 }), 0, 3.5, 0, Hg);
  const platoF = grupo(0, 3.95, 0, Hg); cil(0.46, 0.46, 0.07, mat('#2b5fd9', { metalness: 0.4 }), 0, 0, 0, platoF, 32);
  const rotor = grupo(0, 4.55, 0, Hg);
  cil(0.24, 0.24, 0.24, mat('#22262c'), 0, 0, 0, rotor);
  const platoG = grupo(0, -0.5, 0, rotor); cil(0.4, 0.4, 0.07, mat('#ff8a3c', { metalness: 0.4 }), 0, 0, 0, platoG, 32);
  const NP = 4, palas = [];
  for (let i = 0; i < NP; i++) {
    const brazo = grupo(0, 0, 0, rotor); brazo.rotation.y = i / NP * PI * 2;
    const piv = grupo(0, 0, 0, brazo);
    caja(4.4, 0.06, 0.42, mat('#e9edf2', { roughness: 0.4 }), 2.6, 0, 0, piv); caja(0.5, 0.065, 0.43, mat('#d6262b'), 4.55, 0, 0, piv);
    cil(0.06, 0.06, 0.5, acero, 0.25, 0, 0, piv).rotation.z = PI / 2;
    const var_ = cil(0.025, 0.025, 0.5, acero, 0.42, -0.25, 0.2, brazo);
    const fle = sb(caja(0.09, 1, 0.09, basic('#3ecf8e', 0), 3.2, 0.5, 0, brazo)); const pun = sb(cil(0.001, 0.2, 0.35, basic('#3ecf8e', 0), 3.2, 1, 0, brazo));
    palas.push({ brazo, piv, var_, fle, pun, a0: i / NP * PI * 2 });
  }
  // rotor de cola
  const cola = grupo(-5.85, 3.25, 0.22, Hg);
  for (let i = 0; i < 2; i++) { const b = caja(0.16, 1.7, 0.04, mat('#e9edf2'), 0, 0, 0, cola); b.rotation.z = i * PI / 2; }
  const cz = cil(0.1, 0.1, 0.16, mat('#22262c'), 0, 0, 0, cola); cz.rotation.x = PI / 2;
  const fCola = sb(caja(0.09, 0.09, 1.2, basic('#59e0ff', 0), -5.85, 3.25, 1.1, Hg)); const pCola = sb(cil(0.001, 0.2, 0.35, basic('#59e0ff', 0), -5.85, 3.25, 1.85, Hg)); pCola.rotation.x = PI / 2;
  // aire hacia abajo
  const aire = []; for (let i = 0; i < 70; i++) aire.push(sb(caja(0.04, 0.5, 0.04, basic('#9fd8ff', 0), 0, 0, 0, Hg)));
  // giro del par motor (flecha curva sobre el fuselaje)
  const par = []; for (let i = 0; i < 12; i++) par.push(sb(esfera(0.1, basic('#ff5a5a', 0), 0, 0, 0, Hg)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Rotor principal', 2.6, 5.6, 0, G), e('Plato oscilante', -1.9, 4.6, 0.8, G), e('Cabina', 2.2, 1.1, 1.4, G), e('Rotor de cola', -5.6, 4.9, 0.4, G), e('Patines', -0.8, 0.2, 1.6, G)],
    palas: [e('Cada pala es un ala que gira', 0.4, 6.1, 0), e('Empuja el aire hacia abajo', 2.4, 1.0, 1.6)],
    colectivo: [e('Colectivo: todas las palas se inclinan a la vez', 0, 7.4, 0), e('Más ángulo = más empuje: sube', 2.0, 1.6, 1.8)],
    ciclico: [e('Cíclico: cada pala cambia según por dónde pasa', 0.5, 6.6, 0), e('El rotor se inclina y el helicóptero avanza', 1.0, 0.5, 2.6)],
    cola: [e('Sin rotor de cola, giraría como un trompo', -1.0, 6.2, 0), e('Empuja de lado y lo frena', -5.2, 1.3, 1.6)],
    dato: [e('Sin motor: el aire hace girar las palas', 0, 7.2, 0)],
    resumen: [e('1. Las palas sostienen', 1.6, 6.0, 0), e('2. Su ángulo sube o inclina', -1.6, 6.7, 0), e('3. La cola evita el giro', -5.0, 1.4, 1.6)],
  };
  const poses = {
    inicio: { pos: [7, 5.5, 10], obj: [-0.8, 3.0, 0] },
    intro: { pos: [5, 3.6, 11], obj: [-0.8, 3.2, 0] },
    plano: { pos: [8, 9, 17], obj: [-1.0, 2.8, 0], fov: 26 },
    palas: { pos: [4, 5.2, 10.5], obj: [0.2, 3.4, 0] },
    colectivo: { pos: [3.4, 5.2, 9], obj: [0.2, 4.6, 0] },
    ciclico: { pos: [1.5, 4.6, 12.5], obj: [1.0, 3.6, 0] },
    cola: { pos: [-6, 6.5, 11.5], obj: [-2.4, 3.2, 0] },
    dato: { pos: [5.5, 4.2, 11], obj: [0, 4.0, 0] },
    resumen: { pos: [0, 4.6, 12.5], obj: [-0.8, 3.4, 0] },
    cierre: { pos: [0, 7.5, 15], obj: [-0.8, 5.2, 0] },
  };

  const WR = 7.5;
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let col = 0.12, cic = 0, alt = 0.15, incl = 0, guin = 0, flecha = 0, viento = 0.55, colaOn = 1, vr = WR, avz = 0, parOp = 0, baja = 0;
    if (c === 'intro') { alt = 0.2 + 1.2 * suave(0.5, 3.5, dt); col = 0.24; }
    if (c === 'plano') { alt = 0; viento = 0.25; }
    if (c === 'palas') { flecha = suave(1, 2, dt); viento = 0.9; alt = 0.6; col = 0.2; }
    if (c === 'colectivo') { const k = suave(1.5, 3.2, dt); col = 0.08 + 0.3 * k; alt = 0.3 + 2.0 * suave(2.2, 6, dt); flecha = 0.4 + 0.6 * k; viento = 0.4 + 0.5 * k; }
    if (c === 'ciclico') { const k = suave(1.2, 2.6, dt); cic = 0.2 * k; incl = -0.16 * suave(1.8, 3.4, dt); alt = 1.3; avz = suave(2.4, 5, dt); col = 0.2; viento = 0.7; }
    if (c === 'cola') { const sin = 1 - suave(3.6, 4.6, dt); colaOn = 1 - sin; alt = 1.2; col = 0.2; const f = dt < 3.6 ? dt : 3.6 + (1 - Math.exp(-(dt - 3.6) * 1.6)) / 1.6; guin = -1.5 * f + 0.0; parOp = sin; }
    if (c === 'dato') { alt = 2.4 - 1.5 * suave(0.5, 6, dt); col = 0.03; vr = 6; viento = 0; baja = 1; }
    if (c === 'resumen') { alt = 1.2; cic = 0.12; incl = -0.08; avz = 0.5; col = 0.2; viento = 0.6; }
    if (c === 'cierre') { alt = 1.6; col = 0.2; }
    Hg.position.y = alt + 0.04 * Math.sin(t * 2.1); Hg.rotation.z = incl; Hg.rotation.y = guin;
    marca.forEach((m, i) => { m.position.x = 8 - ((avz * t * 2.2 + i * 1.6) % 16); });
    const ang = vr * t; rotor.rotation.y = ang;
    platoF.position.y = 3.95 + (col - 0.12) * 0.5; platoF.rotation.z = -cic * 0.9; platoG.position.y = -0.5 + (col - 0.12) * 0.5;
    palas.forEach(p => {
      const az = ang + p.a0, paso = col + cic * Math.sin(az);
      p.piv.rotation.x = paso;
      p.var_.position.y = -0.25 + (col - 0.12) * 0.25;
      const fz = flecha * (0.4 + paso * 3.2);
      p.fle.scale.y = fz; p.fle.position.y = fz / 2; p.pun.position.y = fz + 0.15; p.fle.material.opacity = flecha * 0.9; p.pun.material.opacity = flecha * 0.9;
    });
    cola.rotation.z = t * 16 * colaOn + (1 - colaOn) * 0.6;
    fCola.material.opacity = (c === 'cola' ? colaOn : 0) * 0.9; pCola.material.opacity = fCola.material.opacity;
    aire.forEach((m, i) => {
      const f = (t * 0.9 + hash(i)) % 1, a = hash(i + 2) * 6.28, r = 0.8 + hash(i + 5) * 3.8;
      const dir = baja ? -1 : 1;
      m.position.set(Math.cos(a) * r, 4.3 - dir * f * 3.2 - (baja ? 3.0 : 0), Math.sin(a) * r);
      m.material.opacity = (baja ? 0.6 : viento) * Math.sin(PI * f) * 0.7;
    });
    par.forEach((m, i) => { const a = -i * 0.22 - t * 2.5; m.position.set(Math.cos(a) * 2.6, 2.3, Math.sin(a) * 2.6); m.scale.setScalar(0.5 + i * 0.07); m.material.opacity = parOp * 0.85; });
  }
  return { poses, etiquetas, actualizar };
}
