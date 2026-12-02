// Escena 3D: la cámara del celular (lentes, sensor y fotografía computacional)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, textura, hash, suave, mat } = H;
  const paisaje = (exp, noche = false) => textura(320, 240, (k, w, h) => {
    const cl = (c) => Math.max(0, Math.min(255, c * exp));
    const cielo = noche ? [20, 30, 70] : [120, 180, 240];
    k.fillStyle = `rgb(${cl(cielo[0])},${cl(cielo[1])},${cl(cielo[2])})`; k.fillRect(0, 0, w, h);
    k.fillStyle = `rgb(${cl(noche ? 240 : 255)},${cl(noche ? 240 : 220)},${cl(noche ? 200 : 120)})`; k.beginPath(); k.arc(240, 60, 26, 0, 7); k.fill();
    k.fillStyle = `rgb(${cl(80)},${cl(110)},${cl(90)})`; k.beginPath(); k.moveTo(0, 170); k.lineTo(90, 90); k.lineTo(170, 160); k.lineTo(230, 110); k.lineTo(320, 170); k.lineTo(320, 240); k.lineTo(0, 240); k.fill();
    k.fillStyle = `rgb(${cl(60)},${cl(140)},${cl(60)})`; k.fillRect(0, 190, w, 50);
    k.fillStyle = `rgb(${cl(90)},${cl(60)},${cl(40)})`; k.fillRect(70, 150, 10, 50); k.fillStyle = `rgb(${cl(40)},${cl(120)},${cl(50)})`; k.beginPath(); k.arc(75, 140, 26, 0, 7); k.fill();
  });
  const texN = paisaje(1), texOsc = paisaje(0.35), texCla = paisaje(1.9), texHDR = paisaje(1.12), texNoche = paisaje(0.25, true), texNocheOK = paisaje(1.2, true);
  // escena fotografiada
  const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ map: texN })); cuadro.position.set(0, 3, 14); cuadro.rotation.y = Math.PI; H.scene.add(cuadro); cuadro.userData.sinBorde = true;
  // módulo de cámara (eje z)
  const mod = grupo(0, 3, 0);
  const vidrio = (r) => new THREE.MeshPhysicalMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false });
  const lentes = [0, 1, 2, 3].map(k => { const l = esfera(0.9 - k * 0.08, vidrio(), 0, 0, 4.2 - k * 0.6, mod); l.scale.z = 0.25; return l; });
  const barril = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.4, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#2a2e35', transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })); barril.rotation.x = Math.PI / 2; barril.position.z = 3.3; mod.add(barril);
  const motor = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 32), mat('#c47a3a', { metalness: 0.7, emissive: '#000' })); motor.position.z = 3.3; mod.add(motor);
  const filtro = caja(1.8, 1.8, 0.05, new THREE.MeshPhysicalMaterial({ color: '#ff8a8a', transparent: true, opacity: 0.3, depthWrite: false }), 0, 0, 2.0, mod);
  // sensor: píxeles
  const NX = 16, NY = 12, P = 0.14;
  const px = new THREE.InstancedMesh(new THREE.BoxGeometry(P * 0.9, P * 0.9, 0.06), new THREE.MeshBasicMaterial(), NX * NY); px.position.z = 1.2; px.userData.sinBorde = true; mod.add(px);
  caja(NX * P + 0.3, NY * P + 0.3, 0.1, mat('#1c1f24'), 0, 0, 1.1, mod);
  const dm = new THREE.Object3D(), col = new THREE.Color();
  const img = document.createElement('canvas'); img.width = NX; img.height = NY; const ik = img.getContext('2d'); ik.drawImage(texN.image, 0, 0, NX, NY); const pix = ik.getImageData(0, 0, NX, NY).data;
  // procesador
  const cpu = caja(1.4, 1.4, 0.25, mat('#2b2f36', { metalness: 0.5, emissive: '#000' }), 0, -2.2, 0.2, mod);
  // fotos de la ráfaga
  const fotos = [texOsc, texN, texCla, texN].map((t, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, side: THREE.DoubleSide })); m.userData.sinBorde = true; H.scene.add(m); return m; });
  const final = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.7), new THREE.MeshBasicMaterial({ map: texHDR, transparent: true, opacity: 0, side: THREE.DoubleSide })); final.userData.sinBorde = true; H.scene.add(final);
  // rayos de luz
  const rayos = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const l = H.linea([new THREE.Vector3(Math.cos(a) * 3, 3 + Math.sin(a) * 2.2, 13.9), new THREE.Vector3(Math.cos(a) * 0.8, 3 + Math.sin(a) * 0.8, 4.2), new THREE.Vector3(-Math.cos(a) * 0.4, 3 - Math.sin(a) * 0.4, 1.25)], '#fff3a3'); l.material.opacity = 0; rayos.push(l); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.42 };
  const etiquetas = {
    plano: [e('Lentes', -1.9, 4.6, 3.6, G), e('Motor de enfoque', 1.9, 4.6, 3.3, G), e('Filtro', -1.9, 4.2, 2.0, G), e('Sensor', 1.9, 4.2, 1.2, G), e('Procesador', 1.8, 0.4, 0.2, G)],
    lente: [e('Los lentes enfocan la luz', 0, 4.6, 3.6, G)],
    sensor: [e('Millones de puntos que miden la luz', 0, 4.2, 1.6, G)],
    color: [e('Filtros rojo, verde y azul', 0, 4.2, 1.6, G)],
    rafaga: [e('Ya estaba tomando fotos', 3.4, 5.2, -1.4, G)],
    fusion: [e('Alinea y mezcla lo mejor', 3.4, 5.2, -1.4, { alto: 0.42, fondo: 'rgba(63,209,139,0.95)' })],
    noche: [e('Modo noche: junta luz varios segundos', 3.4, 5.2, -1.4, G)],
    resumen: [e('Lente → sensor → procesador', 0, 5.4, 1.2, G)],
  };
  const poses = {
    inicio: { pos: [7, 5, 8], obj: [0, 3, 3] }, intro: { pos: [7, 5, 8], obj: [0, 3, 3] },
    plano: { pos: [9, 3.6, 2.6], obj: [0, 2.8, 2.4], fov: 34 },
    lente: { pos: [5.5, 4.4, 7.5], obj: [0, 3, 3.4] },
    sensor: { pos: [4.4, 4.6, 4.6], obj: [0, 3, 1.2] },
    color: { pos: [3.6, 4.2, 4.2], obj: [0, 3, 1.2] },
    rafaga: { pos: [7.0, 5.2, -6.5], obj: [2.6, 3.9, -1.4] },
    fusion: { pos: [6.5, 5.0, -7.5], obj: [3.2, 4.0, -1.4] },
    noche: { pos: [6.5, 5.0, -7.5], obj: [3.2, 4.0, -1.4] },
    resumen: { pos: [8, 5, 5], obj: [0, 3, 1.8] },
    cierre: { pos: [8, 7, 8], obj: [0, 4.6, 2] },
  };
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const vr = Math.max(en('lente'), en('intro'), en('resumen'), en('sensor') * 0.6);
    rayos.forEach(r => r.material.opacity = vr * 0.75);
    motor.material.emissive.set('#ffb020').multiplyScalar(en('lente') * (0.5 + 0.5 * Math.sin(t * 8)));
    lentes.forEach((l, k) => l.position.z = 4.2 - k * 0.6 + (s.cue === 'lente' ? Math.sin(t * 3) * 0.08 : 0));
    // píxeles
    const bayer = s.cue === 'color' ? suave(0.1, 0.45, pc) * (1 - suave(0.6, 0.9, pc)) : 0;
    const lleno = Math.max(en('sensor'), en('color'), en('resumen'), en('intro'), en('plano') * 0.5, en('cierre'));
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = y * NX + x, j = ((NY - 1 - y) * NX + (NX - 1 - x)) * 4;
      const r = pix[j] / 255, g = pix[j + 1] / 255, b = pix[j + 2] / 255, lum = 0.3 * r + 0.59 * g + 0.11 * b;
      const bay = (x % 2 === 0 && y % 2 === 0) ? [1, 0.15, 0.15] : (x % 2 === 1 && y % 2 === 1) ? [0.2, 0.35, 1] : [0.2, 1, 0.3];
      const mez = s.cue === 'sensor' ? 0 : 1;
      col.setRGB(lum, lum, lum).lerp(new THREE.Color(r, g, b), mez * (1 - bayer)).lerp(new THREE.Color(bay[0] * lum * 1.6, bay[1] * lum * 1.6, bay[2] * lum * 1.6), bayer);
      col.multiplyScalar(0.15 + 0.85 * lleno);
      dm.position.set((x - NX / 2 + 0.5) * P, (y - NY / 2 + 0.5) * P, lum * 0.15 * lleno * (s.cue === 'sensor' ? 1 : 0));
      dm.updateMatrix(); px.setMatrixAt(i, dm.matrix); px.setColorAt(i, col);
    }
    px.instanceMatrix.needsUpdate = true; px.instanceColor.needsUpdate = true;
    cpu.material.emissive.set('#3fa9f5').multiplyScalar(Math.max(en('rafaga'), en('fusion'), en('noche')) * (0.4 + 0.4 * Math.sin(t * 10)));
    // ráfaga y fusión
    const vf = Math.max(en('rafaga'), en('fusion'), en('noche'));
    const junta = s.cue === 'fusion' || s.cue === 'noche' ? suave(0.2, 0.6, pc) : 0;
    fotos.forEach((f, i) => {
      f.material.map = s.cue === 'noche' ? texNoche : [texOsc, texN, texCla, texN][i];
      const sale = s.cue === 'rafaga' ? suave(i * 0.15, i * 0.15 + 0.3, pc) : 1;
      const x0 = 1.6 + i * 0.7, y0 = 3 + i * 0.35, z0 = -1.4 - i * 0.6;
      f.position.set(x0 * (1 - junta) + 3.2 * junta, (3 + (y0 - 3) * sale) * (1 - junta) + 3.6 * junta, (1.2 + (z0 - 1.2) * sale) * (1 - junta) + -1.4 * junta);
      f.rotation.y = Math.PI * 0.85; f.material.opacity = vf * sale * (1 - suave(0.55, 0.75, pc) * (junta > 0 ? 1 : 0));
    });
    final.material.map = s.cue === 'noche' ? texNocheOK : texHDR;
    final.position.set(3.2, 3.6, -1.4); final.rotation.y = Math.PI * 0.85;
    final.material.opacity = junta > 0 ? suave(0.6, 0.8, pc) * vf : 0;
  }
  return { poses, etiquetas, actualizar };
}
