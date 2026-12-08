// Escena 3D: los cambios de la bicicleta (plato, piñones, cadena y desviador)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.6, roughness: 0.3 });
  const PI = Math.PI;
  const F = { x: 2.6, y: 2.4 }, B = { x: -2.6, y: 2.4 }, RF = 1.24, ZF = 0.2;
  const PIN = [{ r: 0.9, z: 0.0, n: 32 }, { r: 0.6, z: 0.2, n: 21 }, { r: 0.35, z: 0.4, n: 12 }];

  const X = grupo(0, 0, 0);
  const rz = m => { m.rotation.x = PI / 2; return m; };
  function dentada(r, col, g, z, n) {
    const m = mat(col, { metalness: 0.5, roughness: 0.35 });
    rz(cil(r - 0.05, r - 0.05, 0.06, m, 0, 0, z, g, 48));
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const d = caja(0.07, 0.13, 0.05, m, Math.cos(a) * r, Math.sin(a) * r, z, g); d.rotation.z = a - PI / 2; }
  }
  // rueda trasera + piñones (giran juntos)
  const tras = grupo(B.x, B.y, 0, X);
  const ll = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.13, 12, 72), mat('#2b2f36', { roughness: 0.9 })); ll.position.z = -0.35; tras.add(ll);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.05, 8, 72), acero); aro.position.z = -0.35; tras.add(aro);
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; const r = caja(0.025, 1.9, 0.025, mat('#aab3bd'), Math.cos(a) * 0.97, Math.sin(a) * 0.97, -0.35, tras); r.rotation.z = a - PI / 2; }
  caja(0.16, 0.3, 0.1, mat('#ff3b3b'), 0, 2.1, -0.35, tras);
  PIN.forEach((p, i) => dentada(p.r, ['#3ecf8e', '#f2c94c', '#ff8a3c'][i], tras, p.z, p.n));
  rz(cil(0.12, 0.12, 1.0, acero, 0, 0, 0, tras));
  // plato, bielas y pedales
  const plato = grupo(F.x, F.y, 0, X);
  dentada(RF, '#4aa8ff', plato, ZF, 44);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const r = caja(0.1, 1.0, 0.05, acero, Math.cos(a) * 0.5, Math.sin(a) * 0.5, ZF, plato); r.rotation.z = a - PI / 2; }
  caja(0.16, 1.5, 0.1, mat('#5c6672', { metalness: 0.5 }), 0, 0.75, 0.5, plato); caja(0.5, 0.1, 0.5, mat('#15171b'), 0, 1.5, 0.85, plato);
  caja(0.16, 1.5, 0.1, mat('#5c6672', { metalness: 0.5 }), 0, -0.75, -0.3, plato); caja(0.5, 0.1, 0.5, mat('#15171b'), 0, -1.5, -0.65, plato);
  rz(cil(0.14, 0.14, 1.0, acero, 0, 0, 0.1, plato));
  // cuadro (parcial)
  const tubo = (x0, y0, x1, y1, z, r = 0.09) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); const m = cil(r, r, L, mat('#d6262b', { roughness: 0.4 }), (x0 + x1) / 2, (y0 + y1) / 2, z, X); m.rotation.z = Math.atan2(dy, dx) - PI / 2; return m; };
  tubo(B.x, B.y, F.x, F.y, -0.15); tubo(F.x, F.y, F.x - 1.1, F.y + 3.0, -0.15); tubo(B.x, B.y, F.x - 1.0, F.y + 2.7, -0.15, 0.07); tubo(F.x, F.y, F.x + 2.6, F.y + 2.3, -0.15);
  caja(0.9, 0.16, 0.4, mat('#15171b'), F.x - 1.2, F.y + 3.1, -0.15, X);
  caja(14, 0.04, 2.4, mat('#3a4048', { roughness: 0.95 }), 0, 0.13, 0, X);
  const rayas = []; for (let i = 0; i < 8; i++) rayas.push(sb(caja(0.9, 0.02, 0.14, mat('#e9edf2'), 0, 0.16, 0.9, X)));
  // desviador
  const desv = grupo(B.x, B.y, 0, X);
  const cuerpo = caja(0.16, 0.5, 0.14, mat('#15171b'), 0.15, 0, 0, desv);
  const jaula = caja(0.1, 1.0, 0.06, mat('#5c6672', { metalness: 0.5 }), 0, 0, 0, desv);
  const p1 = rz(cil(0.15, 0.15, 0.07, mat('#f5f5f5'), 0, 0, 0, desv)), p2 = rz(cil(0.15, 0.15, 0.07, mat('#f5f5f5'), 0, 0, 0, desv));
  // cadena
  const NE = 110, esl = []; for (let i = 0; i < NE; i++) esl.push(caja(0.16, 0.07, 0.05, mat(i % 2 ? '#8d96a1' : '#5c6672', { metalness: 0.6 }), 0, 0, 0, X));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Plato', 3.6, 4.2, 0.6, G), e('Pedal', 3.9, 0.7, 1.0, G), e('Cadena', 0, 4.1, 0.6, G), e('Piñones', -2.6, 4.9, 0.6, G), e('Desviador', -1.5, 0.45, 0.9, G), e('Rueda', -4.6, 4.6, 0, G)],
    cadena: [e('El plato jala la cadena', 1.2, 4.3, 0.6), e('…y la cadena hace girar la rueda', -1.0, 0.5, 0.9)],
    grande: [e('Piñón grande: 1 pedaleada ≈ 1,4 vueltas', -0.6, 5.3, 0.4), e('Fácil de mover: para subir', -1.2, 0.5, 0.9)],
    chico: [e('Piñón chico: 1 pedaleada ≈ 3,7 vueltas', -0.6, 5.3, 0.4), e('Más duro, pero vas rápido', -1.2, 0.5, 0.9)],
    cambio: [e('El desviador empuja la cadena de lado', -2.2, 3.7, 0.6)],
    dato: [e('Cambia antes de la subida, pedaleando suave', 0, 5.2, 0.4)],
    resumen: [e('1. El plato jala', 2.6, 4.3, 0.6), e('2. El desviador elige el piñón', -1.6, 0.5, 0.9), e('3. Fuerza o velocidad', -2.6, 5.1, 0.4)],
  };
  const poses = {
    inicio: { pos: [4, 4, 10], obj: [0, 2.5, 0] },
    intro: { pos: [-3, 3.2, 10.5], obj: [0, 2.5, 0] },
    plano: { pos: [5, 7, 16], obj: [0, 2.5, 0], fov: 26 },
    cadena: { pos: [1.5, 3.2, 9.5], obj: [0.3, 2.5, 0] },
    grande: { pos: [-0.5, 3.4, 9.5], obj: [-1.0, 2.7, 0] },
    chico: { pos: [-0.5, 3.4, 9.5], obj: [-1.0, 2.7, 0] },
    cambio: { pos: [-3.6, 3.4, 5.6], obj: [-2.4, 2.1, 0.2] },
    dato: { pos: [0.5, 3.6, 11], obj: [0, 2.8, 0] },
    resumen: { pos: [0, 3.2, 10.5], obj: [0, 2.6, 0] },
    cierre: { pos: [0, 6, 13], obj: [0, 4.3, 0] },
  };

  const WP = 2.4;   // rad/s del pedal
  const mez = (a, b, u) => a + (b - a) * u;
  function ruta(r, z) {
    // polilínea cerrada de la cadena para un piñón de radio r en el plano z
    const d = F.x - B.x, fi = Math.asin((RF - r) / d), th = PI / 2 + fi, P = [];
    const g1 = { x: B.x + 0.18, y: B.y - r - 0.42 }, g2 = { x: B.x + 0.45, y: B.y - 1.75 + (0.9 - r) * 0.5 };
    P.push([B.x + r * Math.cos(th), B.y + r * Math.sin(th), z]);
    for (let i = 0; i <= 14; i++) { const a = th - (th + PI / 2 + 0.12) * i / 14; P.push([F.x + RF * Math.cos(a), F.y + RF * Math.sin(a), ZF]); }
    P.push([g2.x + 0.1, g2.y - 0.15, z]); P.push([g2.x - 0.15, g2.y + 0.02, z]);
    P.push([g1.x + 0.15, g1.y - 0.02, z]); P.push([g1.x + 0.02, g1.y + 0.15, z]);
    const a0 = -PI / 2 - 0.25, a1 = th - 2 * PI;
    for (let i = 0; i <= 14; i++) { const a = a0 + (a1 - a0) * i / 14; P.push([B.x + r * Math.cos(a), B.y + r * Math.sin(a), z]); }
    return { P, g1, g2 };
  }
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let u = 0, angR;                       // u: 0 = piñón grande … 1 = piñón chico
    const fijo = { grande: 0, chico: 1, cadena: 0.5, plano: 0.5, intro: 0.5, inicio: 0.5 }[c];
    const rDe = v => v < 0.5 ? mez(PIN[0].r, PIN[1].r, v * 2) : mez(PIN[1].r, PIN[2].r, v * 2 - 1);
    const zDe = v => v < 0.5 ? mez(PIN[0].z, PIN[1].z, v * 2) : mez(PIN[1].z, PIN[2].z, v * 2 - 1);
    const uDe = x => (c === 'cambio' || c === 'dato' || c === 'resumen' || c === 'cierre') ? (c === 'cambio' ? 0.5 * suave(1.2, 2.0, x) + 0.5 * suave(3.6, 4.4, x) : c === 'dato' ? 1 - 0.5 * suave(1.5, 2.3, x) - 0.5 * suave(3.5, 4.3, x) : 0.5) : fijo;
    u = uDe(dt);
    if (fijo !== undefined || c === 'resumen' || c === 'cierre') angR = WP * RF / rDe(u) * t;
    else { let acc = 0; const N = 40; for (let i = 0; i < N; i++) acc += WP * RF / rDe(uDe(dt * (i + 0.5) / N)) * dt / N; angR = acc; }
    const r = rDe(u), z = zDe(u);
    plato.rotation.z = -WP * t; tras.rotation.z = -angR;
    rayas.forEach((m, i) => { m.position.x = 7 - ((angR * 2.1 * 0.25 + i * 1.75) % 14); });
    const { P, g1, g2 } = ruta(r, z);
    // longitudes acumuladas
    const L = [0]; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    const tot = L[P.length], av = (WP * RF * t) % tot;
    let k = 0;
    esl.forEach((m, i) => {
      const sPos = (av + i * tot / NE) % tot;
      if (i === 0 || L[k] > sPos) k = 0;
      while (L[k + 1] < sPos) k++;
      const a = P[k], b = P[(k + 1) % P.length], f = (sPos - L[k]) / (L[k + 1] - L[k] || 1);
      m.position.set(mez(a[0], b[0], f), mez(a[1], b[1], f), mez(a[2], b[2], f));
      m.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    });
    desv.position.z = z;
    p1.position.set(g1.x - B.x, g1.y - B.y, 0); p2.position.set(g2.x - B.x, g2.y - B.y, 0);
    jaula.position.set((g1.x + g2.x) / 2 - B.x, (g1.y + g2.y) / 2 - B.y, 0.07); jaula.rotation.z = Math.atan2(g2.y - g1.y, g2.x - g1.x) - PI / 2; jaula.scale.y = Math.hypot(g2.x - g1.x, g2.y - g1.y);
    cuerpo.position.set(0.3, (g1.y - B.y) / 2 - 0.1, 0.12); cuerpo.scale.y = Math.abs(g1.y - B.y) / 0.5 * 0.8;
    void esfera; void hash;
  }
  return { poses, etiquetas, actualizar };
}
