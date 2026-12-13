// Escena 3D: el airbag (sensor de choque, inflador, bolsa, conductor)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.4, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const PI = Math.PI;

  // auto (corte lateral): piso, tablero, parabrisas, asiento
  const A = grupo(0, 0, 0);
  caja(9, 0.2, 3.4, mat('#3a4048'), 0, 0.3, 0, A);
  const capo = caja(2.6, 0.9, 3.2, mat('#d6262b', { roughness: 0.45 }), 4.0, 0.85, 0, A);
  const parach = caja(0.4, 0.5, 3.4, mat('#22262c'), 5.4, 0.55, 0, A);
  caja(1.4, 0.8, 3.0, mat('#2b2f36'), 2.1, 1.4, 0, A);
  sb(caja(0.06, 1.8, 3.0, tr('#9fd8ff', 0.3), 2.7, 2.6, 0, A)).rotation.z = 0.55;
  caja(0.5, 2.0, 1.2, mat('#5c6672'), -1.4, 1.4, 0, A);
  caja(1.4, 0.4, 1.2, mat('#5c6672'), -0.8, 0.85, 0, A);
  // volante (en el que va el airbag)
  const vol = grupo(1.3, 1.95, 0, A); vol.rotation.z = 0.5;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 10, 36), mat('#15171b')); aro.rotation.y = PI / 2; vol.add(aro);
  const tapa = cil(0.3, 0.3, 0.12, mat('#22262c'), 0, 0, 0, vol); tapa.rotation.z = PI / 2;
  const inflador = cil(0.18, 0.18, 0.2, mat('#c4cbd4', { metalness: 0.6 }), 0.06, 0, 0, vol); inflador.rotation.z = PI / 2;
  caja(0.1, 0.1, 0.8, mat('#5c6672'), 0.5, -0.25, 0, vol).rotation.z = 0.6;
  // bolsa
  const bolsa = sb(esfera(1, tr('#f5f5f5', 0.85), -0.35, 0, 0, vol)); bolsa.scale.set(0.01, 0.01, 0.01);
  // conductor (maniquí simple)
  const D = grupo(-0.9, 0, 0, A);
  const torso = caja(0.45, 1.1, 0.8, mat('#f2c94c'), 0, 1.75, 0, D);
  const cabeza = esfera(0.3, mat('#f2c94c'), 0.1, 2.6, 0, D);
  const cint = caja(0.06, 1.3, 0.12, mat('#22262c'), 0.25, 1.8, 0.2, D); cint.rotation.x = 0.5;
  // sensor y computadora
  const sensor = caja(0.3, 0.2, 0.3, mat('#4aa8ff', { emissive: '#4aa8ff', emissiveIntensity: 0.2 }), 4.6, 0.55, 1.0, A);
  const ecu = caja(0.4, 0.25, 0.4, mat('#1e4fbf'), 0.4, 0.55, 0.9, A);
  const cable = []; for (let i = 0; i < 10; i++) cable.push(sb(esfera(0.06, basic('#59e0ff', 0), 0, 0, 0, A)));
  const cable2 = []; for (let i = 0; i < 8; i++) cable2.push(sb(esfera(0.06, basic('#ffb020', 0), 0, 0, 0, A)));
  const gas = []; for (let i = 0; i < 24; i++) gas.push(sb(esfera(0.07, basic('#e9edf2', 0), 0, 0, 0, vol)));
  const pared = caja(0.6, 3.4, 4.6, mat('#8a7a5a', { roughness: 0.95 }), 8.2, 1.7, 0);
  const piso = caja(30, 0.1, 6, mat('#5c6672', { roughness: 0.95 }), 0, 0.1, 0);
  const rayas = []; for (let i = 0; i < 8; i++) rayas.push(sb(caja(1.2, 0.02, 0.18, mat('#e9edf2'), 0, 0.17, 2.4)));
  const chis = []; for (let i = 0; i < 16; i++) chis.push(sb(esfera(0.08, basic('#ffb020', 0), 5.6, 0.8, 0)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Sensor de choque', 4.6, 1.6, 1.6, G), e('Computadora', 0.4, 1.2, 1.8, G), e('Airbag (en el volante)', 2.2, 3.1, 0.8, G), e('Cinturón', -0.7, 3.4, 0.4, G)],
    sensor: [e('Mide la frenada brusca', 4.6, 1.8, 1.6)],
    decide: [e('¿Choque fuerte? Decide en milésimas', 0.4, 1.4, 1.8)],
    inflador: [e('Una reacción química crea gas', 1.6, 2.9, 0.8)],
    infla: [e('Se infla en 0,03 segundos', 1.0, 3.4, 0.8)],
    desinfla: [e('Tiene agujeros: se desinfla al recibirte', 0.6, 3.4, 0.8)],
    cinturon: [e('Sin cinturón, el airbag puede herir', -0.5, 3.6, 0.6)],
    resumen: [e('1. Sensor detecta el choque', 3.2, 2.2, 1.6), e('2. Gas infla la bolsa', 1.4, 3.3, 0.8), e('3. Te frena suave', -1.2, 0.9, 1.4)],
  };
  const poses = {
    inicio: { pos: [6, 5, 10], obj: [1.5, 1.5, 0] },
    intro: { pos: [-3, 4, 10], obj: [2.0, 1.6, 0] },
    plano: { pos: [3, 6.5, 14], obj: [1.8, 1.6, 0], fov: 26 },
    sensor: { pos: [6.5, 2.8, 6.4], obj: [4.4, 0.9, 0.6] },
    decide: { pos: [2.0, 2.4, 6], obj: [0.6, 1.0, 0.6] },
    inflador: { pos: [2.6, 3.4, 4.8], obj: [1.2, 2.0, 0] },
    infla: { pos: [1.6, 3.2, 7.4], obj: [0.6, 2.0, 0] },
    desinfla: { pos: [1.6, 3.2, 7.4], obj: [0.6, 2.0, 0] },
    cinturon: { pos: [-1, 3.2, 7.8], obj: [0.2, 2.0, 0] },
    resumen: { pos: [2.0, 3.8, 9.5], obj: [1.6, 1.8, 0] },
    cierre: { pos: [2.4, 6.5, 13], obj: [2.0, 3.6, 0] },
  };

  const P = (t0, t1, f) => t0.clone().lerp(t1, f);
  const V0 = new THREE.Vector3(4.6, 0.55, 1.0), V1 = new THREE.Vector3(0.4, 0.55, 0.9), V2 = new THREE.Vector3(1.3, 1.95, 0);
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let x = 0, imp = 0, inf = 0, sen = 0, dec = 0, sale = 0, des = 0, sinC = 0;
    const choque = (t0) => { x = Math.min(0, -6 + 4 * Math.max(0, dt) ); imp = suave(t0, t0 + 0.05, dt); };
    if (c === 'intro') { x = Math.min(0, -8 + 4 * dt); imp = dt >= 2 ? 1 : 0; sen = imp; dec = suave(2.0, 2.15, dt); inf = suave(2.15, 2.5, dt); sale = suave(2.4, 2.9, dt); des = suave(3.5, 5, dt); }
    if (c === 'sensor') { x = Math.min(0, -8 + 4 * dt); imp = dt >= 2 ? 1 : 0; sen = imp; }
    if (c === 'decide') { sen = 1; dec = suave(0.5, 1.5, dt); imp = 1; }
    if (c === 'inflador') { dec = 1; inf = suave(1.0, 3.0, dt) * 0.25; imp = 1; }
    if (c === 'infla') { imp = 1; dec = 1; const k = (dt % 5) / 5; inf = suave(0.1, 0.35, k); sale = suave(0.3, 0.6, k); }
    if (c === 'desinfla') { imp = 1; inf = 1; sale = 1; des = suave(1.0, 4.0, dt); }
    if (c === 'cinturon') { imp = 1; inf = suave(0.5, 1.0, dt); sale = suave(0.8, 1.6, dt); sinC = 1; }
    if (c === 'resumen') { const k = (dt % 7) / 7; x = Math.min(0, -8 + 28 * k); imp = k > 0.29 ? 1 : 0; sen = imp; dec = suave(0.29, 0.32, k); inf = suave(0.32, 0.38, k); sale = suave(0.36, 0.45, k); des = suave(0.6, 0.9, k); }
    if (c === 'cierre') { inf = 0; }
    void choque;
    A.position.x = x;
    rayas.forEach((r, i) => { r.position.x = 14 - ((i * 3.5 - x * 1) % 28 + 28) % 28; });
    // deformación del capó al chocar
    capo.scale.x = 1 - 0.35 * imp; capo.position.x = 4.0 - 0.45 * imp; parach.position.x = 5.4 - 0.9 * imp;
    chis.forEach((p, i) => { const f = ((t * 1.5 + hash(i)) % 1); p.position.set(5.0 + x + f * 1.5 * hash(i + 1), 0.6 + f * 1.8 * hash(i + 2), (hash(i + 3) - 0.5) * 3); p.material.opacity = (c === 'intro' || c === 'sensor') && dt > 2 && dt < 3.2 ? 0.9 * (1 - f) : 0; });
    sensor.material.emissiveIntensity = 0.2 + sen * (0.8 + 0.6 * Math.sin(t * 20));
    cable.forEach((p, i) => { const f = (t * 1.8 + i / 10) % 1; p.position.copy(P(V0, V1, f)); p.material.opacity = sen && c !== 'decide' ? 0.9 : (c === 'decide' ? 0.9 : 0); });
    ecu.material.emissive = new THREE.Color('#3b82ff'); ecu.material.emissiveIntensity = dec * (0.6 + 0.3 * Math.sin(t * 15));
    cable2.forEach((p, i) => { const f = (t * 2.4 + i / 8) % 1; p.position.copy(P(V1, V2, f)); p.material.opacity = dec > 0.5 && inf < 0.99 ? 0.95 : 0; });
    inflador.material.emissive = new THREE.Color('#ff6a1a'); inflador.material.emissiveIntensity = inf > 0 && inf < 1 ? 1.2 : 0;
    gas.forEach((g, i) => { const f = (t * 3 + hash(i)) % 1; g.position.set(-0.1 - f * 0.9 * inf, (hash(i + 1) - 0.5) * 1.4 * inf, (hash(i + 2) - 0.5) * 1.4 * inf); g.material.opacity = c === 'inflador' && inf > 0 ? 0.9 * (1 - f) : 0; });
    const tam = Math.max(0.01, inf * (1 - 0.55 * des));
    bolsa.scale.set(0.75 * tam, 0.95 * tam, 1.05 * tam); bolsa.position.x = -0.35 - 0.3 * tam;
    tapa.position.x = -0.06 * Math.min(1, inf * 4);
    // conductor se va hacia adelante con el choque
    const ade = sale * (sinC ? 1.2 : 0.55);
    torso.rotation.z = -0.35 * ade; torso.position.x = 0.25 * ade; cabeza.position.set(0.1 + 0.75 * ade, 2.6 - 0.15 * ade, 0);
    cint.visible = !sinC;
    void pared; void piso;
  }
  return { poses, etiquetas, actualizar };
}
