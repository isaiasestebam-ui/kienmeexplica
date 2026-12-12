// Escena 3D: el submarino (tanques de lastre, aire comprimido, timones de profundidad)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.25, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI, NIV = 5.0;

  // mar: superficie y fondo
  const sup = sb(caja(30, 0.03, 12, tr('#7cc4ff', 0.45), 0, NIV, 0));
  caja(30, 0.2, 12, mat('#8a7a5a', { roughness: 0.95 }), 0, -2.6, 0);
  const algas = []; for (let i = 0; i < 18; i++) algas.push(caja(0.12, 0.6 + hash(i) * 1.2, 0.12, mat('#2e8b57'), -13 + i * 1.5, -2.2, -3 + hash(i + 3) * 2));
  const peces = []; for (let i = 0; i < 6; i++) peces.push(esfera(0.12, mat('#f2c94c'), 0, 0, 0));
  peces.forEach(p => p.scale.set(2, 1, 1));

  const S = grupo(0, 0, 0);
  // casco exterior translúcido y casco de presión
  const ext = sb(new THREE.Mesh(new THREE.CapsuleGeometry(1.2, 6.4, 8, 24), tr('#33414f', 0.35))); ext.rotation.z = PI / 2; S.add(ext);
  const pres = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 5.6, 8, 24), mat('#9aa3ad', { metalness: 0.5, roughness: 0.35 })); pres.rotation.z = PI / 2; S.add(pres);
  caja(1.4, 1.4, 0.5, mat('#33414f'), 0.6, 1.6, 0, S);
  const peri = cil(0.06, 0.06, 1.0, mat('#22262c'), 0.9, 2.6, 0, S);
  // tanques de lastre (adelante y atrás), con nivel de agua
  const TQ = [-3.2, 3.2].map(x => {
    const caja_ = sb(caja(1.6, 1.9, 2.0, tr('#cfe6ff', 0.25), x, 0, 0, S));
    const agua = sb(caja(1.5, 1, 1.9, basic('#2a7fd6', 0.75), x, 0, 0, S));
    const aire = sb(caja(1.5, 1, 1.9, basic('#e9f6ff', 0.3), x, 0, 0, S));
    const ven = caja(0.4, 0.08, 0.4, mat('#ff8a3c'), x, 1.02, 0, S);
    const ent = caja(0.5, 0.08, 0.5, mat('#3ecf8e'), x, -1.02, 0, S);
    return { x, caja_, agua, aire, ven, ent };
  });
  // botellas de aire comprimido
  const bot = [-1.2, -0.6].map(x => { const b = cil(0.18, 0.18, 1.0, mat('#f2c94c', { metalness: 0.4 }), x, -0.1, 0.55, S); b.rotation.z = PI / 2; return b; });
  // hélice y timones
  const helice = grupo(4.6, 0, 0, S); for (let i = 0; i < 5; i++) { const p = caja(0.08, 0.7, 0.2, mat('#c99a1a', { metalness: 0.6 }), 0, 0.35, 0, grupo(0, 0, 0, helice)); p.parent.rotation.x = i / 5 * PI * 2; p.rotation.y = 0.5; }
  const tim = [3.9, -2.4].map(x => { const g = grupo(x, 0, 0, S); caja(0.7, 0.06, 2.8, mat('#33414f'), 0, 0, 0, g); return g; });
  caja(0.8, 1.4, 0.06, mat('#33414f'), 3.9, 0, 0, S);
  // burbujas
  const burb = []; for (let i = 0; i < 40; i++) burb.push(sb(esfera(0.07, basic('#e9f6ff', 0), 0, 0, 0)));
  const chorro = []; for (let i = 0; i < 30; i++) chorro.push(sb(esfera(0.06, basic('#2a7fd6', 0), 0, 0, 0, S)));
  // flechas peso/empuje
  const fl = (col) => { const g = grupo(0, 0, 0, S); const t = sb(caja(0.14, 1, 0.14, basic(col, 0), 0, 0.5, 0, g)); const p = sb(cil(0.001, 0.3, 0.45, basic(col, 0), 0, 1.2, 0, g)); return { g, t, p }; };
  const fP = fl('#ff5a5a'), fE = fl('#3ecf8e'); fP.g.rotation.z = PI; fP.g.position.set(-0.6, -1.4, 1.4); fE.g.position.set(0.6, 1.4, 1.4);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Tanques de lastre', -3.2, 2.0, 1.6, G), e('Casco de presión', 0, -1.6, 1.6, G), e('Aire comprimido', -1.0, 0.9, 2.0, G), e('Timones', 3.9, 1.5, 1.8, G), e('Hélice', 5.0, -1.3, 0.6, G)],
    flota: [e('Tanques llenos de aire: flota', 0, 7.0, 1.4)],
    sumerge: [e('Se abren las válvulas y entra agua', 0, 2.8, 1.4), e('Más pesado: baja', 3.6, 2.0, 1.6)],
    neutro: [e('Un poco de agua, un poco de aire', 0, 2.8, 1.4), e('Ni sube ni baja', 3.4, 2.1, 1.6)],
    timones: [e('Los timones lo inclinan al avanzar', 2.0, 2.8, 1.4)],
    emerge: [e('El aire comprimido expulsa el agua', 0, 2.8, 1.4), e('Más liviano: sube', 3.6, 2.0, 1.6)],
    presion: [e('Cada 10 m de agua, una atmósfera más', 0, 2.8, 1.4)],
    resumen: [e('1. Entra agua: baja', -3.2, 2.4, 1.4), e('2. Sale agua: sube', 3.2, 2.4, 1.4), e('3. Timones: dirección', 0.6, 3.6, 1.6)],
  };
  const pose = (dy, extra = {}) => ({ pos: [3, 2.6 + dy, 13], obj: [0, dy, 0], ...extra });
  const poses = {
    inicio: { pos: [6, 7, 14], obj: [0, 4.2, 0] },
    intro: { pos: [-6, 5.5, 13], obj: [0, 3.8, 0] },
    plano: { pos: [7, 4, 17], obj: [0, 1.4, 0], fov: 26 },
    flota: { pos: [4, 6.2, 12], obj: [0, 4.4, 0] },
    sumerge: { pos: [5, 3.8, 14], obj: [0, 2.4, 0] },
    neutro: pose(0.6),
    timones: { pos: [7, 1.8, 12], obj: [1.5, 0.4, 0] },
    emerge: { pos: [5, 3.8, 14], obj: [0, 2.4, 0] },
    presion: { pos: [-5, 1.4, 12], obj: [0, 0.8, 0] },
    resumen: { pos: [2, 3.2, 14], obj: [0, 1.6, 0] },
    cierre: { pos: [2, 6, 15], obj: [0, 3.8, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let nivel = 0.1, y = NIV - 0.55, inc = 0, abre = 0, sopla = 0, vel = 0.8, fz = 0;
    if (c === 'intro') { const k = suave(1, 4, dt); nivel = 0.1 + 0.5 * k; y = NIV - 0.55 - 3.8 * suave(1.5, 5, dt); abre = k > 0 && k < 1 ? 1 : 0; }
    if (c === 'plano') { nivel = 0.5; y = 1.2; vel = 0.2; }
    if (c === 'flota') { nivel = 0.05; y = NIV - 0.55; fz = suave(1, 2, dt); }
    if (c === 'sumerge') { const k = suave(0.8, 3, dt); nivel = 0.05 + 0.85 * k; abre = dt > 0.8 && dt < 3.2 ? 1 : 0; y = NIV - 0.55 - 4.6 * suave(1.8, 7, dt); fz = 1; }
    if (c === 'neutro') { nivel = 0.5; y = 0.6 + 0.05 * Math.sin(t); fz = suave(0.5, 1.5, dt); }
    if (c === 'timones') { nivel = 0.5; inc = -0.22 * suave(0.6, 1.6, dt); y = 0.6 - 0.9 * suave(1.2, 6, dt); vel = 1.6; }
    if (c === 'emerge') { const k = suave(0.8, 3, dt); nivel = 0.9 - 0.85 * k; sopla = dt > 0.8 && dt < 3.4 ? 1 : 0; y = 0.4 + (NIV - 0.95) * suave(1.6, 7, dt); fz = 1; }
    if (c === 'presion') { nivel = 0.7; y = 0.2; }
    if (c === 'resumen') { const ph = (dt % 8) / 8; nivel = ph < 0.5 ? 0.2 + 0.6 * suave(0.05, 0.35, ph) : 0.8 - 0.6 * suave(0.55, 0.85, ph); y = 1.6 - 1.2 * Math.sin(ph * 2 * PI); inc = -0.12 * Math.cos(ph * 2 * PI); }
    if (c === 'cierre') { nivel = 0.05; y = NIV - 0.55; }
    S.position.y = y; S.rotation.z = inc;
    helice.rotation.x = t * 6 * vel;
    tim.forEach(g => g.rotation.z = inc * 1.6);
    TQ.forEach(q => {
      const h = 1.8 * nivel;
      q.agua.scale.y = Math.max(0.01, h); q.agua.position.y = -0.9 + h / 2;
      q.aire.scale.y = Math.max(0.01, 1.8 - h); q.aire.position.y = -0.9 + h + (1.8 - h) / 2;
      q.ven.position.y = 1.02 + abre * 0.12; q.ent.position.y = -1.02 - (abre + sopla) * 0.12;
    });
    bot.forEach(b => { b.material.emissive = new THREE.Color('#f2c94c'); b.material.emissiveIntensity = sopla * (0.6 + 0.4 * Math.sin(t * 12)); });
    burb.forEach((b, i) => {
      const f = (t * 0.9 + hash(i)) % 1, q = TQ[i % 2];
      b.position.set(q.x + (hash(i + 1) - 0.5) * 1.2, y + 1.1 + f * (NIV - y - 1.1), (hash(i + 2) - 0.5) * 1.2);
      b.material.opacity = (abre || (c === 'intro' && dt > 1 && dt < 4)) && b.position.y < NIV ? 0.85 * (1 - f) : 0;
    });
    chorro.forEach((b, i) => { const q = TQ[i % 2], f = (t * 1.6 + hash(i)) % 1; b.position.set(q.x + (hash(i + 3) - 0.5) * 0.6, -1.05 - f * 1.4, (hash(i + 5) - 0.5) * 0.6); b.material.opacity = (abre ? 0.8 * (1 - f) : 0) + (sopla ? 0.9 * (1 - f) : 0); b.material.color.set(sopla ? '#e9f6ff' : '#2a7fd6'); if (abre) b.position.y = -1.05 - (1 - f) * 1.4; });
    const peso = 0.8 + nivel * 1.6, emp = 1.6;
    [[fP, peso], [fE, emp]].forEach(([f, L]) => { f.t.scale.y = L; f.t.position.y = (L) / 2; f.p.position.y = L + 0.2; f.t.material.opacity = fz * 0.9; f.p.material.opacity = fz * 0.9; });
    peces.forEach((p, i) => { const a = t * 0.3 + i; p.position.set(-8 + ((t * 0.7 + i * 4) % 18), -1 + hash(i) * 4, -3.5 + hash(i + 2)); void a; });
    sup.position.y = NIV + 0.03 * Math.sin(t * 2); void peri; void algas; void pres;
  }
  return { poses, etiquetas, actualizar };
}
