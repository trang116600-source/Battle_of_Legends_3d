"use strict";
/* ============================================================
   BATTLE OF LEGENDS
   ============================================================ */
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PI = Math.PI;
function shade(c, f) {
  const cl = v => Math.max(0, Math.min(255, v | 0));
  return (cl(((c >> 16) & 255) * f) << 16) | (cl(((c >> 8) & 255) * f) << 8) | cl((c & 255) * f);
}
function hex(c) { return "#" + c.toString(16).padStart(6, "0"); }
function lerpAngle(a, b, t) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * t; }

/* ------------------------------ DỮ LIỆU ------------------------------ */
const SWORDS = [
  { id: "wooden_sword", name: "Kiếm Gỗ Tân Thủ", price: 0, damage: 22, range: 86, cooldown: .28, color: 0xcde073, element: null, desc: "Kiếm cơ bản cho người mới bắt đầu." },
  { id: "iron_sword", name: "Kiếm Thép Sắc", price: 120, damage: 32, range: 96, cooldown: .25, color: 0xd2e1f5, element: null, desc: "Tăng sát thương và tầm chém ổn định." },
  { id: "frost_sword", name: "Băng Tinh Kiếm", price: 190, damage: 38, range: 100, cooldown: .24, color: 0x9fe6ff, element: "ice", desc: "Chém trúng làm quái bị đóng băng chậm lại." },
  { id: "flame_sword", name: "Hỏa Long Kiếm", price: 260, damage: 44, range: 106, cooldown: .23, color: 0xff7330, element: "fire", desc: "Mỗi nhát chém bùng cháy lửa thiêu đốt quái." },
  { id: "thunder_sword", name: "Thiên Lôi Kiếm", price: 420, damage: 56, range: 114, cooldown: .21, color: 0x6ee1ff, element: "lightning", desc: "Kích hoạt tia sét giáng xuống khi chém trúng." },
  { id: "shadow_blade", name: "Ảnh Nguyệt Đao", price: 540, damage: 66, range: 116, cooldown: .2, color: 0xb25cff, element: "dark", desc: "25% cơ hội chí mạng gấp đôi sát thương." },
  { id: "royal_blade", name: "Thần Kiếm Huyền Thoại", price: 650, damage: 75, range: 124, cooldown: .19, color: 0xffe155, element: "all", desc: "Vũ khí tối thượng mang sức mạnh lửa, sét và nổ." },
  { id: "sky_excalibur", name: "Thánh Kiếm Thiên Giới", price: 1100, damage: 98, range: 140, cooldown: .17, color: 0xfff6b0, element: "all", desc: "Thánh khí của Thiên giới: sát thương và tầm chém vượt trội." },
];
const RANGED = [
  { id: "starter_pistol", type: "gun", name: "Súng Lục Tân Thủ", price: 0, damage: 20, range: 520, cooldown: .30, color: 0xb9c6da, element: null, speed: 680, pellets: 1, pierce: 1, desc: "Súng lục tầm xa miễn phí — nhấn Tab/R để đổi nhanh." },
  { id: "crystal_bow", type: "bow", name: "Cung Pha Lê Xuyên Phá", price: 180, damage: 30, range: 620, cooldown: .28, color: 0x73e6ff, element: null, speed: 760, pellets: 1, pierce: 2, desc: "Mũi tên pha lê xuyên tối đa 2 mục tiêu." },
  { id: "ice_crossbow", type: "bow", name: "Nỏ Băng Giá", price: 260, damage: 36, range: 600, cooldown: .3, color: 0x9fe6ff, element: "ice", speed: 740, pellets: 1, pierce: 2, desc: "Bắn tên băng làm chậm kẻ địch." },
  { id: "shotgun_thunder", type: "shotgun", name: "Súng Hoa Cải Sấm Sét", price: 310, damage: 22, range: 380, cooldown: .44, color: 0x6ed7ff, element: "lightning", speed: 640, pellets: 5, pierce: 1, desc: "Chùm 5 viên đạn tỏa rộng kèm sấm sét." },
  { id: "storm_staff", type: "staff", name: "Quyền Trượng Bão Tố", price: 390, damage: 42, range: 580, cooldown: .34, color: 0xc373ff, element: "lightning", speed: 560, pellets: 2, pierce: 1, desc: "Phóng 2 cầu ma pháp kèm tia sét giáng xuống." },
  { id: "flame_rifle", type: "gun", name: "Súng Trường Hỏa Pháo", price: 540, damage: 58, range: 650, cooldown: .32, color: 0xff7d32, element: "fire", speed: 740, pellets: 1, pierce: 1, desc: "Đạn hỏa pháo phát nổ lửa cháy lan." },
  { id: "arcane_cannon", type: "cannon", name: "Pháo Ma Thuật Tinh Tú", price: 1000, damage: 85, range: 700, cooldown: .4, color: 0xff6bd6, element: "all", speed: 700, pellets: 1, pierce: 3, desc: "Pháo tối thượng: xuyên 3 mục tiêu, gây lửa + sét." },
];
const ARMORS = [
  { id: "cloth_tunic", name: "Chiến Giáp Tân Thủ", price: 0, shield: 0, speed: 0, color: 0x8a96b0, helm: "band", desc: "Bộ giáp thép nhẹ mặc định của hiệp sĩ." },
  { id: "leather_armor", name: "Giáp Da Thợ Săn", price: 100, shield: 1, speed: 22, color: 0xa5703f, helm: "cap", desc: "+1 Giáp chắn đòn, tăng tốc chạy." },
  { id: "steel_armor", name: "Giáp Sắt Hiệp Sĩ", price: 240, shield: 2, speed: 30, color: 0xb6c6dc, helm: "helm", desc: "+2 Giáp chắn đòn bảo vệ mạng sống." },
  { id: "golden_armor", name: "Hoàng Kim Chiến Giáp", price: 480, shield: 3, speed: 42, color: 0xf5c841, helm: "crown", desc: "+3 Giáp chắn đòn và tốc độ vượt trội." },
  { id: "frost_plate", name: "Băng Giáp Bất Diệt", price: 650, shield: 3, speed: 60, color: 0x6fc8ff, helm: "horn", desc: "+3 Giáp, tốc độ cực cao, sừng băng giá." },
  { id: "shadow_armor", name: "Hắc Ám Chiến Giáp", price: 820, shield: 4, speed: 52, color: 0x7a3fb0, helm: "horn", desc: "+4 Giáp chắn đòn, khí chất ma vương." },
  { id: "dragon_armor", name: "Long Vương Thần Giáp", price: 1200, shield: 5, speed: 70, color: 0xe0452a, helm: "dragon", desc: "+5 Giáp — bộ giáp mạnh nhất, sừng rồng uy dũng." },
];
const CAPES = [
  { id: "no_cape", name: "Không Áo Choàng", price: 0, speed: 0, color: 0, type: "none", desc: "Gọn nhẹ, không vướng víu." },
  { id: "red_cape", name: "Áo Choàng Đỏ Hoàng Gia", price: 80, speed: 6, color: 0xb81e2e, type: "cape", desc: "Áo choàng đỏ rực +6 tốc độ." },
  { id: "blue_cape", name: "Áo Choàng Xanh Hải Quân", price: 150, speed: 12, color: 0x2468c8, type: "cape", desc: "Áo choàng xanh biển +12 tốc độ." },
  { id: "flame_cape", name: "Áo Choàng Lửa Thánh", price: 300, speed: 20, color: 0xff6a1a, glow: 0xff4400, type: "cape", desc: "Áo choàng bốc lửa +20 tốc độ." },
  { id: "angel_wings", name: "Đôi Cánh Thiên Thần", price: 700, speed: 35, color: 0xfff6dd, glow: 0xffe8a0, type: "wings", desc: "Cánh sáng lấp lánh +35 tốc độ." },
];
const CONSUMABLES = [
  { id: "potion", name: "Bình Hồi Máu", price: 50, key: "potions", hot: "Q / H", desc: "Hồi ngay +1 Mạng (tối đa 3)." },
  { id: "elixir", name: "Thuốc Cuồng Lực", price: 90, key: "elixirs", hot: "P", desc: "+40% sát thương trong 20 giây." },
  { id: "charm", name: "Bùa Hồi Chiêu", price: 120, key: "charms", hot: "C", desc: "Làm mới ngay mọi chiêu thức." },
  { id: "scroll", name: "Cuộn Khiên Phép", price: 140, key: "scrolls", hot: "V", desc: "Tạo thêm 2 điểm Giáp tạm thời." },
];
const STAGES = [
  { id: 1, theme: "forest", name: "Phế Tích Rừng Xanh", subtitle: "Thành cổ rêu phong bị Golem Đá & Yêu Tinh chiếm giữ",
    waves: [[["slime", 3], ["goblin", 2], ["knight", 1]], [["goblin", 3], ["knight", 3]]],
    boss: { id: "moss_titan", name: "Khổng Lồ Rêu Cổ Đại", hp: 360, speed: 115, radius: 44, color: 0x5f764e, accent: 0xafd741, score: 500, gold: 95, pattern: "charge_and_throw" }, reward: 70 },
  { id: 2, theme: "cave", name: "Hang Động Pha Lê", subtitle: "Hang ngầm huyền bí với bộ xương xạ thủ & tia sét",
    waves: [[["skeleton", 3], ["goblin", 2], ["knight", 2]], [["skeleton", 4], ["imp", 2], ["knight", 3]]],
    boss: { id: "crystal_golem", name: "Người Đá Pha Lê", hp: 520, speed: 122, radius: 46, color: 0x4e91e1, accent: 0xa5eeff, score: 760, gold: 140, pattern: "lightning_slam" }, reward: 110 },
  { id: 3, theme: "volcano", name: "Hỏa Ngục Rực Cháy", subtitle: "Thành trì dung nham đầy tiểu quỷ lửa và vụ nổ",
    waves: [[["imp", 4], ["knight", 3]], [["imp", 5], ["skeleton", 3], ["knight", 3]]],
    boss: { id: "fire_lord", name: "Chúa Tể Lửa", hp: 740, speed: 135, radius: 48, color: 0xd74120, accent: 0xffd74b, score: 1100, gold: 195, pattern: "fire_nova" }, reward: 160 },
  { id: 4, theme: "citadel", name: "Thành Trì Bóng Tối", subtitle: "Pháo đài hắc ám của Ma Vương Bóng Đêm",
    waves: [[["knight", 4], ["imp", 3], ["skeleton", 3]], [["knight", 5], ["imp", 4], ["skeleton", 4]]],
    boss: { id: "dark_overlord", name: "Ma Vương Hắc Ám", hp: 980, speed: 140, radius: 50, color: 0x7a2db2, accent: 0xff4b91, score: 1500, gold: 240, pattern: "all_elements" }, reward: 220 },
  { id: 5, theme: "ice", name: "Đỉnh Núi Băng Tuyết", subtitle: "Vùng tuyết phủ vĩnh cửu do Chúa Tể Băng Giá cai trị",
    waves: [[["yeti", 3], ["skeleton", 4], ["knight", 2]], [["yeti", 4], ["knight", 4], ["skeleton", 4]]],
    boss: { id: "ice_lord", name: "Chúa Tể Băng Giá", hp: 1240, speed: 146, radius: 52, color: 0x55b9f5, accent: 0xd7faff, score: 1900, gold: 310, pattern: "lightning_slam" }, reward: 280 },
  { id: 6, theme: "sky", name: "Thánh Địa Bầu Trời", subtitle: "Thiên giới hoàng kim nơi Thần Chiến Tranh thử thách anh hùng",
    waves: [[["paladin", 3], ["yeti", 3], ["imp", 3]], [["paladin", 4], ["knight", 4], ["imp", 4]]],
    boss: { id: "sky_seraph", name: "Thần Chiến Tranh Vĩnh Cửu", hp: 1580, speed: 155, radius: 54, color: 0xebb641, accent: 0xfff5af, score: 2600, gold: 420, pattern: "all_elements" }, reward: 380 },
];
const MONSTERS = {
  slime: { name: "Slime Xanh", hp: 40, speed: 90, radius: 24, color: 0x50d26e, score: 45, gold: [8, 15], ranged: false },
  goblin: { name: "Yêu Tinh", hp: 65, speed: 132, radius: 26, color: 0x82b94b, score: 70, gold: [12, 22], ranged: false },
  skeleton: { name: "Xương Xạ Thủ", hp: 72, speed: 100, radius: 26, color: 0xdcdcd2, score: 90, gold: [15, 26], ranged: true, proj: 0xb4ebff },
  imp: { name: "Tiểu Quỷ Lửa", hp: 92, speed: 145, radius: 26, color: 0xf05f32, score: 115, gold: [18, 32], ranged: true, proj: 0xff9628, fire: true },
  knight: { name: "Golem Rêu Đá", hp: 145, speed: 108, radius: 32, color: 0x769452, score: 165, gold: [25, 44], ranged: false },
  yeti: { name: "Quái Vật Tuyết", hp: 175, speed: 120, radius: 32, color: 0xa5dcfa, score: 210, gold: [30, 52], ranged: true, proj: 0xaff0ff },
  paladin: { name: "Hộ Vệ Hoàng Kim", hp: 220, speed: 132, radius: 32, color: 0xf0c34e, score: 260, gold: [38, 64], ranged: false },
};
const THEMES = {
  forest: { sky: 0x86d0ee, fog: [0xb4e4f0, 45, 190], ground: 0x5ea63a, hemi: [0xdaf0ff, 0x4a6a38, .85], sun: [0xfff2cf, 1.05], name: "Rừng Xanh" },
  cave: { sky: 0x0b1030, fog: [0x101840, 20, 120], ground: 0x3a4a78, hemi: [0x6f8cff, 0x16204a, .65], sun: [0x8fb8ff, .55], name: "Hang Pha Lê" },
  volcano: { sky: 0x3a0f10, fog: [0x5a1a14, 30, 150], ground: 0x3a2224, hemi: [0xff9a66, 0x40100c, .7], sun: [0xff7a3a, .95], name: "Núi Lửa" },
  citadel: { sky: 0x150a26, fog: [0x241040, 30, 160], ground: 0x3a2c58, hemi: [0xb48cff, 0x1a0e2e, .65], sun: [0xc29bff, .7], name: "Thành Bóng Tối" },
  ice: { sky: 0x8fc2ee, fog: [0xd6ecff, 40, 170], ground: 0xe3f3ff, hemi: [0xe6f4ff, 0x7da4d0, .95], sun: [0xffffff, 1], name: "Núi Băng" },
  sky: { sky: 0x6fa8f0, fog: [0xffe2b8, 60, 230], ground: 0xf0e6d2, hemi: [0xfff2dd, 0xd6b87a, .95], sun: [0xfff0c0, 1.15], name: "Thiên Giới" },
};

