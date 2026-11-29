/* ------------------------------ THREE: CƠ BẢN ------------------------------ */
const renderer = new THREE.WebGLRenderer({ canvas: $("c"), antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, .1, 600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, .8); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(30, 50, 20);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 });
sun.shadow.bias = -.0006; scene.add(sun, sun.target);
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (state !== "playing" && state !== "pause" && state !== "end") applyShowcaseOffset();
}
window.addEventListener("resize", resize);

const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d), sph: (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h),
  cyl: (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), cone: (r, h, s = 10) => new THREE.ConeGeometry(r, h, s),
  oct: r => new THREE.OctahedronGeometry(r), dod: r => new THREE.DodecahedronGeometry(r), tor: (r, t, arc = PI * 2) => new THREE.TorusGeometry(r, t, 8, 24, arc),
  pl: (w, h, a = 1, b = 1) => new THREE.PlaneGeometry(w, h, a, b),
};
function M(geo, col, o = {}) {
  const mat = new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .6, metalness: .1 }, o.m || {}));
  const m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false;
  m.userData.be = (o.m && o.m.emissive !== undefined) ? o.m.emissive : 0;
  if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
  if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
  return m;
}
function glowMat(col, op = 1) { return { emissive: col, emissiveIntensity: .9, transparent: op < 1, opacity: op }; }
function flashGroup(g, on) {
  g.traverse(o => { if (o.isMesh && o.material && o.material.emissive) o.material.emissive.setHex(on ? 0xcc2020 : (o.userData.be || 0)); });
}
function disposeGroup(g) {
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
}
function canvasTex(col, rep = 30, grid = true) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const base = hex(col); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) { x.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.09)"; x.fillRect(Math.random() * 128, Math.random() * 128, 2 + Math.random() * 4, 2 + Math.random() * 4); }
  if (grid) { x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 2; x.strokeRect(1, 1, 126, 126); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
}

