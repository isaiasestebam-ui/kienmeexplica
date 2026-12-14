// Escena 3D: el disco SSD (controlador, chips NAND, celda con compuerta flotante que atrapa electrones)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // placa M.2
  const placa = caja(6.4, 0.1, 1.6, mat('#1f7a4d', { roughness: 0.7 }), 0, 0, 0);
  for (let i = 0; i < 12; i++) caja(0.12, 0.11, 0.3, mat('#d9a521', { metalness: 0.7 }), 3.0, 0.005, -0.66 + i * 0.12);
  const ctrl = caja(0.9, 0.12, 0.9, mat('#22262c'), 2.0, 0.11, 0);
  const chips = [-1.6, 0.0].map(x => caja(1.3, 0.14, 1.1, mat('#15171b'), x, 0.12, 0));
  const ram = caja(0.6, 0.1, 0.5, mat('#2b2f36'), -2.8, 0.1, 0);
  // pistas de datos
  const bus = []; for (let i = 0; i < 20; i++) bus.push(sb(esfera(0.04, basic('#59e0ff', 0), 0, 0.2, 0)));
  // vista ampliada: pila de celdas (grupo arriba)
  const Z = grupo(0, 3.0, 0); Z.visible = false;
  const N = 6, celdas = [];
  for (let i = 0; i < N; i++) {
    const g = grupo(-2.15 + i * 0.86, 0, 0, Z); g.scale.setScalar(0.9);
    caja(0.8, 0.25, 0.8, mat('#8d96a1'), 0, -0.6, 0, g);                 // canal
    caja(0.8, 0.08, 0.8, tr('#cfe6ff', 0.4), 0, -0.42, 0, g);              // aislante
    const fg = caja(0.8, 0.22, 0.8, mat('#b06cf0', { roughness: 0.4 }), 0, -0.26, 0, g); // compuerta flotante
    caja(0.8, 0.08, 0.8, tr('#cfe6ff', 0.4), 0, -0.1, 0, g);
    const cg = caja(0.8, 0.22, 0.8, mat('#3ecf8e'), 0, 0.06, 0, g);         // compuerta de control
    const elec = []; for (let k = 0; k < 6; k++) elec.push(sb(esfera(0.07, basic('#ffffff', 0), -0.3 + (k % 3) * 0.3, -0.26, 0.43, g)));
    const bit = sb(caja(0.36, 0.36, 0.04, basic('#ffffff', 0), 0, 0.55, 0.42, g));
    celdas.push({ g, fg, cg, elec, bit, v: [1, 0, 1, 1, 0, 1][i] });
  }
  // disco duro (comparación)
  const HDD = grupo(0, 0.1, 3.2); HDD.visible = false;
  caja(2.4, 0.2, 1.8, mat('#8d96a1', { metalness: 0.6 }), 0, 0, 0, HDD);
  const plato = cil(0.75, 0.75, 0.05, mat('#e9edf2', { metalness: 0.9, roughness: 0.15 }), -0.3, 0.14, 0, HDD, 48);
  const brazo = grupo(0.8, 0.2, 0.6, HDD); caja(1.0, 0.04, 0.08, mat('#22262c'), -0.5, 0, 0, brazo);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Controlador', 2.0, 0.9, 0.6, G), e('Chips de memoria', -0.8, 1.0, 0.6, G), e('Conector', 2.7, 0.7, -0.6, G), e('Caché', -2.5, 0.8, 0.4, G)],
    chips: [e('Aquí viven tus fotos', -0.8, 1.2, 0.6)],
    celda: [e('Cada celda guarda un bit', 0, 4.3, 0)],
    escribir: [e('Escribir: electrones atrapados', 0, 4.3, 0)],
    leer: [e('Con electrones = 0 · Sin electrones = 1', 0, 1.9, 0.6)],
    controlador: [e('El controlador reparte y ordena los datos', 2.0, 1.0, 0.6)],
    hdd: [e('Disco duro: un plato que gira', 0, 1.2, 3.6), e('SSD: sin partes móviles', 0.5, 0.8, 0.6)],
    desgaste: [e('Cada celda aguanta miles de escrituras', 0, 4.3, 0)],
    resumen: [e('1. Celdas atrapan electrones', 0, 4.3, 0), e('2. El controlador organiza', 2.0, 1.0, 0.6), e('3. Sin piezas que se muevan', -1.6, 1.0, 0.8)],
  };
  const poses = {
    inicio: { pos: [3, 4, 5], obj: [0, 0.2, 0] },
    intro: { pos: [-3, 3, 5], obj: [0, 0.2, 0] },
    plano: { pos: [1.5, 5.5, 6], obj: [0, 0.1, 0], fov: 30 },
    chips: { pos: [-0.4, 2.4, 3.2], obj: [-0.8, 0.1, 0] },
    celda: { pos: [0.8, 4.6, 6], obj: [0, 3.0, 0] },
    escribir: { pos: [0.8, 4.6, 6], obj: [0, 3.0, 0] },
    leer: { pos: [0.8, 4.4, 6.2], obj: [0, 2.6, 0] },
    controlador: { pos: [3.4, 2.4, 3.0], obj: [2.0, 0.2, 0] },
    hdd: { pos: [2.6, 4.2, 6.6], obj: [0.4, 0.2, 1.6] },
    desgaste: { pos: [0.8, 4.6, 6], obj: [0, 3.0, 0] },
    resumen: { pos: [1.4, 5.6, 7.5], obj: [0, 1.8, 0] },
    cierre: { pos: [1.4, 6.5, 8.5], obj: [0, 2.8, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const zoom = ['celda', 'escribir', 'leer', 'desgaste', 'resumen'].includes(c);
    Z.visible = zoom; HDD.visible = c === 'hdd';
    const flujo = c === 'controlador' || c === 'intro' || c === 'chips' || c === 'resumen' || c === 'plano' ? 1 : 0;
    bus.forEach((p, i) => { const f = (t * 1.2 + i / 20) % 1, rama = i % 2; const x0 = 2.0, x1 = rama ? -1.6 : 0.0; p.position.set(3.0 + (x0 - 3.0) * Math.min(1, f * 2) + (f > 0.5 ? (x1 - x0) * (f - 0.5) * 2 : 0), 0.2, (rama ? 0.2 : -0.2)); p.material.opacity = flujo * 0.9; });
    ctrl.material.emissive = new THREE.Color('#3b82ff'); ctrl.material.emissiveIntensity = flujo * (0.4 + 0.3 * Math.sin(t * 10));
    chips.forEach((m, i) => { m.material.emissive = new THREE.Color('#b06cf0'); m.material.emissiveIntensity = (c === 'chips' ? 0.5 : flujo * 0.15) * (0.6 + 0.4 * Math.sin(t * 4 + i)); });
    celdas.forEach((ce, i) => {
      let lleno;
      if (c === 'escribir') lleno = suave(0.8 + i * 0.6, 1.4 + i * 0.6, dt) * (1 - ce.v);
      else if (c === 'celda') lleno = i === 2 ? 0 : (1 - ce.v);
      else lleno = 1 - ce.v;
      ce.elec.forEach((p, k) => {
        const llega = c === 'escribir' && lleno > 0 && lleno < 1;
        p.position.y = llega ? -0.6 + 0.34 * lleno : -0.26; p.position.x = -0.3 + (k % 3) * 0.3 + (k > 2 ? 0.15 : 0);
        p.material.opacity = lleno > 0.05 ? 0.95 : 0;
      });
      ce.fg.material.emissive = new THREE.Color('#59e0ff'); ce.fg.material.emissiveIntensity = lleno * 0.5;
      ce.cg.material.emissive = new THREE.Color('#3ecf8e'); ce.cg.material.emissiveIntensity = c === 'escribir' && lleno > 0 && lleno < 1 ? 1.2 : 0;
      ce.bit.material.opacity = c === 'leer' || c === 'resumen' ? 0.9 : 0; ce.bit.material.color.set(ce.v ? '#3ecf8e' : '#ff5a5a');
      const gast = c === 'desgaste' && i === 3 ? suave(1, 4, dt) : 0;
      ce.g.children[1].material.opacity = 0.4 - 0.25 * gast; ce.g.children[1].material.color.set(gast > 0.5 ? '#ff8a8a' : '#cfe6ff');
    });
    plato.rotation.y = t * 12; brazo.rotation.y = 0.3 * Math.sin(t * 2.2);
    void placa; void ram;
  }
  return { poses, etiquetas, actualizar };
}
