// Escena 3D: la grúa torre (base, mástil por tramos, pluma y contrapluma, contrapeso, carro, giro, gancho)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const AM = mat('#f2c230', { metalness: 0.4, roughness: 0.5 });
  const barra = (x1, y1, z1, x2, y2, z2, r, m, par) => { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2); const L = a.distanceTo(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); (par || H.scene).add(c); return c; };

  // zapata
  const zap = caja(2.0, 0.4, 2.0, mat('#a8a39a', { roughness: 0.9 }), 0, 0.2, 0);
  caja(10, 0.05, 6, mat('#6b5a45', { roughness: 0.95 }), 1.5, 0.0, 0);
  // mástil por tramos (celosía)
  const S = 0.28, HT = 0.9, NT = 6, tramos = [];
  for (let k = 0; k < NT; k++) {
    const g = grupo(0, 0.4 + k * HT, 0); tramos.push(g);
    for (const [x, z] of [[-S, -S], [S, -S], [S, S], [-S, S]]) barra(x, 0, z, x, HT, z, 0.035, AM, g);
    barra(-S, 0, S, S, HT, S, 0.02, AM, g); barra(S, 0, -S, -S, HT, -S, 0.02, AM, g);
    barra(S, 0, S, S, HT, -S, 0.02, AM, g); barra(-S, 0, -S, -S, HT, S, 0.02, AM, g);
  }
  const TOP = 0.4 + NT * HT;
  // parte giratoria
  const GI = grupo(0, TOP, 0);
  const corona = cil(0.42, 0.42, 0.15, mat('#3a4048', { metalness: 0.6 }), 0, 0.07, 0, GI);
  const cabina = caja(0.5, 0.45, 0.45, mat('#e8ebef'), 0.1, 0.4, 0.5, GI);
  const vidrio = caja(0.05, 0.3, 0.35, mat('#6fb6e8', { metalness: 0.2 }), 0.36, 0.42, 0.5, GI);
  // torreta
  barra(0, 0.15, 0, 0, 1.3, 0, 0.05, AM, GI);
  // pluma (hacia +X) y contrapluma (hacia -X): celosía triangular
  const LP = 5.0, LC = 2.0;
  for (const [x0, x1] of [[0, LP], [-LC, 0]]) {
    barra(x0, 0.2, 0.18, x1, 0.2, 0.18, 0.03, AM, GI); barra(x0, 0.2, -0.18, x1, 0.2, -0.18, 0.03, AM, GI); barra(x0, 0.55, 0, x1, 0.55, 0, 0.03, AM, GI);
    for (let x = x0; x < x1 - 0.01; x += 0.5) { barra(x, 0.2, 0.18, x + 0.5, 0.55, 0, 0.015, AM, GI); barra(x, 0.2, -0.18, x + 0.5, 0.55, 0, 0.015, AM, GI); }
  }
  barra(0, 1.3, 0, LP * 0.7, 0.55, 0, 0.015, mat('#7a828c'), GI); barra(0, 1.3, 0, -LC, 0.55, 0, 0.015, mat('#7a828c'), GI);
  // contrapesos
  const contra = []; for (let i = 0; i < 3; i++) contra.push(caja(0.25, 0.5, 0.5, mat('#9aa3ad', { roughness: 0.9 }), -LC + 0.2 + i * 0.27, -0.05, 0, GI));
  // carro, cable, gancho y carga
  const CR = grupo(2.5, 0.12, 0, GI);
  caja(0.4, 0.12, 0.5, mat('#3a4048'), 0, 0, 0, CR);
  const cable = cil(0.012, 0.012, 1, mat('#2b2f36'), 0, 0, 0, CR);
  const GA = grupo(0, -2, 0, CR);
  caja(0.22, 0.25, 0.15, mat('#d64a2b'), 0, 0, 0, GA);
  const gancho = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16, PI * 1.4), mat('#3a4048', { metalness: 0.7 })); gancho.position.y = -0.2; GA.add(gancho);
  const CG = grupo(0, -0.55, 0, GA);
  caja(0.7, 0.08, 0.7, mat('#8a6a42'), 0, -0.04, 0, CG);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) caja(0.2, 0.22, 0.2, mat('#c25a3a', { roughness: 0.9 }), -0.22 + i * 0.22, 0.11, -0.22 + j * 0.22, CG);
  for (const [x, z] of [[-0.32, -0.32], [0.32, -0.32], [0.32, 0.32], [-0.32, 0.32]]) barra(x, 0.1, z, 0, 0.5, 0, 0.008, mat('#2b2f36'), CG);
  // tramo nuevo que sube (para el cue del mástil)
  const nuevo = grupo(2.2, 0.4, 1.4); nuevo.visible = false;
  for (const [x, z] of [[-S, -S], [S, -S], [S, S], [-S, S]]) barra(x, 0, z, x, HT, z, 0.035, mat('#ffd24a', { emissive: new THREE.Color('#ffb020'), emissiveIntensity: 0.4 }), nuevo);
  // flechas de momento (balanza)
  const fCarga = H.flecha(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 0), 0.9, '#ff5c5c'); fCarga.visible = false;
  const fContra = H.flecha(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 0), 0.9, '#5cb8ff'); fContra.visible = false;
  // anclaje
  const pernos = []; for (const [x, z] of [[-S, -S], [S, -S], [S, S], [-S, S]]) pernos.push(sb(esfera(0.07, basic('#ff5c5c', 0), x, 0.42, z)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Pluma', 3.2, TOP + 1.25, 0, G), e('Contrapeso', -1.7, TOP + 1.15, 0, G), e('Cabina', 0.9, TOP - 0.25, 0.6, G), e('Carro y gancho', 3.7, TOP - 1.4, 0, G), e('Mástil', -0.9, 2.6, 0.3, G), e('Base de concreto', 1.6, 0.75, 1.2, G)],
    base: [e('Anclada a una base de concreto', 0, 1.75, 1.2)],
    mastil: [e('El mástil crece por tramos', 0.9, 2.2, 1.2)],
    contrapeso: [e('Carga de un lado, contrapeso del otro', 0.9, TOP + 1.55, 0)],
    carro: [e('Más lejos, menos peso puede llevar', 2.5, TOP + 1.2, 0)],
    gancho: [e('Un cabrestante sube el cable', 3.3, TOP - 0.35, 0.3)],
    giro: [e('Gira entera sobre una corona', 0, TOP + 1.45, 0)],
    resumen: [e('1. Base firme', -0.6, 1.4, 1.2), e('2. Equilibrio con contrapeso', 0.6, TOP + 1.55, 0), e('3. Carro, gancho y giro', 3.6, TOP - 0.6, 0)],
  };
  const poses = {
    inicio: { pos: [6, 5, 12], obj: [1.5, 3, 0] },
    intro: { pos: [5.5, 2.2, 8], obj: [1.6, 3.2, 0] },
    plano: { pos: [1.4, 3.8, 14], obj: [1.4, 3.4, 0], fov: 40 },
    base: { pos: [2.6, 2.0, 5.2], obj: [0, 0.9, 0] },
    mastil: { pos: [2.6, 1.1, 3.9], obj: [0.7, 1.5, 0] },
    contrapeso: { pos: [1.2, TOP + 0.6, 7.6], obj: [1.0, TOP + 0.2, 0] },
    carro: { pos: [2.6, TOP + 0.2, 7.2], obj: [2.6, TOP - 0.6, 0] },
    gancho: { pos: [3.6, TOP - 0.6, 6.6], obj: [2.6, TOP - 1.2, 0] },
    giro: { pos: [6.5, TOP + 2.0, 10.5], obj: [0.6, TOP - 1.6, 0] },
    resumen: { pos: [1.4, 3.8, 14], obj: [1.4, 3.4, 0] },
    cierre: { pos: [1.4, 6.0, 15], obj: [1.4, 5.0, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    // carro a lo largo de la pluma
    let xc = 2.5; if (c === 'carro') xc = 1.4 + 3.2 * (0.5 - 0.5 * Math.cos(dt * 0.9));
    CR.position.x = xc;
    // cable: largo del gancho
    let Lc = 2.0; if (c === 'gancho') Lc = 3.6 - 2.2 * Math.min(1, dt / 4); if (c === 'intro' || c === 'cierre') Lc = 2.0 + 0.4 * Math.sin(t * 0.6);
    GA.position.y = -Lc; cable.scale.y = Lc; cable.position.y = -Lc / 2;
    // giro
    GI.rotation.y = c === 'giro' ? -dt * 0.35 : (c === 'intro' || c === 'resumen' || c === 'cierre') ? 0.25 * Math.sin(t * 0.3) : 0;
    // tramo nuevo sube por un costado
    nuevo.visible = c === 'mastil';
    if (c === 'mastil') { const u = Math.min(1, dt / 5); nuevo.position.set(1.4, 0.4 + u * 3.6, 1.2); }
    // flechas de equilibrio
    const eq = c === 'contrapeso';
    fCarga.visible = eq; fContra.visible = eq;
    if (eq) { const w = new THREE.Vector3(); CR.getWorldPosition(w); fCarga.position.set(w.x, TOP - 0.2, 0.6); const v = new THREE.Vector3(-LC + 0.5, 0, 0).applyMatrix4(GI.matrixWorld); fContra.position.set(v.x, TOP - 0.2, 0.6); }
    pernos.forEach(p => p.material.opacity = c === 'base' ? 0.6 + 0.4 * Math.sin(t * 5) : 0);
    void zap; void corona; void cabina; void vidrio; void contra; void tramos; void gancho;
  }
  return { poses, etiquetas, actualizar };
}
