// Escena 3D: la licuadora por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });
  const negro = mat('#23272e', { roughness: 0.45 });
  const cobre = mat('#c47a3a', { metalness: 0.7, roughness: 0.35 });

  // ----- base con motor en corte -----
  const base = grupo();
  const carcasa = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 2.2, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.4, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
  carcasa.position.y = 1.1; carcasa.userData.sinBorde = true; base.add(carcasa);
  cil(1.5, 1.5, 0.1, negro, 0, 0.05, 0, base);
  cil(1.25, 1.25, 0.12, negro, 0, 2.2, 0, base);
  // perilla
  caja(0.7, 0.35, 0.1, mat('#d64545'), 0, 0.9, 1.42, base).rotation.x = -0.13;
  // motor: estator con bobinas y rotor
  const estator = cil(0.8, 0.8, 1.0, mat('#59616c', { metalness: 0.5 }), 0, 1.05, 0, base);
  estator.material.transparent = true; estator.material.opacity = 0.35; estator.material.depthWrite = false; estator.userData.sinBorde = true;
  const bobinas = [];
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const b = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 10, 24), cobre.clone()); b.position.set(Math.cos(a) * 0.58, 1.05, Math.sin(a) * 0.58); b.rotation.y = -a; base.add(b); bobinas.push(b); }
  const rotor = grupo(0, 1.05, 0, base);
  cil(0.32, 0.32, 0.9, mat('#8d96a1', { metalness: 0.7 }), 0, 0, 0, rotor);
  for (let k = 0; k < 8; k++) { const r = caja(0.06, 0.88, 0.1, cobre, Math.cos(k * Math.PI / 4) * 0.3, 0, Math.sin(k * Math.PI / 4) * 0.3, rotor); r.rotation.y = -k * Math.PI / 4; }
  cil(0.06, 0.06, 1.6, acero, 0, 0.5, 0, rotor);
  // ventilador inferior
  const vent = grupo(0, 0.35, 0, base);
  for (let k = 0; k < 6; k++) { const p = caja(0.5, 0.03, 0.14, mat('#9aa3ad'), 0.3, 0, 0, vent); p.rotation.y = k * Math.PI / 3; p.position.set(Math.cos(k * Math.PI / 3) * 0.3, 0, -Math.sin(k * Math.PI / 3) * 0.3); }
  // acople (estrella dentada)
  const acople = grupo(0, 2.33, 0, base);
  const estrella = cil(0.32, 0.32, 0.14, negro, 0, 0, 0, acople);
  for (let k = 0; k < 6; k++) caja(0.12, 0.14, 0.4, mat('#3c434d'), Math.cos(k * Math.PI / 3) * 0.26, 0, Math.sin(k * Math.PI / 3) * 0.26, acople).rotation.y = -k * Math.PI / 3;

  // ----- vaso -----
  const vaso = grupo(0, 2.45, 0);
  const vasoMat = new THREE.MeshPhysicalMaterial({ color: '#dceaf4', transparent: true, opacity: 0.2, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const vm = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.85, 3.6, 48, 1, true), vasoMat); vm.position.y = 1.8; vm.userData.sinBorde = true; vaso.add(vm);
  cil(0.95, 0.95, 0.25, negro, 0, 0.12, 0, vaso);
  cil(1.3, 1.3, 0.15, negro, 0, 3.65, 0, vaso); // tapa
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 10, 24, Math.PI), negro); asa.rotation.z = -Math.PI / 2; asa.position.set(1.35, 2.0, 0); vaso.add(asa);
  // cuchillas
  const cuch = grupo(0, 0.45, 0, vaso);
  cil(0.08, 0.08, 0.5, acero, 0, -0.15, 0, cuch);
  cil(0.16, 0.16, 0.1, acero, 0, 0.05, 0, cuch);
  [[0, 0.35], [Math.PI / 2, -0.35], [Math.PI, 0.25], [Math.PI * 1.5, -0.25]].forEach(([a, inc]) => {
    const h = caja(0.75, 0.025, 0.16, acero, Math.cos(a) * 0.38, 0.08, Math.sin(a) * 0.38, cuch); h.rotation.set(0, -a, inc);
  });

  // ----- contenido: frutas y líquido -----
  const frutas = [];
  const colF = ['#e8412f', '#f2c94c', '#f2994a', '#6fcf97'];
  for (let i = 0; i < 18; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 + hash(i) * 0.1, 1), mat(colF[i % 4], { roughness: 0.6 })); f.userData.f = hash(i + 4) * 6.28; f.userData.r = 0.2 + hash(i + 8) * 0.6; f.userData.y = 0.6 + hash(i + 12) * 1.6; vaso.add(f); frutas.push(f); }
  const liqMat = new THREE.MeshPhysicalMaterial({ color: '#f4a3a8', transparent: true, opacity: 0, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide });
  // remolino: superficie en forma de embudo
  const embudoGeo = new THREE.LatheGeometry(Array.from({ length: 20 }, (_, i) => new THREE.Vector2(0.05 + i / 19 * 1.05, 0)), 48);
  const embudo = new THREE.Mesh(embudoGeo, liqMat); embudo.userData.sinBorde = true; vaso.add(embudo);
  const cuerpoLiq = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.85, 1, 48), liqMat); cuerpoLiq.userData.sinBorde = true; vaso.add(cuerpoLiq);
  // flechas de circulación
  const flujo = [];
  const flMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 70; i++) { const p = esfera(0.04, flMat.clone(), 0, 0, 0, vaso); p.userData.sinBorde = true; flujo.push(p); }
  // corriente eléctrica (puntos por el cable)
  const cable = cil(0.05, 0.05, 2.4, negro, -1.3, 0.3, -0.6); cable.rotation.z = Math.PI / 2.3;
  const chispas = [0, 1, 2, 3, 4, 5].map(i => { const e = esfera(0.05, mat('#ffd23f', { emissive: '#ffd23f', emissiveIntensity: 1 }), 0, 0, 0); return e; });
  // campo magnético giratorio (anillo de flechas)
  const campo = H.flecha(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1.05, 0), 0.75, '#ffd23f'); campo.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Vaso', 1.9, 5.3, 0, P), e('Cuchillas', -1.9, 3.2, 0, P), e('Acople', 1.9, 2.4, 0, P), e('Motor', -2.0, 1.2, 0, P), e('Ventilador', 1.9, 0.4, 0, P)],
    motor: [e('Bobinas de cobre', 0.9, 1.9, 0.9), e('Rotor', -0.9, 0.3, 0.9)],
    velocidad: [e('Más de 20 000 vueltas por minuto', 0, 2.9, 1.2)],
    acople: [e('Acople: el vaso se engancha', 0, 2.9, 1.1)],
    cuchillas: [e('Cuchillas en ángulo', 0, 3.4, 1.0)],
    remolino: [e('Remolino: baja por el centro', 0, 6.4, 0.8), e('Sube por las paredes', 1.6, 4.2, 0.4, { alto: 0.1 })],
    calor: [e('Ventilador: enfría el motor', 0, -0.2, 1.4)],
    resumen: [e('1. Motor', -1.4, 1.1, 1), e('2. Cuchillas', -1.4, 3.0, 1), e('3. Remolino', -1.4, 4.6, 1)],
  };
  const poses = {
    inicio: { pos: [5.5, 4.4, 8.5], obj: [0, 2.8, 0] },
    intro: { pos: [5.5, 4.4, 8.5], obj: [0, 2.8, 0] },
    plano: { pos: [12, 9, 15], obj: [0, 3.0, 0], fov: 26, kv: 1.6 },
    motor: { pos: [2.6, 1.8, 3.4], obj: [0, 1.05, 0], kv: 1.4 },
    velocidad: { pos: [3.0, 2.6, 3.8], obj: [0, 1.6, 0], kv: 1.4 },
    acople: { pos: [2.2, 3.0, 2.8], obj: [0, 2.4, 0], kv: 1.35 },
    cuchillas: { pos: [1.6, 3.9, 2.2], obj: [0, 2.9, 0], kv: 1.35 },
    remolino: { pos: [4.2, 5.4, 6.0], obj: [0, 4.0, 0], kv: 1.5 },
    calor: { pos: [2.6, 0.6, 3.6], obj: [0, 0.5, 0], kv: 1.35 },
    dato: { pos: [5.0, 4.6, 7.4], obj: [0, 3.0, 0] },
    resumen: { pos: [5.5, 4.4, 8.5], obj: [0, 2.8, 0] },
    cierre: { pos: [6.5, 7.6, 10.5], obj: [0, 4.8, 0] },
  };

  function actualizar(t, s) {
    const on = !['inicio', 'plano'].includes(s.cue) || s.cue === 'intro' ? 1 : 0;
    const vel = s.cue === 'velocidad' || s.cue === 'remolino' || s.cue === 'calor' ? 1 : (s.cue === 'cuchillas' ? 0.3 : (s.cue === 'motor' || s.cue === 'acople' ? 0.15 : 0.6));
    const ang = t * vel * 40 * on;
    rotor.rotation.y = ang; cuch.rotation.y = ang; acople.rotation.y = ang; vent.rotation.y = ang;
    campo.visible = s.cue === 'motor'; campo.setDirection(new THREE.Vector3(Math.cos(t * 3), 0, Math.sin(t * 3)));
    bobinas.forEach((b, k) => b.material.emissive && b.material.emissive.set(s.cue === 'motor' && (Math.floor(t * 3) % 4 === k) ? '#ff8a3a' : '#000000'));
    chispas.forEach((c, i) => { const f = (t * 0.8 + i / 6) % 1; c.position.set(-2.4 + f * 2.2, -0.2 + f * 1.0, -0.6); c.visible = s.cue === 'motor'; });

    // mezcla: frutas se trituran con el tiempo, el líquido aparece
    const prog = Math.max(s.prog('remolino', t), s.cue === 'resumen' || s.cue === 'cierre' || s.cue === 'dato' ? 1 : 0, s.prog('cuchillas', t) * 0.4, s.prog('velocidad', t) * 0.6);
    const nivel = 0.4 + prog * 1.6;
    cuerpoLiq.scale.y = nivel; cuerpoLiq.position.y = 0.25 + nivel / 2;
    const prof = vel * 0.9 * Math.min(1, prog * 2);
    const pos = embudo.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getZ(i)); pos.setY(i, -prof * Math.pow(1 - Math.min(1, r / 1.1), 2)); }
    pos.needsUpdate = true; embudo.position.y = 0.25 + nivel + 0.02;
    liqMat.opacity = 0.15 + prog * 0.55;
    liqMat.color.set('#f6b8bc').lerp(new THREE.Color('#e86a7a'), prog);
    frutas.forEach((f, i) => {
      const sc = Math.max(0.05, 1 - prog * 1.1);
      const a = f.userData.f + t * vel * 6 * on, r = f.userData.r * (1 - prog * 0.3);
      f.position.set(Math.cos(a) * r, Math.min(f.userData.y, 0.35 + nivel) - prog * 0.3 + Math.sin(t * 5 + i) * 0.05 * vel, Math.sin(a) * r);
      f.scale.setScalar(sc); f.visible = sc > 0.06;
    });
    // partículas del remolino: bajan por el centro, salen por abajo, suben por las paredes
    const vf = s.cue === 'remolino' ? suave(0, 1, t - s.ini) : 0;
    flujo.forEach((p, i) => {
      const f = (t * 0.35 + hash(i)) % 1, a = hash(i + 20) * 6.28 + t * 4;
      let r, y;
      if (f < 0.35) { r = 0.15; y = 0.25 + nivel - f / 0.35 * (nivel - 0.2); }
      else if (f < 0.5) { r = 0.15 + (f - 0.35) / 0.15 * 0.8; y = 0.45; }
      else { r = 0.95 + (f - 0.5) * 0.25; y = 0.45 + (f - 0.5) / 0.5 * (nivel - 0.25); }
      p.position.set(Math.cos(a) * r, y, Math.sin(a) * r); p.material.opacity = vf * 0.9;
    });
    // vibración ligera
    vaso.position.x = Math.sin(t * 60) * 0.008 * vel;
  }
  return { poses, etiquetas, actualizar };
}
