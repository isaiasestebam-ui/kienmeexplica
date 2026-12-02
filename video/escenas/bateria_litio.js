// Escena 3D: la batería de iones de litio
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  // celda
  caja(7.2, 0.15, 3.2, mat('#3a414d'), 0, 0.08, 0);
  const elec = caja(6.8, 4.0, 3.0, new THREE.MeshPhysicalMaterial({ color: '#f2e6a8', transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }), 0, 2.15, 0);
  // ánodo: capas de grafito
  const anodo = grupo(-2.6, 2.15, 0);
  for (let k = 0; k < 7; k++) caja(0.12, 3.6, 2.6, mat('#2a2e35', { roughness: 0.5 }), -0.6 + k * 0.2, 0, 0, anodo);
  caja(0.1, 4.2, 2.8, mat('#c47a3a', { metalness: 0.8 }), -1.35, 0.2, 0, anodo);   // colector de cobre
  // cátodo: óxido en capas
  const catodo = grupo(2.6, 2.15, 0);
  for (let k = 0; k < 7; k++) caja(0.12, 3.6, 2.6, mat('#4a6fa5', { roughness: 0.5 }), -0.6 + k * 0.2, 0, 0, catodo);
  caja(0.1, 4.2, 2.8, mat('#c9ced6', { metalness: 0.8 }), 1.35, 0.2, 0, catodo);   // colector de aluminio
  // separador poroso
  const sepTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#ffffff'; k.fillRect(0, 0, 128, 128); k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { k.beginPath(); k.arc(hash(i) * 128, hash(i + 99) * 128, 3, 0, 7); k.fill(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })();
  const sep = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.8), new THREE.MeshStandardMaterial({ map: sepTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide, emissive: '#000' }));
  sep.rotation.y = Math.PI / 2; sep.position.set(0, 2.15, 0); H.scene.add(sep);
  // capa SEI que crece sobre el ánodo
  const sei = caja(0.08, 3.6, 2.6, mat('#8a8f96', { roughness: 1 }), -1.86, 2.15, 0); sei.scale.x = 0.01;
  // circuito externo
  const ruta = [[-3.95, 4.35, 0], [-3.95, 6.2, 0], [-0.6, 6.2, 0], [0.6, 6.2, 0], [3.95, 6.2, 0], [3.95, 4.35, 0]].map(p => new THREE.Vector3(...p));
  const curva = new THREE.CatmullRomCurve3(ruta, false, 'catmullrom', 0.05);
  H.scene.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 100, 0.06, 6), mat('#1c1f24')));
  const foco = esfera(0.42, new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffd23f', emissiveIntensity: 0, transparent: true, opacity: 0.9 }), 0, 6.55, 0);
  const cargador = grupo(0, 6.4, 0); caja(1.0, 0.7, 0.5, mat('#f2f2f2'), 0, 0, 0, cargador); caja(0.25, 0.25, 0.08, mat('#3fd18b', { emissive: '#3fd18b', emissiveIntensity: 0.8 }), 0, 0, 0.27, cargador);
  // electrones e iones
  const elecs = [], iones = [];
  for (let i = 0; i < 26; i++) { const p = esfera(0.07, new THREE.MeshBasicMaterial({ color: '#3fa9f5' })); p.userData = { sinBorde: true, f: i / 26 }; elecs.push(p); }
  for (let i = 0; i < 36; i++) { const p = esfera(0.12, mat('#b07cff', { emissive: '#6b3fd1', emissiveIntensity: 0.4 })); p.userData = { sinBorde: true, f: hash(i), y: 0.6 + hash(i + 7) * 3.2, z: (hash(i + 3) - 0.5) * 2.2, atrapado: i % 6 === 0 }; iones.push(p); }
  // indicador de capacidad
  const ind = grupo(0, 8.0, 0);
  caja(3.0, 0.9, 0.2, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0, ind); caja(0.2, 0.4, 0.2, mat('#9aa3ae'), 1.6, 0, 0, ind);
  const nivel = caja(2.8, 0.7, 0.18, mat('#3fd18b', { emissive: '#3fd18b', emissiveIntensity: 0.5 }), 0, 0, 0, ind);
  ind.visible = false;

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Ánodo (grafito)', -2.6, -0.3, 1.6, G), e('Cátodo (óxido con litio)', 2.6, -0.3, 1.6, G), e('Separador', 0, 4.6, 1.6, G), e('Electrolito', 1.0, 3.6, 1.7, G)],
    iones: [e('Iones de litio', 0, 4.6, 1.6, G)],
    carga: [e('Al cargar: los iones van al grafito', 0, 4.8, 1.6, G), e('Cargador', 0, 7.3, 0, G)],
    descarga: [e('Al usarla: regresan', 0, 4.8, 1.6, G), e('Los electrones van por fuera', 0, 7.3, 0, G)],
    separador: [e('Deja pasar iones, no electrodos', 0, 4.8, 1.6, G)],
    desgaste: [e('Algunos quedan atrapados', -2.2, 4.8, 1.6, { alto: 0.5, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    consejo: [e('Calor y 100 % aceleran el desgaste', 0, 9.0, 0, G)],
    resumen: [e('Iones por dentro, electrones por fuera', 0, 7.4, 0, G)],
  };
  const lNivel = e('100 %', 2.4, 8.0, 0.5, { alto: 0.5 }), lNivel80 = e('≈ 80 %', 2.4, 8.0, 0.5, { alto: 0.5, fondo: 'rgba(255,176,32,0.95)' });
  etiquetas.desgaste.push(lNivel80); etiquetas.consejo.push(lNivel80);
  const poses = {
    inicio: { pos: [5, 6, 11], obj: [0, 3.6, 0] }, intro: { pos: [5, 6, 11], obj: [0, 3.6, 0] },
    plano: { pos: [0, 3.6, 13], obj: [0, 3.2, 0], fov: 36 },
    iones: { pos: [2.5, 3.6, 8], obj: [0, 2.6, 0] },
    carga: { pos: [3, 5, 11], obj: [0, 3.8, 0] },
    descarga: { pos: [3, 5, 11], obj: [0, 3.8, 0] },
    separador: { pos: [3.6, 3.0, 5.0], obj: [0, 2.4, 0] },
    desgaste: { pos: [0, 5.5, 12], obj: [-0.6, 4.4, 0] },
    consejo: { pos: [0, 7.6, 13], obj: [0, 5.4, 0] },
    resumen: { pos: [5, 6, 11.5], obj: [0, 3.8, 0] },
    cierre: { pos: [5, 8, 12.5], obj: [0, 5.6, 0] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const cargando = s.cue === 'carga' || (s.cue === 'iones' && pc < 0.5);
    const dir = cargando ? -1 : 1;
    foco.visible = !cargando; cargador.visible = cargando;
    foco.material.emissiveIntensity = cargando ? 0 : 1.2 * (s.cue === 'plano' ? 0.3 : 1);
    const vE = s.cue === 'plano' ? 0 : 1;
    elecs.forEach(p => { const f = ((p.userData.f + t * 0.18 * (cargando ? -1 : 1)) % 1 + 1) % 1; curva.getPointAt(f, p.position); p.visible = vE > 0; });
    // iones: x entre -1.9 (ánodo) y 1.9 (cátodo)
    const des = s.prog('desgaste', t);
    iones.forEach(p => {
      const u = p.userData;
      let f = ((u.f + t * 0.12) % 1);
      let x = dir > 0 ? -1.9 + f * 3.8 : 1.9 - f * 3.8;
      if (u.atrapado && des > 0 && (['desgaste', 'consejo', 'resumen', 'cierre'].includes(s.cue))) { x = -1.8; p.material.color.set('#7d8794'); p.material.emissiveIntensity = 0; }
      else { p.material.color.set('#b07cff'); p.material.emissiveIntensity = 0.4; }
      p.position.set(x, u.y + Math.sin(t * 2 + u.f * 9) * 0.08, u.z);
    });
    sei.visible = des > 0.01 && ['desgaste', 'consejo', 'resumen', 'cierre'].includes(s.cue); sei.scale.x = 0.01 + 2.5 * des; sei.position.x = -1.86 + 0.08 * 2.5 * des / 2;
    sep.material.emissive.set('#3fd18b').multiplyScalar(en('separador') * 0.4);
    ind.visible = ['desgaste', 'consejo'].includes(s.cue);
    const cap = s.cue === 'desgaste' ? 1 - 0.2 * suave(0.2, 0.8, pc) : 0.8;
    nivel.scale.x = cap; nivel.position.x = -1.4 * (1 - cap);
    nivel.material.color.set(cap > 0.9 ? '#3fd18b' : '#ffb020'); nivel.material.emissive.set(cap > 0.9 ? '#3fd18b' : '#ffb020');
  }
  return { poses, etiquetas, actualizar };
}
