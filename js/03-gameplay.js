/* ------------------------------ TRẠNG THÁI TRÒ CHƠI ------------------------------ */
let state = "menu", prevBeforeSettings = "menu", shopTab = "swords", selStage = 1, T = 0;
let hero = null, shopPreview = {}, showcaseTheme = "forest", showcaseAng = 0;
let P = null, run = null, enemies = [], projs = [], bombs = [], drops = [], chests = [], barrels = [], delayed = [];
const keys = {}; let mouseDown = false, camYaw = 0, rightDrag = false;
const A_R = 46;

function heroOpts() {
  return { gender: S.gender, armor: shopPreview.armor ? byId(ARMORS, shopPreview.armor) : curArmor(), cape: shopPreview.cape ? byId(CAPES, shopPreview.cape) : curCape(),
    sword: shopPreview.sword ? byId(SWORDS, shopPreview.sword) : curSword(), ranged: shopPreview.ranged ? byId(RANGED, shopPreview.ranged) : curRanged() };
}
function setHero(slot = 0) {
  const keep = hero ? { p: hero.position.clone(), r: hero.rotation.y } : null;
  if (hero) { scene.remove(hero); disposeGroup(hero); }
  const o = heroOpts(); const useR = slot === 1 || (state !== "playing" && state !== "pause" && state !== "end" && !!shopPreview.ranged && !shopPreview.sword);
  hero = buildHero(o.gender, o.armor, o.cape, useR ? o.ranged : o.sword, useR);
  hero.scale.setScalar(1.12); scene.add(hero);
  if (keep) { hero.position.copy(keep.p); hero.rotation.y = keep.r; }
  hero.userData.slot = useR ? 1 : 0;
}
function applyShowcaseOffset() {
  if (state === "playing" || state === "pause" || state === "end") { camera.clearViewOffset(); return; }
  const w = window.innerWidth, h = window.innerHeight, wide = state === "menu" ? -.2 : (state === "shop" ? -.24 : (state === "map" ? 0 : 0));
  camera.setViewOffset(w, h, w * wide, 0, w, h);
}
function enterShowcase(theme) {
  clearRun(); buildEnv(theme || "forest"); showcaseTheme = theme || "forest";
  if (!hero) setHero(0);
  hero.position.set(0, 0, 0); applyShowcaseOffset();
}
function clearRun() {
  enemies.forEach(e => { scene.remove(e.mesh); disposeGroup(e.mesh); }); enemies = [];
  projs.forEach(p => { scene.remove(p.mesh); disposeGroup(p.mesh); }); projs = [];
  bombs.forEach(b => { scene.remove(b.mesh); disposeGroup(b.mesh); }); bombs = [];
  drops.forEach(d => { scene.remove(d.mesh); disposeGroup(d.mesh); }); drops = [];
  chests.forEach(c => { scene.remove(c.mesh); disposeGroup(c.mesh); }); chests = [];
  barrels.forEach(b => { scene.remove(b.mesh); disposeGroup(b.mesh); }); barrels = [];
  delayed = []; clearFx();
}
function setState(s) {
  state = s; renderScreen();
  if (s === "menu") { shopPreview = {}; enterShowcase("forest"); setHero(0); hero.position.set(0, 0, 0); }
  else if (s === "map") { shopPreview = {}; enterShowcase(STAGES[selStage - 1].theme); setHero(0); }
  else if (s === "shop") { enterShowcase(showcaseTheme); setHero(0); }
  else if (s === "board" || s === "settings") { if (!(s === "settings" && prevBeforeSettings === "pause")) enterShowcase(showcaseTheme); }
  applyShowcaseOffset();
}