/* ------------------------------ LƯU TRỮ ------------------------------ */
const KEY = "htcb3d_v1";
const DEF = {
  player_name: "Chiến Binh", gender: "male", avatar: "", high_score: 0, gold: 120, potions: 2, elixirs: 0, charms: 0, scrolls: 0,
  unlocked_stages: [1], cleared_stages: [],
  owned_swords: ["wooden_sword"], equipped_sword: "wooden_sword",
  owned_ranged: ["starter_pistol"], equipped_ranged: "starter_pistol",
  owned_armors: ["cloth_tunic"], equipped_armor: "cloth_tunic",
  owned_capes: ["no_cape"], equipped_cape: "no_cape",
  leaderboard: [], audio: { bgm: .45, sfx: .7, bgmMuted: false, sfxMuted: false },
};
function loadSave() {
  const base = JSON.parse(JSON.stringify(DEF));
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && typeof o === "object") { Object.assign(base, o); base.audio = Object.assign({}, DEF.audio, o.audio || {}); }
  } catch (e) {}
  return base;
}
let S = loadSave();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const byId = (arr, id) => arr.find(x => x.id === id) || arr[0];
const curSword = () => byId(SWORDS, S.equipped_sword);
const curRanged = () => byId(RANGED, S.equipped_ranged);
const curArmor = () => byId(ARMORS, S.equipped_armor);
const curCape = () => byId(CAPES, S.equipped_cape);

