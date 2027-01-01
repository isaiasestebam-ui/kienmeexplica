// Escena 3D: el calentador solar (azotea, manguera negra, placa plana, tubo al vacío, termosifón, tanque aislado, noche, nubes, apoyo)
export function construir(H) {
  const { THREE, scene, caja, cil, esfera, grupo, etiqueta, hash, suave, mat } = H, PI = Math.PI;
  const q = new URLSearchParams(location.search), V = +q.get('h') > +q.get('w');
  const sb = o => { o.traverse(m => { m.userData.sinBorde = true; }); return o; };
  const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
  const vidrio = (o = .22) => new THREE.MeshPhongMaterial({ color: '#bfe9ff', transparent: true, opacity: o, shininess: 140, specular: '#ffffff', depthWrite: false, side: THREE.DoubleSide });
  const acero = mat('#c3cad2', { metalness: .8, roughness: .28 }), blanco = mat('#eef2f5', { roughness: .35 }), fierro = mat('#8a929b', { metalness: .6, roughness: .45 }), espumaM = mat('#f0c95a', { roughness: .95 });
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ----- barrio alrededor y azotea -----
  const CIUDAD = grupo(); { const col = ['#c9785a', '#d9b26a', '#7fa0a8', '#b9694f', '#cfc6b4', '#8fae8b', '#c58f9c', '#dccdb0'];
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(150, 48), mat('#a39a86', { roughness: 1 })); suelo.rotation.x = -PI / 2; suelo.position.y = -7; CIUDAD.add(suelo);
    let n = 0; for (let i = -4; i <= 4; i++) for (let j = -6; j <= 1; j++) { if (i === 0 && j > -1) continue; n++; const h = 3.2 + hash(n) * 3.4, w = 8.2 + hash(n + 3) * 1.6, d = 7 + hash(n + 5) * 1.5, x = i * 13 + (hash(n + 7) - .5) * 2, z = j * 11 - 1, c = mat(col[Math.floor(hash(n + 9) * 8)], { roughness: .9 });
      caja(w, h, d, c, x, -7 + h / 2, z, CIUDAD); caja(w + .2, .25, d + .2, mat('#b7ada0'), x, -7 + h, z, CIUDAD);
      for (let k = 0; k < 3; k++) caja(1.1, 1.1, .08, mat('#33475a', { roughness: .3 }), x + (k - 1) * 2.4, -7 + h - 1.5, z + d / 2 + .03, CIUDAD);
      if (hash(n + 11) > .5) { cil(.8, .9, 1.5, mat(hash(n) > .5 ? '#2f6ea5' : '#3a3f46'), x + 2, -7 + h + .9, z - 1, CIUDAD, 20); } }
    for (let i = 0; i < 13; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 12, 0, PI * 2, 0, PI / 2), mat(['#a88f6c', '#9a8463', '#b39a78'][i % 3], { roughness: 1 })), a = (i / 13 - .5) * 3.6; c.scale.set(24 + hash(i) * 12, 9 + hash(i + 4) * 8, 14); c.position.set(Math.sin(a) * 96, -7, -Math.cos(a) * 96); CIUDAD.add(c); }
    const vol = new THREE.Mesh(new THREE.CylinderGeometry(5, 52, 44, 40, 1), mat('#8c7f86', { roughness: 1 })); vol.position.set(-28, 12, -128); CIUDAD.add(vol); const nieve = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 17, 11, 40, 1), mat('#f4f7fb', { roughness: 1 })); nieve.position.set(-28, 28.9, -128); CIUDAD.add(nieve);
    sb(CIUDAD); }
  const AZ = grupo(); { const t = H.textura(256, 256, k => { k.fillStyle = '#b8b2a7'; k.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { k.fillStyle = `rgba(${hash(i) > .5 ? '255,255,255' : '60,50,40'},.06)`; k.fillRect(hash(i + 1) * 256, hash(i + 2) * 256, 7, 7); } k.strokeStyle = '#8d877c'; k.lineWidth = 3; k.strokeRect(0, 0, 256, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4);
    t.repeat.set(5, 8); const losa = caja(15, .5, 24, mat('#ffffff', { map: t, roughness: .95, metalness: 0 }), 0, -.25, 6.5, AZ); caja(15, 6.6, 24, mat('#d98b62', { roughness: .9 }), 0, -3.8, 6.5, AZ); void losa;
    const mu = mat('#cf7f58', { roughness: .9 }); caja(15, .8, .3, mu, 0, .4, -5.4, AZ); caja(.3, .8, 24, mu, -7.4, .4, 6.5, AZ); caja(.3, .8, 24, mu, 7.4, .4, 6.5, AZ);
    for (const [x, z] of [[-6.9, -4.9], [6.9, -4.9]]) { caja(.45, .9, .45, mat('#a9a59c'), x, .45, z, AZ); for (let i = 0; i < 4; i++) cil(.025, .025, 1.3, mat('#8a5a3c'), x + (i % 2 ? .13 : -.13), 1.5, z + (i > 1 ? .13 : -.13), AZ, 6); }
    sb(AZ); }
  // tinaco negro del techo
  const TIN = grupo(5.4, 0, -3.6); cil(1, 1.1, 1.9, mat('#2b3037', { roughness: .5 }), 0, 1.5, 0, TIN); cil(.45, .9, .35, mat('#2b3037'), 0, 2.6, 0, TIN); caja(2.4, .5, 2.4, mat('#a9a59c'), 0, .25, 0, TIN); sb(TIN);

  // sol, rayos, nubes, estrellas
  const SOL = grupo(7.5, 12.5, -16); const disco = esfera(1.7, basic('#ffe27a'), 0, 0, 0, SOL); [2.3, 3.1, 4.2].forEach((r, i) => esfera(r, basic('#ffd24a', [.22, .12, .06][i]), 0, 0, 0, SOL)); sb(SOL); void disco;
  const domo = sb(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), new THREE.MeshBasicMaterial({ color: '#0b1638', transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false }))); domo.renderOrder = -5; scene.add(domo);
  const NOCHE = grupo(); for (let i = 0; i < 130; i++) { const a = (hash(i) - .5) * 3.4, b = .12 + hash(i + 40) * 1.2; esfera(.07 + hash(i + 9) * .09, basic('#ffffff', .9), Math.sin(a) * Math.cos(b) * 50, Math.sin(b) * 50, -Math.cos(a) * Math.cos(b) * 50, NOCHE); } const luna = grupo(-6, 12.5, -18, NOCHE); esfera(1.5, basic('#f6f1d8'), 0, 0, 0, luna); esfera(2.3, basic('#c9d8ff', .14), 0, 0, 0, luna); sb(NOCHE);
  const NUB = grupo(); for (let i = 0; i < 5; i++) { const g = grupo((i - 2) * 4.6, 7.4 + hash(i) * 1.3, -6 - hash(i + 2) * 3, NUB); for (let j = 0; j < 6; j++) { const e = esfera(1.1 + hash(i * 6 + j) * .7, mat('#e6eaee', { roughness: 1, emissive: '#6f7a86', emissiveIntensity: .75 }), (j - 2.5) * 1.05, hash(j + i) * .6, hash(j * 3 + i), g); e.scale.y = .72; } } sb(NUB);

  // ----- calentador completo -----
  const EQ = grupo(), L = 5.6, NT = 12, TQ = v3(0, 3.35, -1.5), PIE = v3(0, .42, 1.85), dir = PIE.clone().sub(TQ).normalize(), lt = PIE.distanceTo(TQ) - .55;
  const tambor = cil(.82, .82, L, blanco, TQ.x, TQ.y, TQ.z, EQ, 48); tambor.rotation.z = PI / 2; for (const s of [-1, 1]) { const c = cil(.84, .84, .16, acero, s * (L / 2 + .02), TQ.y, TQ.z, EQ, 48); c.rotation.z = PI / 2; }
  for (const s of [-.9, .9]) { const a = cil(.835, .835, .07, mat('#e8a53c'), s * 2, TQ.y, TQ.z, EQ, 48); a.rotation.z = PI / 2; }
  const tubosM = new THREE.MeshPhongMaterial({ color: '#1b2450', shininess: 120, specular: '#9fc4ff', emissive: '#ff6a1f', emissiveIntensity: 0 }), quat = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), dir), vidT = vidrio(.28);
  for (let i = 0; i < NT; i++) { const x = (i - (NT - 1) / 2) * .44, c = TQ.clone().addScaledVector(dir, .55 + lt / 2); const a = cil(.115, .115, lt, tubosM, x, c.y, c.z, EQ, 18), b = cil(.165, .165, lt, vidT, x, c.y, c.z, EQ, 18); a.quaternion.copy(quat); b.quaternion.copy(quat); sb(b); const t = cil(.18, .18, .16, mat('#2b3037'), x, PIE.y + .02, PIE.z - .02, EQ, 16); t.quaternion.copy(quat); }
  caja(L + .2, .14, .4, fierro, 0, PIE.y - .16, PIE.z + .04, EQ); const viga = (x, a, b, g = .05) => { const m = cil(g, g, a.distanceTo(b), fierro, x, (a.y + b.y) / 2, (a.z + b.z) / 2, EQ, 10); m.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(0, b.y - a.y, b.z - a.z).normalize()); return m; };
  for (const x of [-2.5, 2.5]) { viga(x, v3(0, 0, 1.9), v3(0, .4, 1.85)); viga(x, v3(0, 0, -1.5), v3(0, 2.6, -1.5), .065); viga(x, v3(0, .1, 1.8), v3(0, 2.5, -1.2)); viga(x, v3(0, .9, -1.5), v3(0, .9, 1)); } viga(0, v3(0, 0, -1.5), v3(0, .01, -1.5));
  const tubo = (pts, r, m, p) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .1), 60, r, 10), m); p.add(o); return o; };
  tubo([v3(-L / 2 - .1, 3.0, -1.5), v3(-3.5, 3.0, -1.5), v3(-3.55, 2.6, -1.5), v3(-3.55, .1, -1.6)], .075, mat('#d6503c'), EQ); tubo([v3(L / 2 + .1, 2.9, -1.5), v3(3.5, 2.9, -1.5), v3(3.55, 2.6, -1.6), v3(3.55, .5, -2.4), v3(4.6, .5, -3.4)], .075, mat('#2d6cdf'), EQ);
  // rayos de sol que caen sobre los tubos
  const RAY = []; for (let i = 0; i < 16; i++) { const g = grupo(); const c = sb(cil(.03, .03, .95, basic('#ffd84a', 0), 0, 0, 0, g, 6)), p = sb(esfera(.085, basic('#fff0a8', 0), 0, -.5, 0, g)); RAY.push({ g, c, p }); }
  const dSol = v3(-.34, -.78, .52).normalize(), qSol = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), dSol);
  // flechas de peso sobre el techo
  const PESO = [-2.5, 0, 2.5].map(x => { const g = grupo(x, 5.4, -1.5); const m = mat('#ff4d3d', { emissive: '#ff2a1a', emissiveIntensity: .5 }); cil(.09, .09, .8, m, 0, .4, 0, g, 12); const k = cil(.26, 0, .45, m, 0, -.2, 0, g, 20); void k; return sb(g); });

  // ----- intento 1: manguera negra -----
  const MAN = grupo(); const ptsM = []; for (let i = 0; i <= 260; i++) { const u = i / 260, a = u * PI * 2 * 5.5, r = .55 + u * 2.1; ptsM.push(v3(Math.cos(a) * r, .17 + .03 * Math.sin(a * 3), Math.sin(a) * r + .3)); } ptsM.push(v3(3.3, .17, 1.6), v3(4.2, .17, 2.6), v3(5.0, .2, 3.4));
  const mangM = mat('#15171b', { roughness: .35, emissive: '#ff4a12', emissiveIntensity: 0 }), mang = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsM), 520, .15, 10), mangM); MAN.add(mang); const pico = cil(.2, .17, .45, mat('#d9a23a', { metalness: .7 }), 5.1, .22, 3.5, MAN, 16); pico.rotation.z = PI / 2; pico.rotation.y = -.7;
  const GOT = []; for (let i = 0; i < 14; i++) GOT.push(sb(esfera(.07, mat('#ff9a6a', { emissive: '#ff6a3a', emissiveIntensity: .4 }), 0, 0, 0, MAN)));
  const VIE = []; for (let i = 0; i < 9; i++) { const m = basic('#eaf6ff', 0), c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => v3(k * .75, Math.sin(k * 1.5) * .16, 0))); const o = sb(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .035, 6), m)); scene.add(o); VIE.push(o); }

  // ----- intento 2: placa plana -----
  const PL = grupo(0, 1.55, .2); PL.rotation.x = .62; const mCaja = mat('#7c868f', { metalness: .5, roughness: .4 }); caja(5, .14, 3.6, mCaja, 0, -.22, 0, PL); for (const s of [-1, 1]) { caja(.14, .5, 3.6, mCaja, s * 2.5, 0, 0, PL); caja(5.1, .5, .14, mCaja, 0, 0, s * 1.8, PL); }
  const planM = mat('#141a2c', { roughness: .5, emissive: '#ff5a1c', emissiveIntensity: 0 }); caja(4.8, .06, 3.4, planM, 0, -.08, 0, PL); const cobre = mat('#d08246', { metalness: .75, roughness: .3 });
  for (let i = 0; i < 7; i++) { const c = cil(.075, .075, 3.1, cobre, -2 + i * .667, .01, 0, PL, 14); c.rotation.x = PI / 2; } for (const s of [-1, 1]) { const c = cil(.11, .11, 4.9, cobre, 0, .01, s * 1.55, PL, 14); c.rotation.z = PI / 2; }
  const tapa = sb(caja(4.95, .05, 3.55, vidrio(.2), 0, .27, 0, PL)); const PP = grupo(0, 0, 0); for (const x of [-2.2, 2.2]) { const a = cil(.06, .06, 2.5, fierro, x, 1.25, -1.15, PP, 10); void a; cil(.06, .06, .5, fierro, x, .25, 1.55, PP, 10); }
  const ONDA = []; for (let i = 0; i < 10; i++) { const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5].map(k => v3(Math.sin(k * 1.5) * .11, k * .17, 0))), g = new THREE.Group(), m = basic('#ff6a3a', 0); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 26, .035, 6), m)); const p = new THREE.Mesh(new THREE.ConeGeometry(.1, .2, 12), m); p.position.set(Math.sin(7.5) * .11, .95, 0); g.add(p); sb(g); scene.add(g); ONDA.push({ g, m }); }

  // ----- intento 3: tubo al vacío, ampliado y en corte -----
  const TV = grupo(0, 3.1, 0); TV.rotation.z = V ? .8 : .2; const abre = PI * 1.28, giro = PI * .36, medio = (r, l, m, x = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 56, 1, true, 0, abre), m); o.rotation.set(0, giro, PI / 2, 'ZYX'); o.rotation.set(0, 0, PI / 2); o.rotateY(giro); o.position.x = x; TV.add(o); return o; };
  const VE = vidrio(.3), capaM = mat('#1a2148', { roughness: .35, side: THREE.DoubleSide, emissive: '#ff5416', emissiveIntensity: 0 });
  const ext = sb(cil(1.35, 1.35, 7, vidrio(.2), 0, 0, 0, TV, 56)); ext.rotation.z = PI / 2; const extC = medio(1.36, 7, VE); sb(extC); for (const x of [-3.5, 3.5]) { const a = new THREE.Mesh(new THREE.TorusGeometry(1.35, .07, 10, 60), mat('#d5f1ff', { roughness: .1, emissive: '#7fc8ff', emissiveIntensity: .25 })); a.rotation.y = PI / 2; a.position.x = x; TV.add(a); const b = new THREE.Mesh(new THREE.TorusGeometry(.78, .045, 10, 60), a.material); b.rotation.y = PI / 2; b.position.x = x; TV.add(b); }
  medio(.78, 7, capaM); const aguaM = new THREE.MeshPhongMaterial({ color: '#4f86d0', transparent: true, opacity: .8, shininess: 90 }); const aguaT = cil(.7, .7, 6.96, aguaM, 0, 0, 0, TV, 40); aguaT.rotation.z = PI / 2; sb(aguaT);
  const AIRE = []; for (let i = 0; i < 46; i++) { const a = hash(i) * PI * 2, r = .9 + hash(i + 5) * .34; AIRE.push({ o: sb(esfera(.055, basic('#ffffff', 0), 0, 0, 0, TV)), x: (hash(i + 11) - .5) * 6.6, a, r }); }
  const REB = []; for (let i = 0; i < 18; i++) REB.push(sb(esfera(.075, mat('#ff8a3a', { emissive: '#ff5a1a', emissiveIntensity: .9 }), 0, 0, 0, TV)));
  const BUR = []; for (let i = 0; i < 20; i++) BUR.push(sb(esfera(.06, basic('#fff', .0), 0, 0, 0, TV)));

  // ----- corte lateral: tanque y tubo, con el agua dando la vuelta sola -----
  const SE = grupo(0, 0, 0), C0 = v3(-1.35, 4.15, 0), R1 = 1.62, R2 = 1.5, R3 = 1.2, an = -.72, U = v3(Math.cos(an), Math.sin(an), 0), N = v3(-U.y, U.x, 0), LT = 4.5, W2 = .33;
  const aro = (r0, r1, m, z = 0, h = .9) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, PI * 2); const o = new THREE.Path(); o.absarc(0, 0, r0, 0, PI * 2, true); s.holes.push(o); const g = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 56 }), m); g.position.set(C0.x, C0.y, z - h); SE.add(g); return g; };
  aro(R2, R1, blanco); aro(R3, R2, espumaM, -.01); aro(R3 - .05, R3, acero, .01); const fondoT = cil(R1, R1, .06, mat('#39424d'), C0.x, C0.y, -.95, SE, 56); fondoT.rotation.x = PI / 2;
  const FR = new THREE.Color('#2f7fe6'), TI = new THREE.Color('#f2b53c'), CA = new THREE.Color('#ff4a22'), rampa = (h, c) => h < .5 ? c.copy(FR).lerp(TI, h * 2) : c.copy(TI).lerp(CA, h * 2 - 1);
  const FAJ = []; for (let i = 0; i < 18; i++) { const a = R3 - .06, y0 = -a + i * 2 * a / 18, y1 = y0 + 2 * a / 18, s = new THREE.Shape(), f = y => Math.sqrt(Math.max(0, a * a - y * y)); s.moveTo(-f(y0), y0); for (let k = 1; k <= 5; k++) { const y = y0 + (y1 - y0) * k / 5; s.lineTo(-f(y), y); } for (let k = 5; k >= 0; k--) { const y = y0 + (y1 - y0) * k / 5; s.lineTo(f(y), y); } const m = new THREE.MeshBasicMaterial({ color: '#2f7fe6' }); const g = sb(new THREE.Mesh(new THREE.ShapeGeometry(s), m)); g.position.set(C0.x, C0.y, -.12); SE.add(g); FAJ.push(m); }
  // tubo inclinado: vidrio, vacío, capa oscura y agua
  const B0 = C0.clone().addScaledVector(U, R3 - .25), tr = (w, l, prof, m, d0, z, nn = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(l, w, prof), m); o.position.copy(B0).addScaledVector(U, d0 + l / 2).addScaledVector(N, nn); o.position.z = z; o.rotation.z = an; SE.add(o); return o; };
  const capaS = mat('#1a2148', { roughness: .4, emissive: '#ff5416', emissiveIntensity: 0 }), vM = mat('#bfe6f7', { roughness: .1, emissive: '#5fb4e6', emissiveIntensity: .18 });
  tr(1.36, LT - .1, .05, mat('#22303f'), .5, -.5); for (const s of [-1, 1]) { tr(.07, LT - .45, .5, capaS, .1, -.25, s * (W2 + .04)); tr(.07, LT - .55, .5, vM, .5, -.25, s * .68); } tr(W2 * 2 + .15, .08, .5, capaS, LT - .4, -.25); tr(1.43, .08, .5, vM, LT - .1, -.25);
  const SEG = []; for (let i = 0; i < 16; i++) for (const s of [-1, 1]) { const m = new THREE.MeshBasicMaterial({ color: '#2f7fe6' }); sb(tr(W2, (LT - .35) / 16 + .01, .02, m, i * (LT - .35) / 16 - .05, -.1, s * W2 / 2)); SEG.push({ m, i, s }); }
  const patas = grupo(0, 0, -1.2, SE); cil(.08, .08, 2.6, fierro, C0.x - .4, 1.3, 0, patas, 10); cil(.08, .08, 1.0, fierro, 2.3, .5, 0, patas, 10);
  // vuelta del agua: sube por la pared de arriba del tubo, entra al tanque, se acuesta arriba, baja y regresa por la pared de abajo
  const P = (d, n) => B0.clone().addScaledVector(U, d).addScaledVector(N, n), vuelta = new THREE.CatmullRomCurve3([P(3.9, .17), P(2, .17), P(.2, .18), v3(C0.x + .55, C0.y + .25, 0), v3(C0.x + .1, C0.y + .85, 0), v3(C0.x - .7, C0.y + .5, 0), v3(C0.x - .8, C0.y - .35, 0), v3(C0.x - .05, C0.y - .8, 0), P(.1, -.17), P(2, -.17), P(3.9, -.17)], true, 'catmullrom', .35);
  const AG = []; for (let i = 0; i < 44; i++) AG.push(sb(esfera(.07, new THREE.MeshBasicMaterial({ color: '#fff' }), 0, 0, 0, SE)));
  const FL = [[.17, 1, '#ff3b22'], [-.17, -1, '#1f5fd0']].map(([n, s, c]) => { const g = new THREE.Group(), m = mat(c, { emissive: c, emissiveIntensity: .5 }); const a = new THREE.Mesh(new THREE.ConeGeometry(.2, .42, 20), m); a.position.y = .5; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .8, 12), m); g.add(b); g.quaternion.setFromUnitVectors(v3(0, 1, 0), U.clone().multiplyScalar(-s)); g.userData.n = n; sb(g); SE.add(g); return g; });
  const resPts = [v3(-1.0, -.42, .02), v3(.35, -.42, .02), v3(.5, -.3, .02), v3(.35, -.18, .02), v3(-1.0, -.18, .02)].map(p => p.add(C0)), resM = mat('#5d4a44', { metalness: .2, roughness: .4, emissive: '#ff4d1f', emissiveIntensity: 0 }), resi = tubo(resPts, .07, resM, SE); const cajaR = caja(.4, .7, .5, mat('#2b3038'), C0.x - R1 - .12, C0.y - .3, -.2, SE); const ledR = esfera(.07, basic('#ff3b30', 0), C0.x - R1 - .12, C0.y - .1, .08, SE); sb(ledR);

  // ----- letreros y cámaras -----
  const e = (t, x, y, z, o) => etiqueta(t, x, y, z, o), tv = (x, y, z) => { TV.updateMatrixWorld(); return v3(x, y, z).applyMatrix4(TV.matrixWorld); }, et = (t, x, y, z) => { const p = tv(x, y, z); return e(t, p.x, p.y, p.z); };
  const etiquetas = {
    plano: [e('Tanque con espuma', -1.2, 4.1, -1.2), e('Tubos al vacío', 1.3, 1.9, .6), e('Agua fría', 3.55, 1.6, -2), e('Agua caliente', -3.55, 1.6, -1.6)],
    manguera: [e('Manguera negra', -1.4, .4, 1.6)],
    placa: [e('Vidrio', 1.5, 2.9, -.7), e('Tubos de cobre', -1.3, 1.5, .9)],
    vacio: [et('Vidrio de afuera', 2.0, 1.36, 0), et('Capa oscura', -1.5, .5, .62), et('Agua', .4, -.25, .7)],
    termosifon: [e('Sube caliente', .9, 3.25, 0), e('Baja fría', .6, 1.9, 0)],
    tanque: [e('Espuma aislante', C0.x - 1.1, C0.y + .85, 0), e('Agua caliente', C0.x, C0.y, .1)],
    apoyo: [e('Resistencia', C0.x - .2, C0.y - .3, .1)],
  };
  const sec = { pos: [.9, 3.2, 10.6], obj: [.35, 2.85, 0], fov: 36 };
  const poses = {
    inicio: { pos: [6.2, 4.6, 10.2], obj: [0, 2.1, 0] }, intro: V ? { pos: [5.4, 4.4, 8.6], obj: [.2, 2.3, 0] } : { pos: [6.2, 4.4, 10], obj: [0, 2.2, 0] },
    plano: { pos: [6, 4.4, 8.8], obj: [0, 2.1, 0], fov: 34 },
    manguera: { pos: [3.4, 5.2, 7.4], obj: [.6, .5, .6] }, placa: { pos: [3.6, 5.0, 7.6], obj: [0, 1.5, 0] },
    vacio: V ? { pos: [2.0, 4.9, 9.4], obj: [0, 3.1, 0] } : { pos: [2.2, 4.9, 8.6], obj: [0, 3.1, 0] }, termosifon: V ? { pos: [1.1, 3.3, 12.4], obj: [.25, 2.9, 0], fov: 36 } : sec, tanque: V ? { pos: [-.6, 4.4, 7.4], obj: [-.9, 3.9, 0], fov: 36 } : { pos: [-.2, 4.5, 7.6], obj: [-.5, 3.9, 0], fov: 36 },
    apoyo: V ? { pos: [-.8, 4.4, 6.6], obj: [-1.1, 3.9, 0], fov: 36 } : { pos: [-.3, 4.3, 7], obj: [-.7, 3.9, 0], fov: 36 },
    nube: { pos: [5.4, 2.6, 10.6], obj: [0, 3.0, -.4] }, noche: { pos: [4.8, 2.9, 9.2], obj: [0, 3.1, -.4] }, noche_fin: { pos: [-5.0, 2.9, 10.2], obj: [0, 3.1, -.4] }, techo: { pos: [-6.4, 4.0, 9.6], obj: [0, 2.4, -.2] },
    resumen: V ? { pos: [-4.8, 4.0, 9], obj: [0, 2.4, 0] } : { pos: [-5.4, 4.2, 10.4], obj: [0, 2.3, 0] }, cierre: { pos: [5, 5.2, 13], obj: [0, 3.0, 0] },
  };
  let luces = null; const c1 = new THREE.Color();
  function dibujar(t, s) {
    const c = s.cue.replace('_fin', ''), d = t - s.ini, es = (...a) => a.includes(c), pc = Math.min(1, d / Math.max(.1, s.fin - s.ini));
    const secc = es('termosifon', 'tanque', 'apoyo'), equipo = !secc && !es('manguera', 'placa', 'vacio'), pl = s.enPlano > .01;
    EQ.visible = equipo; MAN.visible = es('manguera'); PL.visible = PP.visible = es('placa'); TV.visible = es('vacio'); SE.visible = secc; CIUDAD.visible = AZ.visible = !pl; TIN.visible = equipo && !pl;
    // día, noche y nubes
    const noche = es('noche', 'tanque') ? 1 : 0, nub = es('nube', 'apoyo') ? 1 : 0; domo.visible = noche > 0 || nub > 0; domo.material.opacity = noche ? .97 : .55; domo.material.color.set(noche ? '#0a1433' : '#8d99a6'); NOCHE.visible = noche > 0; SOL.visible = !noche && !pl; SOL.children.forEach((o, i) => { o.material.opacity = [1, .22, .12, .06][i] * (nub ? .35 : 1) * (1 + .06 * Math.sin(t * 2 + i)); }); NUB.visible = nub > 0; NUB.position.x = -5 * (1 - suave(0, 2.2, d)) + d * .12;
    if (!luces) { luces = scene.children.filter(o => o.isHemisphereLight || o.isDirectionalLight).map(o => [o, o.intensity, o.color.clone()]); } luces.forEach(([o, i, k]) => { o.intensity = i * (noche ? (o.isHemisphereLight ? .5 : .32) : nub ? .68 : 1); o.color.copy(k); if (noche) o.color.lerp(c1.set('#8fb0ff'), .7); });
    // rayos de sol
    const nR = es('vacio', 'manguera', 'placa') || (equipo && !noche && !pl) || es('termosifon'); RAY.forEach(({ g, c: cc, p }, i) => { const u = (t * .55 + hash(i)) % 1; let fin, dr = dSol, qq = qSol;
      if (es('vacio')) { const x = -3 + hash(i + 3) * 6; fin = tv(x, .8, .15); } else if (es('manguera')) { const a = hash(i + 3) * 6.28, r = .7 + hash(i + 8) * 1.9; fin = v3(Math.cos(a) * r, .3, Math.sin(a) * r + .3); } else if (es('placa')) { fin = v3((hash(i + 3) - .5) * 4.4, 1.55 + .1, (hash(i + 7) - .5) * 2.6); fin.y -= (fin.z - .2) * .7; }
      else if (es('termosifon')) { fin = B0.clone().addScaledVector(U, .8 + hash(i + 3) * 3.2).addScaledVector(N, .42); } else { fin = TQ.clone().addScaledVector(dir, .9 + hash(i + 3) * 3.2); fin.x = (hash(i + 7) - .5) * 4.8; fin.y += .15; }
      const pos = fin.clone().addScaledVector(dr, -(1 - u) * 3.6 - .5); g.position.copy(pos); g.quaternion.copy(qq); const a = (nR ? 1 : 0) * Math.min(1, u * 5) * Math.min(1, (1 - u) * 12) * (nub ? .28 : 1); g.visible = a > .01 && (!nub || i % 3 === 0); cc.material.opacity = a * .75; p.material.opacity = a; });
    tubosM.emissiveIntensity = noche || nub ? 0 : .035 + .02 * Math.sin(t * 3);
    // intento 1: se calienta, sale agua y el viento la enfría
    const aire = es('manguera') ? suave(.66, .78, pc) : 0; mangM.emissiveIntensity = es('manguera') ? .26 * suave(.12, .5, pc) * (1 - .95 * aire) : 0; GOT.forEach((o, i) => { const u = (t * .9 + i / GOT.length) % 1; o.position.set(5.3 + u * .8, .25 + u * .5 - u * u * 1.4, 3.65 + u * .5); o.visible = es('manguera') && pc > .42 && o.position.y > 0; o.material.color.set(aire > .5 ? '#7ec1ff' : '#ff9a6a'); o.material.emissive.set(aire > .5 ? '#2f7fe6' : '#ff6a3a'); });
    const vp = es('placa') ? suave(.18, .24, pc) * (1 - suave(.42, .48, pc)) : 0, va = Math.max(aire, vp); VIE.forEach((o, i) => { const u = (t * .5 + hash(i)) % 1; o.position.set(-6 + u * 9, (es('placa') ? 2.9 : .55) + hash(i + 3) * (es('placa') ? .9 : 1.2), -2 + hash(i + 6) * 5); o.visible = va > .01; o.material.opacity = va * .8 * Math.sin(u * PI); });
    // intento 2
    planM.emissiveIntensity = es('placa') ? .15 * suave(.1, .45, pc) : 0; const esc = es('placa') ? suave(.76, .84, pc) : 0; ONDA.forEach(({ g, m }, i) => { const u = (t * .6 + i / 10) % 1, x = -2 + (i % 5), z = i < 5 ? -.7 : .7; g.visible = esc > .01; g.position.set(x, 1.75 - z * .66 + u * 1.1, z + .25); m.opacity = esc * Math.sin(u * PI); });
    // intento 3: el aire sale, queda el vacío y el calor se queda adentro
    if (es('vacio')) { const corto = s.fin - s.ini < 17, k0 = corto ? .28 : .2, sale = suave(k0, k0 + .12, pc), cal = suave(.45, .8, pc); AIRE.forEach(({ o, x, a, r }, i) => { const X = x + Math.sin(t * 1.3 + i) * .12 + sale * (9 + hash(i) * 4); o.position.set(X, Math.cos(a + t * .2) * r, Math.sin(a + t * .2) * r); o.material.opacity = .85 * (1 - suave(3.5, 4.6, X)); });
      capaM.emissiveIntensity = .5 * cal + .05 * Math.sin(t * 4) * cal; rampa(cal * .86, aguaM.color); REB.forEach((o, i) => { const u = (t * .7 + hash(i)) % 1, a = .25 + hash(i + 3) * 2.4, r = .84 + .42 * Math.sin(u * PI) * .55; o.position.set(-3.1 + hash(i + 7) * 6.2, Math.sin(a) * r, Math.cos(a) * r); o.visible = cal > .3; }); BUR.forEach((o, i) => { const u = (t * .22 + hash(i)) % 1; o.position.set(-3.3 + u * 6.6, -.35 + hash(i + 2) * .6, .55); o.material.opacity = cal * .7 * Math.sin(u * PI); }); }
    // corte: agua que da la vuelta
    if (secc) { const giraA = es('termosifon') ? 1 : 0, lleno = es('termosifon') ? suave(.05, .95, pc) : es('apoyo') ? .15 + .6 * suave(.35, .9, pc) : 1; FAJ.forEach((m, i) => { const y = i / 17, h = es('termosifon') ? Math.min(1, Math.max(.05, (lleno * 1.5 - (1 - y)) * 1.1 + .05)) : es('apoyo') ? Math.max(.06, lleno * (.55 + .5 * y)) : (.72 + .28 * y) * (1 - .07 * pc); rampa(Math.min(1, h), m.color); });
      SEG.forEach(({ m, i, s: l }) => { const y = 1 - i / 15, h = giraA ? (l > 0 ? .45 + .55 * y : .5 * (1 - y) * .6) : es('apoyo') ? .08 : .12; rampa(Math.min(1, h), m.color); });
      AG.forEach((o, i) => { const u = (t * .085 + i / AG.length) % 1; vuelta.getPointAt(u, o.position); o.position.z = .03; o.visible = giraA > 0; o.material.color.set(u < .42 ? '#ffe2cf' : '#d3e9ff'); }); FL.forEach((g, i) => { g.visible = giraA > 0; const w = ((i ? 1 : -1) * t * .35 % 1 + 1) % 1; g.position.copy(P(1.3 + w * 1.8, i ? -1.02 : 1.02)); g.position.z = .1; }); capaS.emissiveIntensity = giraA ? .45 : 0;
      resi.visible = cajaR.visible = ledR.visible = es('apoyo'); resM.emissiveIntensity = es('apoyo') ? .95 * suave(.3, .42, pc) * (.9 + .1 * Math.sin(t * 9)) : 0; ledR.material.opacity = es('apoyo') ? suave(.3, .32, pc) : 0;
      if (es('tanque')) ONDA.forEach(({ g, m }, i) => { const a = i / 10 * PI * 2, u = (t * .5 + hash(i)) % 1, r = .55 + u * .28; g.visible = true; g.position.set(C0.x + Math.cos(a) * r, C0.y + Math.sin(a) * r, .1); g.rotation.z = a - PI / 2; g.scale.setScalar(.55); m.color.set('#fff3d0'); m.opacity = .95 * Math.sin(u * PI); }); }
    if (es('placa')) ONDA.forEach(({ g }) => { g.rotation.z = 0; g.scale.setScalar(1); }), ONDA.forEach(({ m }) => m.color.set('#ff6a3a')); if (!es('placa', 'tanque')) ONDA.forEach(({ g }) => { g.visible = false; });
    const pv = es('techo') ? 1 - suave(.5, .56, pc) : 0; PESO.forEach((g, i) => { g.visible = pv > .01; g.position.y = 5.0 + .25 * Math.sin(t * 4 + i * .6); g.scale.setScalar(Math.max(.01, pv)); });
  }
  // ----- para la web: cada paso se repite solo, cielo de día y cámara más lejos en pantallas angostas -----
  const DUR = { manguera: 11, placa: 14, vacio: 15, termosifon: 15, tanque: 12, apoyo: 12, nube: 26, techo: 9 }, cielo = new THREE.Color('#8cc8ec');
  const lejos = Math.min(1.9, Math.max(1, 1.3 / (innerWidth / innerHeight))); Object.entries(poses).forEach(([k, p]) => { const f = k === 'plano' ? Math.max(1, lejos * 1.25 - .25) : lejos; p.pos = p.pos.map((v, i) => p.obj[i] + (v - p.obj[i]) * f); });
  function actualizar(t, s) {
    let u = s; if (DUR[s.cue]) { const D = DUR[s.cue], n = Math.floor((t - s.ini) / D), ini = s.ini + n * D; u = { ...s, ini, fin: ini + D }; } else if (t - s.ini > 1e5) u = { ...s, ini: 0, fin: 1e6 };
    dibujar(t, u); if (scene.background && scene.background.isColor) scene.background.lerp(cielo, 1 - s.enPlano);
  }
  return { poses, etiquetas, actualizar, sinPiso: true };
}
