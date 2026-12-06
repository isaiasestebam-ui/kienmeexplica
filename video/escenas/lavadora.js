// Escena 3D: la lavadora por dentro (carga frontal)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const blanco = mat('#eef1f4', { roughness: 0.35 });
  const acero = mat('#b8c0ca', { metalness: 0.75, roughness: 0.3 });
  const gris = mat('#5d6672', { metalness: 0.4, roughness: 0.5 });

  // ----- carcasa en corte (sin pared frontal derecha para ver dentro) -----
  const L = grupo();
  caja(4.2, 0.1, 4, blanco, 0, 0.05, 0, L);
  caja(4.2, 0.12, 4, blanco, 0, 5.2, 0, L);
  caja(0.1, 5.2, 4, blanco, -2.05, 2.6, 0, L);
  caja(4.2, 5.2, 0.1, blanco, 0, 2.6, -1.95, L);
  const vidrioLat = new THREE.MeshPhysicalMaterial({ color: '#cfe0ee', transparent: true, opacity: 0.12, roughness: 0.1 });
  caja(0.1, 5.2, 4, vidrioLat, 2.05, 2.6, 0, L);
  // panel superior
  caja(4.2, 0.7, 0.15, mat('#d9dee4'), 0, 4.8, 1.95, L);
  caja(0.9, 0.35, 0.05, mat('#0b3d2c', { emissive: '#19e38a', emissiveIntensity: 0.6 }), 0.7, 4.82, 2.04, L);
  cil(0.28, 0.28, 0.1, gris, -1.1, 4.8, 2.05, L).rotation.x = Math.PI / 2;
  // cajón del detergente
  const cajon = caja(1.1, 0.4, 0.9, mat('#f7f9fb'), -1.3, 4.25, 1.4, L);

  // ----- tina exterior (fija, colgada de resortes y amortiguadores) -----
  const tina = grupo(0, 2.55, 0);
  const tinaMat = new THREE.MeshStandardMaterial({ color: '#8e98a5', roughness: 0.5, metalness: 0.3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const tinaM = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 3.0, 48, 1, true), tinaMat);
  tinaM.rotation.x = Math.PI / 2; tinaM.userData.sinBorde = true; tina.add(tinaM);
  const fondoT = cil(1.65, 1.65, 0.08, gris, 0, 0, -1.5, tina); fondoT.rotation.x = Math.PI / 2;
  const contrapeso = caja(2.4, 0.5, 0.6, mat('#7a7f86', { roughness: 0.9 }), 0, 1.85, 1.0, tina);
  // resortes arriba
  const resortes = [-1.2, 1.2].map(x => {
    const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 16; pts.push(new THREE.Vector3(Math.cos(a) * 0.12, i / 80, Math.sin(a) * 0.12)); }
    const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.025, 6), acero);
    r.position.set(x, 0, -0.6); H.scene.add(r); return r;
  });
  // amortiguadores abajo
  const amort = [-0.9, 0.9].map(x => { const g = grupo(x, 0.1, -0.4); cil(0.09, 0.09, 0.8, gris, 0, 0.4, 0, g); cil(0.05, 0.05, 0.6, acero, 0, 0.9, 0, g); return g; });

  // ----- tambor perforado (gira) -----
  const tambor = grupo(0, 0, 0.1, tina);
  const cilT = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 2.6, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#c9d0d8', metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false }));
  cilT.rotation.x = Math.PI / 2; cilT.userData.sinBorde = true; tambor.add(cilT);
  const agujMat = mat('#2b3038');
  for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) {
    const a = i / 18 * Math.PI * 2 + (j % 2) * 0.17;
    const h = esfera(0.045, agujMat, Math.cos(a) * 1.46, Math.sin(a) * 1.46, -1.1 + j * 0.37, tambor); h.scale.set(1, 1, 0.4);
  }
  // paletas
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2;
    const p = caja(0.25, 0.35, 2.4, acero, Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0, tambor); p.rotation.z = a + Math.PI / 2;
  }
  const fondoTam = cil(1.45, 1.45, 0.05, acero, 0, 0, -1.3, tambor); fondoTam.rotation.x = Math.PI / 2;
  // eje y polea trasera
  const eje = cil(0.08, 0.08, 1.2, acero, 0, 0, -1.9, tina); eje.rotation.x = Math.PI / 2;
  const polea = grupo(0, 0, -2.45, tina);
  const pol = cil(1.2, 1.2, 0.08, mat('#9aa3ad', { metalness: 0.7 }), 0, 0, 0, polea); pol.rotation.x = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const r = caja(2.3, 0.12, 0.05, mat('#7c858f', { metalness: 0.7 }), 0, 0, 0.05, polea); r.rotation.z = k * Math.PI / 3; }
  // motor y correa
  const motor = grupo(0.9, -1.85, -2.45, tina);
  cil(0.4, 0.4, 0.9, mat('#3d4550', { metalness: 0.5 }), 0, 0, 0.3, motor).rotation.x = Math.PI / 2;
  const pm = cil(0.14, 0.14, 0.12, acero, 0, 0, -0.18, motor); pm.rotation.x = Math.PI / 2;
  const correaPts = [];
  for (let k = 0; k <= 24; k++) { const a = -0.35 + k / 24 * (Math.PI + 0.9); correaPts.push(new THREE.Vector3(Math.cos(a) * 1.24, Math.sin(a) * 1.24, -2.62)); }
  correaPts.push(new THREE.Vector3(0.78, -1.95, -2.62), new THREE.Vector3(0.9, -2.0, -2.62), new THREE.Vector3(1.02, -1.92, -2.62));
  const correa = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(correaPts, true), 160, 0.035, 6, true), mat('#1d1f22', { roughness: 0.9 }));
  tina.add(correa); correa.position.y = 0;

  // ----- puerta con vidrio -----
  const bis = grupo(-1.55, 2.55, 2.0);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 16, 48), mat('#c3cad3', { metalness: 0.5, roughness: 0.3 }));
  aro.position.set(1.55, 0, 0.05); bis.add(aro);
  const vidrioP = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshPhysicalMaterial({ color: '#bcd6ea', transparent: true, opacity: 0.25, roughness: 0.05 }));
  vidrioP.rotation.x = -Math.PI / 2; vidrioP.position.set(1.55, 0, -0.25); vidrioP.userData.sinBorde = true; bis.add(vidrioP);
  const trabaLuz = esfera(0.07, mat('#ff4d4d', { emissive: '#ff2a2a', emissiveIntensity: 0 }), 2.75, 0.2, 0.15, bis);

  // ----- ropa (bolas de tela de colores) -----
  const ropa = grupo(0, 0, 0.2, tambor);
  const colores = ['#e05a5a', '#4f86d0', '#f2c94c', '#6fcf97', '#bb6bd9', '#f2994a'];
  const prendas = [];
  for (let i = 0; i < 14; i++) {
    const m = mat(colores[i % colores.length], { roughness: 0.95 });
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 + hash(i) * 0.12, 1), m);
    p.scale.set(1.3, 0.7, 1); p.userData.fase = hash(i + 3) * 6.28; p.userData.r = 0.5 + hash(i + 9) * 0.6; p.userData.z = (hash(i + 20) - 0.5) * 1.8;
    ropa.add(p); prendas.push(p);
  }

  // ----- agua -----
  const aguaMat = new THREE.MeshPhysicalMaterial({ color: '#4aa3df', transparent: true, opacity: 0, roughness: 0.1, depthWrite: false });
  const agua = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1, 2.7), aguaMat); agua.userData.sinBorde = true; tina.add(agua);
  const espuma = []; const espMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 40; i++) { const e = esfera(0.06 + hash(i) * 0.08, espMat.clone(), 0, 0, 0, tina); e.userData.sinBorde = true; espuma.push(e); }
  // chorros de entrada (válvula) y gotas centrifugadas
  const chorroMat = new THREE.MeshBasicMaterial({ color: '#6ec1f2', transparent: true, opacity: 0, depthWrite: false });
  const chorro = cil(0.07, 0.07, 1.2, chorroMat, -1.3, 3.55, 1.1); chorro.userData.sinBorde = true;
  const valvula = caja(0.4, 0.3, 0.3, mat('#2d6cdf'), -1.6, 4.75, -1.6);
  const manguera = cil(0.08, 0.08, 1.6, mat('#2d6cdf'), -1.6, 4.75, -0.6); manguera.rotation.x = Math.PI / 2;
  const gotas = []; const gotaMat = new THREE.MeshBasicMaterial({ color: '#6ec1f2', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 60; i++) { const g = esfera(0.045, gotaMat.clone(), 0, 0, 0, tina); g.userData.sinBorde = true; gotas.push(g); }
  // bomba de desagüe
  const bomba = grupo(-1.3, 0.45, 1.2);
  cil(0.3, 0.3, 0.45, mat('#2b2f36'), 0, 0, 0, bomba).rotation.z = Math.PI / 2;
  const impulsor = caja(0.04, 0.4, 0.08, mat('#e0e4ea'), 0.25, 0, 0, bomba);
  const desague = cil(0.07, 0.07, 1.6, mat('#7a838e'), -1.75, 1.2, 1.2); desague.rotation.z = 0.0;
  const flujoDes = cil(0.05, 0.05, 1.6, chorroMat.clone(), -1.75, 1.2, 1.2); flujoDes.userData.sinBorde = true;

  // flechas de fuerza centrífuga
  const flechas = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * Math.PI * 2; const f = H.flecha(new THREE.Vector3(Math.cos(a), Math.sin(a), 0), new THREE.Vector3(Math.cos(a) * 0.4, 2.55 + Math.sin(a) * 0.4, 1.4), 1.0, '#ffd23f'); f.visible = false; return { f, a }; });

  // ----- etiquetas -----
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Tambor perforado', 0, 4.6, 2.4, P), e('Tina', 2.6, 3.9, 0, P), e('Motor y correa', 2.0, 0.4, -2.6, P), e('Bomba', -1.6, 0.0, 2.4, P), e('Resortes', -1.9, 5.7, -0.6, P), e('Amortiguadores', 1.6, 0.0, -0.2, P)],
    agua: [e('Válvula de agua', -1.6, 5.3, -1.6), e('Detergente', -1.3, 4.75, 2.1)],
    tambor: [e('Paletas: levantan y dejan caer', 0, 4.4, 1.6)],
    centrifugado: [e('Hasta 1200 vueltas por minuto', 0, 4.6, 1.6), e('El agua sale por los agujeros', 1.9, 1.2, 1.4, { alto: 0.1 })],
    motor: [e('Motor', 1.0, 0.0, -2.5), e('Polea grande', 0, 4.1, -2.5)],
    estabilidad: [e('Contrapeso de concreto', 0, 4.95, 1.0), e('Amortiguadores', 1.5, 0.2, -0.4)],
    desague: [e('Bomba de desagüe', -1.3, 1.1, 1.9)],
    resumen: [e('1. Agua y jabón', -1.3, 4.9, 1.5), e('2. Golpes suaves', 0, 3.3, 1.8), e('3. Centrifugado', 0, 1.0, 1.8)],
  };

  const poses = {
    inicio: { pos: [6.5, 4.6, 9.5], obj: [0, 2.6, 0] },
    intro: { pos: [6.5, 4.6, 9.5], obj: [0, 2.6, 0] },
    plano: { pos: [14, 11, 16], obj: [0, 2.6, 0], fov: 26, kv: 1.6 },
    agua: { pos: [3.2, 5.8, 6.2], obj: [-1.2, 3.8, 0.4], kv: 1.5 },
    tambor: { pos: [2.6, 3.0, 7.4], obj: [0, 2.55, 0.5], kv: 1.5 },
    centrifugado: { pos: [4.5, 3.2, 7.0], obj: [0, 2.55, 0.5], kv: 1.5 },
    motor: { pos: [6.0, 1.6, -6.8], obj: [0.4, 1.4, -2.5], kv: 1.5 },
    estabilidad: { pos: [7.2, 3.4, 4.6], obj: [0, 2.4, 0], kv: 1.5 },
    desague: { pos: [-0.2, 1.7, 6.6], obj: [-1.3, 0.7, 1.2], kv: 1.4 },
    dato: { pos: [4.8, 4.0, 7.6], obj: [0, 2.6, 0] },
    resumen: { pos: [6.0, 4.4, 8.6], obj: [0, 2.6, 0] },
    cierre: { pos: [6.8, 7.2, 10.8], obj: [0, 4.4, 0] },
  };

  const has = (s, c) => s.linea.some(x => x.cue === c);
  const en = (s, c, t) => s.cue === c ? suave(0, 0.8, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;

  function actualizar(t, s) {
    // apertura de puerta solo en intro/plano
    bis.rotation.y = -1.2 * Math.max(en(s, 'plano', t), en(s, 'intro', t) * 0.0);
    const cerrada = !['plano', 'inicio'].includes(s.cue);
    trabaLuz.material.emissiveIntensity = cerrada ? 1.5 : 0;

    // nivel de agua: se llena en 'agua', se mantiene en 'tambor', baja en centrifugado/desagüe
    const lleno = Math.max(s.prog('agua', t), s.cue === 'tambor' ? 1 : 0);
    const vacia = Math.max(s.prog('desague', t), s.cue === 'centrifugado' || s.cue === 'motor' || s.cue === 'estabilidad' ? 1 : 0, s.cue === 'resumen' || s.cue === 'cierre' ? 1 : 0);
    const nivel = Math.max(0, (has(s, 'agua') ? lleno : (s.cue === 'tambor' ? 1 : 0)) * (1 - vacia * (s.cue === 'desague' ? 1 : (s.cue === 'tambor' ? 0 : 1))));
    const h = 0.05 + nivel * 1.05;
    agua.scale.y = h; agua.position.y = -1.45 + h / 2; aguaMat.opacity = nivel > 0.02 ? 0.45 : 0;
    chorroMat.opacity = s.cue === 'agua' ? 0.8 * (1 - s.prog('agua', t) * 0.6) : 0;
    espuma.forEach((b, i) => {
      b.position.set((hash(i) - 0.5) * 2.6 + Math.sin(t * 2 + i) * 0.05, -1.45 + h + 0.03 + Math.sin(t * 3 + i) * 0.03, (hash(i + 30) - 0.5) * 2.4);
      b.material.opacity = nivel * (s.cue === 'agua' || s.cue === 'tambor' ? 0.85 : 0.4);
    });

    // giro del tambor: vaivén lento en lavado, muy rápido en centrifugado
    let w = 0;
    if (s.cue === 'tambor' || s.cue === 'agua' || s.cue === 'dato') w = Math.sin(t * 0.9) > 0 ? 2.2 : -2.2;
    if (s.cue === 'centrifugado' || s.cue === 'estabilidad') w = 6 + 18 * suave(0, 2, t - s.ini);
    if (s.cue === 'motor') w = 6;
    if (s.cue === 'resumen') w = 3;
    tambor.userData.ang = (tambor.userData.ang || 0);
    tambor.rotation.z = (s.cue === 'tambor' || s.cue === 'agua' || s.cue === 'dato') ? Math.sin(t * 0.9) * 2.6 : t * w * 0.35;
    polea.rotation.z = tambor.rotation.z; motor.children[1].rotation.y = tambor.rotation.z * 8;

    // ropa: cae con las paletas en lavado, pegada a la pared en centrifugado
    const centr = (s.cue === 'centrifugado' || s.cue === 'estabilidad' || s.cue === 'motor') ? suave(0, 1.5, t - s.ini) : 0;
    prendas.forEach((p, i) => {
      const caidas = Math.sin(t * 2.2 + p.userData.fase);
      const r = p.userData.r * (1 - centr) + 1.15 * centr;
      const a = p.userData.fase + (1 - centr) * (0.6 * caidas) - tambor.rotation.z * (1 - centr) * 0.0;
      p.position.set(Math.cos(a - Math.PI / 2) * r * (1 - centr) + Math.cos(a) * r * centr, (Math.sin(a - Math.PI / 2) * r - 0.35 * (1 - centr) * (0.5 + 0.5 * caidas)) * (1 - centr) + Math.sin(a) * r * centr, p.userData.z);
      p.rotation.set(t * 0.7 + i, t * 0.5, 0);
    });

    // gotas expulsadas en centrifugado
    const vg = s.cue === 'centrifugado' ? suave(0.8, 1.8, t - s.ini) : 0;
    gotas.forEach((g, i) => {
      const f = (t * 1.6 + hash(i)) % 1, a = hash(i + 50) * Math.PI * 2;
      const r = 1.45 + f * 0.25;
      g.position.set(Math.cos(a) * r, Math.sin(a) * r, (hash(i + 70) - 0.5) * 2.4);
      g.material.opacity = vg * (1 - f);
    });
    flechas.forEach(({ f }) => f.visible = s.cue === 'centrifugado' && t - s.ini > 1.5);

    // vibración y estabilidad
    const vib = s.cue === 'estabilidad' ? 0.04 : (s.cue === 'centrifugado' ? 0.02 : 0);
    tina.position.x = Math.sin(t * 40) * vib; tina.position.y = 2.55 + Math.cos(t * 37) * vib;
    resortes.forEach(r => { r.position.y = tina.position.y + 1.6; r.scale.y = 5.2 - r.position.y - 0.1; });
    amort.forEach(a => a.children[1].position.y = 0.9 + (tina.position.y - 2.55) * 3);

    // desagüe
    const vd = s.cue === 'desague' ? 1 : 0;
    impulsor.rotation.x = t * 30 * vd;
    flujoDes.material.opacity = vd * 0.8;
    cajon.position.z = 1.4 + (s.cue === 'agua' ? 0 : 0);
  }

  return { poses, etiquetas, actualizar };
}
