// Escena 3D: el dron (cuatro hélices, sentidos de giro, subir, avanzar, girar, sensores)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };

  const Y0 = 1.5;
  const D = grupo(0, Y0, 0);
  const cuerpo = caja(0.9, 0.3, 0.9, mat('#e8ebef', { roughness: 0.5 }), 0, 0, 0, D);
  const bat = caja(0.6, 0.18, 0.4, mat('#2f6fd6'), 0, 0.23, 0, D);
  const ctrl = caja(0.4, 0.06, 0.4, mat('#1f7a46'), 0, 0.17, 0.05, D); ctrl.visible = false;
  const gps = cil(0.16, 0.16, 0.12, mat('#2b2f36'), 0, 0.38, -0.2, D);
  const cam = esfera(0.14, mat('#111317'), 0, -0.18, 0.42, D);
  for (const s of [-1, 1]) caja(0.08, 0.3, 0.9, mat('#b9c0c8'), s * 0.3, -0.3, 0, D);
  // brazos en X y motores
  const R = 1.3, rotores = [];
  [[1, 1, 1], [-1, 1, -1], [-1, -1, 1], [1, -1, -1]].forEach(([sx, sz, dir], k) => {
    const x = sx * R / Math.SQRT2, z = sz * R / Math.SQRT2;
    const brazo = caja(R, 0.08, 0.1, mat('#cfd4da'), x / 2, 0, z / 2, D); brazo.rotation.y = -Math.atan2(z, x);
    cil(0.14, 0.14, 0.2, mat('#2b2f36', { metalness: 0.5 }), x, 0.08, z, D);
    const hel = grupo(x, 0.22, z, D);
    for (const a of [0, PI / 2]) { const p = caja(1.1, 0.02, 0.1, mat(dir > 0 ? '#ff8a3c' : '#3cc6ff'), 0, 0, 0, hel); p.rotation.y = a; }
    const disco = sb(new THREE.Mesh(new THREE.CircleGeometry(0.56, 32), basic(dir > 0 ? '#ff8a3c' : '#3cc6ff', 0))); disco.rotation.x = -PI / 2; disco.position.set(x, 0.23, z); D.add(disco);
    // flecha curva del sentido de giro
    const arc = sb(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.025, 6, 40, PI * 1.3), basic(dir > 0 ? '#ff8a3c' : '#3cc6ff', 0))); arc.rotation.x = -PI / 2; arc.position.set(x, 0.3, z); D.add(arc);
    const punta = sb(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 10), basic(dir > 0 ? '#ff8a3c' : '#3cc6ff', 0))); D.add(punta);
    const a1 = PI * 1.3;
    punta.position.set(x + 0.7 * Math.cos(a1), 0.3, z - 0.7 * Math.sin(a1)); punta.rotation.z = dir > 0 ? PI / 2 : -PI / 2; punta.rotation.y = a1;
    // aire empujado hacia abajo
    const aire = []; for (let i = 0; i < 10; i++) aire.push(sb(esfera(0.04, basic('#bfe6ff', 0), 0, 0, 0)));
    rotores.push({ x, z, dir, hel, disco, arc, punta, aire, ang: 0, vel: 1 });
  });
  // giroscopio (anillos) para sensores
  const GY = grupo(0, 0.6, 0, D); GY.visible = false;
  const g1 = sb(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 40), basic('#ffd24a', 0.9))); GY.add(g1);
  const g2 = sb(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 40), basic('#ffd24a', 0.9))); g2.rotation.y = PI / 2; GY.add(g2);
  const g3 = sb(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 40), basic('#ffd24a', 0.9))); g3.rotation.x = PI / 2; GY.add(g3);
  const sombra = sb(new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), basic('#000000', 0.25))); sombra.rotation.x = -PI / 2; sombra.position.y = 0.02; H.scene.add(sombra);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Hélices', 1.6, 2.55, 0.6, G), e('Batería', -1.0, 2.75, 0, G), e('Motores', -1.7, 0.85, 1.0, G), e('Cámara', 0.9, 0.55, 1.2, G), e('GPS', 0.3, 2.35, -0.6, G)],
    helices: [e('Empujan aire hacia abajo', 0, 2.65, 0.4)],
    sentidos: [e('Dos giran a un lado y dos al otro', 0, 1.9, -1.5)],
    subir: [e('Más rápido = sube', 0, 3.45, 0.4)],
    avanzar: [e('Las de atrás aceleran y se inclina', 0.4, 3.05, 0.4)],
    girar: [e('Un par acelera y gira sobre sí mismo', 0, 1.9, -1.5)],
    sensores: [e('Sensores lo corrigen cientos de veces por segundo', 0, 2.65, 0.4)],
    resumen: [e('1. Hélices empujan aire', 0, 4.3, 0), e('2. Giros opuestos se equilibran', 0, 3.75, 0), e('3. Velocidades distintas lo mueven', 0, 3.2, 0)],
  };
  const poses = {
    inicio: { pos: [4, 4, 7], obj: [0, Y0, 0] },
    intro: { pos: [2.6, 2.6, 4.6], obj: [0, Y0, 0] },
    plano: { pos: [0, 3.0, 8], obj: [0, Y0, 0], fov: 36 },
    helices: { pos: [2.8, 2.2, 4.8], obj: [0, Y0 + 0.1, 0] },
    sentidos: { pos: [0.01, 7.4, 3.4], obj: [0, Y0, -0.2] },
    subir: { pos: [3.2, 2.6, 6.0], obj: [0, Y0 + 0.6, 0] },
    avanzar: { pos: [0.6, 2.6, 7.2], obj: [0.6, Y0 + 0.2, 0] },
    girar: { pos: [0.01, 7.4, 3.6], obj: [0, Y0, -0.2] },
    sensores: { pos: [2.4, 2.4, 4.2], obj: [0, Y0 + 0.2, 0] },
    resumen: { pos: [0, 3.2, 8.5], obj: [0, Y0 + 0.4, 0] },
    cierre: { pos: [0, 4.6, 10], obj: [0, Y0 + 1.6, 0] },
  };
  let tPrev = 0;

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const step = Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    // posición y actitud del dron
    let y = Y0 + 0.05 * Math.sin(t * 2), x = 0, rx = 0, rz = 0, ry = D.rotation.y;
    if (c === 'subir') y = Y0 + Math.min(1.2, dt * 0.35);
    if (c === 'avanzar') { const k = Math.min(1, dt / 1.5); rx = 0; rz = -0.22 * k; x = Math.min(2.2, Math.max(0, dt - 0.8) * 0.5) - 0.6; }
    if (c === 'girar') ry += step * 1.2; else if (c !== 'resumen' && c !== 'cierre') ry = 0;
    if (c === 'sensores') { rz = 0.18 * Math.sin(t * 1.3) * Math.exp(-((dt % 3) * 1.5)); }
    D.position.set(x, y, 0); D.rotation.set(rx, ry, rz);
    sombra.position.x = x; sombra.material.opacity = 0.25 / (1 + (y - Y0));
    rotores.forEach(r => {
      let v = 1;
      if (c === 'subir') v = 1.5;
      if (c === 'avanzar') v = r.x < 0 ? 1.6 : 0.8; // las de atrás (x<0) más rápido: avanza hacia +X
      if (c === 'girar') v = r.dir > 0 ? 1.6 : 0.7;
      r.vel += (v - r.vel) * 0.1;
      r.ang += r.dir * r.vel * step * 30; r.hel.rotation.y = r.ang;
      r.disco.material.opacity = 0.12 + 0.12 * (r.vel - 0.7);
      const ver = c === 'sentidos' || c === 'girar';
      r.arc.material.opacity = ver ? 0.9 : 0; r.punta.material.opacity = ver ? 0.9 : 0;
      r.arc.rotation.z = r.dir * t * 1.5;
      const p = new THREE.Vector3(); D.updateMatrixWorld();
      r.aire.forEach((a, i) => {
        const u = (t * 1.2 * r.vel + i / r.aire.length) % 1;
        const ang = i * 2.4;
        p.set(r.x + 0.35 * Math.cos(ang), 0.1 - u * 1.4, r.z + 0.35 * Math.sin(ang)); D.localToWorld(p);
        a.position.copy(p);
        a.material.opacity = ['helices', 'subir', 'avanzar', 'resumen', 'intro'].includes(c) ? 0.7 * (1 - u) * Math.min(1.4, r.vel) : 0;
      });
    });
    GY.visible = c === 'sensores'; GY.rotation.y = t * 2; g1.rotation.x = t * 3;
    ctrl.visible = c === 'sensores';
    void cuerpo; void bat; void gps; void cam;
  }
  return { poses, etiquetas, actualizar };
}
