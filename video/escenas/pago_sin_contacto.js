// Escena 3D: el pago sin contacto (NFC por inducción)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, textura, hash, suave, mat } = H;
  caja(12, 0.2, 7, mat('#7a5a40', { roughness: 0.8 }), 0, -0.1, 0);
  // terminal
  const term = grupo(0, 0, 0);
  caja(2.6, 0.5, 3.6, mat('#2a2e35', { roughness: 0.5 }), 0, 0.25, 0, term);
  const texT = (ok) => textura(256, 160, (k, w, h) => { k.fillStyle = ok ? '#1f8f5a' : '#0d1b2a'; k.fillRect(0, 0, w, h); k.fillStyle = '#fff'; k.font = '600 38px sans-serif'; k.textAlign = 'center'; k.fillText(ok ? 'APROBADO' : 'S/ 25.00', w / 2, h / 2 + 12); });
  const tEsp = texT(false), tOk = texT(true);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.25), new THREE.MeshBasicMaterial({ map: tEsp })); pantalla.rotation.x = -Math.PI / 2; pantalla.position.set(0, 0.51, -0.9); term.add(pantalla);
  const zona = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 4, 1), new THREE.MeshBasicMaterial({ color: '#3fa9f5', transparent: true })); zona.rotation.x = -Math.PI / 2; zona.rotation.z = Math.PI / 4; zona.position.set(0, 0.52, 0.8); zona.userData.sinBorde = true; term.add(zona);
  const bobT = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 40), mat('#c47a3a', { metalness: 0.7, emissive: '#000' })); bobT.rotation.x = Math.PI / 2; bobT.position.set(0, 0.4, 0.8); term.add(bobT);
  // tarjeta con bobina y chip
  const tar = grupo(0, 3, 0.8);
  caja(3.4, 0.05, 2.15, new THREE.MeshPhysicalMaterial({ color: '#2457a8', transparent: true, opacity: 0.45, roughness: 0.3, depthWrite: false }), 0, 0, 0, tar);
  const bobM = mat('#e0a84a', { metalness: 0.8, roughness: 0.3, emissive: '#000' });
  const vueltas = [];
  for (let k = 0; k < 4; k++) { const w = 1.55 - k * 0.08, d = 0.95 - k * 0.08; const p = [[-w, d], [w, d], [w, -d], [-w, -d], [-w, d]].map(([x, z]) => new THREE.Vector3(x, 0.035, z)); const cp = new THREE.CurvePath(); for (let j = 0; j < 4; j++) cp.add(new THREE.LineCurve3(p[j], p[j + 1])); const m = new THREE.Mesh(new THREE.TubeGeometry(cp, 40, 0.018, 4), bobM); tar.add(m); vueltas.push(cp); }
  const chip = caja(0.5, 0.04, 0.4, mat('#d4af37', { metalness: 0.9, roughness: 0.2, emissive: '#000' }), -0.9, 0.04, 0.2, tar);
  const corriente = [];
  for (let i = 0; i < 40; i++) { const p = esfera(0.04, new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0 }), 0, 0, 0, tar); p.userData = { sinBorde: true, k: i % 4, f: hash(i) }; corriente.push(p); }
  // celular (alternativa)
  const cel = grupo(0, 3, 0.8); caja(1.4, 0.1, 2.8, mat('#1d2128', { metalness: 0.4 }), 0, 0, 0, cel); const bobC = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 6, 32), mat('#e0a84a', { metalness: 0.8, emissive: '#000' })); bobC.rotation.x = Math.PI / 2; bobC.position.y = 0.07; cel.add(bobC); cel.visible = false;
  // líneas de campo magnético
  const lineasC = [];
  for (let k = 0; k < 10; k++) {
    const r = 0.5 + (k % 5) * 0.35, ang = Math.floor(k / 5) * Math.PI / 2;
    const pts = []; for (let j = 0; j <= 60; j++) { const a = j / 60 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(ang) * (0.9 + Math.cos(a) * r * 0.9), 0.45 + Math.sin(a) * r * 1.6 + r * 1.2, 0.8 + Math.sin(ang) * (0.9 + Math.cos(a) * r * 0.9))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.015, 4, true), new THREE.MeshBasicMaterial({ color: '#7cc8ff', transparent: true, opacity: 0 }));
    m.userData = { sinBorde: true, r }; H.scene.add(m); lineasC.push(m);
    const m2 = m.clone(); m2.material = m.material; m2.scale.set(-1, 1, 1); m2.position.x = 0; H.scene.add(m2); lineasC.push(m2);
  }
  // mensaje cifrado
  const paq = [];
  for (let i = 0; i < 10; i++) { const p = caja(0.16, 0.16, 0.16, new THREE.MeshBasicMaterial({ color: '#3fd18b', transparent: true, opacity: 0 }), 0, 0, 0); p.userData = { sinBorde: true, f: i / 10 }; paq.push(p); }
  const candado = grupo(2.6, 2.6, 0.8); caja(0.5, 0.4, 0.2, mat('#d4af37', { metalness: 0.8 }), 0, 0, 0, candado); const arco = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 20, Math.PI), mat('#9aa3ae', { metalness: 0.8 })); arco.position.y = 0.2; candado.add(arco); candado.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.42 };
  const etiquetas = {
    plano: [e('Bobina (antena)', 2.6, 3.6, 0.8, G), e('Chip', -1.6, 3.6, 0.2, G), e('Bobina del terminal', 2.4, 0.5, 2.2, G)],
    campo: [e('Campo magnético: 13,56 MHz', 0, 4.4, 0.8, G)],
    bobina: [e('Inducción: se genera corriente', 0, 2.2, 2.4, { alto: 0.42, fondo: 'rgba(255,224,102,0.95)' })],
    chip: [e('El chip despierta y responde', -0.9, 2.1, 1.6, G)],
    cifrado: [e('Código único por compra', 0, 3.5, 0.8, G), e('Llave secreta: nunca sale', 2.6, 3.3, 0.8, G)],
    distancia: [e('Solo a unos 4 cm', 0, 3.6, 0.8, { alto: 0.42, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    celular: [e('Tu celular: bobina NFC', 0, 2.2, 0.8, G)],
    resumen: [e('Campo → energía → código', 0, 3.4, 0.8, G)],
  };
  const poses = {
    inicio: { pos: [4.2, 5.5, 7.4], obj: [0, 1.3, 0.4] }, intro: { pos: [4.2, 5.5, 7.4], obj: [0, 1.3, 0.4] },
    plano: { pos: [0, 6.5, 8.5], obj: [0, 1.4, 0.6], fov: 34 },
    campo: { pos: [5.6, 4.2, 8.0], obj: [0, 2.2, 0.6] },
    bobina: { pos: [4.4, 4.6, 6.8], obj: [0, 1.4, 0.8] },
    chip: { pos: [2.4, 4.0, 6.0], obj: [-0.5, 1.3, 0.6] },
    cifrado: { pos: [3.6, 4.2, 6.6], obj: [0.8, 1.6, 0.6] },
    distancia: { pos: [5.2, 4.6, 7.6], obj: [0, 2.2, 0.6] },
    celular: { pos: [3.6, 3.6, 5.6], obj: [0, 1.2, 0.6] },
    resumen: { pos: [4.2, 5.2, 7.6], obj: [0, 1.4, 0.4] },
    cierre: { pos: [4.2, 7.0, 8.4], obj: [0, 3.0, 0.4] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    // altura de la tarjeta: cerca (0.75) o lejos
    let y = 0.85;
    if (s.cue === 'intro' || s.cue === 'plano') y = 3 - suave(0.2, 0.8, pc) * 2.15;
    if (s.cue === 'distancia') y = 0.85 + suave(0.2, 0.6, pc) * 2.6;
    if (s.cue === 'cierre') y = 0.85;
    const usaCel = s.cue === 'celular';
    tar.position.y = y; tar.visible = !usaCel; cel.visible = usaCel; cel.position.y = 0.9;
    const cerca = 1 - suave(1.0, 2.2, y);
    const campo = s.cue === 'plano' ? 0.3 : 1;
    lineasC.forEach((m, i) => { m.material.opacity = (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 5 - m.userData.r * 3))) * Math.max(en('campo'), en('bobina') * 0.6, en('intro') * 0.5, en('distancia') * 0.7, en('resumen') * 0.5); });
    bobT.material.emissive.set('#ff8a3d').multiplyScalar(0.6 * campo);
    const induce = cerca * (s.cue === 'campo' ? 0.3 : 1) * (['plano'].includes(s.cue) ? 0 : 1);
    bobM.emissive.set('#ffb020').multiplyScalar(induce * 0.7);
    bobC.material.emissive.set('#ffb020').multiplyScalar(usaCel ? 0.7 : 0);
    corriente.forEach(p => { const f = (p.userData.f + t * 0.4) % 1; vueltas[p.userData.k].getPointAt(f, p.position); p.material.opacity = induce * (usaCel ? 0 : 1); });
    chip.material.emissive.set('#ffd23f').multiplyScalar(induce * (0.5 + 0.5 * Math.sin(t * 10)) * 0.8);
    const vp = induce * Math.max(en('chip'), en('cifrado'), en('resumen'), en('celular'), en('intro') * suave(0.8, 1, pc));
    paq.forEach(p => { const f = (p.userData.f + t * 0.8) % 1; p.position.set(-0.9 + 0.9 * f, y - (y - 0.55) * f, 0.9 - 0.1 * f); p.material.opacity = vp; });
    const ok = (s.cue === 'intro' && pc > 0.85) || ['chip', 'cifrado', 'resumen', 'celular', 'cierre'].includes(s.cue) && cerca > 0.5;
    pantalla.material.map = ok ? tOk : tEsp;
    zona.material.color.set(ok ? '#3fd18b' : '#3fa9f5');
    candado.visible = s.cue === 'cifrado'; candado.rotation.y = t;
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