/* ------------------------------ BẮT ĐẦU MÀN ------------------------------ */
function startStage(id) {
  selStage = id; const st = STAGES[id - 1];
  clearRun(); shopPreview = {}; buildEnv(st.theme); camera.clearViewOffset();
  const a = curArmor(), cp = curCape();
  P = { x: 0, z: 6, y: 0, vy: 0, ry: PI, ground: true, lives: 3, maxLives: 3, shield: a.shield, maxShield: a.shield, inv: 0, atkCd: 0, atkAnim: 0, walk: 0, spd: 0,
    cdFire: 0, cdLight: 0, cdBomb: 0, slot: 0, power: 0, speed: (275 + a.speed + cp.speed) / 36, flash: 0, cdSwitch: 0 };
  camYaw = 0; run = { stage: st, wave: 0, bossSpawned: false, score: 0, goldEarned: 0, kills: 0, newHigh: false, win: false, banner: "", bannerT: 0, cleared: false };
  setHero(0); hero.position.set(P.x, 0, P.z);
  const gm = Math.random;
  for (let i = 0; i < 3; i++) { const an = (i / 3) * PI * 2 + rnd(0, 1), r = rnd(18, 36); spawnChest(Math.cos(an) * r, Math.sin(an) * r); }
  const nb = 2 + Math.floor(id / 2); for (let i = 0; i < nb; i++) { const an = rnd(0, PI * 2), r = rnd(10, 38); spawnBarrel(Math.cos(an) * r, Math.sin(an) * r); }
  spawnWave(); state = "playing"; renderScreen(); buildHud();
}
function spawnChest(x, z) {
  const g = new THREE.Group(); const lid = new THREE.Group(); lid.position.set(0, .75, -.45);
  g.add(M(G.box(1.5, .75, 1), 0x8f5a2a, { p: [0, .38, 0] }), M(G.box(1.56, .12, 1.06), 0xf5c841, { m: { metalness: .8, roughness: .3 }, p: [0, .45, 0] }), M(G.box(.2, .26, .1), 0xf5c841, { m: { metalness: .8 }, p: [0, .6, .52] }));
  lid.add(M(G.cyl(.5, .5, 1.5, 12, 1), 0x9a6232, { p: [0, .22, .45], r: [0, 0, PI / 2], s: [1, 1, 1] }), M(G.box(1.56, .1, .1), 0xf5c841, { p: [0, .3, .45] })); g.add(lid);
  g.position.set(x, 0, z); g.rotation.y = rnd(0, PI * 2); scene.add(g);
  const sp = M(G.oct(.12), 0xfff59a, { m: glowMat(0xffee66), p: [0, 1.5, 0], cast: false }); g.add(sp);
  chests.push({ mesh: g, lid, spark: sp, x, z, opened: false, r: 1.1, anim: rnd(0, 6) });
}
function spawnBarrel(x, z) {
  const g = new THREE.Group();
  g.add(M(G.cyl(.55, .55, 1.3, 14), 0xc6342a, { p: [0, .65, 0] }), M(G.tor(.55, .05), 0xf0be3c, { m: { metalness: .8 }, p: [0, .3, 0], r: [PI / 2, 0, 0] }), M(G.tor(.55, .05), 0xf0be3c, { m: { metalness: .8 }, p: [0, 1.0, 0], r: [PI / 2, 0, 0] }), M(G.cyl(.15, .15, .05, 8), 0xffe66e, { m: glowMat(0xffcc33), p: [0, 1.31, 0] }));
  g.position.set(x, 0, z); scene.add(g); barrels.push({ mesh: g, x, z, r: .8, exploded: false });
}
function spawnEnemy(type, x, z, scale) {
  const c = MONSTERS[type]; const mesh = buildMonster(type); mesh.position.set(x, 0, z); scene.add(mesh);
  const e = { mesh, type, name: c.name, max: Math.floor(c.hp * scale), hp: Math.floor(c.hp * scale), speed: c.speed / 30, r: c.radius / 30, color: c.color, score: c.score, gold: c.gold, ranged: c.ranged, proj: c.proj || 0xff7878, fire: !!c.fire,
    x, z, kx: 0, kz: 0, flash: 0, shootT: rnd(1.4, 2.8), anim: rnd(0, 6), hover: type === "imp" ? 1.2 : 0, boss: false, slow: 0, ry: 0, atkAnim: 0, hitCd: 0, jumpT: rnd(1, 3) };
  enemies.push(e); return e;
}
function spawnWave() {
  const st = run.stage;
  if (run.wave < st.waves.length) {
    const sc = 1 + (st.id - 1) * .18;
    for (const [type, n] of st.waves[run.wave]) for (let i = 0; i < n; i++) {
      let x, z, tries = 0; do { const a = rnd(0, PI * 2), r = rnd(22, 40); x = Math.cos(a) * r; z = Math.sin(a) * r; tries++; } while (Math.hypot(x - P.x, z - P.z) < 16 && tries < 20);
      spawnEnemy(type, x, z, sc); burst(x, .5, z, MONSTERS[type].color, 8, 5, .5, 4, 2);
    }
    banner(`Đợt Quái ${run.wave + 1} / ${st.waves.length}`);
  } else if (!run.bossSpawned) {
    run.bossSpawned = true; const c = st.boss, mesh = buildBoss(c); mesh.position.set(0, 0, -26); scene.add(mesh);
    const b = { mesh, boss: true, id: c.id, name: c.name, max: c.hp, hp: c.hp, speed: c.speed / 30, r: c.radius / 30, color: c.color, accent: c.accent, score: c.score, gold: [c.gold, c.gold], pattern: c.pattern, x: 0, z: -26, kx: 0, kz: 0, flash: 0, anim: 0, hover: 0, slow: 0, ry: 0, atkAnim: 0, actT: 1.8, dashT: 0, dx: 0, dz: 0, ranged: false, hitCd: 0 };
    enemies.push(b); run.boss = b; banner(`CẢNH BÁO BOSS: ${c.name.toUpperCase()}!`, 2.8);
    explosion(0, 2, -26, 7); shockwave(0, -26, 18, c.accent, .8);
  }
}
function banner(t, d = 2) { run.banner = t; run.bannerT = d; const b = $("banner"); if (b) { b.textContent = t; b.style.opacity = 1; } }

