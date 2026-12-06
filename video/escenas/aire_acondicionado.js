// Escena 3D: el aire acondicionado (split) por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // pared y piso: interior a la izquierda (x<0), exterior a la derecha
  sb(caja(0.3, 6.5, 5, tr('#c9b79c', 0.45), 0, 3.25, 0));
  caja(7, 0.1, 5, mat('#d8c7a8', { roughness: 0.9 }), -3.6, 0.05, 0);
  caja(6, 0.1, 5, mat('#8f9aa3', { roughness: 0.95 }), 3.1, 0.05, 0);

  // ----- unidad interior -----
  const UI = grupo(-1.1, 4.9, 0);
  sb(caja(1.5, 1.1, 3.6, tr('#f4f6f8', 0.3), 0, 0, 0, UI));
  const serp = (g, x, y0, z0, z1, n, paso, color, r = 0.05) => {
    const pts = []; for (let i = 0; i < n; i++) { const y = y0 - i * paso; pts.push(new THREE.Vector3(x, y, i % 2 ? z1 : z0), new THREE.Vector3(x, y, i % 2 ? z0 : z1)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 300, r, 6), mat(color, { metalness: 0.6, roughness: 0.35, emissive: color, emissiveIntensity: 0.15 })); g.add(m); return m;
  };
  serp(UI, 0.15, 0.4, -1.6, 1.6, 6, 0.14, '#4aa3df');
  for (let i = 0; i < 26; i++) sb(caja(0.5, 0.85, 0.01, tr('#cfe6f7', 0.35), 0.15, 0.05, -1.6 + i * 0.128, UI)); // aletas
  const turbina = grupo(-0.25, -0.2, 0, UI);
  cil(0.24, 0.24, 3.2, mat('#7c858f'), 0, 0, 0, turbina).rotation.x = Math.PI / 2;
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; caja(0.03, 0.14, 3.2, mat('#aab2bc'), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0, turbina).rotation.z = a; }
  const bandeja = caja(0.6, 0.06, 3.4, mat('#9aa3ad'), 0.15, -0.5, 0, UI);

  // ----- unidad exterior -----
  const UE = grupo(2.6, 1.3, 0);
  sb(caja(1.7, 2.2, 3.4, tr('#e8ecef', 0.25), 0, 0, 0, UE));
  const comp = cil(0.42, 0.42, 1.3, mat('#23272e', { metalness: 0.5, roughness: 0.4 }), -0.2, -0.4, 1.05, UE);
  cil(0.3, 0.3, 0.15, mat('#3d4550'), -0.2, 0.3, 1.05, UE);
  serp(UE, 0.7, 0.95, -1.5, 0.45, 12, 0.165, '#e0623a');
  for (let i = 0; i < 20; i++) sb(caja(0.25, 2.0, 0.01, tr('#f3d2c6', 0.3), 0.7, 0, -1.5 + i * 0.1, UE));
  const helice = grupo(0.1, 0, -0.5, UE);
  cil(0.12, 0.12, 0.2, mat('#3d4550'), 0, 0, 0, helice).rotation.z = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const p = caja(0.04, 0.85, 0.3, mat('#59616c'), 0, 0, 0, helice); const g = grupo(0, 0, 0, helice); g.add(p); p.position.y = 0.45; p.rotation.y = 0.5; g.rotation.x = k * Math.PI * 2 / 3; }
  const valv = caja(0.22, 0.22, 0.22, mat('#d6a33a', { metalness: 0.7 }), -0.55, 0.75, -1.3, UE);

  // ----- circuito del refrigerante (puntos del recorrido, coordenadas del mundo) -----
  const pt = (x, y, z) => new THREE.Vector3(x, y, z);
  const tramos = [
    { c: '#7fd0ff', p: [pt(-0.95, 5.3, -1.5), pt(-0.95, 5.0, 1.5), pt(-0.95, 4.6, -1.5), pt(-0.95, 4.5, 1.6)] },                 // evaporador: frío
    { c: '#4f86d0', p: [pt(-0.95, 4.5, 1.6), pt(0.6, 4.4, 1.6), pt(1.6, 2.2, 1.4), pt(2.4, 1.9, 1.05)] },                        // gas frío al compresor
    { c: '#ff5a24', p: [pt(2.4, 1.9, 1.05), pt(3.0, 2.3, 0.6), pt(3.3, 2.25, 0.45), pt(3.3, 1.6, -1.5), pt(3.3, 0.9, 0.45), pt(3.3, 0.4, -1.5)] }, // gas caliente, condensador
    { c: '#f2994a', p: [pt(3.3, 0.4, -1.5), pt(2.4, 0.6, -1.5), pt(2.05, 2.05, -1.3)] },                                           // líquido tibio a la válvula
    { c: '#bfe8ff', p: [pt(2.05, 2.05, -1.3), pt(1.2, 2.6, -1.5), pt(0.4, 4.9, -1.6), pt(-0.95, 5.3, -1.5)] },                    // mezcla fría de regreso
  ];
  const tubos = tramos.map(tm => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tm.p, false, 'catmullrom', 0.1), 80, 0.045, 6), mat('#b87333', { metalness: 0.8, roughness: 0.3 })); H.scene.add(m); return new THREE.CatmullRomCurve3(tm.p, false, 'catmullrom', 0.1); });
  const largos = tubos.map(c => c.getLength()), total = largos.reduce((a, b) => a + b, 0);
  const gotasR = []; for (let i = 0; i < 60; i++) gotasR.push(esfera(0.07, mat('#fff', { emissive: '#fff', emissiveIntensity: 0.9 }), 0, 0, 0));
  // aire
  const aireIn = [], aireOut = [], aireExt = [];
  for (let i = 0; i < 26; i++) { aireIn.push(sb(esfera(0.06, basic('#ff9a5a'), 0, 0, 0))); aireOut.push(sb(esfera(0.06, basic('#7fd0ff'), 0, 0, 0))); aireExt.push(sb(esfera(0.07, basic('#ff6a3a'), 0, 0, 0))); }
  // desagüe de condensación
  const drenaje = cil(0.035, 0.035, 2.2, mat('#d9dee4'), 0.5, 3.6, -1.2); drenaje.rotation.z = 0.9;
  const gotasA = []; for (let i = 0; i < 6; i++) gotasA.push(sb(esfera(0.05, basic('#6ec1f2'), 0, 0, 0)));
  // persona/termómetro simple: sofá
  caja(2.2, 0.5, 1.2, mat('#5a7fb5', { roughness: 0.9 }), -4.6, 0.4, -0.6); caja(2.2, 0.9, 0.3, mat('#4a6ea3', { roughness: 0.9 }), -4.6, 0.85, -1.2);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Unidad interior', -2.6, 6.1, 0, P), e('Unidad exterior', 4.4, 3.0, 0, P), e('Compresor', 2.4, -0.1, 1.9, P), e('Válvula de expansión', 1.4, 3.3, -2.0, P), e('Tubos de cobre', 0.9, 4.0, 2.2, P)],
    evaporador: [e('Serpentín frío: absorbe el calor del cuarto', -1.3, 6.1, 0)],
    compresor: [e('Compresor: aprieta el gas y lo calienta', 2.5, 0.0, 2.0)],
    condensador: [e('Bota el calor a la calle', 4.4, 3.0, -0.4)],
    valvula: [e('Válvula: baja la presión y enfría', 1.6, 3.3, -1.6)],
    agua: [e('Agua del aire: gotea afuera', 1.6, 3.1, -1.2)],
    resumen: [e('1. Roba calor adentro', -2.0, 6.1, 0), e('2. Lo lleva por los tubos', 0.8, 3.9, 2.2, P), e('3. Lo bota afuera', 4.4, 3.0, 0)],
  };
  const poses = {
    inicio: { pos: [1.5, 5.5, 13], obj: [0.6, 3.0, 0] },
    intro: { pos: [-4.5, 4.2, 9.5], obj: [-1.0, 3.8, 0] },
    plano: { pos: [8, 12, 19], obj: [0.6, 2.8, 0], fov: 26, kv: 1.9 },
    evaporador: { pos: [-4.4, 5.0, 4.6], obj: [-1.0, 4.7, 0], kv: 1.5 },
    compresor: { pos: [4.6, 2.2, 5.4], obj: [2.4, 1.2, 0.8], kv: 1.45 },
    condensador: { pos: [6.8, 2.6, 3.4], obj: [2.9, 1.3, -0.4], kv: 1.5 },
    valvula: { pos: [0.8, 3.6, -5.6], obj: [1.6, 2.6, -1.3], kv: 1.45 },
    agua: { pos: [3.4, 4.4, -5.4], obj: [0.6, 3.6, -1.0], kv: 1.5 },
    dato: { pos: [2.0, 5.2, 12], obj: [0.6, 3.0, 0], kv: 1.8 },
    resumen: { pos: [1.5, 5.5, 13], obj: [0.6, 3.0, 0], kv: 1.9 },
    cierre: { pos: [2.5, 8.6, 14.5], obj: [0.6, 5.2, 0], kv: 1.9 },
  };

  function actualizar(t, s) {
    const c = s.cue, on = c !== 'plano' && c !== 'inicio';
    turbina.rotation.z = on ? t * 12 : 0; helice.rotation.x = on ? t * 14 : 0;
    comp.position.x = -0.2 + (on ? Math.sin(t * 50) * 0.006 : 0);
    // refrigerante
    gotasR.forEach((g, i) => {
      let d = ((t * 0.9 + i / 60 * total) % total), k = 0;
      while (d > largos[k]) { d -= largos[k]; k++; }
      g.position.copy(tubos[k].getPointAt(Math.min(1, d / largos[k])));
      g.material.color.set(tramos[k].c); g.material.emissive.set(tramos[k].c); g.visible = on;
    });
    // aire del cuarto: entra tibio por arriba, sale frío por abajo
    const va = on && !['compresor', 'condensador', 'valvula'].includes(c) ? 1 : 0;
    aireIn.forEach((p, i) => { const f = (t * 0.45 + hash(i)) % 1; p.position.set(-2.6 + f * 1.6 - 0.2, 6.4 - f * 0.9, -1.5 + hash(i + 4) * 3.0); p.material.opacity = va * (1 - f) * 0.8; });
    aireOut.forEach((p, i) => { const f = (t * 0.45 + hash(i + 9)) % 1; p.position.set(-1.5 - f * 2.6, 4.2 - f * 2.2, -1.5 + hash(i + 14) * 3.0); p.material.opacity = va * (1 - f) * 0.85; });
    const ve = on && ['condensador', 'compresor', 'resumen', 'dato', 'cierre', 'intro'].includes(c) ? 1 : 0;
    aireExt.forEach((p, i) => { const f = (t * 0.5 + hash(i + 21)) % 1; p.position.set(3.5 + f * 2.2, 0.5 + hash(i + 25) * 1.7 + f * 0.5, -1.4 + hash(i + 29) * 1.9); p.material.opacity = ve * (1 - f) * 0.85; });
    gotasA.forEach((p, i) => { const f = (t * 0.35 + i / 6) % 1; p.position.set(1.45, 2.9 - f * 2.8, -1.2); p.material.opacity = c === 'agua' ? 0.95 : 0; });
    valv.scale.setScalar(c === 'valvula' ? 1.15 + 0.1 * Math.sin(t * 6) : 1);
  }
  return { poses, etiquetas, actualizar };
}
