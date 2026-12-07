// Escena 3D: el motor de cuatro tiempos (cuatro cilindros en línea, en corte)
export function construir(H) {
  const { THREE, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H;
  const tr = (c, o) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const basic = (c, o = 0) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const sb = m => { m.userData.sinBorde = true; return m; };
  const acero = mat('#c4cbd4', { metalness: 0.85, roughness: 0.25 });
  const PI = Math.PI;

  const X = grupo(0, 0, 0);
  const XS = [-2.4, -0.8, 0.8, 2.4], RET = [0, 3 * PI, PI, 2 * PI];   // orden de encendido 1-3-4-2
  const YC = 1.7, R = 0.5, L = 1.6, RB = 0.6, YT = 4.3;
  // bloque, cárter y culata (translúcidos)
  sb(caja(6.9, 1.9, 1.7, tr('#8f9aa8', 0.16), 0, 3.35, 0, X));
  sb(caja(6.9, 1.7, 2.0, tr('#8f9aa8', 0.12), 0, 1.55, 0, X));
  caja(6.9, 0.25, 2.0, mat('#3a4048', { metalness: 0.5 }), 0, 0.55, 0, X);
  sb(caja(6.9, 0.8, 1.7, tr('#aeb8c4', 0.22), 0, YT + 0.4, 0, X));
  // cigüeñal
  const eje = cil(0.16, 0.16, 7.6, acero, 0.3, YC, 0, X); eje.rotation.z = PI / 2;
  const volante = grupo(4.0, YC, 0, X);
  const vd = cil(1.05, 1.05, 0.25, mat('#5c6672', { metalness: 0.7, roughness: 0.35 }), 0, 0, 0, volante, 48); vd.rotation.z = PI / 2;
  caja(0.27, 0.5, 0.2, mat('#f2c94c'), 0, 0.75, 0, volante);
  const C = XS.map((x, k) => {
    const pared = new THREE.Mesh(new THREE.CylinderGeometry(RB, RB, 1.75, 40, 1, true), tr('#dfe6ee', 0.2)); pared.position.set(x, YT - 0.875, 0); sb(pared); X.add(pared);
    const man = grupo(x, YC, 0, X);
    caja(0.12, R + 0.45, 0.4, acero, -0.22, R / 2, 0, man); caja(0.12, R + 0.45, 0.4, acero, 0.22, R / 2, 0, man);
    const mu = cil(0.11, 0.11, 0.5, acero, 0, R, 0, man); mu.rotation.z = PI / 2;
    cil(0.3, 0.3, 0.1, mat('#5c6672', { metalness: 0.7 }), -0.22, -0.3, 0, man).rotation.z = PI / 2;
    const biela = caja(0.2, L, 0.16, mat('#9aa3ad', { metalness: 0.7, roughness: 0.35 }), 0, 0, 0, X);
    const piston = cil(RB - 0.03, RB - 0.03, 0.5, mat('#d9dee4', { metalness: 0.6, roughness: 0.3 }), x, 0, 0, X);
    const gas = sb(cil(RB - 0.05, RB - 0.05, 1, tr('#4aa8ff', 0.4), x, 0, 0, X));
    const vAd = grupo(x - 0.27, YT, 0, X); cil(0.2, 0.2, 0.05, mat('#4aa8ff', { metalness: 0.6 }), 0, 0.025, 0, vAd); cil(0.04, 0.04, 0.8, acero, 0, 0.45, 0, vAd);
    const vEs = grupo(x + 0.27, YT, 0, X); cil(0.2, 0.2, 0.05, mat('#ff8a3c', { metalness: 0.6 }), 0, 0.025, 0, vEs); cil(0.04, 0.04, 0.8, acero, 0, 0.45, 0, vEs);
    cil(0.07, 0.07, 0.9, mat('#f4f6f8'), x, YT + 0.5, -0.32, X);
    const chispa = sb(esfera(0.16, basic('#fff7b0', 0), x, YT - 0.08, -0.25, X));
    return { x, man, biela, piston, gas, vAd, vEs, chispa, k };
  });
  // múltiples de admisión (atrás, azul) y escape (delante-abajo, naranja)
  const colAd = cil(0.2, 0.2, 6.6, mat('#2f7fd6', { metalness: 0.4 }), 0, YT + 1.25, -0.6, X); colAd.rotation.z = PI / 2;
  const colEs = cil(0.2, 0.2, 6.6, mat('#b5622a', { metalness: 0.5 }), 0, YT + 1.25, 0.6, X); colEs.rotation.z = PI / 2;
  XS.forEach(x => { cil(0.1, 0.1, 0.75, mat('#2f7fd6'), x - 0.27, YT + 0.95, -0.3, X).rotation.x = -0.75; cil(0.1, 0.1, 0.75, mat('#b5622a'), x + 0.27, YT + 0.95, 0.3, X).rotation.x = 0.75; });
  // partículas del cilindro 1
  const pAd = []; for (let i = 0; i < 14; i++) pAd.push(sb(esfera(0.07, basic('#7cc4ff', 0), 0, 0, 0, X)));
  const pEs = []; for (let i = 0; i < 14; i++) pEs.push(sb(esfera(0.08, basic('#b9bec6', 0), 0, 0, 0, X)));
  const luz = new THREE.PointLight('#ffb040', 0, 6); X.add(luz);

  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o);
  const G = { alto: 0.5 };
  const x1 = XS[0];
  const etiquetas = {
    plano: [e('Cilindro', -3.6, 3.6, 1.2, G), e('Pistón', -1.4, 2.9, 1.4, G), e('Biela', 0.2, 2.3, 1.4, G), e('Cigüeñal', 1.6, 0.9, 1.4, G), e('Válvulas', 0.9, 5.4, 1.2, G), e('Bujía', -2.4, 6.3, -0.4, G), e('Volante', 4.4, 3.2, 0.6, G)],
    admision: [e('1. Admisión', x1 + 0.2, 6.3, 0), e('Entra aire con gasolina', x1 + 0.3, 2.2, 1.6)],
    compresion: [e('2. Compresión', x1 + 0.2, 6.3, 0), e('El pistón aprieta la mezcla', x1 + 0.3, 2.2, 1.6)],
    explosion: [e('3. Explosión', x1 + 0.2, 6.3, 0), e('La chispa la enciende', x1 + 0.3, 2.2, 1.6)],
    escape: [e('4. Escape', x1 + 0.2, 6.3, 0), e('Salen los gases quemados', x1 + 0.3, 2.2, 1.6)],
    ciguenal: [e('Sube y baja… se vuelve giro', 0, 6.4, 0)],
    turnos: [e('Explotan por turnos: 1 - 3 - 4 - 2', 0, 6.4, 0)],
    dato: [e('25 explosiones por segundo en cada cilindro', 0, 6.4, 0)],
    resumen: [e('Admisión', -2.4, 6.3, 0), e('Compresión', -0.6, 6.9, 0), e('Explosión', 1.0, 6.3, 0), e('Escape', 2.6, 6.9, 0)],
  };
  const cerca = { pos: [x1 + 2.8, 4.7, 7.8], obj: [x1 + 0.5, 3.8, 0] };
  const poses = {
    inicio: { pos: [5, 5.5, 9], obj: [0, 3.0, 0] },
    intro: { pos: [-3, 4.6, 10.5], obj: [0.4, 3.1, 0] },
    plano: { pos: [8, 9, 16], obj: [0.4, 3.2, 0], fov: 26 },
    admision: cerca, compresion: cerca, explosion: cerca, escape: cerca,
    ciguenal: { pos: [5.5, 2.6, 8.5], obj: [0.6, 2.6, 0] },
    turnos: { pos: [0.3, 4.4, 10.5], obj: [0.3, 3.4, 0] },
    dato: { pos: [-4.5, 5.2, 9], obj: [0.3, 3.3, 0] },
    resumen: { pos: [0.3, 4.6, 11], obj: [0.3, 3.6, 0] },
    cierre: { pos: [0.3, 7.5, 12.5], obj: [0.3, 5.0, 0] },
  };

  const FASE = { admision: 0, compresion: PI, explosion: 2 * PI, escape: 3 * PI };
  function actualizar(t, s) {
    const c = s.cue, dt = t - s.ini;
    let fi;
    if (c in FASE) { const du = Math.min(6, Math.max(1.5, (s.fin - s.ini) || 5)); const u = suave(0.08 * du, 0.85 * du, dt); fi = FASE[c] + u * PI * 0.999; }
    else if (c === 'dato') fi = t * 14;
    else if (c === 'turnos' || c === 'resumen') fi = t * 2.2;
    else fi = t * 3.2;
    volante.rotation.x = fi;
    C.forEach(o => {
      const f = fi - RET[o.k], cic = ((f % (4 * PI)) + 4 * PI) % (4 * PI), tiempo = Math.floor(cic / PI), fr = cic / PI - tiempo;
      o.man.rotation.x = f;
      const py = YC + R * Math.cos(f), pz = R * Math.sin(f);
      const yb = YC + R * Math.cos(f) + Math.sqrt(L * L - R * R * Math.sin(f) * Math.sin(f));
      o.biela.position.set(o.x, (py + yb) / 2, pz / 2); o.biela.rotation.x = Math.atan2(-pz, yb - py);
      o.piston.position.y = yb + 0.15;
      const tapa = yb + 0.4, alto = Math.max(0.02, YT - tapa);
      o.gas.scale.y = alto; o.gas.position.y = tapa + alto / 2;
      const col = o.gas.material;
      if (tiempo === 0) { col.color.set('#4aa8ff'); col.opacity = 0.15 + 0.25 * fr; }
      if (tiempo === 1) { col.color.set('#4aa8ff'); col.opacity = 0.4 + 0.4 * fr; }
      if (tiempo === 2) { col.color.set(fr < 0.5 ? '#ffb020' : '#ff6a1a'); col.opacity = 0.9 - 0.4 * fr; }
      if (tiempo === 3) { col.color.set('#9aa0a8'); col.opacity = 0.5 - 0.3 * fr; }
      o.vAd.position.y = YT - (tiempo === 0 ? 0.2 * Math.sin(PI * fr) : 0);
      o.vEs.position.y = YT - (tiempo === 3 ? 0.2 * Math.sin(PI * fr) : 0);
      o.chispa.material.opacity = tiempo === 2 && fr < 0.22 ? 1 : 0;
      o.chispa.scale.setScalar(tiempo === 2 ? 1 + fr * 8 : 1);
      if (o.k === 0) {
        luz.position.set(o.x, YT - 0.3, 0.3); luz.intensity = tiempo === 2 ? (1 - fr) * 14 : 0;
        pAd.forEach((p, i) => { const g = (t * 0.9 + i / 14) % 1; p.position.set(o.x - 0.27 + (hash(i) - 0.5) * 0.25 * g, YT + 1.0 - g * (1.0 + (YT - tapa) * 0.8), -0.5 * (1 - g) + (hash(i + 4) - 0.5) * 0.5 * g); p.material.opacity = tiempo === 0 ? Math.sin(PI * fr) * 0.9 : 0; });
        pEs.forEach((p, i) => { const g = (t * 0.9 + i / 14) % 1; p.position.set(o.x + 0.27 + (hash(i) - 0.5) * 0.2, YT - 0.2 + g * 1.4, 0.6 * g); p.material.opacity = tiempo === 3 ? Math.sin(PI * fr) * 0.8 : 0; });
      }
    });
  }
  return { poses, etiquetas, actualizar };
}