/* ------------------------------ CHIẾN ĐẤU ------------------------------ */
const dmgMul = () => (P.power > 0 ? 1.4 : 1);
function nearest(maxD, fromX = P.x, fromZ = P.z) {
  let best = null, bd = maxD; for (const e of enemies) { const d = Math.hypot(e.x - fromX, e.z - fromZ) - e.r; if (d < bd) { bd = d; best = e; } } return best;
}
function damageEnemy(e, dmg, kx = 0, kz = 0, text = null, col = "#fff") {
  if (e.hp <= 0) return; e.hp -= dmg; e.flash = .14; e.kx += kx; e.kz += kz;
  addText(e.x, 2.6 + (e.boss ? 3 : 0), e.z, text || String(Math.round(dmg)), col, true);
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  const i = enemies.indexOf(e); if (i < 0) return; enemies.splice(i, 1);
  scene.remove(e.mesh); disposeGroup(e.mesh); run.kills++;
  burst(e.x, 1, e.z, e.boss ? e.accent : e.color, e.boss ? 60 : 20, e.boss ? 16 : 9, .9, 12, 4);
  run.score += e.score; if (S.high_score < run.score) { S.high_score = run.score; run.newHigh = true; }
  if (e.boss) {
    explosion(e.x, 2, e.z, 9); run.boss = null;
    const gold = e.gold[0] + run.stage.reward; S.gold += gold; run.goldEarned += gold;
    if (!S.cleared_stages.includes(run.stage.id)) S.cleared_stages.push(run.stage.id);
    const nx = run.stage.id + 1; if (nx <= STAGES.length && !S.unlocked_stages.includes(nx)) S.unlocked_stages.push(nx);
    S.cleared_stages.sort((a, b) => a - b); S.unlocked_stages.sort((a, b) => a - b);
    recordBoard(true); run.win = true; sfx("win"); save();
    setTimeout(() => { if (state === "ending" && run && run.win) { state = "end"; renderScreen(); } }, 1400); state = "ending";
    return;
  }
  const gv = ri(e.gold[0], e.gold[1]); spawnDrop(e.x, e.z, "coin", gv, `+${gv} Vàng`);
  const roll = Math.random();
  if (roll < .25) spawnDrop(e.x + .5, e.z, "potion", 1, "+1 Bình Máu"); else if (roll < .45) spawnDrop(e.x - .5, e.z, "gem", 75, "+75 Điểm");
  else if (roll < .58) spawnDrop(e.x, e.z, "scroll_fire", 1, "Hồi chiêu Lửa!"); else if (roll < .70) spawnDrop(e.x, e.z, "scroll_lightning", 1, "Hồi chiêu Sét!"); else if (roll < .76) spawnDrop(e.x, e.z, "gear", 1, "Trang bị rơi!");
}
function recordBoard(victory) {
  if (run.score <= 0) return;
  S.high_score = Math.max(S.high_score, run.score);
  const d = new Date(), p = n => String(n).padStart(2, "0");
  S.leaderboard.push({ name: S.player_name, score: run.score, stage: run.stage.id, gender: S.gender, victory, date: `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}` });
  S.leaderboard.sort((a, b) => b.score - a.score); S.leaderboard = S.leaderboard.slice(0, 10); save();
}
function spawnDrop(x, z, kind, value, label) {
  const g = new THREE.Group();
  if (kind === "coin") g.add(M(G.cyl(.3, .3, .08, 14), 0xfacd32, { m: { metalness: .9, roughness: .2, emissive: 0x664400 }, r: [PI / 2, 0, 0], cast: false }));
  else if (kind === "potion") g.add(M(G.sph(.28), 0xe63748, { m: glowMat(0xaa1020, .9), p: [0, 0, 0] }), M(G.cyl(.09, .09, .22, 8), 0xdceaff, { p: [0, .3, 0] }));
  else if (kind === "gem") g.add(M(G.oct(.3), 0x6edcff, { m: glowMat(0x33aaff, .9) }));
  else if (kind === "scroll_fire") g.add(M(G.cyl(.14, .14, .6, 8), 0xff7828, { m: glowMat(0xff4400), r: [0, 0, PI / 2] }), M(G.sph(.12), 0xffe65a, { m: glowMat(0xffaa00) }));
  else if (kind === "scroll_lightning") g.add(M(G.cyl(.14, .14, .6, 8), 0x50c3ff, { m: glowMat(0x2299ff), r: [0, 0, PI / 2] }), M(G.sph(.12), 0xffffb4, { m: glowMat(0xffff66) }));
  else g.add(M(G.box(.45, .45, .45), 0xfaca46, { m: { metalness: .8, emissive: 0x886600, emissiveIntensity: .6 } }), M(G.tor(.4, .03), 0xffffff, { m: glowMat(0xffffff), r: [PI / 2, 0, 0] }));
  g.position.set(x, .6, z); scene.add(g);
  drops.push({ mesh: g, x, z, y: .8, vy: 6, vx: rnd(-2, 2), vz: rnd(-2, 2), kind, value, label, life: 22, anim: rnd(0, 6) });
}
function hitPlayer(by) {
  if (P.inv > 0 || state !== "playing") return;
  P.inv = 1.15; P.flash = 1.15;
  if (P.shield > 0) { P.shield--; sfx("hit"); shake(.15, .3); addText(P.x, 3.3, P.z, "Giáp chắn đòn!", "#78dcff", true); burst(P.x, 1.3, P.z, 0x78dcff, 14, 6, .4, 4, 2); return; }
  P.lives = Math.max(0, P.lives - 1); sfx("hurt"); shake(.25, .6); addText(P.x, 3.3, P.z, "-1 Mạng!", "#ff5560", true);
  const f = $("flash"); f.style.transition = "none"; f.style.opacity = 1; requestAnimationFrame(() => { f.style.transition = "opacity .5s"; f.style.opacity = 0; });
  if (P.lives <= 0) {
    recordBoard(false); run.win = false; sfx("lose"); state = "ending"; flashHero = true;
    setTimeout(() => { if (state === "ending") { state = "end"; renderScreen(); } }, 900);
  }
}
let flashHero = false;
function explode(x, z, r, dmg, label = true) {
  explosion(x, .6, z, r);
  for (const e of enemies.slice()) if (Math.hypot(e.x - x, e.z - z) <= r + e.r) damageEnemy(e, dmg * dmgMul(), (e.x - x) * .8, (e.z - z) * .8, label ? `NỔ -${Math.round(dmg * dmgMul())}!` : null, "#ffe673");
  for (const b of barrels.slice()) if (!b.exploded && Math.hypot(b.x - x, b.z - z) <= r) barrelBoom(b);
}
function barrelBoom(b) {
  if (b.exploded) return; b.exploded = true; scene.remove(b.mesh); disposeGroup(b.mesh);
  setTimeout(() => { if (run) explode(b.x, b.z, 5, 85); }, 60);
}
function swordAttack() {
  if (P.atkCd > 0 || P.slot !== 0) return; const sw = curSword(); P.atkCd = sw.cooldown; P.atkAnim = 1; sfx("slash");
  const R = sw.range / 28, tg = nearest(R * 1.7);
  if (tg) P.ry = Math.atan2(tg.x - P.x, tg.z - P.z);
  const fx = Math.sin(P.ry), fz = Math.cos(P.ry);
  slashFx(P.x + fx * .3, P.z + fz * .3, P.ry, R * .95, sw.color);
  let hit = false;
  for (const e of enemies.slice()) {
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > R + e.r) continue;
    if ((dx * fx + dz * fz) < -.8 && d > e.r + 1) continue;
    hit = true; let dmg = sw.damage * dmgMul(), txt = null, col = "#fff";
    if (sw.element === "dark" && Math.random() < .25) { dmg *= 2; txt = `CHÍ MẠNG ${Math.round(dmg)}!`; col = "#e090ff"; }
    damageEnemy(e, dmg, fx * 6, fz * 6, txt, col); burst(e.x, 1.4, e.z, sw.color, 10, 7, .35, 8, 2);
    const el = sw.element;
    if (el === "fire" || el === "all") spawnFire(e.x, e.z, 2.3, "player", 12, 2);
    if (el === "lightning" || el === "all") { lightning(e.x, e.z); sfx("lightning"); }
    if (el === "ice") { e.slow = 2.2; burst(e.x, 1.2, e.z, 0xbdf0ff, 12, 6, .6, 3, 2); }
  }
  for (const b of barrels.slice()) if (!b.exploded && Math.hypot(b.x - P.x, b.z - P.z) <= R + b.r) { barrelBoom(b); hit = true; }
  for (const c of chests) if (!c.opened && Math.hypot(c.x - P.x, c.z - P.z) <= R + c.r) openChest(c);
  if (hit) sfx("hit");
}
function rangedAttack() {
  if (P.atkCd > 0 || P.slot !== 1) return; const w = curRanged(); P.atkCd = w.cooldown; P.atkAnim = 1; sfx("shoot");
  const tg = nearest(w.range / 20); if (tg) P.ry = Math.atan2(tg.x - P.x, tg.z - P.z);
  const spreadN = w.pellets, sp = w.type === "shotgun" ? .2 : (w.pellets > 1 ? .13 : 0);
  const sx = Math.sin(P.ry), sz = Math.cos(P.ry);
  for (let i = 0; i < spreadN; i++) {
    const a = P.ry + (i - (spreadN - 1) / 2) * sp, v = w.speed / 20, r = w.type === "cannon" ? .55 : (w.type === "staff" ? .42 : .22);
    const col = w.color, m = new THREE.Group();
    if (w.type === "bow") m.add(M(G.cyl(.04, .04, .9, 6), col, { m: glowMat(col, .9), r: [PI / 2, 0, 0], cast: false }), M(G.cone(.1, .25, 5), 0xffffff, { m: glowMat(col), p: [0, 0, .5], r: [PI / 2, 0, 0], cast: false }));
    else m.add(M(G.sph(r, 10, 8), col, { m: glowMat(col, .95), cast: false }), M(G.sph(r * .5, 8, 6), 0xffffff, { m: glowMat(0xffffff), cast: false }));
    const ox = P.x + Math.sin(a) * 1.1, oz = P.z + Math.cos(a) * 1.1; m.position.set(ox, 1.55, oz); m.rotation.y = a; scene.add(m);
    projs.push({ mesh: m, x: ox, y: 1.55, z: oz, vx: Math.sin(a) * v, vz: Math.cos(a) * v, owner: "player", dmg: w.damage * dmgMul(), pierce: w.pierce, hit: new Set(), life: w.range / w.speed * 1.15, el: w.element, r: r + .25, col, w });
  }
  burst(P.x + sx * 1.2, 1.6, P.z + sz * 1.2, w.color, 6, 5, .2, 2, 1);
}
function attackAction() { if (P.slot === 0) swordAttack(); else rangedAttack(); }
function castFire() {
  if (P.cdFire > 0) return; P.cdFire = 2.4; const fx = Math.sin(P.ry), fz = Math.cos(P.ry);
  spawnFire(P.x + fx * 4.4, P.z + fz * 4.4, 3.4, "player", 18, 2.6); sfx("fire");
  const m = M(G.sph(.45, 10, 8), 0xff7323, { m: glowMat(0xff4400, .95), cast: false }); m.position.set(P.x + fx, 1.5, P.z + fz); scene.add(m);
  projs.push({ mesh: m, x: m.position.x, y: 1.5, z: m.position.z, vx: fx * 22, vz: fz * 22, owner: "player", dmg: 45 * dmgMul(), pierce: 1, hit: new Set(), life: 2, el: "fire", r: .8, col: 0xff7323 });
}
function castLightning() {
  if (P.cdLight > 0) return; P.cdLight = 3.6; const tg = enemies.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, 3);
  sfx("lightning"); if (!tg.length) { lightning(P.x + Math.sin(P.ry) * 6, P.z + Math.cos(P.ry) * 6); return; }
  tg.forEach((e, i) => setTimeout(() => { if (run && enemies.includes(e)) { lightning(e.x, e.z); damageEnemy(e, 54 * dmgMul(), 0, 0, `SÉT -${Math.round(54 * dmgMul())}!`, "#8fe8ff"); } }, i * 90));
}
function castBomb() {
  if (P.cdBomb > 0) return; P.cdBomb = 4; const fx = Math.sin(P.ry), fz = Math.cos(P.ry);
  const m = new THREE.Group(); m.add(M(G.sph(.4, 12, 10), 0x2c2f3c, { m: { metalness: .6 } }), M(G.cyl(.06, .06, .3, 6), 0xd9aa3a, { p: [0, .42, 0] }), M(G.sph(.1), 0xff9933, { m: glowMat(0xff6600), p: [0, .62, 0] }));
  m.position.set(P.x + fx, 1.4, P.z + fz); scene.add(m); bombs.push({ mesh: m, x: m.position.x, y: 1.4, z: m.position.z, vx: fx * 12, vy: 9, vz: fz * 12, fuse: .95 }); sfx("slash");
}
function usePotion() {
  if (S.potions <= 0) return addText(P.x, 3.2, P.z, "Hết bình máu!", "#ff8888");
  if (P.lives >= P.maxLives) return addText(P.x, 3.2, P.z, "Đã đầy mạng!", "#ffe078");
  S.potions--; P.lives++; sfx("heal"); burst(P.x, 1.4, P.z, 0xff5578, 18, 6, .6, -2, 3); addText(P.x, 3.3, P.z, "+1 Mạng!", "#78ff96", true); save();
}
function useElixir() { if (S.elixirs <= 0) return addText(P.x, 3.2, P.z, "Hết thuốc!", "#ff8888"); S.elixirs--; P.power = 20; sfx("item"); burst(P.x, 1.4, P.z, 0xff4040, 24, 7, .8, -2, 3); addText(P.x, 3.3, P.z, "CUỒNG LỰC +40%!", "#ff7a7a", true); save(); }
function useCharm() { if (S.charms <= 0) return addText(P.x, 3.2, P.z, "Hết bùa!", "#ff8888"); S.charms--; P.cdFire = P.cdLight = P.cdBomb = 0; sfx("item"); burst(P.x, 1.4, P.z, 0x88ff88, 22, 7, .8, -2, 3); addText(P.x, 3.3, P.z, "Hồi chiêu!", "#9fffa0", true); save(); }
function useScroll() { if (S.scrolls <= 0) return addText(P.x, 3.2, P.z, "Hết cuộn!", "#ff8888"); S.scrolls--; P.maxShield += 2; P.shield += 2; sfx("item"); burst(P.x, 1.4, P.z, 0x78dcff, 22, 7, .8, -2, 3); addText(P.x, 3.3, P.z, "+2 Giáp!", "#78dcff", true); save(); }
function switchSlot() { if (P.cdSwitch > 0) return; P.slot = 1 - P.slot; P.cdSwitch = .25; sfx("switch"); setHero(P.slot); hero.position.set(P.x, P.y, P.z); hero.rotation.y = P.ry; }
function openChest(c) {
  if (c.opened) return; c.opened = true; sfx("chest"); burst(c.x, 1.2, c.z, 0xffdc5a, 26, 8, .8, 8, 4);
  const gold = ri(40, 70) * run.stage.id; S.gold += gold; run.goldEarned += gold; run.score += 120;
  addText(c.x, 3, c.z, `Rương: +${gold} Vàng!`, "#ffe14b", true);
  if (!grantGear(c.x, c.z)) { S.potions++; addText(c.x, 3.8, c.z, "+1 Bình Hồi Máu!", "#ff82a0"); }
  save();
}
function grantGear(x, z) {
  const uS = SWORDS.filter(s => !S.owned_swords.includes(s.id) && s.price <= 700), uA = ARMORS.filter(a => !S.owned_armors.includes(a.id) && a.price <= 500), uR = RANGED.filter(r => !S.owned_ranged.includes(r.id) && r.price <= 560);
  const cand = []; if (uS.length) cand.push(["s", uS[0]]); if (uA.length) cand.push(["a", uA[0]]); if (uR.length) cand.push(["r", uR[0]]);
  if (!cand.length) return false; const [k, it] = pick(cand);
  if (k === "s") { S.owned_swords.push(it.id); S.equipped_sword = it.id; } else if (k === "a") { S.owned_armors.push(it.id); S.equipped_armor = it.id; const a = it; P.maxShield = Math.max(P.maxShield, a.shield); P.shield = Math.max(P.shield, a.shield); P.speed = (275 + a.speed + curCape().speed) / 36; } else { S.owned_ranged.push(it.id); S.equipped_ranged = it.id; }
  setHero(P.slot); hero.position.set(P.x, P.y, P.z); hero.rotation.y = P.ry; addText(x, 4.6, z, `Nhận: ${it.name}!`, "#82ebff", true); save(); return true;
}
function collectDrop(d) {
  const k = d.kind;
  if (k === "coin") { S.gold += d.value; run.goldEarned += d.value; run.score += d.value * 2; sfx("coin"); addText(d.x, 1.8, d.z, d.label, "#ffe14b"); }
  else if (k === "potion") { if (P.lives < P.maxLives) { P.lives++; sfx("heal"); addText(d.x, 1.8, d.z, "+1 Mạng!", "#78ff96"); } else { S.potions++; sfx("item"); addText(d.x, 1.8, d.z, d.label, "#ff8ca5"); } }
  else if (k === "gem") { run.score += d.value; sfx("item"); addText(d.x, 1.8, d.z, d.label, "#7de6ff"); }
  else if (k === "scroll_fire") { P.cdFire = 0; sfx("item"); addText(d.x, 1.8, d.z, d.label, "#ff9b41"); }
  else if (k === "scroll_lightning") { P.cdLight = 0; sfx("item"); addText(d.x, 1.8, d.z, d.label, "#78e1ff"); }
  else { sfx("item"); if (!grantGear(d.x, d.z)) { S.gold += 35; run.goldEarned += 35; addText(d.x, 1.8, d.z, "+35 Vàng!", "#ffe14b"); } }
  if (S.high_score < run.score) { S.high_score = run.score; run.newHigh = true; } save();
}
function enemyShoot(e, ang, spd, col, r, fire) {
  const m = new THREE.Group(); m.add(M(G.sph(r, 10, 8), col, { m: glowMat(col, .95), cast: false }), M(G.sph(r * .5, 8, 6), 0xffffff, { m: glowMat(0xffffff), cast: false }));
  m.position.set(e.x, 1.6 + e.hover * .5 + (e.boss ? 1.2 : 0), e.z); scene.add(m);
  projs.push({ mesh: m, x: e.x, y: m.position.y, z: e.z, vx: Math.sin(ang) * spd, vz: Math.cos(ang) * spd, owner: "enemy", life: 4.2, r: r + .3, fire, col });
}

