// Escena 3D: el wifi
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  caja(16, 0.1, 10, mat('#cdb89a', { roughness: 0.9 }), 0, -0.05, 0);
  const muro = caja(0.3, 2.6, 6, mat('#b5654a', { roughness: 0.95 }), 2.5, 1.3, -1);
  caja(0.3, 2.6, 10, mat('#e8e4dc', { roughness: 0.9 }), -8, 1.3, 0);
  // mesa y router
  caja(1.8, 0.1, 1.0, mat('#8a6f4e'), -4, 1.0, 0); [-0.8, 0.8].forEach(x => caja(0.08, 1.0, 0.8, mat('#6b4f3a'), -4 + x, 0.5, 0));
  const router = grupo(-4, 1.15, 0);
  caja(0.9, 0.18, 0.6, mat('#1f2329', { roughness: 0.4 }), 0, 0.09, 0, router);
  [-0.35, 0, 0.35].forEach((x, i) => { const a = cil(0.03, 0.03, 0.7, mat('#1f2329'), x, 0.5, -0.25, router); a.rotation.z = (i - 1) * 0.3; });
  const led = esfera(0.04, new THREE.MeshBasicMaterial({ color: '#3fd18b' }), 0.3, 0.12, 0.31, router); led.userData.sinBorde = true;
  // dispositivos
  const cel = grupo(5.5, 1.1, 1.8); caja(0.3, 0.6, 0.04, mat('#2b2f36', { emissive: '#3fa9f5', emissiveIntensity: 0.3 }), 0, 0, 0, cel); cel.rotation.y = -0.6;
  caja(1.0, 0.08, 1.0, mat('#8a6f4e'), 5.5, 0.75, 1.8); cil(0.06, 0.06, 0.75, mat('#6b4f3a'), 5.5, 0.37, 1.8);
  const lap = grupo(-1.2, 0.75, 2.6); caja(1.1, 0.06, 0.75, mat('#9aa3ae', { metalness: 0.5 }), 0, 0, 0, lap); const pant = caja(1.1, 0.7, 0.04, mat('#9aa3ae', { metalness: 0.5, emissive: '#3fa9f5', emissiveIntensity: 0.2 }), 0, 0.36, -0.36, lap); pant.rotation.x = -0.25;
  caja(1.6, 0.06, 1.0, mat('#8a6f4e'), -1.2, 0.7, 2.6); cil(0.06, 0.06, 0.7, mat('#6b4f3a'), -1.2, 0.35, 2.6);
  const tv = caja(1.8, 1.0, 0.08, mat('#1c1f24', { emissive: '#ffb020', emissiveIntensity: 0.15 }), 5.0, 1.8, -3.9);
  const disp = [cel.position.clone(), lap.position.clone().add(new THREE.Vector3(0, 0.4, -0.3)), tv.position.clone()];
  // microondas (dato)
  const mo = grupo(-6.4, 1.05, -2.4); caja(1.2, 0.7, 0.8, mat('#d9dee5', { metalness: 0.4 }), 0, 0.35, 0, mo); caja(0.75, 0.5, 0.02, mat('#1c1f24'), -0.15, 0.35, 0.41, mo);
  caja(1.6, 0.1, 1.0, mat('#8a6f4e'), -6.4, 1.0, -2.4); mo.visible = false;
  // ondas: anillos que se expanden
  const mkAnillos = (color, n) => Array.from({ length: n }, () => { const r = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, wireframe: true, depthWrite: false })); r.position.set(-4, 1.4, 0); r.userData.sinBorde = true; H.scene.add(r); return r; });
  const a24 = mkAnillos('#ffd23f', 4), a5 = mkAnillos('#3fa9f5', 4);
  // onda modulada (bits)
  const onda = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true })); onda.userData.sinBorde = true; H.scene.add(onda);
  const bits = [1, 0, 1, 1, 0, 1, 0, 0];
  // paquetes
  const paq = [];
  for (let i = 0; i < 18; i++) { const p = caja(0.22, 0.22, 0.22, new THREE.MeshBasicMaterial({ color: ['#ff6b5b', '#3fd18b', '#b07cff'][i % 3], transparent: true, opacity: 0 }), 0, 0, 0); p.userData = { sinBorde: true, d: i % 3, f: Math.floor(i / 3) / 6 }; paq.push(p); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.6 };
  const etiquetas = {
    plano: [e('Router y antenas', -4, 2.6, 0, { alto: 0.6 }), e('Celular', 5.5, 2.0, 1.8, { alto: 0.6 }), e('Laptop', -1.2, 1.9, 2.6, { alto: 0.6 }), e('Pared', 2.5, 3.0, -1, { alto: 0.6 })],
    ondas: [e('Ondas de radio: de 6 a 12 cm', -4, 3.4, 0, G)],
    bits: [e('La onda cambia: unos y ceros', 0.8, 2.6, 1.0, G)],
    bandas: [e('2,4 GHz: llega más lejos', -4, 4.9, 0, { alto: 0.6, fondo: 'rgba(255,210,63,0.95)' }), e('5 GHz: más rápida', -4, 3.6, 0, { alto: 0.6, fondo: 'rgba(63,169,245,0.95)', color: '#fff' })],
    turnos: [e('Turnos de microsegundos', -4, 3.2, 0, G)],
    paredes: [e('El ladrillo y el concreto la debilitan', 2.5, 3.2, -1, G)],
    dato: [e('Router: ≈ 0,1 W', -4, 2.7, 0, G), e('Microondas: ≈ 1000 W', -6.4, 2.6, -2.4, G)],
    resumen: [e('Datos → ondas de radio → tu celular', 0, 3.8, 0, G)],
  };
  const poses = {
    inicio: { pos: [3, 7, 11], obj: [0, 1.2, 0] }, intro: { pos: [3, 7, 11], obj: [0, 1.2, 0] },
    plano: { pos: [0, 16, 6], obj: [0, 0, 0], fov: 40 },
    ondas: { pos: [-1, 4, 6.5], obj: [-3.4, 1.7, 0] },
    bits: { pos: [1.5, 3.2, 7.8], obj: [0.8, 1.6, 1.0] },
    bandas: { pos: [1, 8, 12], obj: [-1, 1.4, 0] },
    turnos: { pos: [3, 7, 11], obj: [0.5, 1.2, 0] },
    paredes: { pos: [6.5, 4.5, 6.5], obj: [2.2, 1.4, -0.5] },
    dato: { pos: [-2.6, 3.6, 4.8], obj: [-5.2, 1.6, -1.2] },
    resumen: { pos: [3, 7, 11], obj: [0, 1.4, 0] },
    cierre: { pos: [3, 9, 12], obj: [0, 3.2, 0] },
  };
  const tmp = new THREE.Vector3();
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    led.material.color.set(Math.sin(t * 20) > 0 ? '#3fd18b' : '#16502f');
    const vOn = Math.max(en('intro'), en('ondas'), en('bandas'), en('paredes'), en('turnos') * 0.5, en('resumen'), en('dato'), en('cierre') * 0.6);
    const solo24 = s.cue !== 'bandas';
    a24.forEach((r, k) => { const f = (t * 0.25 + k / 4) % 1, R = 0.3 + f * 10; r.scale.setScalar(R); r.material.opacity = (1 - f) * 0.35 * vOn * (s.cue === 'paredes' && R > 6.6 ? 0.25 : 1); });
    a5.forEach((r, k) => { const f = (t * 0.25 + k / 4 + 0.12) % 1, R = 0.3 + f * 6; r.scale.setScalar(R); r.material.opacity = (1 - f) * 0.4 * en('bandas'); });
    // onda modulada hacia el celular
    const vb = en('bits');
    if (vb > 0.01) {
      const A = new THREE.Vector3(-3.8, 1.7, 0.2), B = cel.position.clone(), pts = [];
      for (let j = 0; j <= 300; j++) { const u = j / 300, k = Math.floor(((u * 8) + t * 1.5) % 8); const amp = bits[k] ? 0.32 : 0.1; tmp.copy(A).lerp(B, u); tmp.y += Math.sin(u * 90 - t * 12) * amp; pts.push(tmp.clone()); }
      onda.geometry.dispose(); onda.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.025, 5);
    }
    onda.material.opacity = vb; onda.visible = vb > 0.01;
    // paquetes por turnos
    const vp = Math.max(en('turnos'), en('resumen') * 0.7, en('intro') * 0.6);
    paq.forEach(p => {
      const turno = Math.floor(t * 1.2) % 3, f = (t * 1.2) % 1;
      const activo = s.cue === 'turnos' ? p.userData.d === turno : true;
      const ff = s.cue === 'turnos' ? f : (p.userData.f + t * 0.3) % 1;
      p.position.copy(router.position).add(new THREE.Vector3(0, 0.4, 0)).lerp(disp[p.userData.d], ff);
      p.material.opacity = vp * (activo ? 1 : 0.05) * (p.userData.f < 0.5 || s.cue !== 'turnos' ? 1 : 0);
    });
    mo.visible = s.cue === 'dato';
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