/* ------------------------------ ÂM THANH ------------------------------ */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; }
function tone(f, d, type = "square", vol = .2, f2 = null, delay = 0, bus = "sfx") {
  const a = S.audio; if (bus === "sfx" ? a.sfxMuted : a.bgmMuted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(Math.max(.0002, vol * (bus === "sfx" ? a.sfx : a.bgm)), t);
  g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d, vol = .3, lp = 1500) {
  if (S.audio.sfxMuted) return; const c = ac(); if (!c) return;
  const n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  f.type = "lowpass"; f.frequency.value = lp; g.gain.value = vol * S.audio.sfx;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(c.destination); s.start();
}
const SFX = {
  slash: () => tone(480, .1, "triangle", .3, 180), hit: () => tone(220, .11, "square", .25, 95),
  shoot: () => { tone(340, .08, "square", .2, 90); noise(.06, .15, 3000); },
  fire: () => noise(.4, .35, 700), lightning: () => { tone(900, .3, "sawtooth", .2, 120); noise(.2, .25, 4000); },
  boom: () => { noise(.55, .55, 400); tone(110, .45, "sine", .5, 40); },
  coin: () => { tone(988, .06, "square", .16); tone(1318, .12, "square", .18, null, .06); },
  item: () => [523, 659, 784].forEach((f, i) => tone(f, .1, "triangle", .25, null, i * .07)),
  hurt: () => tone(260, .25, "square", .3, 85), heal: () => { tone(587, .1, "sine", .3); tone(880, .18, "sine", .3, null, .09); },
  click: () => tone(720, .05, "triangle", .2, 520), switch: () => { tone(520, .05, "triangle", .2); tone(780, .06, "triangle", .2, null, .05); },
  chest: () => [440, 554, 659, 880].forEach((f, i) => tone(f, .12, "square", .22, null, i * .08)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, "square", .25, null, i * .13)),
  lose: () => [392, 349, 311, 261].forEach((f, i) => tone(f, .25, "triangle", .3, null, i * .2)),
};
function sfx(n) { try { SFX[n] && SFX[n](); } catch (e) {} }
const MEL = [392, 494, 587, 659, 587, 494, 440, 440, 349, 440, 523, 587, 523, 440, 392, 392, 330, 392, 494, 587, 659, 587, 494, 494, 440, 523, 587, 659, 587, 587, 392, 392];
let bgmI = 0, bgmOn = false;
function startBgm() {
  if (bgmOn) return; bgmOn = true;
  setInterval(() => { const f = MEL[bgmI % MEL.length]; tone(f, .3, "triangle", .12, null, 0, "bgm"); if (bgmI % 4 === 0) tone(f / 2, .6, "sine", .1, null, 0, "bgm"); bgmI++; }, 260);
}