/* ------------------------------ MÔ HÌNH NHÂN VẬT ------------------------------ */
function swordModel(sw) {
  const g = new THREE.Group();
  const eCol = { fire: 0xff6a20, lightning: 0x6ae0ff, ice: 0x9fe8ff, dark: 0xb050ff, all: 0xffe055 }[sw.element];
  const len = .55 + sw.range / 190, big = sw.id === "royal_blade" || sw.id === "sky_excalibur";
  const bm = { metalness: .85, roughness: .2 };
  if (eCol) { bm.emissive = eCol; bm.emissiveIntensity = .55; }
  if (sw.id === "wooden_sword") { bm.metalness = .0; bm.roughness = .9; }
  const blade = M(G.box(big ? .15 : .1, .035, len), sw.color, { m: bm, p: [0, 0, .12 + len / 2] }); g.add(blade);
  g.add(M(G.cone(big ? .075 : .05, .22, 4), sw.color, { m: bm, p: [0, 0, .12 + len + .1], r: [PI / 2, PI / 4, 0] }));
  g.add(M(G.box(.04, .045, len * .8), shade(sw.color, 1.4), { m: { emissive: eCol || 0, emissiveIntensity: .3 }, p: [0, .02, .12 + len / 2] }));
  g.add(M(G.box(big ? .5 : .34, .06, .08), 0xd9aa3a, { m: { metalness: .8, roughness: .3 }, p: [0, 0, .1] }));
  g.add(M(G.cyl(.032, .032, .22, 8), 0x5a3a18, { p: [0, 0, -.02], r: [PI / 2, 0, 0] }));
  g.add(M(G.sph(.055), 0xd9aa3a, { m: { metalness: .8 }, p: [0, 0, -.14] }));
  if (big) { g.add(M(G.sph(.05), 0xff3355, { m: glowMat(0xff3355), p: [0, .04, .1] })); }
  if (sw.element === "fire" || sw.element === "all") for (let i = 0; i < 3; i++) g.add(M(G.cone(.04, .18, 5), 0xff8a2a, { m: glowMat(0xff6600), p: [0, .06, .35 + i * .22] }));
  if (sw.element === "lightning") g.add(M(G.oct(.06), 0xaff4ff, { m: glowMat(0x66e0ff), p: [0, .06, .12 + len * .5] }));
  if (sw.element === "ice") for (let i = 0; i < 3; i++) g.add(M(G.cone(.035, .14, 4), 0xdff8ff, { m: glowMat(0x88ddff, .85), p: [.05 * (i % 2 ? 1 : -1), 0, .3 + i * .2], r: [0, 0, PI / 2 * (i % 2 ? -1 : 1)] }));
  if (sw.element === "dark") g.add(M(G.tor(.1, .012), 0xc070ff, { m: glowMat(0xa040ff), p: [0, 0, .12 + len * .6] }));
  return g;
}
function rangedModel(w) {
  const g = new THREE.Group(), c = w.color, dk = 0x2a3140, mt = { metalness: .7, roughness: .3 };
  const e = { fire: 0xff6a20, lightning: 0x6ae0ff, ice: 0x9fe8ff, all: 0xff60d8 }[w.element];
  if (w.type === "gun") {
    const L = w.id === "flame_rifle" ? .95 : .42;
    g.add(M(G.box(.1, .14, .3), dk, { m: mt, p: [0, 0, .02] }), M(G.box(.07, .07, L), c, { m: mt, p: [0, .04, .16 + L / 2] }), M(G.box(.07, .18, .08), 0x4a3320, { p: [0, -.12, -.04], r: [.3, 0, 0] }));
    if (w.id === "flame_rifle") { g.add(M(G.cyl(.06, .06, .3, 8), 0xff7020, { m: glowMat(0xff5500), p: [0, .04, .55], r: [PI / 2, 0, 0] }), M(G.box(.07, .1, .35), 0x5a3a1e, { p: [0, -.03, -.25] })); }
  } else if (w.type === "shotgun") {
    g.add(M(G.cyl(.04, .04, .7, 8), c, { m: mt, p: [-.04, .04, .4], r: [PI / 2, 0, 0] }), M(G.cyl(.04, .04, .7, 8), c, { m: mt, p: [.04, .04, .4], r: [PI / 2, 0, 0] }),
      M(G.box(.14, .14, .3), 0x5a3a1e, { p: [0, 0, 0] }), M(G.box(.1, .2, .1), 0x5a3a1e, { p: [0, -.1, -.12], r: [.4, 0, 0] }),
      M(G.tor(.07, .012), 0x6ae0ff, { m: glowMat(0x44ccff), p: [0, .04, .72] }));
  } else if (w.type === "bow") {
    const arc = M(G.tor(.5, .03, PI * .8), 0x8c622f, { p: [0, 0, .1], r: [0, PI / 2, PI / 2 + PI * .1] }); g.add(arc);
    g.add(M(G.cyl(.008, .008, .86, 4), 0xeee6d0, { p: [0, 0, -.2] }), M(G.box(.06, .22, .06), c, { m: glowMat(c, .9), p: [0, 0, .62] }));
    g.add(M(G.cyl(.012, .012, .8, 6), 0x8c622f, { p: [0, 0, .25], r: [PI / 2, 0, 0] }), M(G.cone(.04, .12, 4), e || 0xdd4444, { m: glowMat(e || 0xdd4444), p: [0, 0, .7], r: [PI / 2, 0, 0] }));
  } else if (w.type === "staff") {
    g.add(M(G.cyl(.03, .035, 1.5, 8), 0x5f3a9b, { p: [0, 0, .3], r: [PI / 2, 0, 0] }), M(G.sph(.12), c, { m: glowMat(c, .9), p: [0, 0, 1.12] }),
      M(G.tor(.15, .018), 0xffd86a, { m: { metalness: .8 }, p: [0, 0, 1.12] }), M(G.oct(.07), 0xffffff, { m: glowMat(0xffffff), p: [0, 0, 1.12] }));
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.add(M(G.cone(.025, .16, 4), 0xffd86a, { m: { metalness: .8 }, p: [Math.cos(a) * .14, Math.sin(a) * .14, 1.12], r: [0, 0, a - PI / 2] })); }
  } else {
    g.add(M(G.cyl(.14, .1, .8, 12), 0x4a2a6a, { m: mt, p: [0, 0, .35], r: [PI / 2, 0, 0] }), M(G.tor(.14, .03), c, { m: glowMat(c), p: [0, 0, .75] }),
      M(G.sph(.12), c, { m: glowMat(c, .9), p: [0, 0, .0] }), M(G.cyl(.06, .12, .2, 10), 0xffd86a, { m: { metalness: .8 }, p: [0, 0, .78], r: [PI / 2, 0, 0] }),
      M(G.box(.1, .16, .2), 0x3a2a4a, { p: [0, -.12, -.08] }));
  }
  if (e && w.type !== "staff") g.add(M(G.sph(.04), e, { m: glowMat(e), p: [0, .1, .15] }));
  return g;
}
function buildHero(gender, armor, cape, weap, isRanged) {
  const g = new THREE.Group(), fem = gender === "female";
  const skin = fem ? 0xf7d3b5 : 0xe9b98f, hair = fem ? 0xa8452a : 0x2c1e16;
  const ac = armor.color, ad = shade(ac, .62), ah = shade(ac, 1.3), mt = { metalness: .6, roughness: .32 };
  const legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const l = new THREE.Group(); l.position.set(sx * .17, .9, 0);
    l.add(M(G.cyl(.12, .095, .62, 10), ad, { m: mt, p: [0, -.31, 0] }), M(G.cyl(.13, .125, .14, 10), ah, { m: mt, p: [0, -.5, 0] }),
      M(G.box(.24, .2, .4), 0x35261a, { p: [0, -.8, .06] }), M(G.box(.26, .05, .42), 0x8a6a2a, { p: [0, -.89, .06] }));
    g.add(l); legs.push(l);
  }
  g.add(M(G.cyl(.25, .23, .16, 12), 0x4a3520, { p: [0, 1.0, 0] }), M(G.box(.13, .1, .05), 0xe7bb44, { m: { metalness: .8 }, p: [0, 1.0, .24] }));
  if (fem) g.add(M(G.cyl(.22, .4, .34, 14), ad, { m: mt, p: [0, .86, 0] })); else for (const sx of [-1, 1]) g.add(M(G.box(.17, .3, .1), ad, { m: mt, p: [sx * .15, .8, .2] }));
  g.add(M(G.cyl(fem ? .26 : .31, fem ? .21 : .24, .56, 14), ac, { m: mt, p: [0, 1.3, 0] }));
  g.add(M(G.box(fem ? .36 : .44, .3, .12), ah, { m: mt, p: [0, 1.38, .2] }), M(G.sph(.055), 0xe7bb44, { m: { metalness: .8, emissive: 0x442200 }, p: [0, 1.38, .27] }));
  if (fem) for (const sx of [-1, 1]) g.add(M(G.sph(.1), ah, { m: mt, p: [sx * .11, 1.36, .19] }));
  g.add(M(G.cyl(.09, .1, .1, 8), skin, { p: [0, 1.62, 0] }));
  const horny = armor.helm === "horn" || armor.helm === "dragon";
  for (const sx of [-1, 1]) {
    g.add(M(G.sph(.17), ah, { m: mt, p: [sx * .37, 1.52, 0], s: [1.1, .8, 1.1] }));
    if (horny) g.add(M(G.cone(.06, .26, 6), shade(ac, 1.5), { m: mt, p: [sx * .4, 1.72, 0], r: [0, 0, -sx * .3] }));
    const a = new THREE.Group(); a.position.set(sx * .4, 1.46, 0);
    a.add(M(G.cyl(.085, .07, .52, 8), ac, { m: mt, p: [0, -.26, 0] }), M(G.cyl(.095, .095, .12, 8), ah, { m: mt, p: [0, -.43, 0] }), M(G.sph(.09), skin, { p: [0, -.56, 0] }));
    g.add(a); arms.push(a);
  }
  const head = new THREE.Group(); head.position.set(0, 1.84, 0);
  head.add(M(G.sph(.22, 20, 16), skin, { p: [0, 0, 0] }));
  for (const sx of [-1, 1]) {
    head.add(M(G.sph(.034), 0xffffff, { p: [sx * .085, .02, .19] }), M(G.sph(.022), fem ? 0x2a6a38 : 0x2a4a9a, { p: [sx * .085, .02, .215] }), M(G.sph(.01), 0x000000, { p: [sx * .085, .02, .232] }));
    head.add(M(G.box(.07, .012, .02), hair, { p: [sx * .085, .075, .2], r: [0, 0, sx * .15] }));
  }
  head.add(M(G.box(.07, .014, .02), 0xb04a4a, { p: [0, -.09, .21] }));
  if (fem) {
    head.add(M(G.sph(.235, 16, 12), hair, { p: [0, .04, -.03], s: [1, .95, 1] }), M(G.cyl(.2, .1, .7, 10), hair, { p: [0, -.28, -.15] }), M(G.sph(.08), hair, { p: [.2, -.02, .0] }), M(G.sph(.08), hair, { p: [-.2, -.02, .0] }));
    head.add(M(G.cyl(.04, .02, .4, 6), hair, { p: [0, .15, -.3], r: [.9, 0, 0] }));
  } else {
    head.add(M(G.sph(.235, 16, 12), hair, { p: [0, .06, -.04], s: [1, .8, 1] }));
    head.add(M(G.box(.1, .06, .18), hair, { p: [0, .16, .06], r: [-.3, 0, 0] }));
  }
  const h = armor.helm, hm = { metalness: .7, roughness: .28 };
  if (h === "band") head.add(M(G.tor(.225, .025), 0xc03030, { p: [0, .09, 0], r: [PI / 2, 0, 0] }), M(G.sph(.04), 0xffd84a, { m: { metalness: .8 }, p: [0, .09, .22] }));
  else if (h === "cap") { head.add(M(new THREE.SphereGeometry(.25, 16, 10, 0, PI * 2, 0, PI * .5), ac, { m: { roughness: .85 }, p: [0, .04, -.01] })); head.add(M(G.cyl(.25, .25, .04, 16), ad, { p: [0, .04, 0] })); }
  else if (h === "helm") {
    head.add(M(new THREE.SphereGeometry(.255, 18, 12, 0, PI * 2, 0, PI * .55), ac, { m: hm, p: [0, .03, -.01] }), M(G.box(.1, .05, .03), ad, { m: hm, p: [0, .0, .24] }));
    head.add(M(G.box(.03, .2, .14), ah, { m: hm, p: [0, .24, 0] }), M(G.cone(.07, .3, 8), fem ? 0xe65fa8 : 0xd62d2d, { p: [0, .38, -.12], r: [-.7, 0, 0] }));
  } else if (h === "crown") {
    head.add(M(G.cyl(.23, .24, .11, 16), ac, { m: { metalness: .9, roughness: .2, emissive: 0x4a3000 }, p: [0, .17, 0] }));
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; head.add(M(G.cone(.04, .14, 5), ah, { m: { metalness: .9, emissive: 0x4a3000 }, p: [Math.cos(a) * .22, .3, Math.sin(a) * .22] }), M(G.sph(.028), pick([0xff3355, 0x44ddff, 0x66ff77]), { m: glowMat(0xffffff), p: [Math.cos(a) * .235, .2, Math.sin(a) * .235] })); }
  } else {
    head.add(M(new THREE.SphereGeometry(.255, 18, 12, 0, PI * 2, 0, PI * .55), ac, { m: hm, p: [0, .03, -.01] }));
    const hs = h === "dragon" ? 1.5 : 1;
    for (const sx of [-1, 1]) { head.add(M(G.cone(.06 * hs, .36 * hs, 6), shade(ac, 1.5), { m: hm, p: [sx * .22, .3, 0], r: [0, 0, -sx * .7] })); if (h === "dragon") head.add(M(G.cone(.04, .22, 6), 0xffd86a, { m: hm, p: [sx * .26, .12, .08], r: [.5, 0, -sx * 1.2] })); }
    if (h === "dragon") for (let i = 0; i < 4; i++) head.add(M(G.cone(.03, .14, 4), 0xffd86a, { m: hm, p: [0, .26 - i * .03, -.02 - i * .08], r: [-.3, 0, 0] }));
    head.add(M(G.box(.1, .04, .03), 0xff8a40, { m: glowMat(0xff6a20), p: [0, .0, .24] }));
  }
  g.add(head);
  let capeMesh = null, wings = null;
  if (cape.type === "cape") {
    const geo = G.pl(.62, 1.15, 5, 7); geo.translate(0, -.575, 0);
    capeMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cape.color, side: THREE.DoubleSide, roughness: .8, emissive: cape.glow || 0, emissiveIntensity: cape.glow ? .6 : 0 }));
    capeMesh.userData.be = cape.glow || 0; capeMesh.castShadow = true; capeMesh.position.set(0, 1.58, -.24); capeMesh.userData.base = Float32Array.from(geo.attributes.position.array);
    g.add(capeMesh);
  } else if (cape.type === "wings") {
    wings = new THREE.Group(); wings.position.set(0, 1.4, -.26);
    for (const sx of [-1, 1]) { const w = new THREE.Group(); for (let i = 0; i < 4; i++) w.add(M(G.box(.08, .75 - i * .1, .02), cape.color, { m: { emissive: cape.glow, emissiveIntensity: .5, roughness: .4 }, p: [sx * (.22 + i * .13), .2 - i * .06, 0], r: [0, 0, sx * (-.55 - i * .12)] })); w.userData.sx = sx; wings.add(w); }
    g.add(wings);
  }
  const hold = new THREE.Group(); hold.position.set(0, -.56, 0);
  const wm = isRanged ? rangedModel(weap) : swordModel(weap); hold.add(wm); arms[1].add(hold);

  // BATTLE OF LEGENDS: giáp vai, giáp ngực, đai lưng và giáp chân nâng cấp
  const goldMetal = { metalness: .88, roughness: .22, emissive: 0x3b2400, emissiveIntensity: .18 };
  for (const sx of [-1, 1]) {
    // Giáp vai nhiều lớp
    g.add(M(G.sph(.19, 12, 10), ah, { m: mt, p: [sx * .39, 1.53, .015], s: [1.35, .72, 1.05] }));
    g.add(M(G.cone(.095, .22, 6), shade(ac, 1.35), { m: mt, p: [sx * .48, 1.68, -.015], r: [0, 0, -sx * .35] }));
    // Giáp ống chân và đinh tán
    g.add(M(G.box(.19, .27, .075), ah, { m: mt, p: [sx * .17, .43, .12] }));
    g.add(M(G.sph(.035), 0xffd66b, { m: goldMetal, p: [sx * .17, .46, .17] }));
    // Chi tiết găng tay
    g.add(M(G.tor(.075, .018), 0xd8b45b, { m: goldMetal, p: [sx * .4, .99, .015], r: [PI / 2, 0, 0] }));
  }
  // Huy hiệu phát sáng ở ngực và đường viền giáp
  g.add(M(G.oct(.105), 0xffd45a, { m: glowMat(0xff9b22, .55), p: [0, 1.38, .275], r: [0, 0, PI / 4] }));
  g.add(M(G.tor(.15, .018), 0xf4cf70, { m: goldMetal, p: [0, 1.38, .265] }));
  g.add(M(G.box(.48, .055, .045), 0xe6bd5d, { m: goldMetal, p: [0, 1.08, .235] }));
  g.add(M(G.box(.12, .15, .07), 0x4b2b1c, { p: [0, 1.0, .22] }));
  // Mào mũ chiến binh
  head.add(M(G.cone(.075, .25, 6), fem ? 0xff78b8 : 0xffd05a,
    { m: { metalness: .45, roughness: .28, emissive: fem ? 0x55102b : 0x553000, emissiveIntensity: .3 },
      p: [0, .34, -.02], r: [-.28, 0, 0] }));

  g.userData = { legs, arms, head, capeMesh, wings, hold, isRanged, hair: fem };
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function animHero(g, walk, spd, atk, t) {
  const u = g.userData;
  u.legs[0].rotation.x = Math.sin(walk) * .8 * spd; u.legs[1].rotation.x = -Math.sin(walk) * .8 * spd;
  const bob = Math.abs(Math.sin(walk)) * .06 * spd; g.children.forEach(c => { });
  if (u.isRanged) {
    u.arms[1].rotation.x = -1.4 - atk * .15; u.arms[0].rotation.x = -1.1; u.arms[0].rotation.z = .35; u.hold.rotation.x = 1.4;
  } else {
    u.arms[0].rotation.x = Math.sin(walk) * .7 * spd; u.arms[0].rotation.z = 0;
    if (atk > 0) { const k = 1 - atk; const a = k < .35 ? -.3 + (-2.2 + .3) * (k / .35) : -2.2 + (2.4) * ((k - .35) / .65); u.arms[1].rotation.x = a; }
    else u.arms[1].rotation.x = -.3 - Math.sin(walk) * .5 * spd;
    u.hold.rotation.x = atk > 0 ? -.2 : -.4;
  }
  u.head.position.y = 1.84 + Math.sin(t * 2) * .01 + bob * .5;
  if (u.capeMesh) {
    const p = u.capeMesh.geometry.attributes.position, b = u.capeMesh.userData.base;
    for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1], k = -y / 1.15; p.array[i * 3 + 2] = -k * (.15 + spd * .35) + Math.sin(t * 5 + y * 4 + b[i * 3] * 3) * .05 * k * (1 + spd * 2); }
    p.needsUpdate = true; u.capeMesh.geometry.computeVertexNormals();
  }
  if (u.wings) u.wings.children.forEach(w => { w.rotation.y = w.userData.sx * (.25 + Math.sin(t * 4) * .12 + spd * .15); });
}

