// Escena 3D: el semáforo (ciclo, sensores y ola verde)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  caja(90, 0.1, 40, mat('#5f7f4a', { roughness: 1 }), 25, -0.06, 0);
  const asf = mat('#2e3238', { roughness: 0.95 });
  caja(90, 0.02, 4, asf, 25, 0, 0);     // avenida (eje x)
  caja(4, 0.021, 40, asf, 0, 0, 0);     // calle (eje z)
  for (let x = -14; x < 70; x += 2) if (Math.abs(x) > 2.5) caja(1, 0.03, 0.12, mat('#f2f2f2'), x, 0.01, 0);
  for (let z = -18; z < 18; z += 2) if (Math.abs(z) > 2.5) caja(0.12, 0.03, 1, mat('#f2f2f2'), 0, 0.01, z);
  caja(0.25, 0.03, 4, mat('#f2f2f2'), -2.3, 0.012, 0); caja(4, 0.03, 0.25, mat('#f2f2f2'), 0, 0.012, -2.3);
  // espiras (sensores) en el asfalto
  const espiras = [[-5, 0.011, -0.9, 2.2, 1.2], [0.9, 0.011, -5, 1.2, 2.2]].map(([x, y, z, w, d]) => { const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.01, d)), new THREE.LineBasicMaterial({ color: '#ffb020', transparent: true, opacity: 0.25 })); m.position.set(x, y + 0.02, z); m.userData.sinBorde = true; H.scene.add(m); return m; });
  // semáforos
  const mkSem = (x, z, ry) => {
    const g = grupo(x, 0, z); g.rotation.y = ry;
    cil(0.08, 0.08, 3.2, mat('#3a414d'), 0, 1.6, 0, g);
    caja(0.5, 1.4, 0.4, mat('#1c1f24'), 0, 3.6, 0, g);
    const l = ['#ff3b30', '#ffcc00', '#34c759'].map((c, i) => esfera(0.16, new THREE.MeshStandardMaterial({ color: '#222', emissive: c, emissiveIntensity: 0 }), 0, 4.05 - i * 0.45, 0.2, g));
    return l;
  };
  const semEW = [mkSem(-2.8, 2.8, Math.PI / 2), mkSem(2.8, -2.8, -Math.PI / 2)];
  const semNS = [mkSem(2.8, 2.8, Math.PI), mkSem(-2.8, -2.8, 0)];
  // ola verde: semáforos a lo largo de la avenida
  const ola = [14, 28, 42, 56].map(x => mkSem(x - 2.8, 2.8, Math.PI / 2));
  // controlador y cámara
  const ctrl = caja(0.8, 1.3, 0.5, mat('#9aa3ae', { metalness: 0.4, emissive: '#000' }), 4.2, 0.65, 4.2);
  const camS = grupo(-3.2, 0, 3.6); cil(0.06, 0.06, 4.4, mat('#3a414d'), 0, 2.2, 0, camS); caja(0.5, 0.25, 0.25, mat('#e8e4dc'), 0.2, 4.4, -0.2, camS);
  // autos
  const colores = ['#e85d4a', '#3fa9f5', '#ffd23f', '#f2f2f2', '#3fd18b', '#b07cff', '#ff9f43', '#5b6370'];
  const autos = [];
  const mkAuto = (eje, i) => { const g = grupo(); caja(1.5, 0.55, 0.8, mat(colores[i % 8], { roughness: 0.4, metalness: 0.3 }), 0, 0.4, 0, g); caja(0.8, 0.35, 0.7, mat('#cfe3ee', { roughness: 0.1 }), -0.1, 0.8, 0, g); if (eje === 'z') g.rotation.y = -Math.PI / 2; g.userData = { eje, s: 0 }; return g; };
  for (let i = 0; i < 5; i++) { const a = mkAuto('x', i); a.userData.s = -6 - i * 5; autos.push(a); }
  for (let i = 0; i < 5; i++) { const a = mkAuto('z', i + 3); a.userData.s = -4 - i * 5.5; autos.push(a); }
  const lider = mkAuto('x', 5); lider.userData.s = -10; lider.userData.ola = true;

  // lógica de fases
  function fase(t, s) {
    // devuelve estado de cada dirección: 'v','a','r'
    if (s.cue === 'sensores') {
      const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
      return pc < 0.55 ? { x: 'v', z: 'r' } : pc < 0.68 ? { x: 'a', z: 'r' } : pc < 0.72 ? { x: 'r', z: 'r' } : { x: 'r', z: 'v' };
    }
    const T = s.cue === 'temporizador' ? 9 : 12, c = t % T;
    const vx = T * 0.42, am = T * 0.12, rr = T * 0.04;
    if (c < vx) return { x: 'v', z: 'r' }; if (c < vx + am) return { x: 'a', z: 'r' }; if (c < vx + am + rr) return { x: 'r', z: 'r' };
    if (c < 2 * vx + am + rr) return { x: 'r', z: 'v' }; if (c < 2 * vx + 2 * am + rr) return { x: 'r', z: 'a' }; return { x: 'r', z: 'r' };
  }
  const pintar = (luces, st, foco) => luces.forEach((l, i) => l.material.emissiveIntensity = ((st === 'r' && i === 0) || (st === 'a' && i === 1) || (st === 'v' && i === 2)) ? 2.2 : 0.02);
  let ultT = -1;
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.7 };
  const etiquetas = {
    plano: [e('Semáforos', -2.8, 5.0, 2.8, { alto: 1.0 }), e('Controlador', 4.2, 2.2, 4.2, { alto: 1.0 }), e('Sensores en el piso', -5, 1.2, -2.4, { alto: 1.0 }), e('Cámara', -5.6, 5.4, 6.0, { alto: 1.0 })],
    ciclo: [e('Verde → amarillo → rojo para todos', 0, 6.2, 0, G)],
    amarillo: [e('Amarillo: 3 a 5 segundos', 2.8, 5.2, -2.8, G)],
    temporizador: [e('Plan fijo según la hora', 4.2, 2.6, 4.2, G)],
    sensores: [e('Detecta un auto esperando', -5, 1.6, -2.6, { alto: 0.7, fondo: 'rgba(255,176,32,0.95)' })],
    ola: [e('Ola verde', 28, 6, 2.8, { alto: 1.0, fondo: 'rgba(52,199,89,0.95)', color: '#fff' })],
    historia: [e('Cleveland, 1914: primer semáforo eléctrico', 0, 6.4, 0, G)],
    resumen: [e('Controlador + sensores + coordinación', 0, 6.4, 0, G)],
  };
  const poses = {
    inicio: { pos: [12, 10, 16], obj: [0, 1, 0] }, intro: { pos: [12, 10, 16], obj: [0, 1, 0] },
    plano: { pos: [0.5, 26, 6], obj: [0, 0, 0], fov: 40 },
    ciclo: { pos: [10, 8, 12], obj: [0, 2, 0] },
    amarillo: { pos: [6, 4.8, -8], obj: [2.8, 3.6, -2.8] },
    temporizador: { pos: [9, 4.5, 10], obj: [3.4, 1.4, 3.4] },
    sensores: { pos: [-4, 8, 9], obj: [-3, 0.5, -1] },
    ola: { pos: [22, 11, 15], obj: [24, 0.5, 0] },
    historia: { pos: [12, 10, 16], obj: [0, 2, 0] },
    resumen: { pos: [12, 10, 16], obj: [0, 1.4, 0] },
    cierre: { pos: [12, 13, 17], obj: [0, 4, 0] },
  };
  function actualizar(t, s) {
    const dt = (ultT < 0 || t < ultT || t - ultT > 0.5) ? 0 : t - ultT; ultT = t;
    const f = fase(t, s);
    semEW.forEach(l => pintar(l, f.x)); semNS.forEach(l => pintar(l, f.z));
    ctrl.material.emissive.set(Math.sin(t * 6) > 0 ? '#3fd18b' : '#000').multiplyScalar(0.4);
    // sensores: la calle transversal vacía hasta que llega un auto
    const enS = s.cue === 'sensores';
    espiras.forEach((m, i) => m.material.opacity = (s.cue === 'sensores' || s.cue === 'plano') ? 0.5 + 0.5 * Math.sin(t * 8) : 0.25);
    // avance de autos con parada en rojo
    const V = 3.2;
    ['x', 'z'].forEach(eje => {
      const lista = autos.filter(a => a.userData.eje === eje).sort((a, b) => b.userData.s - a.userData.s);
      lista.forEach((a, k) => {
        const u = a.userData, verde = f[eje] === 'v' || (f[eje] === 'a' && u.s > -3.6);
        let lim = Infinity;
        if (!verde && u.s < -3.2) lim = -3.4;
        if (k > 0) lim = Math.min(lim, lista[k - 1].userData.s - 2.2);
        if (enS && eje === 'z' && (t - s.ini) / (s.fin - s.ini) < 0.4 && k > 0) lim = Math.min(lim, -30);
        u.s = Math.min(u.s + V * dt, Math.max(u.s, lim));
        if (u.s > 24) u.s = -30 - hash(t + k) * 4;
        if (eje === 'x') a.position.set(u.s, 0, 0.9); else a.position.set(-0.9, 0, u.s);
        a.visible = !(s.cue === 'ola');
      });
    });
    // ola verde: cada semáforo cambia a verde cuando llega el auto líder
    const vo = s.cue === 'ola';
    lider.visible = vo;
    if (vo) {
      const x = -6 + ((t - s.ini) * 6);
      lider.position.set(x, 0, 0.9);
      ola.forEach((l, i) => { const xs = 14 + i * 14 - 2.8; pintar(l, x > xs - 9 ? 'v' : 'r'); });
    } else ola.forEach(l => pintar(l, f.x));
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
