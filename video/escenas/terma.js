// Escena 3D: la terma eléctrica por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const blanco = mat('#eef1f4', { roughness: 0.35 });
  const cobre = mat('#c47a3a', { metalness: 0.7, roughness: 0.35 });
  const acero = mat('#b8c0ca', { metalness: 0.8, roughness: 0.3 });

  // ----- tanque en corte (vertical) -----
  const T = grupo();
  const cubierta = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 6, 48, 1, true, 0, Math.PI * 1.35), blanco);
  cubierta.material = blanco.clone(); cubierta.material.side = THREE.DoubleSide; cubierta.position.y = 3.2; cubierta.rotation.y = Math.PI * 0.325; T.add(cubierta);
  // espuma aislante (capa amarilla) y tanque interior
  const aisl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 5.8, 48, 1, true, 0, Math.PI * 1.35), mat('#f2d06b', { roughness: 0.95, side: THREE.DoubleSide }));
  aisl.position.y = 3.2; aisl.rotation.y = Math.PI * 0.325; T.add(aisl);
  const tanqueMat = new THREE.MeshStandardMaterial({ color: '#7f8a97', metalness: 0.6, roughness: 0.35, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 5.5, 48, 1, true), tanqueMat); tanque.position.y = 3.2; tanque.userData.sinBorde = true; T.add(tanque);
  cil(1.6, 1.6, 0.2, blanco, 0, 6.25, 0, T); cil(1.6, 1.6, 0.2, blanco, 0, 0.15, 0, T);

  // agua por capas (estratificación): 20 rodajas que cambian de color
  const capas = [];
  for (let i = 0; i < 20; i++) {
    const m = new THREE.MeshStandardMaterial({ color: '#4f86d0', transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false });
    const c = cil(1.22, 1.22, 0.27, m, 0, 0.6 + i * 0.27, 0, T); c.userData.sinBorde = true; capas.push(c);
  }
  const FRIO = new THREE.Color('#4f86d0'), TIBIO = new THREE.Color('#f2c94c'), CALIENTE = new THREE.Color('#ff5a24');
  const rampa = (h, c) => h < 0.5 ? c.copy(FRIO).lerp(TIBIO, h * 2) : c.copy(TIBIO).lerp(CALIENTE, (h - 0.5) * 2);

  // resistencia (en U, abajo) y termostato
  const resPts = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60; const x = u < 0.45 ? -0.9 + u / 0.45 * 1.6 : (u < 0.55 ? 0.7 + Math.sin((u - 0.45) / 0.1 * Math.PI) * 0.15 : 0.7 - (u - 0.55) / 0.45 * 1.6); resPts.push(new THREE.Vector3(x, 1.0 + (u < 0.5 ? 0 : 0.25), 0.3)); }
  const resMat = mat('#9aa3ad', { metalness: 0.6, roughness: 0.4, emissive: '#ff4d1f', emissiveIntensity: 0 });
  const res = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(resPts), 80, 0.07, 8), resMat); T.add(res);
  const brida = cil(0.3, 0.3, 0.2, acero, -1.1, 1.12, 0.3, T); brida.rotation.z = Math.PI / 2;
  const termo = grupo(-1.75, 1.5, 0.9, T);
  caja(0.5, 0.8, 0.25, mat('#2b3038'), 0, 0, 0, termo);
  const perilla = cil(0.13, 0.13, 0.08, mat('#d64545'), 0, 0.15, 0.15, termo); perilla.rotation.x = Math.PI / 2;
  const led = esfera(0.06, mat('#ff4d4d', { emissive: '#ff2a2a', emissiveIntensity: 0 }), 0, -0.2, 0.14, termo);
  // bulbo/varilla del termostato
  cil(0.04, 0.04, 1.1, cobre, -0.55, 1.6, 0.6, T).rotation.z = Math.PI / 2;
  // ánodo de magnesio (varilla desde arriba)
  const anodo = cil(0.09, 0.09, 4.0, mat('#cfd3d8', { metalness: 0.5, roughness: 0.6 }), 0.55, 4.05, -0.4, T);

  // tubos: entrada fría (baja con tubo buzo hasta el fondo) y salida caliente (arriba)
  const tuboF = mat('#2d6cdf', { metalness: 0.3 }), tuboC = mat('#d64545', { metalness: 0.3 });
  cil(0.1, 0.1, 1.2, tuboF, -0.5, 6.9, 0, T); const buzo = cil(0.07, 0.07, 5.0, tuboF, -0.5, 3.8, 0, T);
  cil(0.1, 0.1, 1.2, tuboC, 0.5, 6.9, 0, T);
  // válvula de seguridad
  const valv = grupo(1.2, 6.55, 0, T);
  cil(0.12, 0.12, 0.35, mat('#d6a33a', { metalness: 0.7 }), 0, 0, 0, valv);
  caja(0.25, 0.08, 0.08, mat('#d64545'), 0.15, 0.2, 0, valv);

  // partículas de agua (convección)
  const parts = [];
  for (let i = 0; i < 70; i++) { const p = esfera(0.05, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, T); p.userData.sinBorde = true; parts.push(p); }
  const flujoF = [], flujoC = [];
  for (let i = 0; i < 12; i++) { flujoF.push(esfera(0.06, mat('#6ec1f2', { emissive: '#2d6cdf', emissiveIntensity: 0.6 }), 0, 0, 0, T)); flujoC.push(esfera(0.06, mat('#ff8a5a', { emissive: '#d64545', emissiveIntensity: 0.6 }), 0, 0, 0, T)); }
  const vapor = []; for (let i = 0; i < 10; i++) { const v = esfera(0.07, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, T); v.userData.sinBorde = true; vapor.push(v); }
  // burbujas de corrosión que el ánodo atrae
  const ion = []; for (let i = 0; i < 16; i++) ion.push(esfera(0.035, mat('#bdeaff', { emissive: '#7fd6ff', emissiveIntensity: 0.8 }), 0, 0, 0, T));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Tanque', 2.3, 5.0, 0, P), e('Aislante', -2.4, 4.4, 0, P), e('Resistencia', 2.0, 1.0, 0.3, P), e('Termostato', -2.6, 2.3, 0.9, P), e('Ánodo', 2.0, 3.4, -0.4, P), e('Válvula de seguridad', 2.6, 7.2, 0, P)],
    resistencia: [e('Resistencia: corriente → calor', 0, 0.3, 1.2)],
    estratificacion: [e('El agua caliente sube', 0, 6.0, 1.3), e('La fría se queda abajo', 1.5, 1.6, 1.3, { alto: 0.1 })],
    termostato: [e('Corta al llegar a la temperatura', -1.75, 2.35, 1.0)],
    tubos: [e('Entra fría por abajo', -1.6, 0.7, 0.3), e('Sale caliente por arriba', 1.5, 7.6, 0)],
    aislante: [e('Espuma aislante: guarda el calor', -1.9, 5.4, 0.5)],
    anodo: [e('Ánodo de magnesio: se oxida en lugar del tanque', 0.6, 6.4, -0.3)],
    seguridad: [e('Libera presión si algo falla', 1.2, 7.2, 0)],
    resumen: [e('1. Calienta abajo', 0, 0.4, 1.4), e('2. Sube y se guarda', 0, 4.0, 1.4), e('3. Sale por arriba', 0.5, 7.7, 0.3)],
  };
  const poses = {
    inicio: { pos: [6.5, 5.2, 10], obj: [0, 3.4, 0] },
    intro: { pos: [6.5, 5.2, 10], obj: [0, 3.4, 0] },
    plano: { pos: [14, 12, 16], obj: [0, 3.4, 0], fov: 28, kv: 1.7 },
    resistencia: { pos: [2.6, 1.8, 4.2], obj: [0, 1.1, 0.3], kv: 1.4 },
    estratificacion: { pos: [5.5, 4.2, 8.0], obj: [0, 3.4, 0], kv: 1.6 },
    termostato: { pos: [-3.4, 2.4, 4.0], obj: [-1.4, 1.6, 0.6], kv: 1.35 },
    tubos: { pos: [4.5, 6.0, 7.5], obj: [0, 4.2, 0], kv: 1.6 },
    aislante: { pos: [-4.6, 5.0, 5.0], obj: [-1.0, 4.2, 0], kv: 1.5 },
    anodo: { pos: [3.6, 5.6, 4.2], obj: [0.5, 4.6, -0.4], kv: 1.45 },
    seguridad: { pos: [3.4, 7.4, 3.6], obj: [1.1, 6.6, 0], kv: 1.35 },
    dato: { pos: [6.0, 5.0, 9.0], obj: [0, 3.4, 0] },
    resumen: { pos: [6.5, 5.2, 10], obj: [0, 3.4, 0] },
    cierre: { pos: [7.2, 8.4, 12], obj: [0, 5.4, 0] },
  };

  function actualizar(t, s) {
    const calentando = !['inicio', 'intro', 'plano', 'tubos', 'aislante'].includes(s.cue) || s.cue === 'resumen';
    const corte = s.cue === 'termostato' ? (Math.sin(t * 0.9) > 0 ? 1 : 0) : 1;
    resMat.emissiveIntensity = calentando ? 1.1 * corte : 0.0;
    led.material.emissiveIntensity = calentando ? 1.5 * corte : 0;
    perilla.rotation.z = s.cue === 'termostato' ? Math.sin(t) * 0.4 : 0;
    // temperatura: crece con el tiempo en resistencia/estratificación; capas superiores más calientes
    const base = s.cue === 'intro' || s.cue === 'plano' ? 0.1 : Math.min(1, 0.25 + s.prog('resistencia', t) * 0.3 + s.prog('estratificacion', t) * 0.6 + (['termostato', 'tubos', 'aislante', 'anodo', 'seguridad', 'dato', 'resumen', 'cierre'].includes(s.cue) ? 0.75 : 0));
    capas.forEach((c, i) => {
      const alt = i / 19;
      let h = base * (0.35 + 0.75 * alt);
      if (s.cue === 'tubos') { const f = (t - s.ini) * 0.08; if (alt < f) h *= 0.3; }
      rampa(Math.min(1, h), c.material.color);
    });
    // convección
    const vc = s.cue === 'estratificacion' || s.cue === 'resistencia' ? 1 : 0;
    parts.forEach((p, i) => {
      const f = (t * 0.25 + hash(i)) % 1, a = hash(i + 7) * 6.28, r = 0.3 + hash(i + 13) * 0.8;
      const sube = r < 0.7;
      p.position.set(Math.cos(a) * r, sube ? 1.1 + f * 4.9 : 6.0 - f * 4.9, Math.sin(a) * r);
      p.material.opacity = vc * 0.7; p.material.color.set(sube ? '#ffb38a' : '#a9d6ff');
    });
    // flujo por tubos
    const vt = s.cue === 'tubos' || s.cue === 'resumen' ? 1 : 0;
    flujoF.forEach((b, i) => { const f = (t * 0.4 + i / 12) % 1; b.position.set(-0.5, 7.5 - f * 6.4, 0); b.visible = vt > 0; });
    flujoC.forEach((b, i) => { const f = (t * 0.4 + i / 12) % 1; b.position.set(0.5, 6.0 + f * 1.5, 0); b.visible = vt > 0; });
    // válvula de seguridad
    const vs = s.cue === 'seguridad' ? 1 : 0;
    valv.children[1].rotation.z = vs * (0.4 + Math.sin(t * 8) * 0.15);
    vapor.forEach((v, i) => { const f = (t * 0.7 + i / 10) % 1; v.position.set(1.45 + f * 0.6, 6.75 + f * 0.8, 0); v.material.opacity = vs * (1 - f) * 0.7; });
    // ánodo
    const va = s.cue === 'anodo' ? 1 : 0;
    anodo.scale.set(1 - va * suave(0, 6, t - s.ini) * 0.35, 1, 1 - va * suave(0, 6, t - s.ini) * 0.35);
    ion.forEach((b, i) => { const f = (t * 0.5 + hash(i)) % 1, a = hash(i + 3) * 6.28; const r0 = 1.2; const r = r0 + (0.1 - r0) * f; b.position.set(0.55 + Math.cos(a) * r * 0.9, 2.5 + hash(i + 9) * 3, -0.4 + Math.sin(a) * r * 0.9); b.visible = va > 0; });
    cubierta.visible = !['estratificacion', 'resistencia', 'anodo', 'tubos'].includes(s.cue);
  }
  return { poses, etiquetas, actualizar };
}