/* ---- Quái vật ---- */
function biped(o) {
  const g = new THREE.Group(), s = o.s || 1, bw = o.bw || 1, legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const l = new THREE.Group(); l.position.set(sx * .2 * s * bw, .8 * s, 0);
    l.add(M(G.cyl(.11 * s * bw, .09 * s * bw, .8 * s, 8), o.dark, { p: [0, -.4 * s, 0] }), M(G.box(.24 * s, .16 * s, .34 * s), o.boot || 0x2a1c12, { p: [0, -.78 * s, .05 * s] }));
    g.add(l); legs.push(l);
  }
  const body = M(G.cyl(.32 * s * bw, .26 * s * bw, .7 * s, 10), o.col, { m: o.bm, p: [0, 1.15 * s, 0] }); g.add(body);
  for (const sx of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(sx * .4 * s * bw, 1.42 * s, 0);
    a.add(M(G.cyl(.08 * s, .07 * s, .55 * s, 8), o.arm || o.col, { m: o.bm, p: [0, -.27 * s, 0] }), M(G.sph(.1 * s), o.skin || o.col, { p: [0, -.58 * s, 0] }));
    g.add(a); arms.push(a);
  }
  const head = M(G.sph(.24 * s * (o.hs || 1), 14, 10), o.skin || o.col, { m: o.bm, p: [0, 1.78 * s, 0] }); g.add(head);
  g.userData = { legs, arms, body, head, s }; return g;
}
function eyes(g, y, z, x, col, r = .05) { for (const sx of [-1, 1]) g.add(M(G.sph(r), col, { m: glowMat(col), p: [sx * x, y, z] })); }
function buildMonster(type) {
  const c = MONSTERS[type].color; let g;
  if (type === "slime") {
    g = new THREE.Group();
    g.add(M(G.sph(.8, 18, 14), c, { m: { transparent: true, opacity: .85, roughness: .15, metalness: .2, emissive: shade(c, .3) }, p: [0, .6, 0], s: [1, .75, 1] }), M(G.sph(.28), 0xffffff, { m: { transparent: true, opacity: .5 }, p: [-.25, .95, .35] }));
    eyes(g, .75, .68, .26, 0x111133, .1); for (const sx of [-1, 1]) g.add(M(G.sph(.035), 0xffffff, { p: [sx * .26 - .03, .8, .76] }));
    g.userData = { legs: [], arms: [], s: 1, slime: true };
  } else if (type === "goblin") {
    g = biped({ col: 0x7a4a2a, dark: 0x4a3a20, skin: 0x8fc34a, s: .85, hs: 1.3 });
    for (const sx of [-1, 1]) g.add(M(G.cone(.09, .35, 5), 0x8fc34a, { p: [sx * .3, 1.55, 0], r: [0, 0, -sx * 1.2] }));
    eyes(g, 1.55, .26, .1, 0xff6a1e, .05); g.add(M(G.cone(.05, .1, 5), 0xfff0d0, { p: [0, 1.38, .26], r: [PI, 0, 0] }));
    g.userData.arms[1].add(M(G.cyl(.05, .08, .6, 6), 0x6a4a28, { p: [0, -.6, .2], r: [1, 0, 0] }), M(G.sph(.15), 0x7a5a30, { p: [0, -.85, .4] }));
  } else if (type === "skeleton") {
    g = biped({ col: c, dark: shade(c, .8), skin: c, s: .95, bw: .7, hs: 1.1, boot: shade(c, .7) });
    for (let i = 0; i < 4; i++) g.add(M(G.box(.5, .04, .22), shade(c, .75), { p: [0, 1.0 + i * .1, .14] }));
    g.add(M(G.box(.1, .05, .1), shade(c, .8), { p: [0, 1.5, .1] }));
    eyes(g, 1.76, .2, .09, 0x44e0ff, .055); g.add(M(G.box(.18, .08, .14), shade(c, .85), { p: [0, 1.58, .1] }));
    g.userData.arms[1].add(M(G.tor(.35, .025, PI * .9), 0x8c622f, { p: [0, -.55, .2], r: [0, PI / 2, 0] }));
  } else if (type === "imp") {
    g = biped({ col: c, dark: shade(c, .6), skin: c, s: .85, hs: 1.2, bm: { emissive: 0x330800 } });
    for (const sx of [-1, 1]) { g.add(M(G.cone(.07, .3, 6), 0x2a1010, { p: [sx * .14, 1.98, 0], r: [0, 0, -sx * .3] })); const w = M(G.cone(.4, .9, 3), 0xaa3318, { m: { side: THREE.DoubleSide }, p: [sx * .45, 1.2, -.2], r: [0, sx * .6, sx * 1.1], s: [.4, 1, 1] }); w.userData.wing = sx; g.add(w); }
    g.add(M(G.cyl(.03, .05, .7, 5), c, { p: [0, .8, -.4], r: [.6, 0, 0] }), M(G.cone(.08, .2, 4), 0xffd84a, { p: [0, .5, -.7], r: [2.2, 0, 0] }));
    eyes(g, 1.58, .2, .09, 0xffee33, .055); g.add(M(G.sph(.17), 0xffa020, { m: glowMat(0xff7700), p: [.1, 0.5, .5] }));
  } else if (type === "knight") {
    g = biped({ col: 0x6d8a4a, dark: 0x57704a, skin: 0x7c9a58, s: 1.05, bw: 1.35, hs: 1.1, boot: 0x77826a, bm: { roughness: .95 } });
    for (let i = 0; i < 8; i++) g.add(M(G.sph(.1 + Math.random() * .05, 6, 5), 0x3f8a3a, { p: [rnd(-.4, .4), rnd(.9, 1.9), rnd(-.2, .25)], s: [1, .6, 1] }));
    g.add(M(G.box(.34, .08, .1), 0x1a1210, { p: [0, 1.88, .24] }), M(G.box(.28, .05, .05), 0xff6a30, { m: glowMat(0xff5a20), p: [0, 1.88, .27] }));
    g.add(M(G.box(.12, .12, .5), 0x77826a, { p: [-.6, 1.2, .2] }), M(G.box(.55, .75, .12), 0x5f8099, { p: [-.75, 1.25, .1] }), M(G.cone(.15, .25, 3), 0xe0b838, { p: [-.75, 1.3, .18], r: [PI / 2, 0, 0] }));
  } else if (type === "yeti") {
    g = biped({ col: 0xe6f6ff, dark: 0xcfe6f5, skin: 0xe6f6ff, s: 1.05, bw: 1.45, hs: 1.35, boot: 0xb8d4e6, bm: { roughness: 1 } });
    eyes(g, 1.95, .3, .1, 0x30c8ff, .07); g.add(M(G.sph(.12), 0x8fb4cc, { p: [0, 1.82, .3] }));
    for (const sx of [-1, 1]) { g.add(M(G.cone(.04, .16, 5), 0xfff6e0, { p: [sx * .06, 1.66, .3], r: [PI, 0, 0] })); for (let k = 0; k < 3; k++) g.userData.arms[sx > 0 ? 1 : 0].add(M(G.cone(.025, .14, 4), 0x445060, { p: [(k - 1) * .05, -.7, .05], r: [PI, 0, 0] })); }
    for (let i = 0; i < 6; i++) g.add(M(G.sph(.16, 6, 5), 0xf4fbff, { p: [rnd(-.4, .4), rnd(.85, 1.6), rnd(-.2, .3)], s: [1, 1, .8] }));
  } else {
    g = biped({ col: 0xf0c34e, dark: 0xc8a030, skin: 0xffe0b0, s: 1.05, bw: 1.2, hs: 1, bm: { metalness: .7, roughness: .3, emissive: 0x3a2800 }, boot: 0xffe680 });
    g.add(M(G.box(.1, .4, .08), 0xfff4a0, { m: glowMat(0xffd84a), p: [0, 1.2, .3] }), M(G.box(.34, .1, .08), 0xfff4a0, { m: glowMat(0xffd84a), p: [0, 1.28, .3] }));
    g.add(M(G.tor(.26, .03), 0xffee88, { m: glowMat(0xffd84a), p: [0, 2.18, 0], r: [PI / 2, 0, 0] })); eyes(g, 1.9, .22, .09, 0xfff6cc, .05);
    for (const sx of [-1, 1]) { const w = new THREE.Group(); for (let i = 0; i < 3; i++) w.add(M(G.box(.7 - i * .15, .1, .02), 0xfff4c0, { m: glowMat(0xffe080, .9), p: [sx * (.4 + i * .1), 1.6 - i * .22, -.25], r: [0, 0, sx * (-.3 - i * .25)] })); w.userData.wing = sx; g.add(w); }
    g.userData.arms[1].add(M(G.cyl(.04, .04, .8, 6), 0x9b7a30, { p: [0, -.6, .3], r: [1, 0, 0] }), M(G.sph(.16), 0xffee88, { m: glowMat(0xffd84a), p: [0, -.85, .6] }));
  }

  // BATTLE OF LEGENDS: tăng độ chi tiết và nhận diện cho từng loại quái
  const trim = { metalness: .72, roughness: .3, emissive: 0x160b20, emissiveIntensity: .12 };
  if (type === "slime") {
    g.add(M(G.tor(.49, .035), 0x8effe0, { m: glowMat(0x28ffcb, .65), p: [0, .42, 0], r: [PI / 2, 0, 0] }));
    g.add(M(G.oct(.18), 0xd9fff7, { m: glowMat(0x58fff0, .8), p: [0, .62, .61] }));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * PI * 2;
      g.add(M(G.cone(.075, .2, 5), shade(c, 1.45), { m: glowMat(c, .3),
        p: [Math.cos(a) * .55, 1.12, Math.sin(a) * .45], r: [0, 0, -Math.cos(a) * .45] }));
    }
  } else {
    // Đai giáp ngực và các mảng giáp vai giúp quái có khối rõ ràng hơn
    g.add(M(G.box(.48, .12, .09), shade(c, 1.35), { m: trim, p: [0, 1.23, .27] }));
    for (const sx of [-1, 1]) {
      g.add(M(G.sph(.16), shade(c, 1.25), { m: trim, p: [sx * .39, 1.48, .02], s: [1.25, .8, 1] }));
      g.add(M(G.cone(.09, .24, 5), shade(c, 1.5), { m: trim, p: [sx * .48, 1.62, -.02], r: [0, 0, -sx * .4] }));
      g.add(M(G.cone(.035, .14, 4), 0xe8d6a2, { p: [sx * .1, .0, .1], r: [PI, 0, 0] }));
    }
    if (type === "goblin") {
      g.add(M(G.box(.42, .055, .045), 0x3c2114, { p: [0, 1.0, .24] }));
      g.add(M(G.sph(.07), 0xffb52e, { m: glowMat(0xff7b18), p: [0, 1.23, .34] }));
      g.add(M(G.cone(.1, .24, 5), 0xddd0a1, { p: [0, 1.34, .27], r: [PI, 0, 0] }));
    } else if (type === "skeleton") {
      for (let i = 0; i < 3; i++) {
        g.add(M(G.tor(.23 + i * .035, .018), 0xe4d9b9, { p: [0, 1.12 + i * .13, .17], r: [PI / 2, 0, 0] }));
      }
      g.add(M(G.oct(.09), 0x55eaff, { m: glowMat(0x18cfff), p: [0, 1.22, .27] }));
    } else if (type === "imp") {
      g.add(M(G.oct(.16), 0xff7428, { m: glowMat(0xff3300, .9), p: [0, 1.15, .3] }));
      for (const sx of [-1, 1]) g.add(M(G.cone(.06, .22, 5), 0x261014, { p: [sx * .32, 1.1, .08], r: [0, 0, sx * .8] }));
    } else if (type === "knight") {
      g.add(M(G.box(.5, .35, .13), 0x547e9e, { m: { metalness: .8, roughness: .25 }, p: [-.54, 1.28, .12] }));
      g.add(M(G.tor(.13, .025), 0xffd45c, { m: glowMat(0xffb52a), p: [0, 1.5, .25] }));
    } else if (type === "yeti") {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2;
        g.add(M(G.cone(.075, .22, 5), 0xf4fbff, { p: [Math.cos(a) * .38, 1.3 + Math.sin(a) * .28, .05], r: [0, 0, -Math.cos(a) * .5] }));
      }
      g.add(M(G.sph(.13), 0x58dfff, { m: glowMat(0x29aaff), p: [0, 1.45, .29] }));
    } else {
      g.add(M(G.tor(.22, .035), 0xfff0a0, { m: glowMat(0xffc94a), p: [0, 1.48, .27] }));
      for (let i = 0; i < 5; i++) g.add(M(G.cone(.045, .16, 5), 0xfff2bd, { m: glowMat(0xffdf75), p: [-.28 + i * .14, 1.88, 0] }));
    }
  }

  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function buildBoss(cfg) {
  const col = cfg.color, ac = cfg.accent, id = cfg.id;
  const g = biped({ col, dark: shade(col, .6), skin: col, s: 1.7, bw: 1.5, hs: 1.25, bm: { roughness: .5, metalness: .25 } });
  const s = 1.7, hy = 1.78 * s;
  eyes(g, hy + .03, .38, .17, ac, .1);
  g.add(M(G.box(.5, .12, .1), 0x120a14, { p: [0, hy - .22, .35] }));
  for (let i = -2; i <= 2; i++) g.add(M(G.cone(.04, .12, 4), 0xf4ecd8, { p: [i * .08, hy - .2, .4], r: [PI, 0, 0] }));
  for (const sx of [-1, 1]) g.userData.arms[sx > 0 ? 1 : 0].add(M(G.box(.5, .4, .5), shade(col, .85), { p: [0, -.95, 0] }));
  if (id === "moss_titan") { for (let i = 0; i < 14; i++) g.add(M(G.sph(rnd(.15, .3), 6, 5), 0x58943e, { p: [rnd(-1, 1), rnd(1.2, 4), rnd(-.5, .6)], s: [1, .6, 1] })); for (let i = 0; i < 5; i++) g.add(M(G.cone(.14, .45, 5), 0x91805c, { p: [rnd(-.4, .4), hy + .4, rnd(-.3, .1)] })); }
  else if (id === "crystal_golem") { for (let i = 0; i < 9; i++) g.add(M(G.oct(rnd(.25, .5)), 0xa5eeff, { m: glowMat(0x55bbff, .85), p: [rnd(-1, 1), rnd(2, 4.4), rnd(-.6, .1)], s: [.6, 1.9, .6], r: [rnd(-.4, .4), 0, rnd(-.4, .4)] })); }
  else if (id === "fire_lord") { for (const sx of [-1, 1]) g.add(M(G.cone(.2, 1.1, 8), 0x2a1010, { p: [sx * .6, hy + .6, 0], r: [0, 0, -sx * .4] }), M(G.cone(.14, .9, 8), 0xff7a1a, { m: glowMat(0xff5500), p: [sx * .6, hy + .6, 0], r: [0, 0, -sx * .4] })); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(M(G.sph(.18), ac, { m: glowMat(0xff8800), p: [Math.cos(a) * 1.5, 2.4, Math.sin(a) * 1.5] })).userData.orbit = a; } }
  else if (id === "dark_overlord") { const cp = M(G.pl(1.6, 3.2, 4, 6), 0x2d1244, { m: { side: THREE.DoubleSide }, p: [0, 2.6, -.5], r: [.1, 0, 0] }); g.add(cp); for (let i = 0; i < 5; i++) g.add(M(G.cone(.12, .45 + (i === 2 ? .2 : 0), 5), 0xd7b930, { m: { metalness: .9 }, p: [-.5 + i * .25, hy + .5, 0] })); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.add(M(G.sph(.2), ac, { m: glowMat(ac), p: [Math.cos(a) * 1.8, 2.5, Math.sin(a) * 1.8] })).userData.orbit = a; } }
  else if (id === "ice_lord") { for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; g.add(M(G.cone(.14, .8 + (i % 2) * .4, 5), 0xd7faff, { m: glowMat(0x88ddff, .85), p: [Math.sin(a) * .5, hy + .5, Math.cos(a) * -.1], r: [0, 0, -a * .6] })); } for (let i = 0; i < 6; i++) g.add(M(G.cone(.2, .8, 5), 0xd7faff, { m: glowMat(0x88ddff, .85), p: [i < 3 ? -1.2 : 1.2, 2.4 + (i % 3) * .5, 0], r: [0, 0, i < 3 ? 1 : -1] })); }
  else { for (const sx of [-1, 1]) { const w = new THREE.Group(); for (let i = 0; i < 5; i++) w.add(M(G.box(1.8 - i * .25, .18, .04), 0xfff4c0, { m: glowMat(0xffe080, .9), p: [sx * (1.4 + i * .1), 3.7 - i * .45, -.6], r: [0, 0, sx * (-.4 - i * .18)] })); w.userData.wing = sx; g.add(w); } g.add(M(G.tor(.55, .06), 0xffee88, { m: glowMat(0xffd84a), p: [0, hy + .75, 0], r: [PI / 2, 0, 0] })); g.userData.arms[1].add(M(G.cyl(.06, .06, 2.4, 6), 0xe1c33c, { p: [0, -.9, .5], r: [1.2, 0, 0] }), M(G.cone(.22, .6, 6), ac, { m: glowMat(ac), p: [0, -.5, 1.5], r: [PI / 2, 0, 0] })); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function animMonster(e, dt, moving) {
  const g = e.mesh, u = g.userData, t = e.anim;
  if (u.slime) { const k = Math.sin(t * 3); g.scale.set(1 + k * .08, 1 - k * .12, 1 + k * .08); g.position.y = Math.max(0, k) * .25 + e.hover; return; }
  const sp = moving ? 1 : .2;
  if (u.legs[0]) { u.legs[0].rotation.x = Math.sin(t * 2) * .7 * sp; u.legs[1].rotation.x = -Math.sin(t * 2) * .7 * sp; }
  if (u.arms[0]) { u.arms[0].rotation.x = -Math.sin(t * 2) * .6 * sp; u.arms[1].rotation.x = Math.sin(t * 2) * .6 * sp - (e.atkAnim > 0 ? 1.4 * e.atkAnim : 0); }
  g.children.forEach(c => { if (c.userData.wing) c.rotation.z = c.userData.wing * (1.1 + Math.sin(t * 5) * .35); if (c.userData.orbit !== undefined) { const a = c.userData.orbit + t * 1.2; c.position.x = Math.cos(a) * 1.6; c.position.z = Math.sin(a) * 1.6; } });
  g.position.y = e.hover + Math.abs(Math.sin(t * 2)) * .05 * sp;
}

/* ------------------------------ MÔI TRƯỜNG ------------------------------ */
let env = new THREE.Group(); scene.add(env);
let envTick = () => {}, envTheme = null;
function scatter(n, r0, r1, fn) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, r = rnd(r0, r1); fn(Math.cos(a) * r, Math.sin(a) * r, a, i); } }
function ambient(count, col, size, h0, h1, spread, upd) {
  const p = new Float32Array(count * 3); for (let i = 0; i < count; i++) { p[i * 3] = rnd(-spread, spread); p[i * 3 + 1] = rnd(h0, h1); p[i * 3 + 2] = rnd(-spread, spread); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: .9, depthWrite: false })); pts.frustumCulled = false; env.add(pts);
  return { arr: p, geo, count, h0, h1, upd };
}
function buildEnv(theme) {
  if (envTheme === theme) return; envTheme = theme;
  scene.remove(env); disposeGroup(env); env = new THREE.Group(); scene.add(env); envTick = () => {};
  const T = THEMES[theme];
  scene.background = new THREE.Color(T.sky); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
  hemi.color.setHex(T.hemi[0]); hemi.groundColor.setHex(T.hemi[1]); hemi.intensity = T.hemi[2];
  sun.color.setHex(T.sun[0]); sun.intensity = T.sun[1];
  const gm = new THREE.Mesh(new THREE.CircleGeometry(62, 64), new THREE.MeshStandardMaterial({ map: canvasTex(T.ground, 26, theme !== "forest" && theme !== "ice"), roughness: .92 }));
  gm.rotation.x = -PI / 2; gm.receiveShadow = true; env.add(gm);
  const far = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshStandardMaterial({ color: shade(T.ground, .78), roughness: 1 })); far.rotation.x = -PI / 2; far.position.y = -.06; env.add(far);
  const ringCol = { forest: 0x8a6a40, cave: 0x6fc8ff, volcano: 0xff6a20, citadel: 0xb25cff, ice: 0x88ddff, sky: 0xffd84a }[theme];
  const ring = M(G.tor(47, .25), ringCol, { m: { emissive: ringCol, emissiveIntensity: theme === "forest" ? 0 : .6 }, p: [0, .1, 0], r: [PI / 2, 0, 0], cast: false }); env.add(ring);
  const stars = c => { const a = ambient(450, c, .9, 40, 170, 300); a.arr.forEach((v, i) => { }); return a; };
  if (theme === "forest") {
    scatter(75, 52, 125, (x, z, a, i) => { const t = new THREE.Group(), h = rnd(5, 10); t.add(M(G.cyl(.5, .8, h * .45, 7), 0x6a4426, { p: [0, h * .22, 0] })); for (let k = 0; k < 3; k++) t.add(M(G.sph(rnd(2.6, 3.8) - k * .5, 8, 7), shade(0x2f8a34, rnd(.8, 1.2)), { p: [rnd(-.5, .5), h * .5 + k * 1.8, rnd(-.5, .5)], s: [1, .9, 1] })); t.position.set(x, 0, z); env.add(t); });
    scatter(28, 40, 90, (x, z) => { const r = M(G.dod(rnd(.8, 2.4)), 0x8a928a, { m: { roughness: 1 }, p: [x, .5, z], s: [1, .7, 1], r: [rnd(0, 3), rnd(0, 3), 0] }); env.add(r); });
    scatter(7, 50, 58, (x, z, a) => { const w = new THREE.Group(); const h = rnd(5, 9); w.add(M(G.box(3.2, h, 3.2), 0x646a78, { m: { roughness: .95 }, p: [0, h / 2, 0] })); for (let k = 0; k < 4; k++) w.add(M(G.box(.9, .7, .9), 0x646a78, { p: [(k % 2 - .5) * 2.2, h + .3, (k > 1 ? 1 : -1) * 1.1] })); w.add(M(G.sph(1.1, 6, 5), 0x3e9040, { p: [rnd(-1, 1), h * .4, 1.6], s: [1.4, .7, .5] })); w.position.set(x, 0, z); w.rotation.y = -a; env.add(w); });
    scatter(200, 5, 44, (x, z) => { env.add(M(G.sph(.1, 5, 4), pick([0xffe35a, 0xff7ab0, 0xffffff, 0x9a7aff]), { m: { emissive: 0x222222 }, p: [x, .12, z], cast: false })); });
    scatter(9, 230, 300, (x, z) => { env.add(M(G.cone(rnd(40, 70), rnd(60, 110), 6), 0x5f8f8a, { m: { fog: true }, p: [x, 25, z], cast: false })); });
    const cl = []; for (let i = 0; i < 14; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) c.add(M(G.sph(rnd(5, 9), 8, 6), 0xffffff, { m: { emissive: 0xaaaaaa, roughness: 1 }, p: [k * 7 - 10, rnd(-1, 1), rnd(-2, 2)], s: [1.3, .6, 1], cast: false })); c.position.set(rnd(-220, 220), rnd(70, 110), rnd(-220, 220)); env.add(c); cl.push(c); }
    envTick = (dt) => cl.forEach(c => { c.position.x += dt * 1.5; if (c.position.x > 240) c.position.x = -240; });
  } else if (theme === "cave") {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(95, 95, 70, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x181e44, side: THREE.BackSide, roughness: 1 })); wall.position.y = 30; env.add(wall);
    scatter(80, 10, 85, (x, z) => { const h = rnd(6, 22); env.add(M(G.cone(rnd(.8, 2.5), h, 6), 0x2a3468, { m: { roughness: 1 }, p: [x, 62 - h / 2, z], r: [PI, 0, 0] })); });
    scatter(46, 50, 90, (x, z) => { const h = rnd(2, 8), c = pick([0x55c8ff, 0x7a8cff, 0x66ffe0, 0xb070ff]); const cr = new THREE.Group(); for (let k = 0; k < 3; k++) cr.add(M(G.oct(rnd(.6, 1.4)), c, { m: { emissive: c, emissiveIntensity: .65, transparent: true, opacity: .88, roughness: .1 }, p: [rnd(-1, 1), h * .5 * (k ? .5 : 1), rnd(-1, 1)], s: [.6, h / 1.3 * (k ? .6 : 1), .6], r: [rnd(-.2, .2), 0, rnd(-.2, .2)] })); cr.position.set(x, 0, z); env.add(cr); });
    scatter(7, 30, 75, (x, z, a, i) => { const L = new THREE.PointLight(pick([0x55c8ff, 0x7a8cff]), 1.1, 38); L.position.set(x, 4, z); env.add(L); });
    scatter(40, 6, 46, (x, z) => { env.add(M(G.sph(.18, 6, 5), 0x66ffe0, { m: glowMat(0x44ddcc), p: [x, .2, z], s: [1, .6, 1], cast: false })); });
    const sp = ambient(160, 0x9fe0ff, .35, 1, 28, 60); envTick = (dt, t) => { for (let i = 0; i < sp.count; i++) { sp.arr[i * 3 + 1] += dt * .6; sp.arr[i * 3] += Math.sin(t + i) * dt * .3; if (sp.arr[i * 3 + 1] > 28) sp.arr[i * 3 + 1] = 1; } sp.geo.attributes.position.needsUpdate = true; };
  } else if (theme === "volcano") {
    const lava = new THREE.Mesh(new THREE.RingGeometry(55, 380, 48), new THREE.MeshStandardMaterial({ color: 0xff6a18, emissive: 0xff4400, emissiveIntensity: .9 })); lava.rotation.x = -PI / 2; lava.position.y = -.5; env.add(lava);
    scatter(45, 54, 120, (x, z) => { env.add(M(G.dod(rnd(1.2, 4)), 0x2c2224, { m: { roughness: 1 }, p: [x, 0, z], s: [1, 1.3, 1], r: [rnd(0, 3), rnd(0, 3), 0] })); });
    scatter(16, 40, 70, (x, z) => { const p = new THREE.Group(), h = rnd(4, 9); p.add(M(G.cyl(.7, 1.1, h, 5), 0x1c1618, { p: [0, h / 2, 0] }), M(G.cone(.75, 1.6, 5), 0xff7a1a, { m: glowMat(0xff5500), p: [0, h + .6, 0] })); p.position.set(x, 0, z); env.add(p); });
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + .5, v = new THREE.Group(); v.add(M(G.cone(55, 90, 12), 0x2a1a1c, { m: { roughness: 1 }, p: [0, 45, 0], cast: false }), M(G.cyl(14, 14, 3, 14), 0xff8a22, { m: glowMat(0xff5a00), p: [0, 90, 0], cast: false })); v.position.set(Math.cos(a) * 260, 0, Math.sin(a) * 260); env.add(v); }
    const em = ambient(260, 0xffa23c, .55, 0, 60, 80); const smoke = []; for (let i = 0; i < 12; i++) { const s = M(G.sph(rnd(10, 18), 8, 6), 0x2a1a1c, { m: { transparent: true, opacity: .55 }, p: [rnd(-200, 200), rnd(60, 100), rnd(-200, 200)], cast: false }); env.add(s); smoke.push(s); }
    envTick = (dt, t) => { for (let i = 0; i < em.count; i++) { em.arr[i * 3 + 1] += dt * (3 + (i % 5)); em.arr[i * 3] += Math.sin(t + i) * dt; if (em.arr[i * 3 + 1] > 60) em.arr[i * 3 + 1] = 0; } em.geo.attributes.position.needsUpdate = true; lava.material.emissiveIntensity = .75 + Math.sin(t * 2) * .2; smoke.forEach((s, i) => { s.position.x += dt * 2; if (s.position.x > 220) s.position.x = -220; }); };
  } else if (theme === "citadel") {
    const moon = new THREE.Group(); moon.add(M(G.sph(24, 24, 18), 0xeab6ff, { m: { emissive: 0xc070ff, emissiveIntensity: .75 }, cast: false }), M(G.sph(28, 20, 14), 0xa050ff, { m: { transparent: true, opacity: .25, emissive: 0xa050ff, emissiveIntensity: .6 }, cast: false })); moon.position.set(-90, 90, -200); env.add(moon);
    stars(0xefe0ff);
    for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2; env.add(M(G.box(2.6, 3.4 + (i % 2) * 1.2, 1.6), 0x3a2a58, { m: { roughness: .8 }, p: [Math.cos(a) * 53, 1.7, Math.sin(a) * 53], r: [0, -a + PI / 2, 0] })); }
    scatter(18, 62, 120, (x, z) => { const h = rnd(18, 42), s = new THREE.Group(); s.add(M(G.cyl(2.2, 3, h, 8), 0x2c2048, { m: { roughness: .8 }, p: [0, h / 2, 0] }), M(G.cone(3, 9, 8), 0x6a3aa8, { m: { emissive: 0x2a1060 }, p: [0, h + 4, 0] })); for (let k = 0; k < 4; k++) s.add(M(G.box(.8, 1.3, .1), 0xe08aff, { m: glowMat(0xc060ff), p: [0, 4 + k * h / 4.5, 2.5], cast: false })); s.position.set(x, 0, z); env.add(s); });
    scatter(10, 38, 45, (x, z, a) => { const t = new THREE.Group(); t.add(M(G.cyl(.15, .2, 3, 6), 0x1e1630, { p: [0, 1.5, 0] }), M(G.sph(.45, 8, 6), 0xe070ff, { m: glowMat(0xc040ff), p: [0, 3.2, 0], s: [.7, 1.2, .7] })); t.position.set(x, 0, z); env.add(t); const L = new THREE.PointLight(0xc060ff, .8, 18); L.position.set(x, 3.4, z); env.add(L); });
    const orbs = []; scatter(10, 20, 60, (x, z) => { const o = M(G.sph(.5), 0xff60c0, { m: glowMat(0xff40a0), p: [x, rnd(6, 16), z], cast: false }); env.add(o); orbs.push([o, rnd(0, 6)]); });
    envTick = (dt, t) => orbs.forEach(([o, p]) => o.position.y += Math.sin(t * 1.5 + p) * dt * 1.2);
  } else if (theme === "ice") {
    scatter(70, 52, 130, (x, z) => { const t = new THREE.Group(), h = rnd(6, 12); t.add(M(G.cyl(.3, .5, 2, 6), 0x5a4030, { p: [0, 1, 0] })); for (let k = 0; k < 4; k++) t.add(M(G.cone(3.2 - k * .7, h / 3, 8), k % 2 ? 0xf2fbff : 0x4a8a6a, { m: { roughness: .9 }, p: [0, 2.5 + k * h / 4.2, 0] })); t.position.set(x, 0, z); env.add(t); });
    scatter(26, 44, 100, (x, z) => { const h = rnd(3, 11), c = new THREE.Group(); for (let k = 0; k < 3; k++) c.add(M(G.cone(rnd(.6, 1.4), h * (k ? .6 : 1), 5), 0xaee8ff, { m: { transparent: true, opacity: .78, emissive: 0x4a9acc, emissiveIntensity: .35, roughness: .1 }, p: [rnd(-1, 1), h * (k ? .3 : .5), rnd(-1, 1)], r: [rnd(-.25, .25), 0, rnd(-.25, .25)] })); c.position.set(x, 0, z); env.add(c); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .3, m = new THREE.Group(); m.add(M(G.cone(rnd(55, 85), rnd(90, 150), 6), 0x9cc6e8, { cast: false, p: [0, 40, 0] }), M(G.cone(rnd(20, 30), 35, 6), 0xffffff, { cast: false, p: [0, 105, 0] })); m.position.set(Math.cos(a) * 270, 0, Math.sin(a) * 270); env.add(m); }
    for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(G.pl(260, 60), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x66ffc8 : 0x88aaff, transparent: true, opacity: .16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); p.position.set(-120 + i * 80, 120 + i * 6, -230 + i * 12); p.rotation.y = .3 - i * .15; env.add(p); }
    const sn = ambient(700, 0xffffff, .38, 0, 45, 70); envTick = (dt, t) => { for (let i = 0; i < sn.count; i++) { sn.arr[i * 3 + 1] -= dt * (2 + i % 4); sn.arr[i * 3] += Math.sin(t + i) * dt * .8; if (sn.arr[i * 3 + 1] < 0) sn.arr[i * 3 + 1] = 45; } sn.geo.attributes.position.needsUpdate = true; };
  } else {
    gm.material.map = canvasTex(0xf4eadc, 14, true); gm.material.needsUpdate = true;
    env.add(M(G.cyl(62, 58, 6, 48), 0xe2d2b4, { p: [0, -3.1, 0], cast: false }), M(G.tor(60.5, .6), 0xffd84a, { m: { metalness: .9, roughness: .25, emissive: 0x664400 }, p: [0, .05, 0], r: [PI / 2, 0, 0], cast: false }));
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, c = new THREE.Group(); c.add(M(G.cyl(1.2, 1.4, 14, 12), 0xf4ecd8, { m: { roughness: .35 }, p: [0, 7, 0] }), M(G.box(3.4, 1, 3.4), 0xe0b838, { m: { metalness: .8, roughness: .3 }, p: [0, 14.5, 0] }), M(G.box(3, 1, 3), 0xe0b838, { m: { metalness: .8 }, p: [0, .5, 0] }), M(G.sph(.7), 0xfff0a0, { m: glowMat(0xffd84a), p: [0, 16.2, 0] })); c.position.set(Math.cos(a) * 55, 0, Math.sin(a) * 55); env.add(c); }
    const sunM = new THREE.Group(); sunM.add(M(G.sph(30, 24, 18), 0xfff2b0, { m: { emissive: 0xffe080, emissiveIntensity: 1 }, cast: false }), M(G.sph(42, 20, 14), 0xffd070, { m: { transparent: true, opacity: .25, emissive: 0xffc060 }, cast: false })); sunM.position.set(120, 110, -260); env.add(sunM);
    const cl = []; for (let i = 0; i < 90; i++) { const c = new THREE.Group(); const hi = i < 70 ? rnd(-30, -6) : rnd(40, 100); for (let k = 0; k < 4; k++) c.add(M(G.sph(rnd(6, 12), 8, 6), i < 70 ? 0xffffff : 0xfff4e0, { m: { emissive: 0x887766, roughness: 1 }, p: [k * 8 - 12, rnd(-1, 2), rnd(-3, 3)], s: [1.3, .55, 1], cast: false })); const a = rnd(0, PI * 2), r = rnd(70, 260); c.position.set(Math.cos(a) * r, hi, Math.sin(a) * r); env.add(c); cl.push(c); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .2, r = rnd(95, 170), isl = new THREE.Group(); isl.add(M(G.cone(rnd(10, 18), rnd(14, 22), 8), 0x8a7a6a, { p: [0, -8, 0], r: [PI, 0, 0], cast: false }), M(G.cyl(rnd(12, 20), rnd(12, 20), 2, 14), 0x7ac84a, { cast: false })); for (let k = 0; k < 3; k++) isl.add(M(G.cyl(.4, .6, 5, 6), 0xf0e6d0, { p: [rnd(-6, 6), 3.5, rnd(-6, 6)], cast: false })); isl.position.set(Math.cos(a) * r, rnd(0, 30), Math.sin(a) * r); env.add(isl); cl.push(isl); }
    const gl = ambient(120, 0xfff0a0, .5, 1, 25, 60);
    envTick = (dt, t) => { cl.forEach((c, i) => { c.position.y += Math.sin(t * .5 + i) * dt * .5; }); for (let i = 0; i < gl.count; i++) { gl.arr[i * 3 + 1] += dt * 1.2; if (gl.arr[i * 3 + 1] > 25) gl.arr[i * 3 + 1] = 1; } gl.geo.attributes.position.needsUpdate = true; };
  }
}

