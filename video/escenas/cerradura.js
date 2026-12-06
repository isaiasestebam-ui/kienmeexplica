// Escena 3D: la cerradura de llave (cilindro de pines)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, suave, mat } = H;
  const laton = mat('#d4a94a', { metalness: 0.8, roughness: 0.3 });
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });
  const Y0 = 2.4, R = 0.8, SH = Y0 + R, TOPE = SH + 1.7, REST = -0.42;
  const XS = [-1.4, -0.7, 0, 0.7, 1.4];
  const LK = [0.55, 0.8, 0.45, 0.9, 0.65];           // largo de cada pin de llave
  const CUT_OK = LK.map(l => R - l);                 // altura del diente correcto
  const CUT_MAL = [0.0, 0.3, 0.05, 0.25, -0.15];     // llave equivocada
  const COL = ['#e05a5a', '#4f86d0', '#6fcf97', '#f2994a', '#bb6bd9'];
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.4, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });

  // carcasa fija
  const carc = caja(4.4, 1.75, 1.1, tr('#9aa3ad', 0.22), 0, SH + 0.85, 0); carc.userData.sinBorde = true;
  const casco = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.22, R + 0.22, 4.4, 40, 1, true), tr('#9aa3ad', 0.2));
  casco.rotation.z = Math.PI / 2; casco.position.set(0, Y0, 0); casco.userData.sinBorde = true; H.scene.add(casco);
  caja(0.25, 4.6, 3.2, mat('#7a4a2a', { roughness: 0.8 }), -2.35, Y0 + 0.4, 0).material.transparent = true; // hoja de la puerta
  H.scene.children[H.scene.children.length - 1].material.opacity = 0.35;

  // rotor (gira con la llave)
  const rotor = grupo(0, Y0, 0);
  const rc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 4.2, 40), tr('#d4a94a', 0.32)); rc.rotation.z = Math.PI / 2; rc.userData.sinBorde = true; rotor.add(rc);
  caja(4.2, 1.15, 0.14, mat('#2a2218'), 0, 0.02, 0, rotor);
  const pinesLlave = XS.map((x, i) => cil(0.13, 0.13, LK[i], mat(COL[i], { metalness: 0.4, roughness: 0.35 }), x, 0, 0, rotor));
  caja(0.2, 0.9, 0.25, acero, 2.25, -0.45, 0, rotor); // leva trasera

  // contrapines y resortes (fijos en la carcasa)
  const contra = XS.map(x => cil(0.13, 0.13, 0.6, mat('#aeb6c0', { metalness: 0.8, roughness: 0.3, emissive: '#ff2a2a', emissiveIntensity: 0 }), x, SH, 0));
  const resortes = XS.map(x => {
    const pts = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * 12; pts.push(new THREE.Vector3(Math.cos(a) * 0.1, k / 60, Math.sin(a) * 0.1)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.018, 5), acero); m.position.set(x, SH, 0); H.scene.add(m); return m;
  });
  // línea de corte
  const corte = caja(4.3, 0.025, 0.5, new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false }), 0, SH, 0); corte.userData.sinBorde = true;
  // pestillo
  const pestillo = caja(0.5, 0.45, 1.6, acero, 2.25, Y0 - 1.35, 0.5);
  caja(0.9, 0.9, 0.3, mat('#59616c', { metalness: 0.5 }), 2.25, Y0 - 1.35, 1.9); // cerradero del marco

  // llaves (dentro del rotor para girar con él)
  const hacerLlave = (cuts, color) => {
    const g = grupo(0, 0, 0, rotor), m = mat(color, { metalness: 0.85, roughness: 0.28 });
    XS.forEach((x, i) => { const top = cuts[i], h = top + 0.55; caja(0.7, h, 0.1, m, x, -0.55 + h / 2, 0, g); });
    caja(0.45, 0.35, 0.1, m, 1.95, -0.38, 0, g);                 // punta
    caja(0.9, 0.5, 0.1, m, -2.2, -0.3, 0, g);                    // cuello
    const cab = cil(0.75, 0.75, 0.12, m, -3.3, -0.1, 0, g); cab.rotation.x = Math.PI / 2;
    return g;
  };
  const llaveOk = hacerLlave(CUT_OK, '#d9b24e'), llaveMal = hacerLlave(CUT_MAL, '#b8c0ca');

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Carcasa (fija)', 2.6, SH + 1.6, 0, P), e('Rotor (gira)', 2.9, Y0, 0, P), e('Resortes', -2.4, SH + 1.5, 0.6, P), e('Contrapines', -2.4, SH + 0.5, 0.6, P), e('Pines', -2.4, Y0 + 0.2, 0.6, P), e('Pestillo', 3.0, Y0 - 1.4, 1.0, P)],
    pines: [e('Los contrapines traban el giro', 0, SH + 2.2, 0.4)],
    llave: [e('Cada diente levanta su pin', 0, Y0 - 1.3, 0.6)],
    linea: [e('Línea de corte: todos alineados', 0, SH + 2.2, 0.4)],
    giro: [e('El rotor gira y mueve el pestillo', 1.2, Y0 - 2.2, 1.0)],
    equivocada: [e('Llave equivocada: no se alinean', 0, SH + 2.2, 0.4)],
    resumen: [e('1. Pines traban', -1.6, SH + 2.2, 0.3), e('2. La llave los alinea', 0, Y0 - 1.4, 0.6), e('3. Gira y abre', 2.6, Y0 - 2.2, 1.0)],
  };
  const poses = {
    inicio: { pos: [3.5, 4.6, 8.5], obj: [0, Y0 + 0.6, 0] },
    intro: { pos: [3.5, 4.6, 8.5], obj: [0, Y0 + 0.6, 0] },
    plano: { pos: [9, 9, 15], obj: [0, Y0 + 0.5, 0], fov: 26, kv: 1.6 },
    pines: { pos: [0.6, SH + 0.8, 5.2], obj: [0, SH + 0.3, 0], kv: 1.45 },
    llave: { pos: [-1.6, Y0 + 0.8, 6.2], obj: [-0.4, Y0 + 0.3, 0], kv: 1.5 },
    linea: { pos: [0.4, SH + 0.3, 4.6], obj: [0, SH, 0], kv: 1.45 },
    giro: { pos: [5.6, Y0 + 0.6, 5.2], obj: [0.8, Y0 - 0.3, 0.3], kv: 1.5 },
    equivocada: { pos: [-0.6, SH + 0.6, 5.4], obj: [0, SH - 0.1, 0], kv: 1.45 },
    dato: { pos: [4.2, 4.8, 7.6], obj: [0, Y0 + 0.5, 0] },
    resumen: { pos: [3.8, 4.4, 8.6], obj: [0, Y0 + 0.4, 0] },
    cierre: { pos: [4.4, 7.0, 10.5], obj: [0, Y0 + 2.2, 0] },
  };

  function actualizar(t, s) {
    const dt = t - s.ini, c = s.cue;
    // qué llave y cuánto ha entrado (0 fuera, 1 dentro)
    let k = 0, mal = false, ang = 0;
    if (c === 'llave') k = suave(0.3, 2.6, dt);
    else if (['linea', 'giro', 'dato', 'resumen', 'cierre'].includes(c)) k = 1;
    else if (c === 'equivocada') { k = suave(0.2, 1.8, dt); mal = true; }
    else if (c === 'intro') k = 0.12 * suave(0.5, 2, dt);
    if (c === 'giro') ang = suave(0.4, 2.2, dt) * Math.PI / 2;
    if (c === 'resumen' || c === 'cierre') ang = (0.5 - 0.5 * Math.cos(t * 1.2)) * Math.PI / 2;
    if (c === 'pines') ang = Math.sin(t * 9) * 0.035;
    if (c === 'equivocada' && dt > 2) ang = Math.sin(t * 11) * 0.045;
    const cuts = mal ? CUT_MAL : CUT_OK, off = -(1 - k) * 5.2;
    llaveOk.visible = !mal && k > 0.01; llaveMal.visible = mal;
    llaveOk.position.x = llaveMal.position.x = off;
    rotor.rotation.x = ang;
    let alineados = true;
    XS.forEach((x, i) => {
      // altura del metal de la llave bajo este pin
      let top = REST;
      XS.forEach((xj, j) => { if (Math.abs(xj + off - x) <= 0.35) top = Math.max(top, cuts[j]); });
      if (Math.abs(1.95 + off - x) <= 0.25) top = Math.max(top, -0.2);
      const base = Math.max(REST, top);
      pinesLlave[i].position.y = base + LK[i] / 2;
      const cima = base + LK[i];                     // relativo al eje del rotor
      const girado = Math.abs(ang) > 0.08;
      const yb = girado ? SH : Y0 + Math.max(cima, R * 0 + cima);
      contra[i].position.y = (girado ? SH : Y0 + cima) + 0.3;
      const cruza = !girado && Math.abs(cima - R) > 0.04;
      if (cruza) alineados = false;
      contra[i].material.emissiveIntensity = (c === 'pines' || c === 'equivocada') && cruza ? 0.9 : 0;
      const arriba = contra[i].position.y + 0.3;
      resortes[i].position.y = arriba; resortes[i].scale.y = Math.max(0.05, TOPE - arriba);
    });
    corte.material.opacity = (c === 'linea' ? 0.55 + 0.35 * Math.sin(t * 5) : (c === 'giro' || c === 'equivocada' || c === 'pines' ? 0.35 : 0));
    corte.material.color.set(alineados ? '#7dff9a' : '#ff5a5a');
    pestillo.position.z = 0.5 - 0.9 * Math.sin(Math.max(0, ang));
  }
  return { poses, etiquetas, actualizar };
}
