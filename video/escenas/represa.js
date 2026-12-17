// Escena 3D: la represa hidroeléctrica (presión con la profundidad, toma, tubería forzada, turbina, generador, líneas, aliviadero)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const ZD = 3.2; // ancho de la presa en z

  // terreno
  caja(16, 0.3, 6, mat('#6b5a45', { roughness: 0.95 }), 0, -0.15, -0.5);
  // presa (corte trapezoidal extruido en z)
  const sh = new THREE.Shape(); sh.moveTo(-0.6, 0); sh.lineTo(1.8, 0); sh.lineTo(0.0, 3.2); sh.lineTo(-0.6, 3.2); sh.lineTo(-0.6, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: ZD, bevelEnabled: false }); geo.translate(0, 0, -ZD / 2);
  const presaM = new THREE.MeshStandardMaterial({ color: '#b9bcc0', roughness: 0.8, transparent: true, opacity: 1 });
  const presa = new THREE.Mesh(geo, presaM); H.scene.add(presa);
  // embalse y río
  const embalse = sb(caja(6.0, 2.8, ZD, new THREE.MeshStandardMaterial({ color: '#2f7fd6', transparent: true, opacity: 0.45, depthWrite: false }), -3.6, 1.4, 0));
  const rio = sb(caja(5.5, 0.18, ZD, new THREE.MeshStandardMaterial({ color: '#2f7fd6', transparent: true, opacity: 0.6, depthWrite: false }), 4.6, 0.09, 0));
  // toma con compuerta
  const comp = caja(0.12, 0.6, 0.7, mat('#5a6370', { metalness: 0.6 }), -0.68, 1.3, 0);
  // tubería forzada que atraviesa la presa
  const RUTA = [[-1.0, 1.3], [-0.4, 1.3], [0.6, 0.95], [1.6, 0.5], [2.4, 0.42]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const curva = new THREE.CatmullRomCurve3(RUTA);
  const tubo = sb(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.22, 14, false), new THREE.MeshStandardMaterial({ color: '#8a929c', metalness: 0.5, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }))); H.scene.add(tubo);
  // casa de máquinas en corte
  const casa = sb(caja(1.6, 2.0, 1.6, new THREE.MeshStandardMaterial({ color: '#d9d2c3', transparent: true, opacity: 0.35, depthWrite: false }), 2.8, 1.0, 0));
  const TB = grupo(2.8, 0.42, 0);
  const rueda = grupo(0, 0, 0, TB);
  cil(0.3, 0.3, 0.12, mat('#d8b24a', { metalness: 0.7 }), 0, 0, 0, rueda);
  for (let i = 0; i < 8; i++) { const a = caja(0.5, 0.1, 0.05, mat('#d8b24a', { metalness: 0.7 }), 0.25 * Math.cos(i * PI / 4), 0, 0.25 * Math.sin(i * PI / 4), rueda); a.rotation.y = -i * PI / 4; }
  const eje = cil(0.05, 0.05, 0.9, mat('#9aa3ad', { metalness: 0.8 }), 2.8, 0.9, 0);
  // generador: estator (anillo) y rotor con imanes
  const estator = sb(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.45, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#b87333', metalness: 0.6, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })));
  estator.position.set(2.8, 1.45, 0); H.scene.add(estator);
  const rotor = grupo(2.8, 1.45, 0);
  for (let i = 0; i < 4; i++) caja(0.16, 0.4, 0.16, mat(i % 2 ? '#d64a4a' : '#3a6fd6'), 0.28 * Math.cos(i * PI / 2), 0, 0.28 * Math.sin(i * PI / 2), rotor);
  const chispas = []; for (let i = 0; i < 6; i++) chispas.push(sb(esfera(0.05, basic('#ffe066', 0), 2.8 + 0.5 * Math.cos(i), 1.45, 0.5 * Math.sin(i))));
  // transformador y torre
  const trafo = caja(0.6, 0.6, 0.6, mat('#5a6370', { metalness: 0.4 }), 4.1, 0.3, -1.0);
  const TW = grupo(5.4, 0, -1.0);
  for (const s of [-1, 1]) { const p = cil(0.04, 0.06, 2.6, mat('#7a828c', { metalness: 0.6 }), s * 0.25, 1.3, 0, TW); p.rotation.z = -s * 0.08; }
  caja(1.2, 0.06, 0.06, mat('#7a828c'), 0, 2.4, 0, TW);
  H.linea([new THREE.Vector3(4.1, 0.6, -1.0), new THREE.Vector3(5.0, 2.4, -1.0), new THREE.Vector3(6.5, 2.2, -1.0)], '#30353d');
  const luzL = []; for (let i = 0; i < 8; i++) luzL.push(sb(esfera(0.05, basic('#ffe066', 0), 0, 0, 0)));
  // agua en movimiento
  const gotas = []; for (let i = 0; i < 28; i++) gotas.push(sb(esfera(0.07, basic('#9fd8ff', 0), 0, 0, 0)));
  const salida = []; for (let i = 0; i < 14; i++) salida.push(sb(esfera(0.06, basic('#9fd8ff', 0), 0, 0, 0)));
  const alivio = []; for (let i = 0; i < 24; i++) alivio.push(sb(esfera(0.07, basic('#cfeaff', 0), 0, 0, 0)));
  // presión que crece con la profundidad
  const presion = [0.5, 1.2, 1.9, 2.5].map(y => { const L = 0.25 + (2.8 - y) * 0.45; const a = H.flecha(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-0.62 - L, y, 1.7), L, '#ff5c5c'); a.visible = false; return a; });

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Embalse', -3.6, 3.3, 0, G), e('Presa', 0.2, 3.65, 0, G), e('Tubería forzada', -0.5, 1.75, 1.8, G), e('Turbina y generador', 2.8, 2.45, 0, G), e('Líneas', 5.4, 2.9, -1.0, G)],
    presion: [e('Más profundo, más presión', -2.0, 3.0, 1.7)],
    toma: [e('Se abre la compuerta', -0.9, 2.35, 1.2)],
    tuberia: [e('El agua cae y gana velocidad', 0.6, 2.2, 1.2)],
    turbina: [e('El chorro hace girar la turbina', 2.8, 2.1, 0.9)],
    generador: [e('Imanes que giran = electricidad', 2.8, 2.1, 0.9)],
    lineas: [e('Se eleva el voltaje y viaja a la ciudad', 4.6, 3.1, -1.0)],
    aliviadero: [e('El exceso sale por el aliviadero', 0.6, 3.75, 1.2)],
    resumen: [e('1. El agua embalsada cae', -2.6, 3.4, 0), e('2. Gira la turbina', 2.6, 2.45, 0), e('3. Electricidad a la ciudad', 4.6, 3.5, -1.0)],
  };
  const poses = {
    inicio: { pos: [3, 5, 12], obj: [0, 1.2, 0] },
    intro: { pos: [-1.5, 4.2, 9], obj: [-1.0, 1.4, 0] },
    plano: { pos: [0.6, 3.2, 13], obj: [0.6, 1.6, 0], fov: 38 },
    presion: { pos: [-1.6, 2.2, 7.2], obj: [-1.2, 1.6, 0] },
    toma: { pos: [-0.6, 2.0, 5.2], obj: [-0.6, 1.4, 0] },
    tuberia: { pos: [0.8, 1.8, 6.2], obj: [0.8, 1.1, 0] },
    turbina: { pos: [2.8, 1.6, 4.8], obj: [2.8, 1.1, 0] },
    generador: { pos: [2.8, 1.8, 4.6], obj: [2.8, 1.3, 0] },
    lineas: { pos: [4.0, 2.4, 6.4], obj: [4.4, 1.5, -1.0] },
    aliviadero: { pos: [1.6, 3.0, 7.2], obj: [0.8, 1.8, 0] },
    resumen: { pos: [0.8, 3.4, 11.5], obj: [0.8, 1.6, 0] },
    cierre: { pos: [0.5, 5.6, 14], obj: [0.5, 3.2, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const abierta = c !== 'plano' && c !== 'presion' && !(c === 'toma' && dt < 1.2);
    comp.position.y = abierta ? 1.75 : 1.3;
    const fluye = abierta;
    const corte = ['tuberia', 'toma', 'turbina', 'generador', 'plano', 'resumen'].includes(c);
    presaM.opacity = corte ? 0.35 : 1; presaM.depthWrite = !corte;
    gotas.forEach((g, i) => { const u = (t * 0.45 + i / gotas.length) % 1; g.position.copy(curva.getPointAt(u)); g.material.opacity = fluye ? 0.9 : 0; });
    salida.forEach((g, i) => { const u = (t * 0.6 + i / salida.length) % 1; g.position.set(3.0 + u * 3.0, 0.2, 0.3 * Math.sin(i * 1.7)); g.material.opacity = fluye ? 0.8 * (1 - u) : 0; });
    const vel = fluye ? 4 : 0.3;
    rueda.rotation.y += 0; rueda.rotation.y = t * vel; rotor.rotation.y = t * vel;
    chispas.forEach((p, i) => p.material.opacity = (c === 'generador' || c === 'lineas' || c === 'resumen') ? (Math.sin(t * 9 + i * 2) > 0.3 ? 1 : 0) : 0);
    luzL.forEach((p, i) => {
      const u = (t * 0.5 + i / luzL.length) % 1; const a = new THREE.Vector3(4.1, 0.6, -1.0), b = new THREE.Vector3(5.0, 2.4, -1.0), d = new THREE.Vector3(6.5, 2.2, -1.0);
      p.position.copy(u < 0.5 ? a.clone().lerp(b, u * 2) : b.clone().lerp(d, (u - 0.5) * 2));
      p.material.opacity = (c === 'lineas' || c === 'resumen' || c === 'cierre') ? 0.95 : 0;
    });
    alivio.forEach((g, i) => {
      const u = (t * 0.5 + i / alivio.length) % 1; const z = -1.2 + (i % 6) * 0.48;
      // por la cresta y bajando por la cara de aguas abajo
      const x = u < 0.15 ? -0.3 + u / 0.15 * 0.3 : (u - 0.15) / 0.85 * 1.8, y = u < 0.15 ? 3.25 : 3.2 - (u - 0.15) / 0.85 * 3.2 + 0.08;
      g.position.set(x + 0.05, y, z); g.material.opacity = c === 'aliviadero' ? 0.85 : 0;
    });
    embalse.scale.y = c === 'aliviadero' ? 1.07 : 1; embalse.position.y = 1.4 * embalse.scale.y;
    presion.forEach(a => a.visible = c === 'presion');
    void casa; void eje; void trafo; void tubo; void rio;
  }
  return { poses, etiquetas, actualizar };
}
