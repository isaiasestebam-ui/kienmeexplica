// Escena 3D: cómo vuela un avión (sustentación)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const blanco = mat('#eef1f5', { roughness: 0.35, metalness: 0.2 }), azul = mat('#2457a8', { roughness: 0.4 });
  // ----- avión -----
  const av = grupo(0, 4, 0);
  const fus = cil(0.75, 0.75, 9, blanco, 0, 0, 0, av); fus.rotation.z = Math.PI / 2;
  const nariz = esfera(0.75, blanco, 4.5, 0, 0, av); nariz.scale.set(1.6, 1, 1);
  const cola = cil(0.75, 0.2, 2.4, blanco, -5.7, 0.25, 0, av); cola.rotation.z = Math.PI / 2;
  const deriva = caja(1.8, 2.0, 0.12, azul, -6.0, 1.3, 0, av); deriva.rotation.z = -0.35;
  [-1, 1].forEach(sz => {
    const ala = caja(2.0, 0.14, 6.2, blanco, -0.4, -0.25, sz * 3.6, av); ala.rotation.y = sz * 0.45;
    const mot = cil(0.38, 0.32, 1.4, mat('#9aa3ae', { metalness: 0.6 }), 0.4, -0.75, sz * 2.3, av); mot.rotation.z = Math.PI / 2;
    const est = caja(1.0, 0.08, 1.8, blanco, -5.8, 0.3, sz * 1.0, av); est.rotation.y = sz * 0.4;
  });
  for (let k = 0; k < 12; k++) [-1, 1].forEach(sz => esfera(0.08, mat('#2a3340'), 2.8 - k * 0.6, 0.25, sz * 0.72, av));
  // flechas de fuerzas
  const F = (dir, col, o) => H.flecha(new THREE.Vector3(...dir), new THREE.Vector3(...o), 2.5, col);
  const fuerzas = { lift: F([0, 1, 0], '#3fd18b', [0, 4.9, 0]), peso: F([0, -1, 0], '#ff5a4f', [0, 3.1, 0]), emp: F([1, 0, 0], '#3fa9f5', [5.8, 4, 0]), res: F([-1, 0, 0], '#ffb020', [-7.2, 4, 0]) };
  Object.values(fuerzas).forEach(f => f.visible = false);
  // estelas de los motores
  const estela = [];
  for (let i = 0; i < 40; i++) { const s = esfera(0.08, new THREE.MeshBasicMaterial({ color: '#dfe8f5', transparent: true, opacity: 0 })); s.userData = { sinBorde: true, z: (i % 2 ? 1 : -1) * 2.3 }; estela.push(s); }

  // ----- detalle: perfil alar con líneas de corriente -----
  const D = grupo(40, 3, 0);
  const forma = new THREE.Shape();
  const N = 40, perfil = [];
  for (let i = 0; i <= N; i++) { const x = 1 - Math.cos(i / N * Math.PI / 2 * 2) * 0.5 - 0.5; const tt = 0.12 * 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4); const cam = 0.05 * (x < 0.4 ? (2 * 0.4 * x - x * x) / 0.16 : ((1 - 0.8) + 2 * 0.4 * x - x * x) / 0.36); perfil.push([x, cam + tt, cam - tt]); }
  perfil.forEach(([x, yu], i) => i ? forma.lineTo(x * 4 - 2, yu * 4) : forma.moveTo(x * 4 - 2, yu * 4));
  for (let i = perfil.length - 1; i >= 0; i--) forma.lineTo(perfil[i][0] * 4 - 2, perfil[i][2] * 4);
  const perfilG = grupo(0, 0, 0, D);
  const alaD = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 2, bevelEnabled: false }), mat('#d8dde4', { metalness: 0.3, roughness: 0.4, side: THREE.DoubleSide }));
  alaD.position.z = -1; perfilG.add(alaD);
  const flap = caja(0.9, 0.08, 2, mat('#c4cad3', { metalness: 0.3 }), 0, 0, 0, perfilG); flap.visible = false;
  const NL = 11, lineas = [];
  for (let k = 0; k < NL; k++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: k < NL / 2 ? '#ff7a3d' : '#3fa9f5', transparent: true, opacity: 0 })); m.userData = { sinBorde: true, y0: -2.2 + k * 0.44 }; D.add(m); lineas.push(m); }
  const gotas = [];
  for (let i = 0; i < 90; i++) { const s = esfera(0.05, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), 0, 0, 0, D); s.userData = { sinBorde: true, k: i % NL, f: hash(i) }; gotas.push(s); }
  const liftD = H.flecha(new THREE.Vector3(0, 1, 0), new THREE.Vector3(40, 3.3, 1.2), 2, '#3fd18b'); liftD.visible = false;
  const baja = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.4), new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  baja.position.set(0, 0.9, 1.05); baja.userData.sinBorde = true; D.add(baja);
  const alta = baja.clone(); alta.material = baja.material.clone(); alta.material.color.set('#ff7a3d'); alta.position.y = -0.8; D.add(alta);
  // mano
  const mano = grupo(40, 3, 0);
  caja(1.4, 0.3, 1.2, mat('#e2a982', { roughness: 0.7 }), 0, 0, 0, mano);
  for (let k = 0; k < 4; k++) caja(0.9, 0.22, 0.24, mat('#e2a982', { roughness: 0.7 }), 1.1, 0, -0.42 + k * 0.28, mano);
  caja(0.5, 0.22, 0.26, mat('#e2a982', { roughness: 0.7 }), 0.4, 0, 0.8, mano).rotation.y = -0.6;
  cil(0.45, 0.45, 1.6, mat('#2457a8'), -1.4, 0, 0, mano).rotation.z = Math.PI / 2;
  mano.visible = false;

  // función de flujo (aprox.) alrededor del perfil con ángulo a
  function flujo(x, y0, a, turb, t) {
    const ca = Math.cos(a), sa = Math.sin(a);
    // coordenadas en el marco del perfil
    let y = y0;
    const bump = Math.exp(-(x * x) / 2.2);
    const s = y0 >= 0.05 ? 1 : -1;
    y += s * 0.55 * bump / (1 + Math.abs(y0) * 1.6);
    const down = (0.5 + a * 6) * 0.6;
    if (x > -0.4) y -= down * Math.min(1, (x + 0.4) / 3) * (1 / (1 + Math.abs(y0) * 0.7));
    if (turb > 0 && y0 > 0 && x > 0) y += Math.sin(x * 6 + t * 9 + y0 * 3) * 0.25 * turb * Math.min(1, x);
    return y;
  }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.6 }, P = { alto: 1.0 };
  const etiquetas = {
    plano: [e('Sustentación', 0, 7.9, 0, P), e('Peso', 0, 0.1, 0, P), e('Empuje', 9.0, 4.9, 0, P), e('Resistencia', -9.4, 4.9, 0, P)],
    empuje: [e('Empuje de los motores', 3, 6.3, 2.5, G)],
    ala: [e('Perfil alar', 40, 5.2, 1.0, G)],
    flujo: [e('Arriba: menos presión', 40, 5.3, 1.0, { alto: 0.5, fondo: 'rgba(63,169,245,0.95)', color: '#fff' }), e('Abajo: más presión', 40, 0.6, 1.0, { alto: 0.5, fondo: 'rgba(255,122,61,0.95)', color: '#fff' })],
    sustentacion: [e('El aire va hacia abajo… el ala, hacia arriba', 40, 5.5, 1.0, { alto: 0.45 })],
    angulo: [e('Demasiado ángulo: ¡pérdida!', 40, 5.5, 1.0, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    flaps: [e('Flaps: más curva, más sustentación', 40, 5.5, 1.0, { alto: 0.45 })],
    mano: [e('¡Tu mano también vuela!', 40, 5.0, 1.0, G)],
    resumen: [e('Motores → velocidad → ala → sustentación', 0, 7.4, 0, { alto: 0.55 })],
  };
  const poses = {
    inicio: { pos: [9, 7, 14], obj: [0, 4, 0] }, intro: { pos: [9, 7, 14], obj: [0, 4, 0] },
    plano: { pos: [0, 5, 22], obj: [0, 4, 0], fov: 34 },
    empuje: { pos: [9, 6.0, 11], obj: [1.0, 4.4, 1.5] },
    ala: { pos: [40.5, 4.0, 8.5], obj: [40, 3.2, 0] },
    flujo: { pos: [40.5, 3.6, 9.5], obj: [40.5, 3.3, 0] },
    sustentacion: { pos: [40.5, 3.6, 9.5], obj: [40.5, 3.3, 0] },
    angulo: { pos: [40.5, 3.6, 9.5], obj: [40.5, 3.3, 0] },
    flaps: { pos: [40.5, 3.6, 9.5], obj: [40.5, 3.3, 0] },
    mano: { pos: [42, 4.5, 6.5], obj: [40, 3.3, 0] },
    resumen: { pos: [10, 7, 15], obj: [0, 4.4, 0] },
    cierre: { pos: [9, 9.5, 16], obj: [0, 6.4, 0] },
  };
  const DET = new Set(['ala', 'flujo', 'sustentacion', 'angulo', 'flaps', 'mano']);
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    av.position.y = 4 + Math.sin(t * 0.8) * 0.15; av.rotation.z = 0.04 + Math.sin(t * 0.6) * 0.02;
    const vf = Math.max(en('plano'), en('resumen'));
    fuerzas.lift.visible = vf > 0.1 || s.cue === 'sustentacion' && false; fuerzas.peso.visible = vf > 0.1; fuerzas.res.visible = vf > 0.1;
    fuerzas.emp.visible = vf > 0.1 || en('empuje') > 0.1;
    estela.forEach((p, i) => { const f = (t * 0.8 + hash(i)) % 1; p.position.set(-0.4 - f * 9, av.position.y - 0.75 + Math.sin(i) * 0.1, p.userData.z + Math.cos(i) * 0.1); p.material.opacity = (1 - f) * 0.7 * Math.max(en('empuje'), en('intro'), en('resumen'), en('cierre')); });
    // detalle
    const det = DET.has(s.cue);
    let a = 0.06, turb = 0;
    if (s.cue === 'angulo') { a = 0.06 + suave(0.1, 0.6, pc) * 0.3; turb = suave(0.55, 0.75, pc); }
    if (s.cue === 'mano') a = 0.25;
    perfilG.rotation.z = -a; mano.rotation.z = -0.3;
    const vFlap = s.cue === 'flaps' ? suave(0.15, 0.5, pc) : 0;
    flap.visible = vFlap > 0.01; flap.position.set(2.2 + 0.2, -0.15 - 0.2 * vFlap, 0); flap.rotation.z = -0.5 * vFlap;
    alaD.visible = s.cue !== 'mano'; mano.visible = s.cue === 'mano';
    const vl = det ? suave(0.1, 0.8, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const aEf = a + vFlap * 0.12 - turb * 0.15;
    lineas.forEach(m => {
      const y0 = m.userData.y0, pts = [];
      for (let j = 0; j <= 80; j++) { const x = -5 + j * 10 / 80; pts.push(new THREE.Vector3(x, flujo(x, y0, aEf, turb, t), 0.95)); }
      m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 5);
      m.material.opacity = vl * (s.cue === 'ala' ? 0.25 : 0.7);
    });
    gotas.forEach(g => { const f = (g.userData.f + t * 0.3) % 1, x = -5 + f * 10, y0 = lineas[g.userData.k].userData.y0; g.position.set(x, flujo(x, y0, aEf, turb, t), 0.97); g.material.opacity = vl; });
    const pres = Math.max(en('flujo'), en('sustentacion') * 0.6);
    baja.material.opacity = pres * 0.3; alta.material.opacity = pres * 0.3;
    const lift = (s.cue === 'sustentacion' || s.cue === 'angulo' || s.cue === 'flaps' || s.cue === 'mano') ? vl : 0;
    liftD.visible = lift > 0.05;
    liftD.setLength(Math.max(0.3, (1.2 + aEf * 8) * (1 - turb * 0.8)), 0.5, 0.3);
    if (s.cue === 'mano') mano.position.y = 3 + suave(0.2, 0.8, pc) * 0.6;
  }
  return { poses, etiquetas, actualizar };
}
