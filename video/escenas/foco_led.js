// Escena 3D: el foco LED por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o, extra = {}) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.3, depthWrite: false, side: THREE.DoubleSide, ...extra });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });

  // ----- foco LED -----
  const F = grupo(0, 0.4, 0);
  cil(0.62, 0.5, 1.1, mat('#aeb6c0', { metalness: 0.85, roughness: 0.3 }), 0, 0.55, 0, F);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), mat('#8d96a1', { metalness: 0.85 })); r.rotation.x = Math.PI / 2; r.position.y = 0.2 + i * 0.2; F.add(r); }
  cil(0.2, 0.3, 0.15, mat('#3a3f47'), 0, -0.05, 0, F);
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.65, 1.6, 40, 1, true), tr('#eef1f4', 0.3)); cuerpo.position.y = 1.9; cuerpo.userData.sinBorde = true; F.add(cuerpo);
  const aletas = [];
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const al = caja(0.05, 1.4, 0.3, mat('#d5dae0', { metalness: 0.6, roughness: 0.4, emissive: '#ff6a1f', emissiveIntensity: 0 }), Math.cos(a) * 1.05, 1.95, Math.sin(a) * 1.05, F); al.rotation.y = -a + Math.PI / 2; aletas.push(al); }
  // driver
  const drv = grupo(0, 1.75, 0, F);
  caja(0.9, 1.1, 0.06, mat('#1f7a4a'), 0, 0, 0, drv);
  cil(0.16, 0.16, 0.5, mat('#22262c'), -0.22, 0.2, 0.2, drv);
  cil(0.11, 0.11, 0.35, mat('#2d4f9e'), 0.22, 0.3, 0.17, drv);
  const bob = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.07, 8, 20), mat('#c47a3a', { metalness: 0.7 })); bob.position.set(0.15, -0.25, 0.14); drv.add(bob);
  caja(0.22, 0.14, 0.1, mat('#111'), -0.2, -0.3, 0.08, drv);
  // placa de LED y chips
  cil(1.2, 1.2, 0.08, mat('#f4f6f8', { metalness: 0.3 }), 0, 2.75, 0, F);
  const chips = [];
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? 0.85 : 0.5; chips.push(caja(0.2, 0.06, 0.2, mat('#f2d640', { emissive: '#fff2a0', emissiveIntensity: 0 }), Math.cos(a) * r, 2.82, Math.sin(a) * r, F)); }
  const domo = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), tr('#ffffff', 0.16, { emissive: '#fff6d8', emissiveIntensity: 0 })); domo.position.y = 3.45; domo.userData.sinBorde = true; F.add(domo);
  const luz = new THREE.PointLight('#fff2c8', 0, 14); luz.position.set(0, 3.6, 0); F.add(luz);
  // electrones: alterna abajo, continua arriba del driver
  const elec = []; for (let i = 0; i < 14; i++) elec.push(esfera(0.05, mat('#6ec1f2', { emissive: '#2d9cff', emissiveIntensity: 1 }), 0, 0, 0, F));
  // calor que sale por las aletas
  const calor = []; for (let i = 0; i < 40; i++) { const p = esfera(0.05, basic('#ff8a3a'), 0, 0, 0, F); p.userData.sinBorde = true; calor.push(p); }

  // ----- modelo ampliado del chip (a la derecha) -----
  const C = grupo(5.2, 1.2, 0);
  caja(2.6, 0.5, 1.6, mat('#7c8fb8', { roughness: 0.5 }), 0, 0.25, 0, C);          // capa N
  caja(2.6, 0.12, 1.6, mat('#39c5ff', { emissive: '#1fa8ff', emissiveIntensity: 0.6 }), 0, 0.56, 0, C); // unión
  caja(2.6, 0.5, 1.6, mat('#c98aa8', { roughness: 0.5 }), 0, 0.87, 0, C);          // capa P
  const fosforo = caja(2.8, 0.45, 1.8, tr('#f2c53a', 0.55), 0, 1.9, 0, C); fosforo.userData.sinBorde = true;
  const eN = [], hP = [], fot = [];
  for (let i = 0; i < 12; i++) { eN.push(esfera(0.07, mat('#6ec1f2', { emissive: '#2d9cff', emissiveIntensity: 1 }), 0, 0, 0, C)); hP.push(esfera(0.07, mat('#ffffff', { emissive: '#ff9ac0', emissiveIntensity: 0.8 }), 0, 0, 0, C)); }
  for (let i = 0; i < 26; i++) { const p = esfera(0.075, basic('#39a8ff', 1), 0, 0, 0, C); fot.push(p); }

  // ----- foco incandescente (a la izquierda) -----
  const I = grupo(-5.0, 0.4, 0);
  cil(0.6, 0.5, 1.0, mat('#b08a4a', { metalness: 0.8, roughness: 0.35 }), 0, 0.5, 0, I);
  const vid = new THREE.Mesh(new THREE.SphereGeometry(1.45, 32, 20), tr('#ffe9c4', 0.14)); vid.position.y = 2.6; vid.userData.sinBorde = true; I.add(vid);
  cil(0.03, 0.03, 1.3, mat('#888'), -0.3, 1.6, 0, I); cil(0.03, 0.03, 1.3, mat('#888'), 0.3, 1.6, 0, I);
  const fpts = []; for (let k = 0; k <= 80; k++) { const u = k / 80; fpts.push(new THREE.Vector3(-0.3 + u * 0.6, 2.3 + Math.sin(u * Math.PI * 14) * 0.07, Math.cos(u * Math.PI * 14) * 0.07)); }
  const filam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fpts), 160, 0.02, 5), mat('#ffb060', { emissive: '#ff7a1a', emissiveIntensity: 0 })); I.add(filam);
  const calorI = []; for (let i = 0; i < 46; i++) { const p = esfera(0.06, basic('#ff5a24'), 0, 0, 0, I); p.userData.sinBorde = true; calorI.push(p); }
  const luzI = []; for (let i = 0; i < 5; i++) { const p = esfera(0.06, basic('#fff2a8'), 0, 0, 0, I); p.userData.sinBorde = true; luzI.push(p); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const P = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Difusor', 2.2, 4.6, 0, P), e('Chips LED', -2.3, 3.4, 0, P), e('Disipador', 2.3, 2.5, 0, P), e('Circuito (driver)', -2.6, 2.0, 0, P), e('Rosca', 1.8, 0.8, 0, P)],
    driver: [e('Driver: baja y endereza la corriente', 0, 0.2, 1.3)],
    chip: [e('Capa con electrones de sobra', 5.2, 0.5, 1.4), e('Capa con huecos', 7.6, 2.3, 0.6, P), e('Se juntan: sale luz', 2.9, 2.0, 0.6, P)],
    azul: [e('El chip da luz azul', 5.2, 0.6, 1.4), e('Fósforo amarillo: la vuelve blanca', 5.2, 4.3, 0.5)],
    calor: [e('Aletas: sacan el calor del chip', 0, 0.4, 1.6)],
    comparacion: [e('Incandescente: casi todo es calor', -5.0, 5.1, 0), e('LED: mucha más luz por vatio', 0, 5.9, 0)],
    resumen: [e('1. Driver', -2.1, 2.1, 0.6), e('2. Chip: electricidad a luz', 2.6, 3.3, 0.6), e('3. Fósforo: blanco', 0, 5.6, 0)],
  };
  const poses = {
    inicio: { pos: [5.0, 4.6, 8.5], obj: [0, 2.6, 0] },
    intro: { pos: [5.0, 4.6, 8.5], obj: [0, 2.6, 0] },
    plano: { pos: [11, 9, 15], obj: [0, 2.8, 0], fov: 26, kv: 1.6 },
    driver: { pos: [2.0, 2.4, 4.0], obj: [0, 1.9, 0], kv: 1.4 },
    chip: { pos: [7.2, 3.2, 6.0], obj: [5.2, 2.1, 0], kv: 1.5 },
    azul: { pos: [6.6, 4.2, 6.4], obj: [5.2, 2.8, 0], kv: 1.5 },
    calor: { pos: [3.2, 2.2, 4.6], obj: [0, 2.4, 0], kv: 1.4 },
    comparacion: { pos: [-2.5, 4.4, 12.5], obj: [-2.5, 2.9, 0], kv: 1.9 },
    dato: { pos: [4.4, 5.0, 7.6], obj: [0, 2.8, 0] },
    resumen: { pos: [5.0, 4.6, 8.5], obj: [0, 2.8, 0] },
    cierre: { pos: [5.6, 7.8, 10.5], obj: [0, 4.9, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, on = c !== 'plano' && c !== 'inicio';
    const br = on ? (c === 'intro' ? suave(0.6, 1.6, t - s.ini) : 1) : 0;
    chips.forEach(ch => ch.material.emissiveIntensity = br * 2.2);
    domo.material.emissiveIntensity = br * 1.6; luz.intensity = br * 28;
    // electrones: zigzag (alterna) en la rosca, flujo parejo del driver a la placa
    elec.forEach((p, i) => {
      if (i < 7) p.position.set(-0.25 + (i % 2) * 0.5, 0.25 + i * 0.12 + Math.sin(t * 14 + i) * 0.12, 0.35);
      else { const f = (t * 0.6 + i / 7) % 1; p.position.set(0.45, 1.3 + f * 1.4, 0.25); }
      p.visible = c === 'driver';
    });
    aletas.forEach(a => a.material.emissiveIntensity = c === 'calor' ? 0.35 + 0.15 * Math.sin(t * 2) : 0);
    calor.forEach((p, i) => { const f = (t * 0.35 + hash(i)) % 1, a = hash(i + 5) * 6.28; const r = 1.2 + f * 0.9; p.position.set(Math.cos(a) * r, 1.5 + hash(i + 9) * 1.0 + f * 0.9, Math.sin(a) * r); p.material.opacity = c === 'calor' ? (1 - f) * 0.8 : 0; });
    // modelo del chip
    C.visible = c === 'chip' || c === 'azul';
    fosforo.visible = c === 'azul';
    eN.forEach((p, i) => { const f = (t * 0.5 + i / 12) % 1; p.position.set(-1.1 + hash(i) * 2.2, 0.08 + f * 0.48, -0.6 + hash(i + 3) * 1.2); p.visible = f < 0.95; });
    hP.forEach((p, i) => { const f = (t * 0.5 + i / 12) % 1; p.position.set(-1.1 + hash(i + 7) * 2.2, 1.08 - f * 0.48, -0.6 + hash(i + 11) * 1.2); p.visible = f < 0.95; });
    fot.forEach((p, i) => {
      const f = (t * 0.45 + i / 26) % 1, y = 0.6 + f * 3.2, x = -1.1 + hash(i + 20) * 2.2 + (f - 0.3) * (hash(i + 31) - 0.5) * 1.2;
      p.position.set(x, y, -0.5 + hash(i + 40) * 1.0);
      const pasa = c === 'azul' && y > 1.9;
      p.material.color.set(pasa ? (i % 3 === 0 ? '#39a8ff' : '#fff6c8') : '#39a8ff');
      p.material.opacity = (c === 'chip' || c === 'azul') ? 1 - f * 0.5 : 0; p.visible = y > 0.62;
    });
    // incandescente
    const vi = c === 'comparacion' ? 1 : 0; I.visible = vi > 0;
    filam.material.emissiveIntensity = vi * (2.2 + Math.sin(t * 30) * 0.2);
    calorI.forEach((p, i) => { const f = (t * 0.4 + hash(i + 50)) % 1, a = hash(i + 60) * 6.28, b = hash(i + 70) * 3.14; const r = 0.3 + f * 2.4; p.position.set(Math.sin(b) * Math.cos(a) * r, 2.4 + Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r); p.material.opacity = vi * (1 - f) * 0.85; });
    luzI.forEach((p, i) => { const f = (t * 0.5 + i / 5) % 1, a = i * 1.3; p.position.set(Math.cos(a) * f * 2.6, 2.4 + Math.sin(a) * f * 2.6, 0.2); p.material.opacity = vi * (1 - f); });
  }
  return { poses, etiquetas, actualizar };
}
