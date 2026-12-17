// Escena 3D: la tuneladora (cabeza de corte, escudo, rezaga, cilindros de empuje, erector y dovelas)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const Y = 1.5, R = 1.15;

  // roca: fondo, piso, techo y frente por excavar (corte abierto hacia la cámara)
  const roca = mat('#7a6a58', { roughness: 0.95 });
  caja(16, 4.4, 0.8, roca, 0, Y, -1.75);
  caja(16, 0.5, 3.6, roca, 0, Y - R - 0.25, -0.2);
  const frenteM = new THREE.MeshStandardMaterial({ color: '#8a7964', roughness: 0.95, transparent: true, opacity: 1 });
  const frente = caja(4.0, 2.6, 2.4, frenteM, 6.4, Y, -0.7);

  // máquina (se mueve en X durante el avance)
  const M = grupo(0, 0, 0);
  const escudo = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3.0, 40, 1, true, PI / 2, PI), mat('#e0a32e', { metalness: 0.4, side: THREE.DoubleSide }));
  escudo.rotation.z = PI / 2; escudo.position.set(2.6, Y, 0); M.add(escudo);
  // cabeza de corte
  const CAB = grupo(4.2, Y, 0, M);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.25, 40), mat('#d8892e', { metalness: 0.5 })); disco.rotation.z = PI / 2; CAB.add(disco);
  const rueda = grupo(0.14, 0, 0, CAB);
  for (let i = 0; i < 6; i++) { const r = caja(0.08, 2 * R - 0.1, 0.18, mat('#5a4a3a', { metalness: 0.5 }), 0, 0, 0, rueda); r.rotation.x = i * PI / 6; }
  const cortadores = []; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 0.25 + (i / 14) * 0.8; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14), mat('#c9ced6', { metalness: 0.9 })); d.rotation.z = PI / 2; d.position.set(0.05, rr * Math.cos(a), rr * Math.sin(a)); rueda.add(d); cortadores.push(d); }
  // cilindros de empuje
  const gatos = [];
  for (const a of [0.6, 1.6, 2.6]) {
    const yy = Y + 0.85 * Math.cos(a), zz = -0.85 * Math.sin(a) * 0.6;
    const cuerpoG = cil(0.07, 0.07, 0.8, mat('#2b2f36', { metalness: 0.6 }), 0, 0, 0, M); cuerpoG.rotation.z = PI / 2; cuerpoG.position.set(1.4, yy, zz);
    const vas = cil(0.04, 0.04, 1, mat('#c9ced6', { metalness: 0.9 }), 0, 0, 0, M); vas.rotation.z = PI / 2;
    gatos.push({ vas, yy, zz });
  }
  // erector con una dovela
  const ER = grupo(0.6, Y, 0, M);
  caja(0.1, 0.9, 0.1, mat('#3a4250'), 0, 0.45, 0, ER);
  const dovela = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.42, 12, 1, true, 0, PI / 3), mat('#c9c4ba', { roughness: 0.8, side: THREE.DoubleSide }));
  dovela.rotation.z = PI / 2; ER.add(dovela);
  // cinta transportadora y rezaga
  const cinta = caja(6.5, 0.06, 0.4, mat('#24272c'), 0.8, Y - 0.85, 0.2);
  void cinta;
  const rezaga = []; for (let i = 0; i < 30; i++) rezaga.push(sb(caja(0.12, 0.09, 0.12, mat('#8a7964'), 0, 0, 0)));
  const polvo = []; for (let i = 0; i < 16; i++) polvo.push(sb(esfera(0.05, basic('#c9b89a', 0), 0, 0, 0)));

  // anillos del túnel ya revestido (solo mitad de atrás)
  const anillos = [];
  for (let k = 0; k < 12; k++) {
    const g = grupo(-5.4 + k * 0.48, Y, 0);
    for (let j = 0; j < 3; j++) { const sgm = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, 0.44, 10, 1, true, PI / 2 + j * PI / 3, PI / 3 - 0.03), mat(['#c9c4ba', '#bdb7ac', '#d3cec4'][j], { roughness: 0.8, side: THREE.DoubleSide })); sgm.rotation.z = PI / 2; g.add(sgm); }
    anillos.push(g);
  }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Cabeza de corte', 3.9, 2.75, 0.4, G), e('Escudo', 2.0, 3.25, -0.6, G), e('Cilindros de empuje', 1.3, 0.6, 1.1, G), e('Anillos de dovelas', -2.8, 3.0, -0.6, G), e('Cinta de rezaga', -1.4, 0.85, 1.2, G)],
    corte: [e('Discos que trituran la roca', 4.4, 2.8, 0.6)],
    rezaga: [e('Los escombros salen por la cinta', 1.2, 2.6, 0.4)],
    empuje: [e('Empuja contra el último anillo', 1.0, 2.6, 0.4)],
    anillo: [e('El erector arma un anillo nuevo', 0.4, 2.6, 0.4)],
    avance: [e('Excava, empuja y reviste, sin parar', 1.6, 2.85, 0.4)],
    resumen: [e('1. Tritura la roca', 4.6, 3.2, 0), e('2. Saca los escombros', 0.6, 3.2, 0), e('3. Reviste con anillos', -3.0, 3.2, 0)],
  };
  const poses = {
    inicio: { pos: [3, 3.6, 9], obj: [1, Y, 0] },
    intro: { pos: [6.0, 2.4, 5.6], obj: [3.6, Y, 0] },
    plano: { pos: [0.4, 2.8, 11.5], obj: [0.4, Y, 0], fov: 38 },
    corte: { pos: [7.4, 2.3, 3.9], obj: [4.3, Y + 0.3, 0] },
    rezaga: { pos: [1.6, 2.0, 5.8], obj: [1.4, Y - 0.3, 0] },
    empuje: { pos: [1.4, 2.0, 5.0], obj: [1.2, Y, 0] },
    anillo: { pos: [0.6, 1.9, 4.6], obj: [0.4, Y, 0] },
    avance: { pos: [1.0, 2.6, 9.0], obj: [1.0, Y, 0] },
    resumen: { pos: [0.6, 2.8, 11.5], obj: [0.6, Y + 0.2, 0] },
    cierre: { pos: [0.6, 4.6, 12], obj: [0.6, Y + 1.6, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const gira = !['plano', 'anillo', 'empuje'].includes(c) || c === 'empuje';
    rueda.rotation.x = gira ? t * 1.2 : 0; disco.rotation.y = 0;
    // ciclo: empuje (0..1) y armado (1..2)
    let ext = 0.15;
    if (c === 'empuje' || c === 'avance' || c === 'resumen') ext = 0.15 + 0.5 * ((c === 'empuje' ? dt * 0.25 : t * 0.2) % 1);
    const xM = (c === 'empuje' || c === 'avance' || c === 'resumen') ? ext - 0.15 : 0;
    M.position.x = xM;
    gatos.forEach(g => { const L = 0.6 + ext; g.vas.scale.y = L; g.vas.position.set(1.0 - L / 2 + 0.0, g.yy, g.zz); });
    // erector: lleva la dovela desde abajo hasta su lugar
    const k = c === 'anillo' ? Math.min(1, (dt % 4) / 3) : 0.0;
    ER.rotation.x = (c === 'anillo' ? -PI * 0.9 + k * PI * 0.9 : -PI * 0.9);
    dovela.visible = c === 'anillo' || c === 'plano';
    // anillos (el último aparece al armar)
    anillos.forEach((a, i) => a.visible = i < 11 || c === 'anillo' && k > 0.95 || c === 'avance' || c === 'resumen' || c === 'cierre');
    // rezaga sobre la cinta hacia atrás
    const sale = ['corte', 'rezaga', 'avance', 'resumen', 'intro'].includes(c);
    rezaga.forEach((r, i) => { const u = (t * 0.35 + i / rezaga.length) % 1; r.position.set(4.0 - u * 6.5 + xM, Y - 0.78, 0.2 + 0.1 * Math.sin(i)); r.visible = sale; r.rotation.y = i; });
    polvo.forEach((p, i) => { const u = (t * 0.8 + i / polvo.length) % 1; p.position.set(4.5 + xM + u * 0.3, Y + 0.9 * Math.cos(i * 2.2) * (1 - u * 0.3), 0.6 + 0.5 * Math.sin(i * 2.2)); p.material.opacity = (c === 'corte' || c === 'intro') ? 0.7 * (1 - u) : 0; });
    frenteM.opacity = c === 'corte' || c === 'intro' ? 0.3 : 1; frenteM.depthWrite = frenteM.opacity === 1; void frente; void cortadores; void escudo;
  }
  return { poses, etiquetas, actualizar };
}
