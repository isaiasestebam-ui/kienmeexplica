// Escena 3D: edificio empotrado vs. edificio con aisladores sísmicos
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const suelo = caja(14, 0.5, 6, mat('#8a6f4e', { roughness: 1 }), 0, -0.25, 0);
  const grieta = caja(0.02, 0.02, 0.02, '#000', 0, 0, 0); grieta.visible = false;
  const N = 6, HP = 1.1, BW = 2.6;
  function edificio(x0, base, colorLosa) {
    const losas = [], cols = [];
    for (let i = 0; i <= N; i++) losas.push(caja(BW, 0.16, 2.4, mat(i === 0 ? '#6b7380' : colorLosa, { roughness: 0.7 }), x0, base + i * HP, 0));
    for (let i = 0; i < N; i++) for (const cx of [-1, 1]) for (const cz of [-1, 1]) cols.push({ m: caja(0.14, HP, 0.14, mat('#c9ced6', { roughness: 0.6 }), x0, 0, 0), i, cx, cz });
    const ventanas = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) ventanas.push({ m: caja(0.5, 0.5, 0.02, new THREE.MeshStandardMaterial({ color: '#9fc4e8', emissive: '#ffe2a8', emissiveIntensity: 0.15 }), 0, 0, 1.22), i, k });
    return { x0, base, losas, cols, ventanas };
  }
  const A = edificio(-3.4, 0.08, '#e8e1d6');    // empotrado
  const B = edificio(3.4, 0.75, '#d6e6ee');     // aislado
  // aisladores
  const ais = [-0.95, 0.95].flatMap(x => [-0.8, 0.8].map(z => {
    const g = grupo(3.4 + x, 0.38, z);
    for (let k = 0; k < 6; k++) cil(0.32, 0.32, 0.05, mat(k % 2 ? '#2a2e35' : '#9aa3ae', { metalness: k % 2 ? 0 : 0.6 }), 0, -0.15 + k * 0.06, 0, g);
    return g;
  }));
  const disip = [-1, 1].map(sz => { const d = cil(0.08, 0.08, 1.4, mat('#ffb020', { metalness: 0.5, emissive: '#000' }), 3.4, 0.4, sz * 1.25); d.rotation.z = Math.PI / 2; return d; });
  const cruz = grupo(3.4, 0.75 + N * HP + 0.2, 0);
  caja(0.9, 0.25, 0.25, mat('#d64545'), 0, 0, 0, cruz); caja(0.25, 0.9, 0.25, mat('#d64545'), 0, 0, 0, cruz).rotation.x = Math.PI / 2;
  cruz.children[1].rotation.set(0, 0, 0); cruz.children[1].scale.set(1, 1, 1); cruz.children[1].geometry = new THREE.BoxGeometry(0.25, 0.25, 0.9);
  // ondas en el suelo
  const ondas = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.02; r.userData.sinBorde = true; H.scene.add(r); return r; });

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.7 }, P = { alto: 0.75 };
  const etiquetas = {
    plano: [e('Empotrado al suelo', -3.4, 8.3, 0, P), e('Con aisladores', 3.4, 8.9, 0, P), e('Aisladores', 6.2, 0.5, 1.4, P)],
    sismo: [e('El suelo se sacude', 0, 1.0, 3.2, G)],
    rigido: [e('La sacudida sube completa', -3.4, 7.9, 0, { alto: 0.7, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    aisladores: [e('Capas de caucho y acero', 3.4, 2.6, 2.2, G)],
    comparacion: [e('Se mueve fuerte', -3.4, 7.9, 0, { alto: 0.7, fondo: 'rgba(214,69,69,0.95)', color: '#fff' }), e('Se mueve lento y suave', 3.4, 8.6, 0, { alto: 0.7, fondo: 'rgba(63,209,139,0.95)' })],
    disipadores: [e('Disipadores: absorben energía', 3.4, 2.6, 2.2, G)],
    peru: [e('Perú: hospitales con aisladores', 2.4, 8.9, 0, G)],
    resumen: [e('Separar el edificio del suelo', 0, 9.3, 0, G)],
  };
  const poses = {
    inicio: { pos: [7, 6, 15], obj: [0, 3.4, 0] }, intro: { pos: [7, 6, 15], obj: [0, 3.4, 0] },
    plano: { pos: [0, 4.5, 21], obj: [0, 3.8, 0], fov: 34 },
    sismo: { pos: [5, 3.5, 12], obj: [0, 1.8, 0] },
    rigido: { pos: [-1, 5, 12], obj: [-3.4, 3.8, 0] },
    aisladores: { pos: [8.8, 3.2, 8.0], obj: [3.4, 1.3, 0] },
    comparacion: { pos: [0, 5, 15.5], obj: [0, 4.0, 0] },
    disipadores: { pos: [8.8, 3.0, 8.4], obj: [3.4, 1.2, 0.4] },
    peru: { pos: [7, 7.0, 14], obj: [2.4, 4.6, 0] },
    resumen: { pos: [0, 5, 16], obj: [0, 4, 0] },
    cierre: { pos: [6, 9, 17], obj: [0, 6.6, 0] },
  };
  function colocar(E, base, dsp) {
    E.losas.forEach((l, i) => { l.position.x = E.x0 + dsp[i]; l.position.y = base + i * HP; });
    E.cols.forEach(c => {
      const a = dsp[c.i], b = dsp[c.i + 1], dx = b - a;
      c.m.position.set(E.x0 + (a + b) / 2 + c.cx * (BW / 2 - 0.15), base + (c.i + 0.5) * HP, c.cz * 1.05);
      c.m.rotation.z = -Math.atan2(dx, HP); c.m.scale.y = Math.hypot(dx, HP) / HP;
    });
    E.ventanas.forEach(v => { v.m.position.set(E.x0 + (dsp[v.i] + dsp[v.i + 1]) / 2 - 0.8 + v.k * 0.8, base + (v.i + 0.5) * HP, 1.22); });
  }
  const SISMO = new Set(['sismo', 'rigido', 'comparacion', 'disipadores', 'aisladores', 'resumen', 'intro']);
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const amp = SISMO.has(s.cue) ? suave(0, 1, t - s.ini) * (1 - suave(s.fin - 0.4, s.fin, t)) * (s.cue === 'intro' ? 0.6 : 1) : 0;
    const g = amp * 0.32 * Math.sin(t * 9) * (0.7 + 0.3 * Math.sin(t * 2.3));
    suelo.position.x = g;
    // empotrado: modo de vibración que crece con la altura
    const dA = []; for (let i = 0; i <= N; i++) dA.push(g + amp * 0.75 * (i / N) ** 1.2 * Math.sin(t * 9 - 0.9 - i * 0.15));
    // aislado: base que se desliza lento, casi rígido
    const gb = amp * 0.12 * Math.sin(t * 3.1);
    const dB = []; for (let i = 0; i <= N; i++) dB.push(gb + amp * 0.03 * (i / N) * Math.sin(t * 3.1 - 0.4));
    colocar(A, 0.08, dA); colocar(B, 0.75, dB);
    ais.forEach(a => { a.position.x = 3.4 + (a.position.x > 3.4 ? 0.95 : -0.95) + (g + gb) / 2; a.rotation.z = -Math.atan2(gb - g, 0.4) * 0.9; });
    disip.forEach(d => { d.position.x = 3.4 + (g + gb) / 2; d.scale.y = 1 + (gb - g) * 0.3; d.material.emissive.set(s.cue === 'disipadores' ? '#ffb020' : '#000').multiplyScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 9))); });
    cruz.visible = s.cue === 'peru' || s.cue === 'cierre'; cruz.position.x = 3.4 + dB[N];
    ondas.forEach((r, k) => { const f = (t * 0.6 + k / 3) % 1; r.scale.setScalar(0.5 + f * 6); r.material.opacity = (1 - f) * 0.6 * en('sismo'); });
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
