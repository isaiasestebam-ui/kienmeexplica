// Escena 3D: la pantalla táctil capacitiva
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, textura, hash, suave, mat } = H;

  const tel = grupo();
  caja(2.1, 0.14, 4.1, mat('#1d2128', { metalness: 0.4, roughness: 0.35 }), 0, 0.07, 0, tel);
  const pantallaTex = (desbloq) => textura(256, 512, (k, w, h) => {
    if (!desbloq) {
      k.fillStyle = '#0d1b2a'; k.fillRect(0, 0, w, h);
      k.fillStyle = '#e8f1ff'; k.font = '600 64px sans-serif'; k.textAlign = 'center'; k.fillText('12:30', w / 2, 150);
      k.font = '22px sans-serif'; k.fillText('Toca para desbloquear', w / 2, 440);
    } else {
      k.fillStyle = '#16324f'; k.fillRect(0, 0, w, h);
      const c = ['#ff6b5b', '#ffd23f', '#3fd18b', '#3fa9f5', '#b07cff', '#ff9f43'];
      for (let i = 0; i < 16; i++) { k.fillStyle = c[i % 6]; k.beginPath(); k.roundRect(30 + (i % 4) * 52, 80 + Math.floor(i / 4) * 70, 40, 40, 10); k.fill(); }
    }
  });
  const texBloq = pantallaTex(false), texLibre = pantallaTex(true);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.85), new THREE.MeshBasicMaterial({ map: texBloq }));
  display.rotation.x = -Math.PI / 2; tel.add(display);
  // malla de electrodos: filas y columnas
  const malla = grupo(0, 0, 0, tel);
  const FIL = 11, COL = 6, filas = [], cols = [];
  for (let r = 0; r < FIL; r++) { const z = -1.75 + r * 3.5 / (FIL - 1); const m = cil(0.012, 0.012, 1.85, mat('#3fa9f5', { emissive: '#3fa9f5', emissiveIntensity: 0.4 }), 0, 0, z, malla); m.rotation.z = Math.PI / 2; filas.push(m); }
  for (let c = 0; c < COL; c++) { const x = -0.82 + c * 1.64 / (COL - 1); const m = cil(0.012, 0.012, 3.7, mat('#3fd18b', { emissive: '#3fd18b', emissiveIntensity: 0.4 }), x, 0.02, 0, malla); m.rotation.x = Math.PI / 2; cols.push(m); }
  const nodos = [];
  for (let r = 0; r < FIL; r++) for (let c = 0; c < COL; c++) {
    const n = esfera(0.035, new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.25 }), -0.82 + c * 1.64 / (COL - 1), 0.01, -1.75 + r * 3.5 / (FIL - 1), malla);
    n.userData.sinBorde = true; nodos.push(n);
  }
  const vidrio = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 4.0), new THREE.MeshPhysicalMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }));
  tel.add(vidrio);
  const barrido = caja(1.95, 0.02, 0.12, new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0 }), 0, 0, 0, malla);
  barrido.userData.sinBorde = true;

  // dedo, guante y salchicha
  const piel = mat('#e2a982', { roughness: 0.7 }), guanteM = mat('#3b5fc8', { roughness: 0.9 });
  const dedo = grupo();
  const falange = cil(0.2, 0.22, 2.2, piel, 0, 1.15, 0, dedo); esfera(0.2, piel, 0, 0.05, 0, dedo);
  const una = caja(0.18, 0.02, 0.22, mat('#f3d6c8'), 0, 0.2, -0.17, dedo); una.rotation.x = 0.3;
  dedo.rotation.x = -0.45;
  const salchicha = grupo();
  const sm = mat('#b5543a', { roughness: 0.45 });
  cil(0.2, 0.2, 1.4, sm, 0, 0, 0, salchicha).rotation.z = Math.PI / 2;
  esfera(0.2, sm, 0.7, 0, 0, salchicha); esfera(0.2, sm, -0.7, 0, 0, salchicha);
  salchicha.visible = false;
  // cargas que pasan al dedo
  const cargas = [];
  for (let i = 0; i < 24; i++) { const s = esfera(0.03, new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0 })); s.userData.sinBorde = true; cargas.push(s); }

  const P = new THREE.Vector3(0.33, 0, 0.35);    // punto de toque
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.36 };
  const etiquetas = {
    plano: [e('Vidrio', 1.9, 1.25, 0, G), e('Malla de electrodos', 2.3, 0.78, 0, G), e('Pantalla (imagen)', 2.2, 0.32, 0, G), e('Chip controlador', -1.9, 0.2, 1.8, G)],
    malla: [e('Filas', -1.5, 0.95, -1.6, G), e('Columnas', 1.3, 0.95, -2.2, G), e('Cada cruce guarda carga', 0, 1.25, 0.8, G)],
    toque: [e('El dedo roba carga', 0.4, 1.05, 1.2, G)],
    escaneo: [e('Revisa más de 100 veces por segundo', 0, 1.45, 0, G)],
    guante: [e('El guante no conduce', 0.4, 1.4, 1.1, { alto: 0.36, fondo: 'rgba(214,69,69,0.95)', color: '#fff' })],
    salchicha: [e('¡La salchicha sí conduce!', 0.2, 1.1, 1.0, { alto: 0.36, fondo: 'rgba(63,209,139,0.95)' })],
    resumen: [e('1. Malla con carga', -1.6, 0.9, -1.2, G), e('2. El dedo la cambia', 0.6, 1.3, 1.2, G), e('3. El chip calcula', -1.4, 0.4, 1.8, G)],
  };
  const chip = caja(0.5, 0.06, 0.5, mat('#2b2f36', { emissive: '#0a4', emissiveIntensity: 0.0 }), -0.6, -0.05, 1.5, tel);

  const poses = {
    inicio: { pos: [3.2, 4.2, 5.0], obj: [0, 0.3, 0.2] }, intro: { pos: [3.2, 4.2, 5.0], obj: [0, 0.3, 0.2] },
    plano: { pos: [6.5, 4.2, 6.5], obj: [0, 0.6, 0], fov: 28 },
    malla: { pos: [2.8, 3.2, 3.8], obj: [0, 0.75, 0] },
    toque: { pos: [2.0, 1.6, 2.6], obj: [0.3, 0.6, 0.35] },
    escaneo: { pos: [0.2, 5.6, 3.2], obj: [0, 0.6, 0] },
    guante: { pos: [2.0, 1.6, 2.6], obj: [0.3, 0.6, 0.35] },
    salchicha: { pos: [2.3, 1.8, 2.8], obj: [0.2, 0.5, 0.35] },
    resumen: { pos: [3.6, 3.6, 4.6], obj: [0, 0.6, 0.2] },
    cierre: { pos: [3.4, 5.0, 5.4], obj: [0, 1.5, 0.2] },
  };
  const EXPLOTA = new Set(['plano', 'malla', 'escaneo', 'resumen']);

  function actualizar(t, s) {
    const i = s.linea.findIndex(x => x.cue === s.cue && x.ini === s.ini);
    const antes = i > 0 && EXPLOTA.has(s.linea[i - 1].cue) ? 1 : 0, ahora = EXPLOTA.has(s.cue) ? 1 : 0;
    const ex = antes + (ahora - antes) * suave(0, 1.2, t - s.ini);
    display.position.y = 0.145 + ex * 0.2; malla.position.y = 0.16 + ex * 0.62; vidrio.position.y = 0.19 + ex * 1.05;

    // quién toca: dedo, guante o salchicha
    const tocaCue = ['toque', 'guante', 'salchicha', 'intro'].includes(s.cue);
    const baja = tocaCue ? suave(0.4, 1.4, t - s.ini) * (1 - suave(s.fin - 0.5, s.fin, t)) : 0;
    const esG = s.cue === 'guante', esS = s.cue === 'salchicha';
    falange.material = esG ? guanteM : piel; dedo.children[1].material = esG ? guanteM : piel; una.visible = !esG;
    dedo.visible = !esS && tocaCue; salchicha.visible = esS;
    const yTip = vidrio.position.y + 0.22;
    dedo.position.set(P.x, yTip + (1 - baja) * 1.6, P.z + 0.15);
    salchicha.position.set(P.x, yTip + 0.03 + (1 - baja) * 1.6, P.z); salchicha.rotation.y = 0.5;
    const conduce = (esG ? 0 : 1) * suave(0.85, 1, baja);
    // brillo de los nodos según distancia al toque
    nodos.forEach(n => {
      const d = Math.hypot(n.position.x - P.x, n.position.z - P.z);
      const g = conduce * Math.exp(-d * d * 6);
      n.material.opacity = 0.25 + g * 0.75; n.scale.setScalar(1 + g * 1.8);
      n.material.color.set(g > 0.3 ? '#ff7a3d' : '#ffe066');
    });
    cargas.forEach((c, k) => {
      const f = (t * 0.9 + hash(k)) % 1;
      c.position.set(P.x + (hash(k + 1) - 0.5) * 0.25 * (1 - f), malla.position.y + f * (yTip - malla.position.y + 0.4), P.z + (hash(k + 2) - 0.5) * 0.25 * (1 - f));
      c.material.opacity = conduce * Math.sin(f * Math.PI) * (s.enPlano > 0.5 ? 0 : 1);
    });
    // desbloqueo con la salchicha
    display.material.map = (esS && baja > 0.9) || s.cue === 'resumen' ? texLibre : texBloq;
    // barrido del chip
    const vb = s.cue === 'escaneo' ? suave(0.4, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    barrido.material.opacity = vb * 0.8; barrido.position.z = -1.75 + ((t * 1.6) % 1) * 3.5; barrido.position.y = 0.03;
    chip.material.emissiveIntensity = vb + conduce * 0.6;
  }
  return { poses, etiquetas, actualizar };
}
