// Escena 3D: el extintor de polvo por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });

  const X = grupo(0, 0, 0);
  // cilindro rojo en corte
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.2, 48, 1, true, Math.PI * 0.15, Math.PI * 1.35), mat('#d6262b', { roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide })); cuerpo.position.y = 2.4; X.add(cuerpo);
  cil(1.1, 1.1, 0.12, mat('#b01f24'), 0, 0.3, 0, X);
  const domoC = new THREE.Mesh(new THREE.SphereGeometry(1.1, 40, 16, Math.PI * 0.15, Math.PI * 1.35, 0, Math.PI / 2), mat('#d6262b', { roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide })); domoC.position.y = 4.5; domoC.scale.y = 0.55; X.add(domoC);
  // polvo y gas
  const polvoMat = tr('#f3e9a8', 0.85);
  const polvo = sb(cil(1.02, 1.02, 1, polvoMat, 0, 0, 0, X));
  const gas = []; for (let i = 0; i < 50; i++) gas.push(esfera(0.05, mat('#7fd0ff', { emissive: '#39a8ff', emissiveIntensity: 0.9 }), 0, 0, 0, X));
  // tubo sifón
  sb(cil(0.11, 0.11, 4.2, tr('#e8ecef', 0.45), 0, 2.75, 0, X));
  // cabezal: válvula, palancas, seguro, manómetro, manguera
  const cab = grupo(0, 5.05, 0, X);
  cil(0.35, 0.4, 0.5, acero, 0, 0, 0, cab);
  const vastago = cil(0.06, 0.06, 0.7, mat('#8d96a1', { metalness: 0.8 }), 0, 0.2, 0, cab);
  const tapon = cil(0.14, 0.14, 0.1, mat('#22262c'), 0, -0.25, 0, cab);
  caja(1.5, 0.1, 0.3, mat('#22262c'), 0.65, 0.2, 0, cab);                       // asa fija
  const pal = grupo(-0.1, 0.62, 0, cab); caja(1.6, 0.1, 0.3, mat('#22262c'), 0.8, 0, 0, pal);
  const seguro = grupo(0.25, 0.42, 0, cab); cil(0.03, 0.03, 0.7, acero, 0, 0, 0, seguro).rotation.x = Math.PI / 2; const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 24), mat('#f2c94c', { metalness: 0.7 })); anillo.position.z = 0.5; seguro.add(anillo);
  const mano = grupo(-0.42, 0.0, 0, cab); cil(0.22, 0.22, 0.08, mat('#f4f6f8'), 0, 0, 0, mano).rotation.z = Math.PI / 2;
  caja(0.02, 0.2, 0.2, mat('#39b54a'), -0.05, 0.03, 0, mano);
  const aguja = caja(0.02, 0.2, 0.025, mat('#111'), -0.07, 0.07, 0, mano);
  const mp = [[-0.3, 5.0, 0.2], [-1.2, 4.9, 0.9], [-1.9, 4.0, 1.2], [-2.3, 3.0, 1.0], [-2.9, 2.6, 0.6]].map(a => new THREE.Vector3(...a));
  const mcurva = new THREE.CatmullRomCurve3(mp);
  X.add(new THREE.Mesh(new THREE.TubeGeometry(mcurva, 60, 0.09, 8), mat('#1b1d21', { roughness: 0.8 })));
  const boq = cil(0.16, 0.1, 0.5, mat('#1b1d21'), -3.05, 2.5, 0.5, X); boq.rotation.z = 1.2;
  // partículas de polvo: suben por el sifón y salen por la manguera
  const sube = []; for (let i = 0; i < 16; i++) sube.push(esfera(0.06, mat('#fff3b0', { emissive: '#fff3b0', emissiveIntensity: 0.5 }), 0, 0, 0, X));
  const nube = []; for (let i = 0; i < 90; i++) nube.push(sb(esfera(0.14, basic('#fbf4cf'), 0, 0, 0)));
  // fuego (a la izquierda)
  const FX = -6.2;
  caja(1.6, 0.5, 1.2, mat('#5b4634', { roughness: 0.9 }), FX, 0.3, 0.2);
  const llamas = []; for (let i = 0; i < 26; i++) { const m = sb(new THREE.Mesh(new THREE.ConeGeometry(0.28, 1, 8), basic(i % 3 ? '#ff7a1a' : '#ffd23f', 0.85))); H.scene.add(m); llamas.push(m); }
  const luzF = new THREE.PointLight('#ff7a1a', 0, 9); luzF.position.set(FX, 1.6, 0.6); H.scene.add(luzF);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Gas a presión', 2.2, 4.3, 0, G), e('Polvo químico', 2.3, 1.6, 0, G), e('Tubo sifón', 1.9, 3.0, 0.8, G), e('Manómetro', -1.7, 5.6, -0.6, G), e('Seguro', 1.5, 6.1, 0.6, G), e('Manguera', -2.9, 4.6, 1.2, G)],
    presion: [e('El gas empuja al polvo hacia abajo', 0, 5.0, 1.4)],
    seguro: [e('1. Jala el seguro', 0.6, 6.3, 0.6)],
    palanca: [e('La válvula se abre', 0.2, 6.3, 0.4), e('El polvo sube por el tubo', 1.8, 2.6, 0.8)],
    polvo: [e('El polvo corta la reacción del fuego', -5.2, 3.6, 0.4)],
    tecnica: [e('Apunta a la base y barre de lado a lado', -5.0, 3.6, 0.4)],
    resumen: [e('1. Gas a presión', 2.2, 4.3, 0), e('2. Sube por el sifón', 1.9, 2.4, 0.8), e('3. Ahoga el fuego', -5.4, 3.4, 0.4)],
  };
  const poses = {
    inicio: { pos: [3.5, 4.6, 9.5], obj: [-0.4, 2.9, 0] },
    intro: { pos: [-1.5, 3.8, 11.5], obj: [-2.6, 2.6, 0] },
    plano: { pos: [9, 9, 15], obj: [-0.4, 2.9, 0], fov: 26 },
    presion: { pos: [3.6, 3.6, 6.2], obj: [0, 2.7, 0] },
    seguro: { pos: [1.6, 6.0, 3.6], obj: [0.2, 5.3, 0] },
    palanca: { pos: [3.4, 5.0, 5.6], obj: [0, 3.9, 0] },
    polvo: { pos: [-3.6, 3.6, 9.5], obj: [-3.8, 2.0, 0.3] },
    tecnica: { pos: [-3.2, 4.4, 9.8], obj: [-3.6, 1.9, 0.3] },
    dato: { pos: [-3.6, 5.5, 1.8], obj: [-0.4, 5.05, 0] },
    resumen: { pos: [-1.5, 4.4, 12], obj: [-2.6, 2.6, 0] },
    cierre: { pos: [-1.5, 7.6, 13], obj: [-2.6, 4.6, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let dispara = 0, fuego = 1, quitado = 0, nivel = 1;
    if (c === 'seguro') quitado = suave(0.8, 1.8, dt);
    if (['palanca', 'polvo', 'tecnica', 'dato', 'resumen', 'cierre'].includes(c)) quitado = 1;
    if (c === 'palanca') { dispara = suave(0.8, 1.4, dt); nivel = 1 - 0.25 * suave(1, 6, dt); }
    if (c === 'polvo') { dispara = 1; fuego = 1 - 0.5 * suave(1, 5, dt); nivel = 0.75 - 0.2 * suave(0, 5, dt); }
    if (c === 'tecnica') { dispara = 1 - suave(4, 5, dt); fuego = 0.5 * (1 - suave(0.5, 3.5, dt)); nivel = 0.5; }
    if (c === 'dato') { fuego = 0; nivel = 0.5; }
    if (c === 'resumen') { dispara = 1; fuego = 0.5 + 0.4 * Math.sin(t); nivel = 0.7; }
    if (c === 'cierre') { fuego = 0; nivel = 0.5; }
    if (c === 'plano') fuego = 0;
    seguro.position.z = quitado * 1.4; seguro.visible = quitado < 0.99;
    pal.rotation.z = -dispara * 0.33; vastago.position.y = 0.2 - dispara * 0.12; tapon.position.y = -0.25 - dispara * 0.15;
    const h = 0.2 + nivel * 2.0; polvo.scale.y = h; polvo.position.y = 0.36 + h / 2;
    const techo = 0.36 + h;
    gas.forEach((g, i) => { const a = hash(i) * 6.28, r = Math.sqrt(hash(i + 3)) * 0.9; g.position.set(Math.cos(a + t * 0.3) * r, techo + 0.15 + ((hash(i + 6) * 4 + t * (0.4 + hash(i + 8))) % (4.75 - techo)), Math.sin(a + t * 0.3) * r); });
    aguja.rotation.x = (nivel - 0.8) * 1.6;
    sube.forEach((p, i) => { const f = (t * 1.6 + i / 16) % 1; if (f < 0.6) p.position.set(0, 0.7 + f / 0.6 * 4.3, 0); else p.position.copy(mcurva.getPointAt((f - 0.6) / 0.4)); p.visible = dispara > 0.5; });
    // nube de polvo de la boquilla al fuego
    const barr = c === 'tecnica' ? Math.sin(t * 2.2) * 0.8 : 0;
    nube.forEach((p, i) => { const f = (t * 0.8 + hash(i)) % 1; const ap = f * 0.9; p.position.set(-3.2 + (FX + 3.2) * f, 2.4 - f * 1.7 + (hash(i + 2) - 0.5) * ap, 0.5 + barr * f + (hash(i + 5) - 0.5) * ap * 1.5); p.scale.setScalar(0.5 + f * 2.2); p.material.opacity = dispara > 0.5 ? (1 - f) * 0.7 : 0; });
    llamas.forEach((m, i) => { const a = hash(i) * 6.28, r = hash(i + 4) * 0.6, alt = (0.8 + hash(i + 7) * 1.6) * fuego * (0.8 + 0.25 * Math.sin(t * 9 + i * 2)); m.scale.set(1, Math.max(0.01, alt), 1); m.position.set(FX + Math.cos(a) * r, 0.55 + alt / 2, 0.2 + Math.sin(a) * r * 0.7); m.visible = fuego > 0.03; });
    luzF.intensity = fuego * 22;
  }
  return { poses, etiquetas, actualizar };
}