/* ---- Boss AI ---- */
function bossAct(b) {
  const enr = b.hp < b.max * .5; b.actT = enr ? 1.6 : 2.25; const roll = Math.random(), pr = Math.atan2(P.x - b.x, P.z - b.z);
  b.atkAnim = 1;
  if (roll < .45) {
    const n = enr ? 7 : 5, el = ["fire_nova", "all_elements"].includes(b.pattern);
    for (let i = 0; i < n; i++) enemyShoot(b, pr + (i - (n - 1) / 2) * .24, 11, b.accent, .45, el);
    if (el) sfx("fire"); else sfx("shoot");
  } else if (roll < .78) {
    b.dashT = .5; b.dx = Math.sin(pr) * 15; b.dz = Math.cos(pr) * 15; burst(b.x, 1.5, b.z, b.accent, 20, 8, .5, 6, 2); shockwave(b.x, b.z, 5, b.accent, .4);
  } else {
    if (["lightning_slam", "all_elements"].includes(b.pattern)) {
      const tx = P.x + rnd(-1.5, 1.5), tz = P.z + rnd(-1.5, 1.5); shockwave(tx, tz, 2.4, 0xff4444, .55, .2); sfx("switch");
      delayed.push({ t: .55, fn: () => { lightning(tx, tz); sfx("lightning"); if (Math.hypot(P.x - tx, P.z - tz) < 2.4 && P.y < 1.1) hitPlayer(); } });
    }
    if (["fire_nova", "all_elements", "charge_and_throw"].includes(b.pattern)) { spawnFire(b.x, b.z, 4.6, "enemy", 0, 2.4); shockwave(b.x, b.z, 6, 0xff5522, .5); sfx("fire"); }
  }
}