/* ------------------------------ HIỆU ỨNG (FX) ------------------------------ */
const MAXP = 2200, pPos = new Float32Array(MAXP * 3), pCol = new Float32Array(MAXP * 3);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const pPoints = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .5, vertexColors: true, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
pPoints.frustumCulled = false; scene.add(pPoints);
let parts = [];
function burst(x, y, z, color, n, spd, life, grav = 12, up = 2) {
  const c = new THREE.Color(color);
  for (let i = 0; i < n; i++) {
    if (parts.length >= MAXP) parts.shift();
    const a = rnd(0, PI * 2), e = rnd(-.2, 1), s = rnd(.3, 1) * spd;
    parts.push({ x, y, z, vx: Math.cos(a) * s * (1 - e * .4), vy: e * s + up, vz: Math.sin(a) * s * (1 - e * .4), life: rnd(.6, 1) * life, max: life, r: c.r, g: c.g, b: c.b, gr: grav });
  }
}
function updateParts(dt) {
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } }
  for (const p of parts) {
    p.vy -= p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05) { p.y = .05; p.vy *= -.3; }
    const k = clamp(p.life / p.max, 0, 1); pPos[n * 3] = p.x; pPos[n * 3 + 1] = p.y; pPos[n * 3 + 2] = p.z;
    pCol[n * 3] = p.r * k; pCol[n * 3 + 1] = p.g * k; pCol[n * 3 + 2] = p.b * k; n++;
  }
  pGeo.setDrawRange(0, n); pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}
