// Escena 3D: la olla a presión
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  // cocina
  caja(5, 0.3, 4, mat('#2a2e35', { metalness: 0.4 }), 0, 0.15, 0);
  const llamas = [];
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 8), new THREE.MeshBasicMaterial({ color: k % 2 ? '#3fa9f5' : '#7cc8ff', transparent: true, opacity: 0.85 })); f.position.set(Math.cos(a) * 0.8, 0.45, Math.sin(a) * 0.8); f.userData.sinBorde = true; H.scene.add(f); llamas.push(f); }
  // olla en corte
  const acero = new THREE.MeshPhysicalMaterial({ color: '#c9ced6', metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const olla = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.8, 48, 1, true), acero); olla.position.y = 1.55; H.scene.add(olla);
  cil(1.4, 1.4, 0.08, mat('#9aa3ae', { metalness: 0.7 }), 0, 0.66, 0);
  [-1, 1].forEach(sx => caja(0.9, 0.12, 0.25, mat('#1c1f24'), sx * 1.85, 2.3, 0));
  const agua = cil(1.35, 1.35, 0.9, new THREE.MeshPhysicalMaterial({ color: '#3fa9f5', transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), 0, 1.15, 0);
  for (let i = 0; i < 30; i++) esfera(0.12, mat('#8a3b2a', { roughness: 0.6 }), (hash(i) - 0.5) * 2, 0.85 + hash(i + 9) * 0.5, (hash(i + 3) - 0.5) * 2).scale.set(1.3, 0.8, 0.9);
  // tapa con empaque y válvulas
  const tapa = grupo(0, 2.5, 0);
  cil(1.5, 1.5, 0.12, mat('#b9c0c9', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, tapa);
  const emp = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.06, 8, 48), mat('#1c1f24')); emp.rotation.x = Math.PI / 2; emp.position.y = -0.07; tapa.add(emp);
  caja(1.6, 0.14, 0.3, mat('#1c1f24'), 0, 0.12, 0, tapa);
  const valv = grupo(0.45, 0.2, 0, tapa); cil(0.08, 0.08, 0.3, mat('#6b7380', { metalness: 0.7 }), 0, 0.1, 0, valv); const pesa = cil(0.2, 0.2, 0.2, mat('#3a414d', { metalness: 0.6 }), 0, 0.3, 0, valv);
  const seg = cil(0.1, 0.1, 0.12, mat('#d64545', { emissive: '#000' }), -0.6, 0.12, 0.4, tapa);
  // manómetro
  const mano = grupo(-0.7, 0.35, -0.3, tapa);
  const dial = cil(0.32, 0.32, 0.06, mat('#f4f1ea'), 0, 0, 0, mano); dial.rotation.x = Math.PI / 2;
  const aguja = caja(0.03, 0.26, 0.02, mat('#d64545'), 0, 0.1, 0.05, mano);
  // termómetro
  const term = grupo(2.6, 0.4, 0.6);
  cil(0.1, 0.1, 3.2, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }), 0, 1.6, 0, term);
  esfera(0.2, mat('#d64545', { emissive: '#d64545', emissiveIntensity: 0.3 }), 0, 0, 0, term);
  const col = cil(0.06, 0.06, 1, mat('#d64545', { emissive: '#d64545', emissiveIntensity: 0.3 }), 0, 0.5, 0, term);
  // vapor y burbujas
  const vapor = [], burb = [], chorro = [];
  for (let i = 0; i < 60; i++) { const v = esfera(0.07, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); v.userData.sinBorde = true; vapor.push(v); }
  for (let i = 0; i < 30; i++) { const v = esfera(0.06, new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0 })); v.userData.sinBorde = true; burb.push(v); }
  for (let i = 0; i < 30; i++) { const v = esfera(0.08, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); v.userData.sinBorde = true; chorro.push(v); }
  const flechas = [[0, 1, 0, 0, 2.0, 0], [1, 0, 0, 0.7, 1.9, 0], [-1, 0, 0, -0.7, 1.9, 0]].map(([a, b, c, x, y, z]) => H.flecha(new THREE.Vector3(a, b, c), new THREE.Vector3(x, y, z), 0.6, '#ffb020'));
  // montaña (Cusco)
  const monte = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.5, 6), mat('#7a6a55', { roughness: 1 })); monte.position.set(-5.2, 2.25, -2); H.scene.add(monte);
  const nieve = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.5, 6), mat('#f4f6f8')); nieve.position.set(-5.2, 3.8, -2); H.scene.add(nieve);
  monte.visible = nieve.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.4 };
  const l100 = e('100 °C', 3.3, 2.9, 0.6, G), l120 = e('120 °C', 3.3, 3.6, 0.6, { alto: 0.4, fondo: 'rgba(214,69,69,0.95)', color: '#fff' }), l88 = e('Cusco: ≈ 88 °C', 3.5, 2.6, 0.6, { alto: 0.4, fondo: 'rgba(63,169,245,0.95)', color: '#fff' });
  const etiquetas = {
    plano: [e('Tapa con empaque', 0, 4.0, 1.2, G), e('Válvula de presión', 2.4, 3.5, 0, G), e('Válvula de seguridad', -2.4, 3.3, 1.0, G), e('Olla gruesa', -2.2, 1.6, 0.8, G)],
    hervir: [e('Olla abierta: hierve a 100 °C', 0, 4.2, 0, G), l100],
    tapa: [e('El vapor queda atrapado', 0, 3.6, 0.8, G)],
    presion: [e('Más presión → hierve más caliente', 0, 4.2, 0, G), l120],
    valvula: [e('Suelta el vapor sobrante', 0.6, 4.2, 0, G), l120],
    seguridad: [e('Si se tapa, se abre esta', -0.6, 3.4, 0.8, { alto: 0.4, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    altura: [e('Cusco, 3400 m: menos aire encima', -4.4, 5.3, -2, { alto: 0.55 }), l88],
    resumen: [e('Vapor atrapado → presión → más temperatura', 0, 4.4, 0, G), l120],
  };
  const poses = {
    inicio: { pos: [4.2, 4.6, 7], obj: [0, 1.8, 0] }, intro: { pos: [4.2, 4.6, 7], obj: [0, 1.8, 0] },
    plano: { pos: [0, 3, 10], obj: [0, 1.9, 0], fov: 34 },
    hervir: { pos: [3.6, 4.4, 6.2], obj: [0.4, 2.2, 0] },
    tapa: { pos: [3.2, 3.8, 5.8], obj: [0, 2.0, 0] },
    presion: { pos: [4.4, 3.6, 6.4], obj: [1.0, 2.2, 0] },
    valvula: { pos: [2.6, 4.8, 4.4], obj: [0.45, 3.0, 0] },
    seguridad: { pos: [-2.4, 4.8, 6.0], obj: [-0.4, 2.8, 0.2] },
    altura: { pos: [1.5, 5, 10], obj: [-1.5, 2.6, -0.6] },
    resumen: { pos: [4.4, 4.4, 7.4], obj: [0.6, 2.2, 0] },
    cierre: { pos: [4.2, 6.2, 8], obj: [0.2, 3.6, 0] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    llamas.forEach((f, i) => f.scale.y = 1 + 0.25 * Math.sin(t * 12 + i * 1.7));
    const abierta = s.cue === 'hervir' || (s.cue === 'tapa' && pc < 0.25) || s.cue === 'altura';
    const cierra = s.cue === 'tapa' ? suave(0.1, 0.35, pc) : (abierta ? 0 : 1);
    tapa.position.set(abierta && s.cue !== 'tapa' ? 2.2 : 2.2 * (1 - cierra), 2.5 + (1 - cierra) * 1.2, 0);
    tapa.rotation.z = (1 - cierra) * -0.6;
    // presión y temperatura
    const P = s.cue === 'hervir' || s.cue === 'altura' ? 0 : (s.cue === 'tapa' ? suave(0.4, 1, pc) * 0.5 : (['presion', 'valvula', 'seguridad', 'resumen'].includes(s.cue) ? 0.5 + 0.5 * suave(0, 0.5, s.cue === 'presion' ? pc : 1) : (s.cue === 'intro' || s.cue === 'cierre' ? 0.8 : 0.3)));
    const temp = s.cue === 'altura' ? 88 : 100 + 20 * P;
    col.scale.y = (temp - 60) / 70 * 2.8; col.position.y = col.scale.y / 2;
    aguja.rotation.z = -P * 2.2 + 1.1; aguja.position.set(Math.sin(-aguja.rotation.z) * -0.1, Math.cos(aguja.rotation.z) * 0.1, 0.05);
    // burbujas
    burb.forEach((b, i) => { const f = (t * 0.8 + hash(i)) % 1; b.position.set((hash(i + 1) - 0.5) * 2.2, 0.75 + f * 0.85, (hash(i + 2) - 0.5) * 2.2); b.material.opacity = (abierta || P > 0.2 ? 0.8 : 0.3) * (1 - f); });
    // vapor: escapa si está abierta, se acumula si está cerrada
    vapor.forEach((v, i) => {
      if (abierta) { const f = (t * 0.35 + hash(i)) % 1; v.position.set((hash(i + 1) - 0.5) * 2.4 + Math.sin(t + i) * 0.2, 1.7 + f * 3, (hash(i + 2) - 0.5) * 2.4); v.material.opacity = (1 - f) * 0.5; }
      else { v.position.set((hash(i + 1) - 0.5) * 2.4 + Math.sin(t * 7 + i) * 0.08, 1.7 + hash(i + 3) * 0.7 + Math.cos(t * 6 + i) * 0.06, (hash(i + 2) - 0.5) * 2.4); v.material.opacity = 0.55 * Math.min(1, P * 1.6 * (i / 60 < P + 0.2 ? 1 : 0.2)); }
    });
    flechas.forEach(f => f.visible = P > 0.4 && ['tapa', 'presion', 'resumen'].includes(s.cue));
    const jet = s.cue === 'valvula' || s.cue === 'intro' || s.cue === 'cierre' ? 1 : (s.cue === 'seguridad' ? 0.3 : 0);
    pesa.position.y = 0.3 + Math.abs(Math.sin(t * 14)) * 0.05 * jet;
    const segOn = s.cue === 'seguridad' && pc > 0.35;
    seg.position.y = 0.12 + (segOn ? 0.12 : 0); seg.material.emissive.set(segOn ? '#ff3b3b' : '#000');
    chorro.forEach((c, i) => {
      const f = (t * 1.1 + hash(i)) % 1;
      const src = segOn && i % 2 ? [-0.6, 2.75, 0.4] : [0.45, 3.05, 0];
      c.position.set(src[0] + (hash(i + 5) - 0.5) * 0.3 * f, src[1] + f * 1.8, src[2] + (hash(i + 6) - 0.5) * 0.3 * f);
      c.material.opacity = (1 - f) * 0.7 * Math.max(jet, segOn ? 1 : 0);
    });
    monte.visible = nieve.visible = s.cue === 'altura';
  }
  return { poses, etiquetas, actualizar };
}
