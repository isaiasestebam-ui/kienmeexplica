// Escena 3D: la refrigeradora (ciclo de refrigeración por compresión)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const vidrio = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false });

  // ----- gabinete en corte -----
  const W = 2.4, Hh = 5, D = 2.2;
  const pared = vidrio('#dfe7ef', 0.16);
  caja(W, 0.08, D, mat('#e9edf2'), 0, 0.04, 0);
  caja(W, 0.08, D, pared, 0, Hh, 0);
  caja(0.08, Hh, D, pared, -W / 2, Hh / 2, 0);
  caja(0.08, Hh, D, pared, W / 2, Hh / 2, 0);
  caja(W, Hh, 0.08, vidrio('#dfe7ef', 0.12), 0, Hh / 2, -D / 2);
  caja(W, 0.06, D, mat('#dfe5ec'), 0, 3.35, 0);                       // división congelador
  [1.1, 2.2].forEach(y => caja(W - 0.12, 0.03, D - 0.2, vidrio('#cfe3ee', 0.35), 0, y, 0.05));
  // puerta (bisagra a la izquierda)
  const bis = grupo(-W / 2, 0, D / 2 + 0.04);
  caja(W, Hh, 0.1, vidrio('#e9eef4', 0.22), W / 2, Hh / 2, 0, bis);
  caja(0.08, 1.2, 0.12, '#9aa3ae', W - 0.18, 2.6, 0.1, bis);

  // alimentos
  const comida = [];
  [['#e85d4a', -0.6, 1.28, 0.2, 0.4, 0.35, 0.3], ['#f2c94c', 0.3, 1.25, 0.1, 0.5, 0.3, 0.4], ['#5bbf6a', 0.6, 2.38, -0.1, 0.35, 0.4, 0.35],
   ['#f4f1ea', -0.4, 2.4, 0.2, 0.3, 0.45, 0.3], ['#7fb3e6', 0.0, 0.25, 0.3, 0.9, 0.3, 0.6], ['#d9e8f5', -0.3, 3.6, 0.1, 0.6, 0.35, 0.5]]
    .forEach(([c, x, y, z, w, h, d]) => comida.push(caja(w, h, d, mat(c, { roughness: 0.6 }), x, y + h / 2 - 0.1, z)));

  // ----- circuito de refrigerante -----
  const P = [];
  const ze = -0.82, zc = -1.32;
  // evaporador (dentro, arriba): zigzag
  for (let k = 0; k <= 4; k++) { const y = 4.75 - k * 0.3; P.push([k % 2 ? 0.95 : -0.95, y, ze]); }
  const iEvap = P.length;
  P.push([0.95, 3.5, ze], [0.95, 3.5, -1.2], [0.75, 1.0, -1.3], [0.55, 0.75, -1.45]);   // línea de succión
  const iComp = P.length;
  P.push([0.55, 0.75, -1.45], [0.85, 1.0, -1.5], [1.0, 4.85, zc - 0.05]);               // descarga caliente
  const iCond0 = P.length;
  for (let k = 0; k <= 9; k++) { const y = 4.7 - k * 0.4; P.push([k % 2 ? -0.95 : 0.95, y, zc]); }
  const iCond = P.length;
  P.push([-0.95, 0.85, zc + 0.02], [-0.95, 0.85, -1.18]);                              // filtro y válvula
  const iVal = P.length;
  P.push([-0.98, 2.5, -1.18], [-0.98, 4.75, -1.15], [-0.95, 4.75, ze]);                // capilar
  const pts = P.map(p => new THREE.Vector3(...p));
  const curva = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.08);
  // fracción de recorrido en cada punto clave
  const largos = [0]; for (let i = 1; i < pts.length; i++) largos.push(largos[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = largos[largos.length - 1] + pts[0].distanceTo(pts[pts.length - 1]);
  const u = i => largos[i] / L;
  const U = { evap: u(iEvap - 1), comp: u(iComp), cond0: u(iCond0), cond: u(iCond - 1), val: u(iVal - 1) };

  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 600, 0.035, 8, true), mat('#b87333', { metalness: 0.7, roughness: 0.3 }));
  H.scene.add(tubo);
  // aletas del condensador (alambres horizontales)
  for (let k = 0; k < 14; k++) cil(0.012, 0.012, 2.1, '#22262c', 0, 0.95 + k * 0.28, zc - 0.05).rotation.z = Math.PI / 2;
  // placa del evaporador
  caja(2.1, 1.35, 0.03, mat('#cfd6de', { metalness: 0.5, roughness: 0.4 }), 0, 4.15, ze - 0.06);
  // compresor
  const comp = grupo(0.55, 0, -1.6);
  cil(0.38, 0.4, 0.6, mat('#1f2329', { metalness: 0.5, roughness: 0.35 }), 0, 0.42, 0, comp);
  esfera(0.38, mat('#1f2329', { metalness: 0.5, roughness: 0.35 }), 0, 0.72, 0, comp).scale.y = 0.55;
  // válvula de expansión / filtro
  cil(0.07, 0.07, 0.3, '#8d6e4a', -0.95, 0.85, -1.25).rotation.x = Math.PI / 2;
  // termostato (perilla dentro)
  const termo = cil(0.15, 0.15, 0.06, mat('#3a414d', { emissive: '#000000' }), 0.8, 3.1, -0.7);
  termo.rotation.x = Math.PI / 2;

  // ----- partículas de refrigerante -----
  const NP = 90, part = [];
  const cFrio = new THREE.Color('#3fa9f5'), cCal = new THREE.Color('#ff4d2e'), cTib = new THREE.Color('#ffb03b'), cLiq = new THREE.Color('#6fd3ff');
  for (let i = 0; i < NP; i++) { const p = esfera(0.055, new THREE.MeshBasicMaterial({ color: '#ffffff' })); p.userData.sinBorde = true; part.push(p); }
  function colorEn(f, c) {
    if (f < U.evap) return c.copy(cFrio);
    if (f < U.comp) return c.copy(cFrio).lerp(cLiq, 0.4);
    if (f < U.cond0) return c.copy(cCal);
    if (f < U.cond) return c.copy(cCal).lerp(cTib, (f - U.cond0) / (U.cond - U.cond0));
    if (f < U.val) return c.copy(cTib);
    return c.copy(cLiq);
  }

  // calor: de los alimentos al evaporador, y del condensador al aire
  const calorIn = [], calorOut = [], aireIn = [];
  for (let i = 0; i < 30; i++) { const s = esfera(0.045, new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0, depthWrite: false })); s.userData.sinBorde = true; calorIn.push(s); }
  for (let i = 0; i < 40; i++) { const s = esfera(0.06, new THREE.MeshBasicMaterial({ color: '#ff6b3d', transparent: true, opacity: 0, depthWrite: false })); s.userData.sinBorde = true; calorOut.push(s); }
  for (let i = 0; i < 30; i++) { const s = esfera(0.05, new THREE.MeshBasicMaterial({ color: '#ffb35c', transparent: true, opacity: 0, depthWrite: false })); s.userData.sinBorde = true; aireIn.push(s); }

  // ----- etiquetas -----
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const Pq = { alto: 0.5 };
  const lEvap = e('Evaporador', 0, 5.35, -0.5), lComp = e('Compresor', 1.6, 1.4, -1.7), lCond = e('Condensador', 0, 5.4, -1.6), lVal = e('Válvula de expansión', -1.9, 0.5, -1.3);
  const etiquetas = {
    plano: [e('Evaporador', 0.2, 5.6, -0.6, Pq), e('Compresor', 1.9, 1.2, -1.6, Pq), e('Condensador', -1.7, 3.6, -1.4, Pq), e('Válvula de expansión', -1.8, 0.3, -0.8, Pq), e('Refrigerante', 1.8, 2.6, -1.3, Pq)],
    evaporador: [lEvap, e('Absorbe calor (−20 °C)', 0, 3.75, -0.3, { fondo: 'rgba(63,169,245,0.95)', color: '#fff' })],
    compresor: [lComp, e('Aprieta y calienta el gas', 0.6, 2.0, -1.9, { fondo: 'rgba(255,77,46,0.95)', color: '#fff' })],
    condensador: [lCond, e('Suelta calor a la cocina', 0, 2.6, -2.1, { fondo: 'rgba(255,107,61,0.95)', color: '#fff' })],
    valvula: [lVal, e('La presión cae: se enfría', -1.0, 1.5, -1.6, { fondo: 'rgba(111,211,255,0.95)' })],
    termostato: [e('Termostato', 0.8, 3.55, -0.5)],
    puerta: [e('Entra aire tibio', 0.2, 2.9, 1.7, { fondo: 'rgba(255,179,92,0.95)' })],
    resumen: [e('1. Absorbe calor', 0, 5.4, -0.5), e('2. Comprime', 1.6, 1.5, -1.8), e('3. Bota calor', 0, 3.0, -2.2), e('4. Se expande', -1.8, 0.45, -1.3)],
  };

  const poses = {
    inicio: { pos: [5.0, 4.0, 6.4], obj: [0, 2.6, 0] },
    intro: { pos: [5.0, 4.0, 6.4], obj: [0, 2.6, 0] },
    plano: { pos: [11, 8, -11], obj: [0, 2.6, -0.6], fov: 26 },
    evaporador: { pos: [2.6, 4.9, 4.4], obj: [0, 4.1, -0.7] },
    compresor: { pos: [4.0, 1.9, -5.0], obj: [0.5, 0.8, -1.5] },
    condensador: { pos: [5.5, 3.6, -7.5], obj: [0, 2.7, -1.3] },
    valvula: { pos: [-4.0, 2.4, -4.6], obj: [-0.8, 1.6, -1.2] },
    termostato: { pos: [2.2, 3.6, 4.2], obj: [0.4, 3.3, -0.5] },
    puerta: { pos: [5.2, 4.0, 6.0], obj: [0, 2.6, 0] },
    resumen: { pos: [6.2, 4.0, -2.6], obj: [0, 2.6, -0.8] },
    cierre: { pos: [6.5, 7.2, 9.5], obj: [0, 4.4, 0] },
  };

  const v = new THREE.Vector3(), col = new THREE.Color();
  function actualizar(t, s) {
    const enCue = (n) => s.cue === n ? suave(0.2, 1.0, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    // puerta
    const ab = s.cue === 'puerta' ? suave(0.3, 1.5, t - s.ini) * (1 - suave(s.fin - 1.2, s.fin, t)) : 0;
    bis.rotation.y = -1.6 * ab;
    // termostato: apaga el compresor a mitad del cue
    let on = 1;
    if (s.cue === 'termostato') { const m = (t - s.ini) / (s.fin - s.ini); on = m > 0.45 ? 1 - suave(0.45, 0.55, m) : 1; }
    termo.material.emissive.set(s.cue === 'termostato' ? '#19e38a' : '#000000').multiplyScalar(0.8);
    // velocidad acumulada aproximada (pausa suave con el termostato)
    const vel = 0.045;
    const base = t * vel - (s.cue === 'termostato' ? Math.max(0, (t - (s.ini + (s.fin - s.ini) * 0.5))) * vel * (1 - on) : 0);
    part.forEach((p, i) => {
      const f = ((i / NP) + base) % 1;
      curva.getPointAt(f, v); p.position.copy(v);
      colorEn(f, p.material.color);
      p.visible = s.enPlano < 0.5;
    });
    comp.position.x = 0.55 + Math.sin(t * 90) * 0.006 * on;

    // calor de los alimentos hacia el evaporador
    const vi = Math.max(enCue('evaporador'), enCue('intro') * 0.6, enCue('resumen'));
    calorIn.forEach((p, i) => {
      const src = comida[i % comida.length].position, f = (t * 0.35 + hash(i)) % 1;
      p.position.set(src.x + (0 - src.x) * f * 0.6 + Math.sin(t * 2 + i) * 0.05, src.y + (4.2 - src.y) * f, src.z + (ze - src.z) * f);
      p.material.opacity = Math.sin(f * Math.PI) * 0.85 * vi;
    });
    // calor que sale por atrás
    const vo = Math.max(enCue('condensador'), enCue('puerta') * 1.0, enCue('resumen'), enCue('compresor') * 0.4);
    calorOut.forEach((p, i) => {
      const f = (t * 0.25 + hash(i + 9)) % 1;
      p.position.set((hash(i) - 0.5) * 2.0 + Math.sin(t + i) * 0.1, 1.0 + f * 4.6, zc - 0.25 - f * 0.9);
      p.material.opacity = Math.sin(f * Math.PI) * 0.8 * vo;
    });
    // aire tibio que entra con la puerta abierta
    aireIn.forEach((p, i) => {
      const f = (t * 0.4 + hash(i + 3)) % 1;
      p.position.set((hash(i + 1) - 0.5) * 2.0, 0.6 + hash(i + 2) * 3.8, 2.4 - f * 2.6);
      p.material.opacity = Math.sin(f * Math.PI) * 0.8 * ab;
    });
  }

  return { poses, etiquetas, actualizar };
}