let fxs = []; // {mesh,t,max,upd}
function addFx(mesh, max, upd) { scene.add(mesh); fxs.push({ mesh, t: max, max, upd }); }
function updateFx(dt) {
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i]; f.t -= dt; const k = 1 - clamp(f.t / f.max, 0, 1);
    if (f.t <= 0) { scene.remove(f.mesh); disposeGroup(f.mesh); fxs.splice(i, 1); continue; }
    f.upd && f.upd(k, f.mesh);
  }
}
function shockwave(x, z, radius, color, dur = .4, y = .15) {
  const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.rotation.x = -PI / 2; m.position.set(x, y, z); addFx(m, dur, (k, me) => { me.scale.setScalar(Math.max(.2, radius * k)); me.material.opacity = .9 * (1 - k); });
}
function beam(pts, color, w, dur) {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = a.distanceTo(b);
    for (const [ww, col, op] of [[w * 3, color, .35], [w, 0xffffff, 1]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, ww, L + ww), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, fog: false, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); g.add(m);
    }
  }
  addFx(g, dur, (k, me) => me.children.forEach((c, i) => c.material.opacity = (i % 2 ? 1 : .35) * (1 - k)));
}
function lightning(x, z, color = 0x7fe8ff) {
  const pts = [], top = 34, N = 9; for (let i = 0; i <= N; i++) { const t = i / N; pts.push(new THREE.Vector3(x + (i === N ? 0 : rnd(-1.6, 1.6)) * (1 - t * .3), top * (1 - t), z + (i === N ? 0 : rnd(-1.6, 1.6)))); }
  beam(pts, color, .14, .3);
  for (let b = 0; b < 3; b++) { const s = pts[ri(2, 6)], e = s.clone().add(new THREE.Vector3(rnd(-5, 5), -rnd(3, 7), rnd(-5, 5))); beam([s, e], color, .07, .25); }
  shockwave(x, z, 2.6, color, .28); burst(x, .5, z, color, 16, 9, .5, 14, 3);
  const L = new THREE.PointLight(color, 3, 30); L.position.set(x, 3, z); addFx(L, .25, (k, me) => me.intensity = 3 * (1 - k)); shake(.2, .25);
}
function slashFx(x, z, ry, r, color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r * .45, r, 28, 1, -PI / 2 - 1.15, 2.3), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  m.rotation.x = -PI / 2; const g = new THREE.Group(); g.add(m); g.position.set(x, 1.1, z); g.rotation.y = ry;
  addFx(g, .18, (k, me) => { me.children[0].material.opacity = .85 * (1 - k); me.scale.setScalar(.85 + k * .3); me.rotation.y = ry + (k - .5) * .9; });
}
let fires = []; // {x,z,r,t,tick,owner,dmg,mesh}
function spawnFire(x, z, r, owner, dmg, dur = 2.4) {
  const g = new THREE.Group(); const n = 10;
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, rr = r * (i % 2 ? .45 : .8); const f = new THREE.Group(); f.add(M(G.cone(.7, 2.2, 6), 0xe8481a, { m: glowMat(0xe83a00, .92), cast: false, p: [0, 1.1, 0] }), M(G.cone(.4, 1.5, 6), 0xffd23c, { m: glowMat(0xffc000, .95), cast: false, p: [0, .75, 0] })); f.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); f.userData.ph = rnd(0, 6); g.add(f); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: owner === "player" ? 0xff7a1a : 0xff2a2a, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); disc.rotation.x = -PI / 2; disc.position.y = .08; g.add(disc);
  g.position.set(x, 0, z); scene.add(g);
  const L = new THREE.PointLight(0xff7a20, 1.6, r * 4); L.position.set(0, 1.5, 0); g.add(L);
  fires.push({ x, z, r, t: dur, max: dur, tick: .1, owner, dmg, mesh: g, parts: 0 });
}
let shakeT = 0, shakeI = 0;
function shake(d, i) { shakeT = Math.max(shakeT, d); shakeI = Math.max(shakeI, i); }
function explosion(x, y, z, r) {
  shockwave(x, z, r * 1.1, 0xffb441, .38, .2); shockwave(x, z, r * .65, 0xfff2a0, .26, .25);
  burst(x, y, z, 0xf55a1e, 30, 14, .8, 14, 4); burst(x, y, z, 0xffcf40, 24, 10, .7, 10, 5); burst(x, y, z, 0x55555a, 14, 8, 1, 6, 3);
  const L = new THREE.PointLight(0xffa040, 4, r * 5); L.position.set(x, y + 1, z); addFx(L, .35, (k, me) => me.intensity = 4 * (1 - k));
  const fb = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: .85, fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); fb.position.set(x, y + .8, z);
  addFx(fb, .3, (k, me) => { me.scale.setScalar(r * .35 * (.4 + k)); me.material.opacity = .85 * (1 - k); });
  shake(.3, .55); sfx("boom");
}
/* chữ nổi DOM */
let texts = [];
function addText(x, y, z, txt, color = "#fff", big = false) {
  const el = document.createElement("div"); el.className = "ft" + (big ? " big" : ""); el.textContent = txt; el.style.color = color; $("ft").appendChild(el);
  texts.push({ el, v: new THREE.Vector3(x, y, z), t: 1, life: 1 });
}
function updateTexts(dt) {
  const w = window.innerWidth, h = window.innerHeight;
  for (let i = texts.length - 1; i >= 0; i--) {
    const f = texts[i]; f.t -= dt; f.v.y += 1.5 * dt;
    if (f.t <= 0) { f.el.remove(); texts.splice(i, 1); continue; }
    const p = f.v.clone().project(camera);
    if (p.z > 1) { f.el.style.display = "none"; continue; }
    f.el.style.display = ""; f.el.style.left = ((p.x * .5 + .5) * w) + "px"; f.el.style.top = ((-p.y * .5 + .5) * h) + "px"; f.el.style.opacity = Math.min(1, f.t * 2);
  }
}
function clearFx() {
  parts = []; fxs.forEach(f => { scene.remove(f.mesh); disposeGroup(f.mesh); }); fxs = [];
  fires.forEach(f => { scene.remove(f.mesh); disposeGroup(f.mesh); }); fires = [];
  texts.forEach(f => f.el.remove()); texts = []; shakeT = 0;
}
