// Escena 3D: el control remoto (botón de membrana, chip con códigos, LED infrarrojo, receptor del televisor)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, mat } = H;
  const PI = Math.PI;
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const sb = m => { m.userData.sinBorde = true; return m; };

  // control: apunta hacia +X
  const RC = grupo(-3.2, 1.2, 0);
  const tapa = sb(caja(4.0, 0.12, 1.3, new THREE.MeshStandardMaterial({ color: '#30353d', transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.26, 0, RC));
  caja(4.0, 0.2, 1.3, mat('#262a31', { roughness: 0.6 }), 0, -0.12, 0, RC);
  const placa = caja(3.7, 0.04, 1.1, mat('#1f7a46', { roughness: 0.5 }), 0, 0.02, 0, RC);
  const chip = caja(0.6, 0.12, 0.5, mat('#111317', { roughness: 0.4 }), 0.4, 0.1, 0, RC);
  for (let i = 0; i < 5; i++) { caja(0.05, 0.04, 0.12, mat('#c9ced6', { metalness: 0.9 }), 0.16 + i * 0.12, 0.06, 0.3, RC); caja(0.05, 0.04, 0.12, mat('#c9ced6', { metalness: 0.9 }), 0.16 + i * 0.12, 0.06, -0.3, RC); }
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 20), mat('#c7a14a', { metalness: 0.6 })); pila.rotation.z = PI / 2; pila.position.set(-1.3, 0.12, 0.25); RC.add(pila);
  const pila2 = pila.clone(); pila2.position.z = -0.25; RC.add(pila2);
  // botones de goma con su pastilla conductora
  const botones = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 20), mat(i === 1 && j === 0 ? '#e0453a' : '#8a929c', { roughness: 0.8 }));
    b.position.set(-0.4 + i * 0.5, 0.39, -0.25 + j * 0.5); RC.add(b); botones.push(b);
  }
  const BT = botones[2];
  const pasti = caja(0.18, 0.03, 0.18, mat('#111'), BT.position.x, 0.2, BT.position.z, RC);
  const chispa = sb(esfera(0.12, basic('#7fe3ff', 0), BT.position.x, 0.06, BT.position.z, RC));
  // LED infrarrojo en la punta
  const led = esfera(0.14, new THREE.MeshStandardMaterial({ color: '#6b5a7a', emissive: new THREE.Color('#ff2f6d'), emissiveIntensity: 0, transparent: true, opacity: 0.9 }), 2.05, 0.1, 0, RC);
  const LEDW = new THREE.Vector3(-3.2 + 2.05, 1.3, 0);

  // televisor
  const TV = grupo(3.6, 1.9, -0.6); TV.rotation.y = 0.8;
  caja(0.2, 2.2, 3.4, mat('#15171b', { metalness: 0.3 }), 0, 0, 0, TV);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.9), new THREE.MeshBasicMaterial({ color: '#2b6fd6' })); pant.rotation.y = -PI / 2; pant.position.x = -0.11; TV.add(pant);
  const canal = sb(esfera(0.3, basic('#ffffff', 0.9), -0.13, 0.4, 0.7, TV));
  const recep = esfera(0.08, mat('#552233', { emissive: new THREE.Color('#ff2f6d'), emissiveIntensity: 0 }), -0.12, -1.0, 1.4, TV);
  caja(0.4, 0.6, 0.6, mat('#15171b'), 0, -1.4, 0, TV);
  const RECW = new THREE.Vector3(); TV.updateMatrixWorld(true); recep.getWorldPosition(RECW);

  // pulsos infrarrojos del LED al receptor
  const COD = [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1];
  const pul = []; for (let i = 0; i < 40; i++) pul.push(sb(esfera(0.07, basic('#ff2f6d', 0), 0, 0, 0)));
  // barras del código (unos y ceros)
  const barras = []; for (let i = 0; i < COD.length; i++) barras.push(sb(caja(0.16, COD[i] ? 0.5 : 0.12, 0.05, basic(COD[i] ? '#ff2f6d' : '#9aa3ad', 0), -1.4 + i * 0.26, 2.45 + (COD[i] ? 0.25 : 0.06), 0.8)));

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const etiquetas = {
    plano: [e('Botones', -3.4, 2.35, 0, G), e('Chip', -2.6, 0.3, 1.2, G), e('LED infrarrojo', -0.7, 2.1, 0.3, G), e('Pilas', -3.8, 0.3, 1.0, G), e('Receptor', 2.4, 0.25, 0.9, G)],
    boton: [e('El botón cierra un circuito', -2.4, 2.3, 0.4)],
    chip: [e('Cada botón tiene su propio código', -2.6, 2.3, 0.4)],
    infrarrojo: [e('Luz infrarroja: tus ojos no la ven', 0.2, 2.6, 0.6)],
    codigo: [e('Destellos rápidos = unos y ceros', 0.2, 3.25, 0.8)],
    tele: [e('El receptor lee el código y cambia de canal', 2.0, 3.3, 0.6)],
    resumen: [e('1. Botón', -3.4, 2.4, 0.4), e('2. Código en destellos', 0.2, 2.7, 0.6), e('3. El televisor obedece', 3.0, 3.4, 0.4)],
  };
  const poses = {
    inicio: { pos: [1, 4, 9], obj: [0, 1.5, 0] },
    intro: { pos: [-1.0, 3.0, 6.5], obj: [-1.2, 1.4, 0] },
    plano: { pos: [-0.6, 3.2, 10.5], obj: [-0.6, 1.4, 0], fov: 36 },
    boton: { pos: [-2.6, 2.8, 3.6], obj: [-2.4, 1.3, 0] },
    chip: { pos: [-2.6, 3.0, 3.8], obj: [-2.6, 1.3, 0] },
    infrarrojo: { pos: [0.0, 2.2, 5.6], obj: [0.2, 1.6, 0] },
    codigo: { pos: [0.0, 2.4, 6.4], obj: [0.0, 2.1, 0] },
    tele: { pos: [1.2, 2.6, 6.6], obj: [2.4, 1.8, 0] },
    resumen: { pos: [0, 3.0, 11.5], obj: [0, 1.7, 0] },
    cierre: { pos: [0, 5.0, 12.5], obj: [0, 3.0, 0] },
  };
  const colores = ['#2b6fd6', '#d64a2b', '#2bd67a', '#b52bd6'];

  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    const envia = !['plano', 'chip', 'boton'].includes(c);
    const pres = (c === 'boton' || c === 'chip') ? (Math.sin(t * 3) > 0 ? 1 : 0) : (envia ? (Math.sin(t * 1.2) > -0.2 ? 1 : 0) : 0);
    BT.position.y = 0.39 - 0.12 * pres; pasti.position.y = 0.2 - 0.12 * pres;
    chispa.material.opacity = pres && (c === 'boton' || c === 'chip') ? 0.8 : 0;
    // ráfaga de pulsos según el código
    let on = 0;
    const L = LEDW.distanceTo(RECW);
    pul.forEach((p, i) => {
      const d = ((t * 3.0 - i * 0.18) % 7.2 + 7.2) % 7.2;
      const bit = COD[i % COD.length];
      const u = d / L;
      p.position.copy(LEDW).lerp(RECW, Math.min(u, 1));
      const vis = envia && pres && bit && u < 1;
      p.material.opacity = vis ? 0.95 : 0;
      if (vis && u < 0.08) on = 1;
    });
    led.material.emissiveIntensity = envia && pres ? (on ? 2.0 : 0.6) : 0;
    recep.material.emissiveIntensity = envia && pres ? 1.2 : 0;
    barras.forEach((b, i) => b.material.opacity = c === 'codigo' ? (i <= Math.floor(dt * 4) ? 0.95 : 0) : 0);
    const k = Math.floor((c === 'tele' || c === 'resumen' || c === 'cierre' ? t / 1.6 : 0)) % colores.length;
    pant.material.color.set(colores[k]);
    canal.material.opacity = 0;
    tapa.material.opacity = ['plano', 'boton', 'chip'].includes(c) ? 0.2 : 0.75;
    chip.material.emissive = new THREE.Color('#2bd67a'); chip.material.emissiveIntensity = c === 'chip' && pres ? 0.5 : 0;
    void placa; void cil;
  }
  return { poses, etiquetas, actualizar };
}
