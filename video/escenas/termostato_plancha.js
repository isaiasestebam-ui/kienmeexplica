// Escena 3D: la plancha por dentro
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // tabla
  caja(9, 0.2, 4.2, mat('#7fa6c9', { roughness: 0.9 }), 0, 0.5, 0);
  // forma de la suela (punta hacia -x)
  const forma = new THREE.Shape();
  forma.moveTo(-3, 0); forma.quadraticCurveTo(-1.2, 1.25, 1.2, 1.2); forma.lineTo(2.4, 1.1); forma.lineTo(2.4, -1.1); forma.lineTo(1.2, -1.2); forma.quadraticCurveTo(-1.2, -1.25, -3, 0);
  const P = grupo(0, 0.7, 0);
  const suelaMat = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25, emissive: '#ff5a1f', emissiveIntensity: 0 });
  const suela = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.22, bevelEnabled: false }), suelaMat); suela.rotation.x = Math.PI / 2; suela.position.y = 0.22; P.add(suela);
  // resistencia en U dentro de la suela
  const rp = [[2.1, 0.75], [0.6, 0.85], [-1.2, 0.6], [-2.2, 0], [-1.2, -0.6], [0.6, -0.85], [2.1, -0.75]].map(([x, z]) => new THREE.Vector3(x, 0.3, z));
  const resMat = mat('#8d96a1', { metalness: 0.6, emissive: '#ff4d1f', emissiveIntensity: 0 });
  P.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 80, 0.08, 8), resMat));
  // carcasa transparente y mango
  const carc = sb(new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 1.3, bevelEnabled: false }), tr('#e8ecef', 0.2))); carc.rotation.x = Math.PI / 2; carc.position.y = 1.6; carc.scale.set(0.97, 0.95, 1); P.add(carc);
  const mango = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.2, 12, 32, Math.PI), mat('#2d6cdf', { roughness: 0.5 })); mango.position.set(0.3, 1.6, 0); mango.scale.set(1.3, 0.75, 1); P.add(mango);
  // depósito de agua
  const dep = sb(caja(1.6, 0.6, 1.5, tr('#6ec1f2', 0.35), -1.0, 1.15, 0, P));
  const nivelAgua = sb(caja(1.5, 0.4, 1.4, tr('#2d9cff', 0.5), -1.0, 1.08, 0, P));
  // termostato bimetálico: base, lámina doble, contacto y perilla
  const TM = grupo(1.2, 0.5, 0, P);
  caja(0.25, 0.3, 0.5, mat('#3a3f47'), 0.75, 0.15, 0, TM);
  const lamina = grupo(0.7, 0.32, 0, TM);
  const segs = []; for (let i = 0; i < 8; i++) { const g = grupo(i ? -0.17 : 0, 0, 0, i ? segs[i - 1] : lamina); caja(0.17, 0.035, 0.36, mat('#d6a33a', { metalness: 0.8 }), -0.085, 0.018, 0, g); caja(0.17, 0.035, 0.36, mat('#9aa3ad', { metalness: 0.8 }), -0.085, -0.018, 0, g); segs.push(g); }
  const contacto = caja(0.14, 0.14, 0.2, mat('#f2c94c', { metalness: 0.9, emissive: '#fff2a0', emissiveIntensity: 0 }), -0.68, 0.12, 0, TM);
  const chispa = sb(esfera(0.12, basic('#fff6c0'), -0.68, 0.33, 0, TM));
  const perilla = cil(0.38, 0.38, 0.14, mat('#f4f6f8'), 1.2, 1.72, 0, P);
  caja(0.06, 0.02, 0.3, mat('#d64545'), 1.2, 1.8, 0.15, P);
  const tornillo = cil(0.04, 0.04, 1.0, mat('#7c858f'), 0.55, 0.95, 0, TM);
  const led = esfera(0.08, mat('#ff4d4d', { emissive: '#ff2a2a', emissiveIntensity: 0 }), 2.2, 1.2, 0.6, P);
  // cable y electrones
  const elec = []; for (let i = 0; i < 12; i++) elec.push(esfera(0.05, mat('#6ec1f2', { emissive: '#2d9cff', emissiveIntensity: 1 }), 0, 0, 0, P));
  const curva = new THREE.CatmullRomCurve3(rp);
  // agujeros y vapor
  const hoyos = []; for (let i = 0; i < 12; i++) { const a = i / 12; const x = -2.2 + (i % 6) * 0.5, z = (i < 6 ? 1 : -1) * (0.25 + (i % 6) * 0.11); hoyos.push([x, z]); cil(0.05, 0.05, 0.24, mat('#22262c'), x, 0.11, z, P); }
  const gotas = []; for (let i = 0; i < 6; i++) gotas.push(sb(esfera(0.05, basic('#6ec1f2'), 0, 0, 0, P)));
  const vapor = []; for (let i = 0; i < 48; i++) vapor.push(sb(esfera(0.09, basic('#ffffff'), 0, 0, 0)));
  // tela con arrugas
  const tela = caja(5.5, 0.04, 3.2, mat('#f4e9d8', { roughness: 1 }), -0.5, 0.63, 0);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Suela', -3.3, 0.9, 1.4, G), e('Resistencia', -1.6, 0.4, 2.0, G), e('Termostato', 2.3, 0.6, 1.8, G), e('Depósito de agua', -1.2, 3.0, 0, G), e('Perilla', 1.4, 3.3, 0, G)],
    resistencia: [e('Resistencia: calienta la suela', -0.6, 2.9, 0.6)],
    bimetal: [e('Dos metales pegados', 1.0, 2.2, 0.6), e('Uno se estira más: la lámina se dobla', 1.4, 0.95, 1.5)],
    ciclo: [e('Clic: corta y vuelve a conectar', 1.2, 2.2, 0.6)],
    perilla: [e('La perilla decide cuánto debe doblarse', 1.3, 3.4, 0.4)],
    vapor: [e('El agua cae a la suela caliente', -1.2, 3.0, 0.5), e('Sale como vapor', -2.4, -0.2, 1.8)],
    resumen: [e('1. Calienta', -1.4, 2.9, 0.6), e('2. El bimetal controla', 1.6, 3.3, 0.4), e('3. Vapor', -2.6, -0.1, 1.8)],
  };
  const poses = {
    inicio: { pos: [-4.5, 4.2, 8], obj: [0, 1.4, 0] },
    intro: { pos: [-3.2, 3.3, 5.6], obj: [0, 1.4, 0] },
    plano: { pos: [-9, 9, 14], obj: [0, 1.4, 0], fov: 26 },
    resistencia: { pos: [-3.0, 4.6, 4.6], obj: [-0.2, 1.0, 0] },
    bimetal: { pos: [1.5, 1.9, 3.0], obj: [1.5, 1.1, 0] },
    ciclo: { pos: [1.2, 2.0, 3.2], obj: [1.5, 1.15, 0] },
    perilla: { pos: [2.6, 3.2, 3.6], obj: [1.6, 1.5, 0] },
    vapor: { pos: [-5.0, 2.0, 5.0], obj: [-1.2, 1.1, 0] },
    dato: { pos: [-3.5, 4.4, 7.4], obj: [0, 1.4, 0] },
    resumen: { pos: [-4.5, 4.2, 8], obj: [0, 1.4, 0] },
    cierre: { pos: [-5, 6.8, 9.5], obj: [0, 3.0, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini, on = c !== 'plano' && c !== 'inicio';
    // temperatura 0..1 y ciclo del termostato
    let temp = !on ? 0 : c === 'intro' ? suave(0, 3, dt) * 0.5 : c === 'resistencia' ? 0.4 + suave(0, 4, dt) * 0.4 : c === 'bimetal' ? suave(0, 4, dt) : 0.75 + 0.25 * Math.sin(t * 1.3);
    const umbral = 0.86, abierto = temp > umbral;
    const doblez = temp * 0.075;                      // cada segmento se curva hacia arriba
    segs.forEach(g => g.rotation.z = -doblez);
    contacto.material.emissiveIntensity = abierto ? 0 : 0.6;
    chispa.material.opacity = Math.abs(temp - umbral) < 0.03 && c !== 'bimetal' ? 0.9 : 0;
    const pasa = on && !abierto;
    resMat.emissiveIntensity = pasa ? 1.3 : 0.25 * (on ? 1 : 0);
    suelaMat.emissiveIntensity = on ? 0.05 + temp * 0.18 : 0;
    led.material.emissiveIntensity = pasa ? 1.6 : 0;
    elec.forEach((p, i) => { p.position.copy(curva.getPointAt((t * 0.25 + i / 12) % 1)); p.position.y += 0.12; p.visible = pasa && (c === 'resistencia' || c === 'ciclo'); });
    perilla.rotation.y = c === 'perilla' ? Math.sin(t * 1.2) * 0.9 : 0;
    tornillo.position.y = 0.95 + (c === 'perilla' ? Math.sin(t * 1.2) * 0.06 : 0);
    // vapor
    const v = c === 'vapor' || c === 'resumen' ? 1 : 0;
    gotas.forEach((g, i) => { const f = (t * 0.8 + i / 6) % 1; g.position.set(-1.6 + (i % 3) * 0.5, 0.85 - f * 0.55, (i < 3 ? 0.3 : -0.3)); g.material.opacity = v * 0.9; });
    vapor.forEach((p, i) => { const h = hoyos[i % 12], f = (t * 0.45 + hash(i)) % 1; p.position.set(h[0] - f * 0.9 + (hash(i + 3) - 0.5) * f, 0.72 + f * 0.9 * (hash(i + 7) + 0.2), h[1] * (1 + f * 1.6)); p.scale.setScalar(0.6 + f * 2); p.material.opacity = v * (1 - f) * 0.5; });
    // la plancha se desliza un poco al planchar
    P.position.x = (c === 'intro' || c === 'vapor' || c === 'cierre') ? Math.sin(t * 0.9) * 0.5 : 0;
  }
  return { poses, etiquetas, actualizar };
}
