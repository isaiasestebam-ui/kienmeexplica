// Escena 3D: audífonos con cancelación activa de ruido
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  // cabeza estilizada
  const cabeza = esfera(1.15, mat('#d9a27e', { roughness: 0.7 }), 0, 2.2, 0);
  cabeza.scale.set(0.92, 1.12, 1);
  cil(0.45, 0.55, 1.0, mat('#d9a27e', { roughness: 0.7 }), 0, 0.9, 0);
  caja(3.2, 0.6, 1.6, mat('#2d6cdf', { roughness: 0.8 }), 0, 0.25, 0);
  // audífonos
  const negro = mat('#22262d', { roughness: 0.4, metalness: 0.3 });
  const arco = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.09, 12, 48, Math.PI), negro);
  arco.position.set(0, 2.25, 0); H.scene.add(arco);
  const copas = [-1, 1].map(sx => {
    const g = grupo(sx * 1.22, 2.15, 0);
    const c = cil(0.62, 0.62, 0.42, sx > 0 ? new THREE.MeshPhysicalMaterial({ color: '#2a2f38', transparent: true, opacity: 0.35, roughness: 0.3 }) : negro, 0, 0, 0, g);
    c.rotation.z = Math.PI / 2;
    const coj = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 12, 32), mat('#3a3f48', { roughness: 0.9 }));
    coj.rotation.y = Math.PI / 2; coj.position.x = -sx * 0.22; g.add(coj);
    return g;
  });
  // interior de la copa derecha (en corte)
  const cd = copas[1];
  const micExt = cil(0.07, 0.07, 0.12, mat('#c9ced6', { metalness: 0.7 }), 0.24, 0.35, 0.2, cd); micExt.rotation.z = Math.PI / 2;
  const chip = caja(0.08, 0.25, 0.25, mat('#1f6b3a', { emissive: '#19e38a', emissiveIntensity: 0.2 }), 0.05, -0.25, 0.15, cd);
  const cono = cil(0.32, 0.12, 0.14, mat('#9aa3ae', { metalness: 0.4 }), -0.08, 0, 0, cd); cono.rotation.z = Math.PI / 2;
  const micInt = cil(0.05, 0.05, 0.08, mat('#e8c547', { metalness: 0.5 }), -0.2, 0.3, -0.25, cd); micInt.rotation.z = Math.PI / 2;
  // fuente de ruido: un motor
  const motor = grupo(7.2, 1.2, -0.5);
  caja(1.6, 1.2, 1.2, mat('#6b7380', { metalness: 0.5 }), 0, 0, 0, motor);
  for (let k = 0; k < 5; k++) caja(0.06, 1.3, 1.3, mat('#4b525c', { metalness: 0.5 }), -0.6 + k * 0.3, 0, 0, motor);

  // ondas en un panel explicativo: ruido, antirruido, suma
  const NP = 240, X0 = -2.6, X1 = 2.6;
  const tubos = {};
  const mk = (nom, color) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 })); m.userData.sinBorde = true; H.scene.add(m); tubos[nom] = m; return m; };
  mk('ruido', '#ff5a4f'); mk('anti', '#3fa9f5'); mk('suma', '#3fd18b'); mk('viaje', '#ff5a4f');
  const lineaCero = [7.0, 5.7, 4.4].map(y => { const l = H.linea([new THREE.Vector3(X0, y, -2), new THREE.Vector3(X1, y, -2)], '#8a94a3'); l.material.opacity = 0; return l; });
  const tubo = (fn, y, z, x0 = X0, x1 = X1) => {
    const p = []; for (let i = 0; i < NP; i++) { const x = x0 + (x1 - x0) * i / (NP - 1); p.push(new THREE.Vector3(x, y + fn(x), z)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), NP, 0.035, 6);
  };
  // partículas de aire (compresión)
  const aire = [];
  for (let i = 0; i < 70; i++) { const s = esfera(0.045, new THREE.MeshBasicMaterial({ color: '#cfd8e3', transparent: true, opacity: 0 })); s.userData = { sinBorde: true, x0: 2.0 + (i % 35) * 0.15, y0: 1.6 + Math.floor(i / 35) * 0.5 + hash(i) * 0.3 }; aire.push(s); }

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.4 };
  const etiquetas = {
    plano: [e('Micrófono externo', 2.4, 3.0, 0.4, G), e('Chip', 2.0, 1.55, 0.6, G), e('Parlante', 2.2, 2.15, -0.9, G), e('Micrófono interno', 0.4, 3.05, -0.9, G)],
    onda: [e('Ruido: el aire se aprieta y se afloja', 3.6, 3.0, 0, G)],
    microfono: [e('Escucha el ruido de afuera', 2.3, 3.0, 0.5, G)],
    antionda: [e('Ruido', 0, 7.6, -2, G), e('Antirruido (espejo)', 0, 6.3, -2, G)],
    suma: [e('Ruido', 0, 7.6, -2, G), e('Antirruido', 0, 6.3, -2, G), e('Suma: ¡casi silencio!', 0, 5.0, -2, { alto: 0.34, fondo: 'rgba(63,209,139,0.95)' })],
    interno: [e('Revisa lo que queda y corrige', 0.4, 3.1, -0.9, G)],
    limite: [e('Ruido repentino: llega antes', 0, 7.6, -2, G), e('Queda un resto', 0, 5.0, -2, G)],
    resumen: [e('Escucha → invierte → cancela', 0, 7.9, -2, G)],
  };
  const poses = {
    inicio: { pos: [5.5, 3.6, 8.0], obj: [1.5, 2.4, 0] }, intro: { pos: [5.5, 3.6, 8.0], obj: [1.5, 2.4, 0] },
    plano: { pos: [7.5, 3.4, 4.6], obj: [1.25, 2.3, 0], fov: 30 },
    onda: { pos: [5.0, 3.2, 7.0], obj: [3.5, 2.0, 0] },
    microfono: { pos: [5.0, 3.2, 4.2], obj: [2.0, 2.3, 0] },
    antionda: { pos: [0, 5.9, 7.4], obj: [0, 5.9, -2] },
    suma: { pos: [0, 5.9, 7.4], obj: [0, 5.9, -2] },
    interno: { pos: [4.6, 3.0, 3.6], obj: [1.2, 2.3, -0.1] },
    limite: { pos: [0, 5.9, 7.4], obj: [0, 5.9, -2] },
    resumen: { pos: [4.5, 5.0, 9.5], obj: [0.6, 4.0, -1] },
    cierre: { pos: [5.0, 6.2, 10.0], obj: [0.8, 4.6, 0] },
  };
  const ondaR = (x, t, k = 0) => 0.28 * Math.sin(x * 3.2 + t * 5) + 0.12 * Math.sin(x * 7.1 + t * 9 + 1) + k;
  function actualizar(t, s) {
    const en = (n) => s.cue === n ? suave(0.2, 1, t - s.ini) * (1 - suave(s.fin - 0.3, s.fin, t)) : 0;
    const pc = (t - s.ini) / Math.max(0.1, s.fin - s.ini);
    const panel = Math.max(en('antionda'), en('suma'), en('limite'), en('resumen'), en('intro') * 0.9);
    lineaCero.forEach(l => l.material.opacity = panel * 0.4);
    const rep = s.cue === 'limite' ? (x => ondaR(x, t) + 0.5 * Math.exp(-Math.pow((((t * 1.4) % 3) - 1.5 - x / 2.6 * 1.5) * 4, 2))) : (x => ondaR(x, t));
    tubos.ruido.geometry.dispose(); tubos.ruido.geometry = tubo(rep, 7.0, -2);
    tubos.anti.geometry.dispose(); tubos.anti.geometry = tubo(x => -ondaR(x, t), 5.7, -2);
    const cancel = s.cue === 'suma' ? suave(0.15, 0.6, pc) : (s.cue === 'antionda' ? 0 : 1);
    const resto = s.cue === 'limite' ? (x => rep(x) - ondaR(x, t)) : (x => ondaR(x, t) * (1 - cancel));
    tubos.suma.geometry.dispose(); tubos.suma.geometry = tubo(resto, 4.4, -2);
    tubos.ruido.material.opacity = panel;
    tubos.anti.material.opacity = Math.max(en('antionda'), en('suma'), en('limite'), en('resumen'), en('intro') * 0.9) * (s.cue === 'antionda' ? suave(0.1, 0.5, pc) : 1);
    tubos.suma.material.opacity = Math.max(en('suma'), en('limite'), en('resumen'), en('intro') * 0.9);
    // onda que viaja del motor al audífono
    const vv = Math.max(en('onda'), en('microfono'), en('intro') * 0.7, en('cierre') * 0.5);
    tubos.viaje.geometry.dispose(); tubos.viaje.geometry = tubo(x => 0.25 * Math.sin(x * 4 - t * 8), 2.5, 0.2, 1.9, 6.4);
    tubos.viaje.material.opacity = vv;
    const va = en('onda');
    aire.forEach(a => { const u = a.userData; const dx = 0.12 * Math.sin(u.x0 * 4 - t * 8); a.position.set(u.x0 + dx, u.y0, 0.9); a.material.opacity = va * 0.9; });
    motor.position.y = 1.2 + Math.sin(t * 50) * 0.01;
    // componentes que se iluminan
    chip.material.emissiveIntensity = 0.2 + 0.8 * Math.max(en('antionda'), en('interno'), en('plano') * 0.5) * (0.6 + 0.4 * Math.sin(t * 10));
    cono.position.x = -0.08 + Math.sin(t * 30) * 0.015 * Math.max(en('suma'), en('antionda'));
  }
  return { poses, etiquetas, actualizar };
}
