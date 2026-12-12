// Escena 3D: por qué flota un barco (casco, agua desplazada, peso y empuje)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.25, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI, NIV = 2.0;

  // tanque de agua en corte
  sb(caja(14, 4.0, 5, tr('#2a7fd6', 0.28), 0, 0, 0)).position.y = NIV - 2.0;
  const sup = sb(caja(14, 0.02, 5, tr('#7cc4ff', 0.35), 0, NIV, 0));
  caja(14, 0.15, 5, mat('#3a4048'), 0, -0.07, 0);
  // casco del barco (U abierta) + cubierta, puente y carga
  const B = grupo(0, 0, 0);
  const acero = mat('#d6262b', { roughness: 0.45, metalness: 0.2 }), gris = mat('#e9edf2', { roughness: 0.5 });
  caja(5.2, 0.14, 2.2, acero, 0, 0, 0, B);
  caja(5.2, 1.6, 0.12, acero, 0, 0.8, 1.04, B); caja(5.2, 1.6, 0.12, acero, 0, 0.8, -1.04, B);
  caja(0.12, 1.6, 2.2, acero, -2.54, 0.8, 0, B);
  const proa = caja(0.12, 1.6, 2.2, acero, 2.54, 0.8, 0, B);
  caja(5.2, 0.6, 2.24, gris, 0, 1.3, 0, B).material = gris;
  const linea = caja(5.24, 0.06, 2.26, mat('#f2c94c'), 0, 0.55, 0, B);
  caja(1.2, 0.9, 1.6, gris, -1.7, 2.05, 0, B); caja(0.3, 0.7, 0.3, mat('#22262c'), -1.7, 2.85, 0, B);
  const carga = []; [[-0.4, 0], [0.8, 0], [2.0, 0], [0.2, 0], [1.4, 0]].forEach((p, i) => carga.push(caja(1.05, 0.55, 1.6, mat(['#3ecf8e', '#4aa8ff', '#ff8a3c', '#f2c94c', '#b06cf0'][i], { roughness: 0.6 }), p[0], 1.88 + (i > 2 ? 0.57 : 0), p[1], B)));
  // bloque de agua desplazada (mismo tamaño que la parte sumergida)
  const despl = sb(caja(5.2, 1, 2.2, basic('#59e0ff', 0), 0, 0, 0));
  // flechas peso (abajo) y empuje (arriba)
  const flecha = (col) => { const g = grupo(0, 0, 0); const t = sb(caja(0.16, 1, 0.16, basic(col, 0), 0, 0.5, 0, g)); const p = sb(cil(0.001, 0.32, 0.5, basic(col, 0), 0, 1.2, 0, g)); return { g, t, p }; };
  const fPeso = flecha('#ff5a5a'), fEmp = flecha('#3ecf8e');
  fPeso.g.rotation.z = PI;
  // bloque macizo de acero (misma masa) que se hunde
  const bola = caja(1.0, 1.0, 1.0, mat('#c4cbd4', { metalness: 0.3, roughness: 0.35 }), 4.6, 3.2, 1.2);
  const burb = []; for (let i = 0; i < 14; i++) burb.push(sb(esfera(0.06, basic('#e9f6ff', 0), 0, 0, 0)));
  // presión: flechas pequeñas sobre el casco
  const pres = []; for (let i = 0; i < 9; i++) { const f = flecha('#59e0ff'); f.g.scale.setScalar(0.45); pres.push(f); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Casco hueco', 1.8, 3.9, 1.4, G), e('Línea de carga', 3.6, 2.2, 1.6, G), e('Carga', 0.9, 4.6, 0, G), e('Agua', -2.6, 0.4, 2.6, G)],
    peso: [e('El peso jala hacia abajo', -1.2, 4.5, 1.2)],
    empuje: [e('El agua empuja hacia arriba', -1.0, 0.3, 2.4)],
    desplaza: [e('Agua desplazada', -2.4, 0.3, 2.4), e('Pesa lo mismo que el barco', 0, 4.6, 1.2)],
    macizo: [e('Mismo acero, sin aire: se hunde', 3.6, 4.6, 0.6)],
    carga: [e('Más carga: se hunde más', -1.4, 4.9, 1.2), e('Hasta la línea de carga', 3.6, 2.0, 1.6)],
    presion: [e('La presión empuja el casco desde todos lados', 0, 4.4, 1.2)],
    resumen: [e('1. Casco hueco con aire', -1.8, 4.5, 1.2), e('2. Desplaza mucha agua', -2.0, 0.3, 2.4), e('3. Empuje = peso: flota', 3.2, 4.3, 1.2)],
  };
  const poses = {
    inicio: { pos: [5, 4.5, 11], obj: [0, 1.8, 0] },
    intro: { pos: [-4, 4, 11.5], obj: [0, 1.9, 0] },
    plano: { pos: [6, 8, 16], obj: [0, 1.6, 0], fov: 26 },
    peso: { pos: [2.5, 3.4, 10.5], obj: [0, 1.7, 0] },
    empuje: { pos: [2.5, 2.4, 10.5], obj: [0, 1.4, 0] },
    desplaza: { pos: [-2, 3.2, 11], obj: [0, 1.5, 0] },
    macizo: { pos: [7.5, 3.4, 10], obj: [3.4, 1.8, 0] },
    carga: { pos: [3, 3.6, 10.5], obj: [0.5, 2.0, 0] },
    presion: { pos: [0, 1.6, 9.5], obj: [0, 1.5, 0] },
    resumen: { pos: [0.5, 3.4, 12], obj: [0, 1.8, 0] },
    cierre: { pos: [0.5, 6, 13.5], obj: [0, 3.8, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let nc = 3, fw = 0, fb = 0, fd = 0, mac = 0, pr = 0, aire = 1;
    if (c === 'intro') { nc = 3; mac = 0; }
    if (c === 'peso') fw = suave(0.5, 1.4, dt);
    if (c === 'empuje') { fw = 1; fb = suave(0.6, 1.5, dt); }
    if (c === 'desplaza') { fd = suave(0.8, 2.0, dt); fw = 1; fb = 1; }
    if (c === 'macizo') mac = 1;
    if (c === 'carga') nc = Math.min(5, 1 + Math.floor(dt / 1.4));
    if (c === 'presion') pr = suave(0.5, 1.5, dt);
    if (c === 'resumen') { fd = suave(2, 3, dt); fw = suave(3.5, 4.2, dt); fb = fw; }
    carga.forEach((m, i) => m.visible = i < nc);
    const calado = 0.5 + 0.11 * nc, y = NIV - calado + 0.03 * Math.sin(t * 1.4);
    B.position.y = y; B.rotation.z = 0.015 * Math.sin(t * 1.1); void aire;
    despl.scale.y = calado; despl.position.set(-4.4 * fd, NIV - calado / 2 + (fd > 0 ? 0 : 0), 0);
    despl.material.opacity = fd * 0.55;
    const L = 1.2 + 0.25 * nc;
    fPeso.g.position.set(-0.9, y - 0.1, 1.4); fPeso.t.scale.y = L; fPeso.t.position.y = (L) / 2; fPeso.p.position.y = L + 0.2;
    fEmp.g.position.set(0.9, y - 0.2 - L - 0.6, 1.4); fEmp.t.scale.y = L; fEmp.t.position.y = (L) / 2; fEmp.p.position.y = L + 0.2;
    [fPeso, fEmp].forEach((f, k) => { const o = (k ? fb : fw) * 0.9; f.t.material.opacity = o; f.p.material.opacity = o; });
    // bloque macizo
    const tm = c === 'macizo' ? Math.max(0, dt - 1) : 0;
    bola.position.y = mac ? Math.max(0.6, 3.2 - (tm < 0.6 ? tm * tm * 2 : 0.72 + (tm - 0.6) * 0.9)) : 3.2;
    bola.visible = mac > 0;
    burb.forEach((b, i) => { const f = (t * 0.8 + hash(i)) % 1; b.position.set(4.6 + (hash(i + 2) - 0.5) * 0.8, bola.position.y + f * (NIV - bola.position.y), 1.2 + (hash(i + 4) - 0.5) * 0.8); b.material.opacity = mac && bola.position.y < NIV ? 0.8 * (1 - f) : 0; });
    pres.forEach((f, i) => {
      const lado = i < 3 ? -1 : i < 6 ? 1 : 0, k = i % 3;
      if (lado) { f.g.position.set(lado * 3.5, y + 0.1 + k * calado / 3, 1.0); f.g.rotation.z = lado * PI / 2; }
      else { f.g.position.set(-1.8 + k * 1.8, y - 0.85, 1.0); f.g.rotation.z = 0; }
      f.t.material.opacity = pr * 0.85; f.p.material.opacity = pr * 0.85;
    });
    linea.material.emissive = new THREE.Color('#f2c94c'); linea.material.emissiveIntensity = c === 'carga' ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
    sup.position.y = NIV + 0.02 * Math.sin(t * 2); void proa;
  }
  return { poses, etiquetas, actualizar };
}
