// Escena 3D: la fibra óptica (núcleo, revestimiento, reflexión total interna, pulsos = bits)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const Y = 1.8, X0 = -5.4, X1 = 5.4;

  // capas: tubo horizontal sobre el eje X. Las capas externas solo muestran la mitad de atrás (corte)
  const tubo = (r, x0, x1, m, mitad) => {
    const g = new THREE.CylinderGeometry(r, r, x1 - x0, 40, 1, false, mitad ? PI / 2 : 0, mitad ? PI : 2 * PI);
    const o = new THREE.Mesh(g, m); o.rotation.z = PI / 2; o.position.set((x0 + x1) / 2, Y, 0); H.scene.add(o); return o;
  };
  const cubierta = tubo(0.95, X0, -2.6, mat('#f2a33a', { side: THREE.DoubleSide, roughness: 0.7 }), true);
  const recub = tubo(0.78, X0, 0.2, mat('#e9ecef', { side: THREE.DoubleSide, roughness: 0.6 }), true);
  const revest = sb(tubo(0.6, X0, X1, tr('#bfe6ff', 0.22), false));
  const nucleo = sb(tubo(0.3, X0, X1, tr('#38d6ff', 0.35), false));
  nucleo.material.emissive = new THREE.Color('#38d6ff'); nucleo.material.emissiveIntensity = 0.25;

  // emisor (láser) y receptor
  const laser = caja(0.9, 1.1, 1.1, mat('#2d3440', { metalness: 0.4 }), X0 - 0.5, Y, 0);
  const lente = esfera(0.18, basic('#ff3b5c', 1), X0 + 0.02, Y, 0);
  const recep = caja(0.9, 1.1, 1.1, mat('#2d3440', { metalness: 0.4 }), X1 + 0.5, Y, 0);
  const diodo = esfera(0.18, basic('#9fffb0', 0.3), X1 - 0.02, Y, 0);

  // trayectoria en zigzag dentro del núcleo (rebota en el borde)
  const A = 0.25, P = 1.3;
  const zig = x => { const u = ((x - X0) / P) % 1; return Y + A * (1 - 4 * Math.abs(u - 0.5)); };
  const fot = []; for (let i = 0; i < 70; i++) fot.push(sb(esfera(0.06, basic('#ff3b5c', 0), 0, 0, 0)));
  const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0];
  // puntos de rebote
  const reb = []; for (let x = X0 + P / 2; x < X1; x += P) { const m = sb(new THREE.Mesh(new THREE.RingGeometry(0.06, 0.13, 20), basic('#ffffff', 0))); m.position.set(x, Y - A, 0.32); reb.push({ m, x }); }
  for (let x = X0 + P; x < X1; x += P) { const m = sb(new THREE.Mesh(new THREE.RingGeometry(0.06, 0.13, 20), basic('#ffffff', 0))); m.position.set(x, Y + A, 0.32); reb.push({ m, x }); }
  // rayo demasiado inclinado que escapa
  const fuga = []; for (let i = 0; i < 18; i++) fuga.push(sb(esfera(0.06, basic('#ffb020', 0), 0, 0, 0)));

  // corte de un cable submarino con muchas fibras
  const CB = grupo(8.6, Y, 0); CB.visible = false;
  const cbm = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.6, 48), mat('#2b2f36', { metalness: 0.3 })); cbm.rotation.x = PI / 2; CB.add(cbm);
  const fibras = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, r = i % 2 ? 0.75 : 0.42; const f = sb(new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), basic('#38d6ff', 1))); f.position.set(r * Math.cos(a), r * Math.sin(a), 0.31); CB.add(f); fibras.push(f); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Núcleo de vidrio', 1.9, 3.0, 0.4, G), e('Revestimiento', 1.4, 0.55, 0.6, G), e('Protección', -1.6, 3.2, 0.4, G), e('Cubierta', -3.0, 0.3, 0.6, G)],
    luz: [e('Un láser envía pulsos de luz', -2.6, 3.4, 0.4)],
    reflexion: [e('La luz rebota en el borde del núcleo', 0.2, 3.1, 0.4)],
    angulo: [e('Si entra muy inclinada, se escapa', -0.8, 3.55, 0.4)],
    bits: [e('Luz = 1   ·   Oscuro = 0', 0.6, 3.1, 0.4)],
    receptor: [e('Un sensor convierte la luz en datos', 3.4, 3.4, 0.4)],
    cable: [e('Un cable lleva decenas de fibras', 6.6, 3.8, 0.4)],
    resumen: [e('1. Pulsos de luz', -3.6, 3.4, 0.4), e('2. Rebotan sin salir', 0.0, 0.4, 0.8), e('3. Se leen como datos', 3.6, 3.4, 0.4)],
  };
  const poses = {
    inicio: { pos: [4, 4, 9], obj: [0, Y, 0] },
    intro: { pos: [-3, 3.4, 7], obj: [0, Y, 0] },
    plano: { pos: [-0.4, 2.6, 11], obj: [-0.4, Y, 0], fov: 34 },
    luz: { pos: [-3.2, 2.6, 6], obj: [-3.0, Y + 0.2, 0] },
    reflexion: { pos: [0.4, 2.2, 4.8], obj: [0.2, Y + 0.25, 0] },
    angulo: { pos: [-0.8, 2.6, 6.2], obj: [-0.8, Y + 0.6, 0] },
    bits: { pos: [0.6, 2.4, 6.6], obj: [0.6, Y + 0.3, 0] },
    receptor: { pos: [3.6, 2.6, 6], obj: [3.8, Y + 0.3, 0] },
    cable: { pos: [6.6, 3.0, 8], obj: [6.4, Y + 0.4, 0] },
    resumen: { pos: [0, 3.0, 12], obj: [0, Y + 0.3, 0] },
    cierre: { pos: [0, 5.0, 13], obj: [0, Y + 1.4, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue;
    const bits = c === 'bits' || c === 'receptor' || c === 'resumen';
    const L = X1 - X0;
    let on = 0;
    fot.forEach((p, i) => {
      const x = X0 + ((t * 2.0 + i * (L / fot.length)) % L);
      const slot = Math.floor((x - X0 - t * 2.0 + 1000 * L) / 0.8) % BITS.length;
      const vis = bits ? BITS[(slot + BITS.length) % BITS.length] : 1;
      p.position.set(x, zig(x), 0);
      p.material.opacity = c === 'plano' ? 0.35 : vis * 0.95;
      p.material.color.set(bits ? '#ff3b5c' : '#ff3b5c');
      if (x > X1 - 0.5 && vis) on = 1;
    });
    reb.forEach(r => r.m.material.opacity = c === 'reflexion' ? 0.55 + 0.4 * Math.sin(t * 6 + r.x) : 0);
    fuga.forEach((p, i) => {
      const u = ((t * 0.5 + i / fuga.length) % 1);
      // entra desde abajo-izquierda con ángulo grande y atraviesa el revestimiento
      const x = -1.5 + u * 0.8, y = Y - 0.2 + u * 1.4;
      p.position.set(x, y, 0); p.material.opacity = c === 'angulo' ? 0.95 * (1 - u * 0.6) : 0;
    });
    lente.material.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 8));
    diodo.material.opacity = (c === 'receptor' || bits) ? (on ? 1 : 0.25) : 0.3;
    CB.visible = c === 'cable';
    fibras.forEach((f, i) => f.material.opacity = 0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i)));
    revest.material.opacity = c === 'angulo' ? 0.4 : 0.22;
    void cubierta; void recub; void laser; void recep; void cil;
  }
  return { poses, etiquetas, actualizar };
}