/* ------------------------------ UPDATE ------------------------------ */
function updateGame(dt) {
  T += dt;
  const dead = state === "ending";
  /* người chơi */
  let mx = 0, mz = 0;
  if (!dead) {
    const fwd = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), rgt = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const sy = Math.sin(camYaw), cy = Math.cos(camYaw);
    mx = sy * fwd - cy * rgt; mz = cy * fwd + sy * rgt;
    if (keys.ArrowLeft) camYaw += dt * 2.2; if (keys.ArrowRight) camYaw -= dt * 2.2;
  }
  const mm = Math.hypot(mx, mz);
  if (mm > 0) { mx /= mm; mz /= mm; P.x += mx * P.speed * dt; P.z += mz * P.speed * dt; P.ry = lerpAngle(P.ry, Math.atan2(mx, mz), Math.min(1, dt * 14)); P.walk += dt * 10; P.spd = Math.min(1, P.spd + dt * 6); }
  else P.spd = Math.max(0, P.spd - dt * 8);
  if (!dead && (keys.Space) && P.ground) { P.vy = 11; P.ground = false; }
  P.vy -= 30 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.ground = true; }
  const pr = Math.hypot(P.x, P.z); if (pr > A_R - 1) { P.x *= (A_R - 1) / pr; P.z *= (A_R - 1) / pr; }
  ["atkCd", "inv", "cdFire", "cdLight", "cdBomb", "power", "cdSwitch"].forEach(k => { if (P[k] > 0) P[k] = Math.max(0, P[k] - dt); });
  P.atkAnim = Math.max(0, P.atkAnim - dt * 5.5);
  if (!dead && (mouseDown || keys.KeyJ)) attackAction();

  hero.position.set(P.x, P.y, P.z); hero.rotation.y = P.ry;
  animHero(hero, P.walk, P.spd, P.atkAnim, T);
  const wantFlash = P.inv > 0 && Math.floor(P.inv * 14) % 2 === 0; if (wantFlash !== P.fl) { flashGroup(hero, wantFlash); P.fl = wantFlash; }
  if (dead && !P.deadSet) { P.deadSet = true; hero.rotation.z = 1.4; hero.position.y = .3; }

  /* camera */
  const cd = 11.5, ch = 7.2, tx = P.x, tz = P.z, ty = 1.7 + P.y * .5;
  const cxp = tx - Math.sin(camYaw) * cd, czp = tz - Math.cos(camYaw) * cd;
  camera.position.lerp(new THREE.Vector3(cxp, ty + ch, czp), Math.min(1, dt * 7));
  if (shakeT > 0) { shakeT -= dt; const s = shakeI * Math.min(1, shakeT * 4); camera.position.x += rnd(-s, s); camera.position.y += rnd(-s, s); if (shakeT <= 0) shakeI = 0; }
  camera.lookAt(tx, ty, tz);
  sun.position.set(P.x + 28, 48, P.z + 18); sun.target.position.set(P.x, 0, P.z);

  if (run.bannerT > 0) { run.bannerT -= dt; if (run.bannerT <= 0) $("banner").style.opacity = 0; }

  /* lửa */
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; f.t -= dt; f.tick -= dt;
    const fade = Math.min(1, f.t / .5); f.mesh.children.forEach((c, k) => { if (c.userData.ph !== undefined) { const s = (.8 + Math.sin(T * 12 + c.userData.ph) * .3) * fade; c.scale.set(s, s * (1 + Math.sin(T * 9 + k) * .25), s); } });
    if (f.t <= 0) { scene.remove(f.mesh); disposeGroup(f.mesh); fires.splice(i, 1); continue; }
    if (f.tick <= 0) {
      f.tick = f.owner === "player" ? .42 : .5;
      if (f.owner === "player") { for (const e of enemies.slice()) if (Math.hypot(e.x - f.x, e.z - f.z) <= f.r + e.r) damageEnemy(e, f.dmg * dmgMul(), 0, 0, null, "#ffae5a"); }
      else if (!dead && Math.hypot(P.x - f.x, P.z - f.z) < f.r && P.y < .8) hitPlayer();
    }
  }

  /* quái */
  for (const e of enemies.slice()) {
    if (!enemies.includes(e)) continue;
    e.anim += dt * 3; if (e.flash > 0) { e.flash = Math.max(0, e.flash - dt); if (e.flash === 0) flashGroup(e.mesh, false); else if (!e.fl) { flashGroup(e.mesh, true); } } e.fl = e.flash > 0;
    if (e.slow > 0) e.slow -= dt; const slow = e.slow > 0 ? .5 : 1;
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1; let mv = 1;
    if (e.boss) {
      e.actT -= dt; if (e.actT <= 0 && !dead) bossAct(e);
      if (e.dashT > 0) { e.dashT -= dt; e.x += e.dx * dt; e.z += e.dz * dt; } else { e.x += dx / d * e.speed * slow * dt; e.z += dz / d * e.speed * slow * dt; }
      e.atkAnim = Math.max(0, e.atkAnim - dt * 2);
      if (!dead && d < e.r + .6 && P.y < 1.5) hitPlayer();
    } else {
      let dir = 1; if (e.ranged && d < 16) dir = d < 8 ? -.4 : 0;
      e.x += dx / d * e.speed * dir * slow * dt; e.z += dz / d * e.speed * dir * slow * dt; mv = dir !== 0 ? 1 : 0;
      if (e.type === "slime") { e.jumpT -= dt; }
      if (e.ranged && d < 22 && !dead) { e.shootT -= dt; if (e.shootT <= 0) { e.shootT = rnd(2, 3.2); e.atkAnim = 1; enemyShoot(e, Math.atan2(dx, dz), 9, e.proj, .35, e.fire); } e.atkAnim = Math.max(0, e.atkAnim - dt * 3); }
      if (!dead && d < e.r + .55 && P.y < 1.4) { e.atkAnim = 1; hitPlayer(); } e.atkAnim = Math.max(0, e.atkAnim - dt * 3);
    }
    e.x += e.kx * dt; e.z += e.kz * dt; e.kx *= Math.max(0, 1 - 8 * dt); e.kz *= Math.max(0, 1 - 8 * dt);
    const er = Math.hypot(e.x, e.z); if (er > A_R + 4) { e.x *= (A_R + 4) / er; e.z *= (A_R + 4) / er; }
    for (const o of enemies) if (o !== e) { const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), mind = e.r + o.r; if (od > 0 && od < mind) { const k = (mind - od) * .4; e.x += ox / od * k; e.z += oz / od * k; } }
    e.mesh.position.x = e.x; e.mesh.position.z = e.z; e.mesh.rotation.y = lerpAngle(e.mesh.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10));
    animMonster(e, dt, mv);
  }

  /* đạn */
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; p.life -= dt; p.x += p.vx * dt; p.z += p.vz * dt; p.mesh.position.set(p.x, p.y, p.z);
    let remove = p.life <= 0 || Math.hypot(p.x, p.z) > A_R + 8;
    if (T % .05 < dt) burst(p.x, p.y, p.z, p.col, 1, 1, .25, 0, 0);
    if (!remove && p.owner === "player") {
      for (const e of enemies.slice()) {
        if (p.hit.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.z - p.z) <= e.r + p.r + .3) {
          p.hit.add(e); damageEnemy(e, p.dmg, p.vx * .15, p.vz * .15); burst(e.x, 1.4, e.z, p.col, 8, 6, .3, 8, 2);
          if (p.el === "fire" || p.el === "all") { spawnFire(e.x, e.z, 2.6, "player", 14, 2); sfx("fire"); }
          if (p.el === "lightning" || p.el === "all") { lightning(e.x, e.z); damageEnemy(e, 18, 0, 0, null, "#9ff0ff"); }
          if (p.el === "ice") e.slow = 2.2;
          p.pierce--; if (p.pierce <= 0) { remove = true; break; }
        }
      }
      if (!remove) for (const b of barrels.slice()) if (!b.exploded && Math.hypot(b.x - p.x, b.z - p.z) <= b.r + p.r) { barrelBoom(b); remove = true; break; }
    } else if (!remove && p.owner === "enemy" && !dead) {
      if (Math.hypot(P.x - p.x, P.z - p.z) <= .75 + p.r && p.y - P.y < 2.6 && P.y < 2) { hitPlayer(); if (p.fire) burst(p.x, 1, p.z, 0xff7a20, 10, 5, .4, 6, 2); remove = true; }
    }
    if (remove) { scene.remove(p.mesh); disposeGroup(p.mesh); projs.splice(i, 1); }
  }
  /* bom */
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.vy -= 26 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.fuse -= dt;
    if (b.y < .4) { b.y = .4; b.vy = 0; b.vx *= Math.max(0, 1 - 6 * dt); b.vz *= Math.max(0, 1 - 6 * dt); }
    b.mesh.position.set(b.x, b.y, b.z); b.mesh.children[2].material.emissiveIntensity = Math.floor(b.fuse * 14) % 2 ? 1.4 : .1;
    let det = b.fuse <= 0; if (!det) for (const e of enemies) if (Math.hypot(e.x - b.x, e.z - b.z) <= e.r + .7 && b.y < 3) { det = true; break; }
    if (det) { scene.remove(b.mesh); disposeGroup(b.mesh); bombs.splice(i, 1); explode(b.x, b.z, 4.4, 90); }
  }
  /* rương, thùng, vật phẩm */
  for (const c of chests) {
    c.anim += dt * 3; c.spark.position.y = 1.5 + Math.sin(c.anim) * .15; c.spark.rotation.y += dt * 3; c.spark.visible = !c.opened;
    c.lid.rotation.x = THREE.MathUtils.lerp(c.lid.rotation.x, c.opened ? -1.7 : 0, Math.min(1, dt * 8));
    if (!c.opened && !dead && Math.hypot(c.x - P.x, c.z - P.z) <= c.r + .9) openChest(c);
  }
  barrels = barrels.filter(b => !b.exploded);
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i]; d.life -= dt; d.anim += dt * 4; d.vy -= 20 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.vx *= Math.max(0, 1 - 4 * dt); d.vz *= Math.max(0, 1 - 4 * dt);
    if (d.y < .6) { d.y = .6; d.vy = 0; }
    const dx = P.x - d.x, dz = P.z - d.z, dd = Math.hypot(dx, dz); if (dd < 5 && dd > .1) { d.x += dx / dd * 12 * dt; d.z += dz / dd * 12 * dt; }
    d.mesh.position.set(d.x, d.y + Math.sin(d.anim) * .12, d.z); d.mesh.rotation.y += dt * 3;
    if (!dead && dd < 1.5) { collectDrop(d); scene.remove(d.mesh); disposeGroup(d.mesh); drops.splice(i, 1); continue; }
    if (d.life <= 0) { scene.remove(d.mesh); disposeGroup(d.mesh); drops.splice(i, 1); }
  }
  for (let i = delayed.length - 1; i >= 0; i--) { delayed[i].t -= dt; if (delayed[i].t <= 0) { const f = delayed[i].fn; delayed.splice(i, 1); f(); } }
  if (!dead && enemies.length === 0 && run.bossSpawned === false) { run.wave++; spawnWave(); }
}
function updateShowcase(dt) {
  T += dt; showcaseAng += dt * .35;
  if (hero) { hero.rotation.y = (state === "shop" ? showcaseAng * 1.2 : .5 + Math.sin(showcaseAng) * .6); animHero(hero, 0, 0, 0, T); }
  const a = .35 + Math.sin(showcaseAng * .5) * .15;
  camera.position.set(Math.sin(a) * 5.6, 2.4, Math.cos(a) * 5.6); camera.lookAt(0, 1.25, 0);
  sun.position.set(20, 40, 25); sun.target.position.set(0, 0, 0);
}
