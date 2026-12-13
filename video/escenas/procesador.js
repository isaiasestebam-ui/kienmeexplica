// Escena 3D: el procesador (chip, transistores como interruptores, reloj, núcleos)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // placa y chip
  caja(9, 0.15, 6, mat('#1f7a4d', { roughness: 0.7 }), 0, 0, 0);
  for (let i = 0; i < 18; i++) caja(0.05, 0.02, 2.4, mat('#d9a521', { metalness: 0.7 }), -4 + i * 0.47, 0.09, -1.8 - hash(i) * 0.4);
  const disip = caja(3.0, 0.3, 3.0, mat('#c4cbd4', { metalness: 0.7, roughness: 0.3 }), 0, 0.3, 0);
  const tapa = caja(2.6, 0.12, 2.6, tr('#9aa3ad', 0.25), 0, 0.5, 0);
  const die = caja(2.0, 0.05, 2.0, mat('#2b5fd9', { metalness: 0.3, roughness: 0.4 }), 0, 0.5, 0);
  // núcleos (4) y caché
  const nucleos = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z]) => caja(0.75, 0.04, 0.75, mat('#4aa8ff', { emissive: '#4aa8ff', emissiveIntensity: 0.1 }), x, 0.54, z));
  const cache = caja(1.8, 0.04, 0.12, mat('#b06cf0'), 0, 0.55, 0);
  // vista ampliada: transistor (grupo aparte, a la derecha arriba)
  const T = grupo(0, 3.2, 0); T.visible = false;
  const sustr = caja(3.2, 0.5, 1.6, mat('#8d96a1'), 0, 0, 0, T);
  const fuente = caja(0.8, 0.52, 1.0, mat('#ff8a3c'), -1.0, 0.02, 0, T), drenaje = caja(0.8, 0.52, 1.0, mat('#ff8a3c'), 1.0, 0.02, 0, T);
  const puerta = caja(0.9, 0.35, 1.0, mat('#3ecf8e'), 0, 0.45, 0, T);
  const canal = sb(caja(1.2, 0.08, 0.9, basic('#59e0ff', 0), 0, 0.26, 0, T));
  const elec = []; for (let i = 0; i < 10; i++) elec.push(sb(esfera(0.06, basic('#59e0ff', 0), 0, 0, 0, T)));
  const lblBit = sb(caja(0.5, 0.5, 0.05, basic('#ffffff', 0), 0, 1.3, 0.6, T));
  // señales de reloj y datos sobre el chip
  const pulsos = []; for (let i = 0; i < 30; i++) pulsos.push(sb(esfera(0.04, basic('#fff2b0', 0), 0, 0, 0)));
  const ondaR = sb(new THREE.Mesh(new THREE.RingGeometry(0.1, 0.16, 32), basic('#f2c94c', 0))); ondaR.rotation.x = -PI / 2; ondaR.position.y = 0.6; H.scene.add(ondaR);
  // ventilador sobre disipador (se ve en 'calor')
  const vent = grupo(0, 1.3, 0); vent.visible = false; for (let i = 0; i < 7; i++) { const a = caja(1.2, 0.04, 0.35, mat('#22262c'), 0.6, 0, 0, grupo(0, 0, 0, vent)); a.parent.rotation.y = i / 7 * 2 * PI; a.rotation.x = 0.4; }
  const calor = []; for (let i = 0; i < 24; i++) calor.push(sb(esfera(0.07, basic('#ff6a1a', 0), 0, 0, 0)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Núcleos', -1.2, 1.3, 1.6, G), e('Caché', 1.6, 1.3, 0.6, G), e('Encapsulado', 2.4, 0.9, 2.0, G), e('Placa madre', -2.2, 0.4, 2.2, G)],
    transistor: [e('Un transistor: un interruptor', 0, 4.8, 0)],
    bits: [e('Pasa corriente = 1 · No pasa = 0', 0, 2.5, 0.9)],
    miles: [e('Miles de millones en un chip', 0, 1.6, 1.4)],
    reloj: [e('Miles de millones de pasos por segundo', 0, 1.7, 1.2)],
    nucleos: [e('4 núcleos: 4 tareas a la vez', 0, 1.6, 1.4)],
    calor: [e('Tanta actividad genera calor', 0, 2.6, 1.0)],
    resumen: [e('1. Transistores: 0 y 1', 0, 4.3, 0.8), e('2. El reloj marca el ritmo', -2.0, 1.4, 1.4), e('3. Núcleos en paralelo', 2.0, 1.4, 1.4)],
  };
  const poses = {
    inicio: { pos: [4, 5, 6], obj: [0, 0.5, 0] },
    intro: { pos: [-3, 4, 6.5], obj: [0, 0.6, 0] },
    plano: { pos: [3, 6, 8], obj: [0, 0.4, 0], fov: 30 },
    transistor: { pos: [1.5, 4.6, 5.2], obj: [0, 3.3, 0] },
    bits: { pos: [1.5, 4.6, 5.2], obj: [0, 3.3, 0] },
    miles: { pos: [1.2, 2.6, 3.0], obj: [0, 0.55, 0] },
    reloj: { pos: [0, 3.4, 3.2], obj: [0, 0.55, 0] },
    nucleos: { pos: [0.4, 3.0, 2.6], obj: [0, 0.55, 0] },
    calor: { pos: [2.6, 3.0, 5], obj: [0, 1.0, 0] },
    resumen: { pos: [1.2, 5.4, 7.4], obj: [0, 1.8, 0] },
    cierre: { pos: [1.2, 6.5, 8.5], obj: [0, 3.0, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const zoomT = c === 'transistor' || c === 'bits' || c === 'resumen';
    T.visible = zoomT;
    const on = c === 'transistor' ? (Math.floor(dt / 1.6) % 2) : c === 'bits' ? (Math.floor(dt / 0.8) % 2) : (Math.floor(t / 0.8) % 2);
    puerta.material.emissive = new THREE.Color('#3ecf8e'); puerta.material.emissiveIntensity = on ? 0.9 : 0;
    canal.material.opacity = on ? 0.8 : 0;
    elec.forEach((p, i) => { const f = (t * 1.6 + i / 10) % 1; p.position.set(-1.2 + f * 2.4, 0.3, (hash(i) - 0.5) * 0.6); p.material.opacity = on ? 0.95 : 0; });
    lblBit.material.opacity = c === 'bits' ? 0.9 : 0; lblBit.material.color.set(on ? '#3ecf8e' : '#ff5a5a');
    const act = c === 'nucleos' ? 4 : c === 'reloj' || c === 'miles' || c === 'calor' || c === 'resumen' || c === 'cierre' || c === 'intro' ? 4 : c === 'plano' ? 1 : 0;
    nucleos.forEach((n, i) => { const lit = c === 'nucleos' ? (dt > i * 0.8) : i < act; n.material.emissiveIntensity = lit ? 0.5 + 0.4 * Math.sin(t * 9 + i * 1.7) : 0.08; });
    const rel = c === 'reloj' ? 1 : c === 'miles' || c === 'nucleos' || c === 'intro' ? 0.6 : 0;
    ondaR.material.opacity = rel * (1 - (t * 2) % 1) * 0.9; ondaR.scale.setScalar(1 + ((t * 2) % 1) * 7);
    pulsos.forEach((p, i) => { const f = (t * 2.5 + hash(i)) % 1, lado = i % 4, a = -0.95 + f * 1.9; p.position.set(lado < 2 ? a : (lado === 2 ? -0.95 : 0.95), 0.56, lado < 2 ? (lado ? -0.95 : 0.95) : a); p.material.opacity = rel * 0.95; });
    const hot = c === 'calor' ? suave(0.5, 2, dt) : 0;
    vent.visible = c === 'calor'; vent.rotation.y = t * 12;
    disip.material.emissive = new THREE.Color('#ff6a1a'); disip.material.emissiveIntensity = hot * 0.4;
    calor.forEach((p, i) => { const f = (t * 0.8 + hash(i)) % 1; p.position.set((hash(i + 1) - 0.5) * 2.6, 0.6 + f * 2.4, (hash(i + 2) - 0.5) * 2.6); p.material.opacity = hot * (1 - f) * 0.8; });
    tapa.visible = c !== 'nucleos' && c !== 'reloj' && c !== 'miles';
    void die; void cache; void sustr; void fuente; void drenaje;
  }
  return { poses, etiquetas, actualizar };
}
