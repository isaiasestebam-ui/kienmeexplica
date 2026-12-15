// Escena 3D: el panel solar (celda de silicio N/P, unión, fotones liberan electrones, circuito, inversor)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // panel completo al fondo a la izquierda, inclinado, con su grilla de celdas
  const PN = grupo(-4.6, 1.6, -1.5); PN.rotation.x = 0.9; PN.rotation.y = 0.35;
  caja(3.2, 0.1, 2.2, mat('#c9ced6', { metalness: 0.6 }), 0, -0.06, 0, PN);
  const celdas = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) celdas.push(caja(0.48, 0.04, 0.48, mat('#1b3f8f', { metalness: 0.3, roughness: 0.3 }), -1.32 + i * 0.53, 0.02, -0.8 + j * 0.53, PN));
  cil(0.06, 0.06, 1.6, mat('#7a828c'), -4.6, 0.6, -1.9);

  // corte ampliado de una celda
  const CX = 0, W = 4.2, D = 1.8;
  const capaP = caja(W, 1.1, D, mat('#e8a0b4', { roughness: 0.5 }), CX, 1.05, 0);
  const capaN = caja(W, 0.45, D, mat('#6aa6ff', { roughness: 0.5 }), CX, 1.83, 0);
  const union = sb(caja(W + 0.02, 0.06, D + 0.02, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), CX, 1.6, 0));
  const fondo = caja(W, 0.12, D, mat('#9aa3ad', { metalness: 0.8, roughness: 0.3 }), CX, 0.44, 0);
  const dedos = []; for (let i = 0; i < 5; i++) dedos.push(caja(0.08, 0.08, D, mat('#dfe3e8', { metalness: 0.9, roughness: 0.2 }), CX - 1.7 + i * 0.85, 2.1, 0));
  const vidrio = sb(caja(W, 0.08, D, new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.25, depthWrite: false }), CX, 2.32, 0));

  // circuito: del contacto de arriba al foco y de vuelta a la placa de abajo
  const RUTA = [[1.7, 2.15], [1.7, 3.3], [4.4, 3.3], [4.4, 2.2], [4.4, 1.4], [4.4, 0.3], [1.9, 0.3], [1.9, 0.44]].map(([x, y]) => new THREE.Vector3(x, y, 0.95));
  H.linea(RUTA, '#f2c94c');
  const foco = esfera(0.36, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: new THREE.Color('#ffd24a'), emissiveIntensity: 0, transparent: true, opacity: 0.9 }), 4.4, 1.8, 0.95);
  const brillo = sb(esfera(0.75, basic('#ffd24a', 0), 4.4, 1.8, 0.95));
  const inv = caja(1.0, 0.8, 0.7, mat('#6f8299', { metalness: 0.3 }), 4.4, 3.3, 0.95); inv.visible = false;
  const largoR = []; let tot = 0; for (let i = 1; i < RUTA.length; i++) { tot += RUTA[i].distanceTo(RUTA[i - 1]); largoR.push(tot); }
  const enRuta = u => { const d = u * tot; let i = 0; while (i < largoR.length - 1 && largoR[i] < d) i++; const d0 = i ? largoR[i - 1] : 0, k = (d - d0) / (largoR[i] - d0); return RUTA[i].clone().lerp(RUTA[i + 1], k); };

  // partículas
  const fotones = []; for (let i = 0; i < 10; i++) fotones.push(sb(esfera(0.08, basic('#ffd24a', 0), 0, 0, 0)));
  const rayos = fotones.map(() => sb(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), basic('#ffd24a', 0))));
  rayos.forEach(r => H.scene.add(r));
  const libres = []; for (let i = 0; i < 10; i++) libres.push({ e: sb(esfera(0.07, basic('#3cf0ff', 0), 0, 0, 0)), h: sb(esfera(0.07, basic('#ff5c8a', 0), 0, 0, 0)) });
  const circ = []; for (let i = 0; i < 26; i++) circ.push(sb(esfera(0.065, basic('#3cf0ff', 0), 0, 0, 0)));
  const fijosN = [], fijosP = [];
  for (let i = 0; i < 14; i++) fijosN.push(sb(esfera(0.05, basic('#3cf0ff', 0), CX - 1.9 + (i % 7) * 0.63, 1.72 + Math.floor(i / 7) * 0.2, 0.92)));
  for (let i = 0; i < 14; i++) fijosP.push(sb(esfera(0.05, basic('#ff5c8a', 0), CX - 1.9 + (i % 7) * 0.63, 0.75 + Math.floor(i / 7) * 0.35, 0.92)));
  const campo = []; for (let i = 0; i < 6; i++) { const a = H.flecha(new THREE.Vector3(0, 1, 0), new THREE.Vector3(CX - 1.75 + i * 0.7, 1.45, 0.95), 0.32, '#ffffff'); campo.push(a); }
  // sol
  const sol = esfera(0.5, basic('#ffd24a', 1), -3.4, 4.2, -1.5);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Celda de silicio', -3.8, 3.3, -0.8, G), e('Capa N', -0.6, 2.75, 1.0, G), e('Capa P', -0.6, 0.0, 1.2, G), e('Contactos', 2.4, 2.75, 1.0, G)],
    capas: [e('Silicio con electrones de más (N) y de menos (P)', 0.2, 2.8, 0.9)],
    union: [e('En la unión se forma un campo eléctrico', 0.2, 2.8, 0.9)],
    foton: [e('La luz libera electrones', -0.6, 3.6, 0.6)],
    circuito: [e('Los electrones salen por el cable', 2.6, 4.0, 0.6)],
    inversor: [e('El inversor la vuelve corriente alterna', 3.0, 4.3, 0.6)],
    resumen: [e('1. La luz golpea el silicio', -1.4, 3.9, 0.6), e('2. El campo empuja los electrones', -0.2, -0.1, 1.2), e('3. Corriente por el cable', 3.4, 4.1, 0.6)],
  };
  const poses = {
    inicio: { pos: [2, 4.5, 9], obj: [-0.5, 1.6, 0] },
    intro: { pos: [-2.6, 3.6, 6], obj: [-3.6, 1.6, -1.2] },
    plano: { pos: [-0.8, 2.6, 11], obj: [-0.6, 1.6, 0], fov: 34 },
    capas: { pos: [0.2, 2.2, 5.6], obj: [0.2, 1.5, 0] },
    union: { pos: [0.2, 2.1, 5.4], obj: [0.2, 1.55, 0] },
    foton: { pos: [-0.4, 2.6, 5.6], obj: [-0.4, 2.0, 0] },
    circuito: { pos: [2.4, 2.4, 7.4], obj: [2.4, 1.9, 0] },
    inversor: { pos: [3.4, 3.2, 6.8], obj: [3.2, 2.6, 0] },
    resumen: { pos: [1.0, 2.8, 10.5], obj: [1.0, 1.9, 0] },
    cierre: { pos: [0, 5.2, 12], obj: [0, 3.2, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue;
    const luz = !['capas', 'union', 'plano'].includes(c);
    const fluye = ['circuito', 'inversor', 'resumen', 'cierre', 'intro'].includes(c);
    fotones.forEach((p, i) => {
      const u = (t * 0.7 + i / fotones.length) % 1, x0 = CX - 1.8 + (i * 0.43) % 3.6;
      const y = 4.6 - u * 3.0, x = x0 - 0.6 + u * 0.6;
      p.position.set(x, y, 0.92); p.material.opacity = luz && y > 1.6 ? 0.95 : 0;
      rayos[i].position.set(x - 0.12, y + 0.3, 0.92); rayos[i].rotation.z = 0.2; rayos[i].material.opacity = p.material.opacity * 0.5;
    });
    libres.forEach((l, i) => {
      const u = (t * 0.7 + i / libres.length) % 1, x0 = CX - 1.8 + (i * 0.43) % 3.6;
      const k = Math.max(0, (u - 0.8) / 0.2); // tras el impacto
      const x = x0;
      l.e.position.set(x, 1.6 + k * 0.55, 0.93); l.h.position.set(x, 1.6 - k * 0.55, 0.93);
      const vis = (c === 'foton' || c === 'resumen') && u > 0.8 ? 0.95 : 0;
      l.e.material.opacity = vis; l.h.material.opacity = vis;
    });
    circ.forEach((p, i) => { const u = (t * 0.18 + i / circ.length) % 1; p.position.copy(enRuta(u)); p.material.opacity = fluye ? 0.95 : 0; });
    const fv = c === 'capas' || c === 'union' ? 0.9 : 0;
    fijosN.forEach((p, i) => { p.material.opacity = fv; p.position.y = (1.72 + Math.floor(i / 7) * 0.2) + 0.03 * Math.sin(t * 4 + i); });
    fijosP.forEach((p, i) => { p.material.opacity = fv; p.position.y = (0.75 + Math.floor(i / 7) * 0.35) + 0.03 * Math.sin(t * 4 + i); });
    union.material.opacity = c === 'union' ? 0.5 + 0.4 * Math.sin(t * 5) : 0;
    campo.forEach(a => { a.visible = c === 'union' || c === 'foton'; });
    const enc = fluye ? 1 : 0;
    foco.material.emissiveIntensity = enc * (1.4 + 0.2 * Math.sin(t * 7));
    brillo.material.opacity = enc * 0.3;
    inv.visible = c === 'inversor';
    sol.material.opacity = luz ? 1 : 0.3;
    celdas.forEach((m, i) => { m.material.emissive = new THREE.Color('#2a6cff'); m.material.emissiveIntensity = c === 'intro' ? 0.25 + 0.2 * Math.sin(t * 3 + i) : 0; });
    void capaP; void capaN; void fondo; void dedos; void vidrio;
  }
  return { poses, etiquetas, actualizar };
}
