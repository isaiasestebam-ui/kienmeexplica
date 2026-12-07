// Escena 3D: el detector de humo fotoeléctrico por dentro (visto volteado, sin tapa)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };

  const X = grupo(0, 0, 0);
  // base y aro exterior
  cil(3.1, 3.1, 0.3, mat('#eef1f4'), 0, 0.35, 0, X, 64);
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 1.0, 64, 1, true), tr('#eef1f4', 0.35)); aro.position.y = 1.0; sb(aro); X.add(aro);
  // placa electrónica
  cil(2.85, 2.85, 0.06, mat('#1f7a4d', { roughness: 0.7 }), 0, 0.53, 0, X, 64);
  // cámara óptica: piso oscuro y laberinto de aletas
  cil(1.5, 1.5, 0.05, mat('#15171b'), 0, 0.59, 0, X, 48);
  const NAL = 16;
  for (let i = 0; i < NAL; i++) {
    const a = i / NAL * Math.PI * 2;
    const m = caja(0.55, 0.75, 0.07, mat('#23262c', { roughness: 0.9 }), Math.cos(a) * 1.45, 0.97, Math.sin(a) * 1.45, X);
    m.rotation.y = -a + 0.9;
  }
  // LED emisor, haz, trampa de luz y sensor
  const led = cil(0.13, 0.13, 0.35, mat('#ffe9e9', { emissive: '#ff3b3b', emissiveIntensity: 1.2 }), -1.0, 0.95, 0, X); led.rotation.z = Math.PI / 2;
  const haz = sb(cil(0.07, 0.07, 1.85, basic('#ff4d4d', 0.75), 0.05, 0.95, 0, X)); haz.rotation.z = Math.PI / 2;
  caja(0.12, 0.5, 0.5, mat('#0c0d10'), 1.05, 0.95, 0, X);
  const SEN = new THREE.Vector3(0.45, 0.95, 0.95);
  const sensor = cil(0.15, 0.15, 0.3, mat('#2b5fd9', { emissive: '#2b5fd9', emissiveIntensity: 0.2 }), SEN.x, SEN.y, SEN.z, X); sensor.rotation.x = Math.PI / 2; sensor.rotation.z = 0.4;
  // rayos dispersados hacia el sensor
  const rayos = [];
  for (let i = 0; i < 5; i++) {
    const o = new THREE.Vector3(-0.35 + i * 0.2, 0.95, 0), d = SEN.clone().sub(o), L = d.length();
    const m = sb(cil(0.025, 0.025, L, basic('#ffb347', 0), 0, 0, 0, X));
    m.position.copy(o).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); rayos.push(m);
  }
  // chip, batería, sirena y botón de prueba
  const chip = caja(0.7, 0.14, 0.7, mat('#101216'), -1.2, 0.63, -2.0, X);
  caja(1.0, 0.55, 1.7, mat('#2a2d33'), -2.1, 0.84, 0.6, X);
  caja(1.02, 0.56, 0.35, mat('#d9a521', { metalness: 0.5 }), -2.1, 0.84, 1.3, X);
  const sirena = cil(0.62, 0.62, 0.5, mat('#17191d'), 1.6, 0.82, -1.7, X);
  cil(0.2, 0.2, 0.52, mat('#c9a227', { metalness: 0.8 }), 1.6, 0.82, -1.7, X);
  const boton = cil(0.3, 0.3, 0.3, mat('#f5f5f5'), 2.0, 0.72, 1.6, X);
  const piloto = esfera(0.1, mat('#ff2a2a', { emissive: '#ff2a2a', emissiveIntensity: 0.3 }), 0.9, 0.68, 2.4, X);
  // ondas de sonido
  const ondas = []; for (let i = 0; i < 4; i++) { const m = sb(new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48), basic('#ffd23f', 0))); m.rotation.x = Math.PI / 2; m.position.set(1.6, 1.3, -1.7); X.add(m); ondas.push(m); }
  const luzA = new THREE.PointLight('#ff3030', 0, 12); luzA.position.set(0, 3, 0); H.scene.add(luzA);
  // humo
  const humo = []; for (let i = 0; i < 80; i++) humo.push(sb(esfera(0.13, basic('#cfd4da', 0), 0, 0, 0, X)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Cámara óptica', 0.8, 3.0, -2.2, G), e('LED', -1.6, 2.0, 0.4, G), e('Sensor de luz', 1.3, 1.9, 1.9, G), e('Sirena', 2.9, 2.2, -2.2, G), e('Batería', -3.2, 1.8, 1.6, G), e('Chip', -3.0, 2.3, -2.8, G)],
    camara: [e('Deja pasar el humo, no la luz', 0, 2.5, 0)],
    haz: [e('El haz pasa de largo', -0.2, 2.3, -0.8), e('El sensor queda a oscuras', 0.9, 1.75, 1.9)],
    humo: [e('El humo desvía la luz', -0.2, 2.4, -0.8), e('¡Ahora el sensor ve luz!', 0.9, 1.75, 1.9)],
    alarma: [e('El chip dispara la sirena', 0.4, 3.2, -1.2)],
    ionico: [e('Otro tipo: el iónico mide una corriente', 0, 3.0, 0)],
    dato: [e('Pruébalo una vez al mes', 1.6, 1.5, 2.6)],
    resumen: [e('1. Luz que pasa de largo', -0.6, 2.5, -1.0), e('2. El humo la desvía', 0.9, 1.3, 2.4), e('3. Suena la alarma', 2.4, 2.9, -2.0)],
  };
  const poses = {
    inicio: { pos: [5.5, 6.5, 8], obj: [0, 0.8, 0] },
    intro: { pos: [0, 7.5, 9.5], obj: [0, 0.8, 0] },
    plano: { pos: [7, 11, 12], obj: [0, 0.8, 0], fov: 26 },
    camara: { pos: [2.6, 4.8, 4.6], obj: [0, 0.9, 0] },
    haz: { pos: [0.4, 5.4, 3.6], obj: [0, 0.9, 0.1] },
    humo: { pos: [0.8, 5.2, 4.0], obj: [0, 0.9, 0.1] },
    alarma: { pos: [5, 6.5, 6.5], obj: [0.4, 1.0, -0.4] },
    ionico: { pos: [-4, 6.5, 7.5], obj: [0, 0.9, 0] },
    dato: { pos: [4.6, 4.2, 5.4], obj: [1.2, 0.8, 0.8] },
    resumen: { pos: [1.2, 7, 7.6], obj: [0.2, 0.9, 0] },
    cierre: { pos: [0, 10, 11], obj: [0, 2.2, 0] },
  };

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let h = 0, al = 0, pulsa = 0;
    if (c === 'intro') { h = suave(1, 3, dt); al = suave(2.5, 3.2, dt); }
    if (c === 'humo') h = suave(0.5, 3, dt);
    if (c === 'alarma') { h = 1; al = suave(0.6, 1.2, dt); }
    if (c === 'resumen') { h = suave(2, 4, dt); al = suave(4.5, 5.2, dt); }
    if (c === 'dato') { pulsa = suave(1, 1.5, dt) * (1 - suave(3.5, 4, dt)); al = pulsa; }
    if (c === 'ionico') h = 0.5;
    boton.position.y = 0.72 - pulsa * 0.1;
    led.material.emissiveIntensity = 1.0 + 0.4 * Math.sin(t * 6);
    // humo: entra desde un lado y da vueltas dentro de la cámara
    humo.forEach((p, i) => {
      const f = (t * 0.22 + hash(i)) % 1, a = hash(i + 3) * 6.28 + t * 0.5;
      const r = 4.2 * (1 - f) * (1 - f) + hash(i + 9) * 1.0;
      p.position.set(Math.cos(a) * r * 0.8 + (1 - f) * 2.0, 0.85 + hash(i + 5) * 0.5 + (1 - f) * 2.2, Math.sin(a) * r * 0.8 + (1 - f) * 2.5);
      p.scale.setScalar(0.45 + hash(i + 2) * 0.8);
      p.material.opacity = h * 0.34 * Math.min(1, f * 4);
    });
    const disp = h > 0.6 ? suave(0.6, 1, h) : 0;
    rayos.forEach((m, i) => m.material.opacity = disp * (0.55 + 0.35 * Math.sin(t * 9 + i * 1.7)));
    sensor.material.emissiveIntensity = 0.2 + disp * 1.6;
    const par = al * (0.5 + 0.5 * Math.sin(t * 14));
    piloto.material.emissiveIntensity = 0.3 + par * 3;
    luzA.intensity = par * 30;
    chip.material.emissive = new THREE.Color('#ff7a1a'); chip.material.emissiveIntensity = al * 0.8;
    sirena.scale.setScalar(1 + par * 0.04);
    ondas.forEach((m, i) => { const f = (t * 1.3 + i / 4) % 1; m.scale.setScalar(0.6 + f * 2.6); m.position.y = 1.3 + f * 1.6; m.material.opacity = al * (1 - f) * 0.8; });
  }
  return { poses, etiquetas, actualizar };
}
