// Escena 3D: el lector de huella (sensor capacitivo, crestas y valles, imagen, minucias, comparación)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // sensor: grilla de celdas sobre un chip
  const SX = -1.2, NX = 16, NZ = 12, P = 0.22;
  caja(NX * P + 0.4, 0.3, NZ * P + 0.4, mat('#2b2f36', { metalness: 0.4 }), SX, 0.25, 0);
  const chip = caja(1.0, 0.16, 0.7, mat('#111317'), SX, 0.02, 0);
  const celdas = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = SX + (i - (NX - 1) / 2) * P, z = (j - (NZ - 1) / 2) * P;
    const m = new THREE.MeshStandardMaterial({ color: '#4a5562', metalness: 0.6, roughness: 0.4, emissive: new THREE.Color('#2fd6ff'), emissiveIntensity: 0 });
    const c = caja(0.18, 0.05, 0.18, m, x, 0.43, z); c.userData.sinBorde = true; celdas.push({ c, x, z, i, j });
  }
  // piel del dedo con crestas (vista en corte)
  const DEDO = grupo(SX, 0, 0);
  const piel = caja(NX * P + 0.2, 0.55, NZ * P + 0.2, new THREE.MeshStandardMaterial({ color: '#e7a98f', roughness: 0.7, transparent: true, opacity: 0.9 }), 0, 1.0, 0, DEDO);
  const RP = 0.44, crestasX = [];
  for (let k = 0; k < 8; k++) {
    const x = (k - 3.5) * RP + 0.11; crestasX.push(x);
    const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, NZ * P + 0.2, 16), mat('#e09a7e', { roughness: 0.7 }));
    cr.rotation.x = PI / 2; cr.position.set(x, 0.62, 0); DEDO.add(cr);
  }
  // líneas de campo (cresta = cerca, valle = lejos)
  const campo = []; for (let i = 0; i < NX; i++) { const m = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), basic('#2fd6ff', 0))); H.scene.add(m); campo.push(m); }

  // imagen de la huella (textura que se va dibujando)
  const W = 256, can = document.createElement('canvas'); can.width = can.height = W; const cx = can.getContext('2d');
  const full = document.createElement('canvas'); full.width = full.height = W; const fx = full.getContext('2d');
  const img = fx.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const u = (x - 128) / 128, v = (y - 150) / 128;
    const r = Math.sqrt(u * u * 1.3 + v * v) + 0.08 * Math.sin(3 * Math.atan2(v, u)) + 0.05 * u;
    const inside = (u * u) / 0.8 + ((y - 128) / 128) ** 2 / 1.0 < 1;
    const val = Math.sin(r * 44) > 0.1 && inside ? 40 : 235;
    const k = (y * W + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = val; img.data[k + 3] = 255;
  }
  fx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(can);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), new THREE.MeshBasicMaterial({ map: tex })); panel.position.set(3.0, 1.75, 0.2); panel.rotation.y = -0.25; H.scene.add(panel);
  caja(2.15, 2.15, 0.06, mat('#1d2128'), 3.0, 1.75, 0.15).rotation.y = -0.25;
  const MIN = [[96, 90], [150, 120], [120, 170], [80, 150], [170, 80], [140, 205]];
  // candado
  const LK = grupo(3.0, 3.05, 0.2); LK.rotation.y = -0.25;
  const cuerpo = caja(0.5, 0.4, 0.2, new THREE.MeshStandardMaterial({ color: '#c94a4a', metalness: 0.3 }), 0, 0, 0, LK);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 10, 20, PI), mat('#aab2bc', { metalness: 0.8 })); arco.position.y = 0.2; LK.add(arco);
  LK.visible = false;

  let ultimo = -1;
  function dibuja(fr, minu, ok) {
    const key = Math.round(fr * 64) + (minu ? 1000 : 0) + (ok ? 2000 : 0);
    if (key === ultimo) return; ultimo = key;
    cx.fillStyle = '#eef1f4'; cx.fillRect(0, 0, W, W);
    const h = Math.round(W * fr); if (h > 0) cx.drawImage(full, 0, 0, W, h, 0, 0, W, h);
    if (minu) { cx.strokeStyle = '#ff3b5c'; cx.lineWidth = 4; MIN.forEach(([x, y]) => { cx.beginPath(); cx.arc(x, y, 10, 0, 2 * PI); cx.stroke(); }); }
    if (ok) { cx.strokeStyle = '#21c46b'; cx.lineWidth = 12; cx.strokeRect(6, 6, W - 12, W - 12); }
    tex.needsUpdate = true;
  }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Piel del dedo', SX, 2.75, 0, G), e('Celdas del sensor', SX - 2.0, 0.75, 0.6, G), e('Chip', SX + 2.3, 0.45, 0.6, G), e('Imagen', 3.0, 3.05, 0.2, G)],
    crestas: [e('Crestas tocan, valles no', SX, 1.2, 1.4)],
    celdas: [e('Cada celda mide qué tan cerca está la piel', SX, 1.4, 1.4)],
    imagen: [e('Se arma la imagen de la huella', 2.2, 3.15, 0.4)],
    minucias: [e('Busca puntos únicos: cortes y bifurcaciones', 2.9, 2.95, 0.4)],
    comparar: [e('Si coinciden con la guardada, abre', 2.6, 3.75, 0.3)],
    resumen: [e('1. Mide crestas y valles', SX, 2.4, 1.2), e('2. Arma la imagen', 3.0, 3.55, 0.2), e('3. Compara puntos únicos', 3.0, 3.1, 0.2)],
  };
  const poses = {
    inicio: { pos: [2, 4.5, 8], obj: [0.6, 1.2, 0] },
    intro: { pos: [-1.0, 3.2, 5.5], obj: [-1.2, 0.8, 0] },
    plano: { pos: [0.6, 2.8, 9.5], obj: [0.6, 1.2, 0], fov: 36 },
    crestas: { pos: [SX + 0.3, 0.95, 3.4], obj: [SX, 0.65, 0] },
    celdas: { pos: [SX + 0.3, 1.5, 3.8], obj: [SX, 0.7, 0] },
    imagen: { pos: [1.8, 2.2, 6.4], obj: [2.0, 1.7, 0] },
    minucias: { pos: [2.6, 2.1, 5.6], obj: [2.9, 1.85, 0] },
    comparar: { pos: [2.6, 2.7, 5.8], obj: [2.9, 2.45, 0] },
    resumen: { pos: [0.8, 3.0, 10], obj: [0.8, 1.4, 0] },
    cierre: { pos: [0.6, 5.0, 11], obj: [0.6, 2.8, 0] },
  };
  const ridge = x => { let d = 9; crestasX.forEach(c => d = Math.min(d, Math.abs(x - SX - c))); return d < 0.05 ? 1 : 0; };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini, dur = Math.max(1, s.fin - s.ini);
    // el dedo baja al sensor
    const baja = c === 'intro' ? Math.min(1, dt / 2.5) : c === 'plano' ? 0 : 1;
    DEDO.position.y = (1 - baja) * 1.2;
    piel.material.opacity = ['crestas', 'celdas'].includes(c) ? 0.55 : 0.9;
    const mide = ['crestas', 'celdas', 'imagen', 'resumen', 'cierre'].includes(c);
    celdas.forEach(o => {
      const v = ridge(o.x);
      let on = mide ? v : 0;
      if (c === 'celdas') on *= (o.i <= Math.floor(dt * 5) % (NX + 4)) ? 1 : 0.15;
      o.c.material.emissiveIntensity = on * 1.2;
    });
    campo.forEach((m, i) => {
      const x = SX + (i - (NX - 1) / 2) * P, v = ridge(x);
      const top = 0.5 + (v > 0.5 ? 0.0 : 0.25), y0 = 0.46, Lm = (DEDO.position.y + top) - y0;
      m.scale.y = Math.max(0.01, Lm); m.position.set(x, y0 + Lm / 2, 0.9);
      m.material.opacity = (c === 'crestas' || c === 'celdas') ? (v > 0.5 ? 0.95 : 0.3) : 0;
    });
    let fr = 0;
    if (c === 'imagen') fr = Math.min(1, dt / (dur * 0.7)); else if (['plano', 'minucias', 'comparar', 'resumen', 'cierre'].includes(c)) fr = 1;
    const ok = c === 'comparar' && dt > 1.5;
    dibuja(fr, ['minucias', 'comparar'].includes(c), ok);
    LK.visible = c === 'comparar';
    arco.position.y = ok ? 0.38 : 0.2; arco.rotation.y = ok ? 0.8 : 0;
    cuerpo.material.color.set(ok ? '#21c46b' : '#c94a4a');
    void chip; void cil; void esfera;
  }
  return { poses, etiquetas, actualizar };
}
