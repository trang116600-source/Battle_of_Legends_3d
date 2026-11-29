/* ------------------------------ GIAO DIỆN ------------------------------ */
const ui = $("ui"), hud = $("hud");
function statBar() { return `<div class="stats"><span class="chip">🏆 Kỷ lục: <b>${S.high_score}</b></span><span class="chip gold">💰 ${S.gold}</span><span class="chip">🧪 ${S.potions}</span><span class="chip">🔓 Ải ${S.unlocked_stages.length}/${STAGES.length}</span></div>`; }
function renderScreen() {
  const s = state; hud.style.display = (s === "playing" || s === "pause" || s === "end" || s === "ending" || (s === "settings" && prevBeforeSettings === "pause")) ? "block" : "none";
  let h = "";
  if (s === "menu") {
    h = `<div class="panel side"><h1>BATTLE OF<br>LEGENDS</h1><div class="sub">Pixel RPG nâng cấp • Đồ họa 3D • 6 cửa ải • Boss khổng lồ</div>${statBar()}
    <div class="avatar-edit"><div class="avatar-preview">${S.avatar ? `<img src="${S.avatar}" alt="Ảnh đại diện">` : (S.gender === "male" ? "🧑‍🚀" : "👸")}</div><div class="avatar-actions"><b>Ảnh đại diện chiến binh</b><button type="button" class="s" data-act="avatar">📷 Chọn ảnh đại diện</button><button type="button" class="s" data-act="avatar-reset">↩ Dùng ảnh mặc định</button></div></div><input id="avatarf" type="file" accept="image/png,image/jpeg,image/webp" style="display:none">
    <label>Tên chiến binh</label><input type="text" id="pname" maxlength="14" value="${S.player_name.replace(/"/g, "")}">
    <button class="g" data-act="go-map">⚔ Bản Đồ Chọn Cửa Ải</button><button class="o" data-act="go-shop">🛒 Cửa Hàng (Kiếm / Súng / Giáp / Áo / Vật Phẩm)</button>
    <button data-act="go-board">🏆 Bảng Xếp Hạng Điểm Số</button><button class="p" data-act="go-settings">🔊 Cài Đặt Âm Thanh & Dữ Liệu</button>
    <div class="row"><button class="${S.gender === "male" ? "" : "s"}" data-act="gender" data-v="male">👨 Nhân vật Nam</button><button class="${S.gender === "female" ? "" : "s"}" data-act="gender" data-v="female" style="${S.gender === "female" ? "background:linear-gradient(180deg,#d9508f,#a8336a)" : ""}">👩 Nhân vật Nữ</button></div>
    <div class="help"><b>Điều khiển:</b> <kbd>W A S D</kbd> di chuyển • <kbd>Space</kbd> nhảy • <kbd>J</kbd>/Chuột trái chém/bắn • <kbd>←</kbd><kbd>→</kbd>/giữ chuột phải xoay camera<br><kbd>U/1</kbd> Lửa • <kbd>I/2</kbd> Sét • <kbd>O/3</kbd> Bom • <kbd>Tab/R</kbd> đổi kiếm ↔ vũ khí xa<br><kbd>Q/H</kbd> hồi máu • <kbd>P</kbd> thuốc cuồng lực • <kbd>C</kbd> bùa hồi chiêu • <kbd>V</kbd> khiên phép • <kbd>Esc</kbd> tạm dừng</div></div>`;
  } else if (s === "map") {
    const sel = STAGES[selStage - 1];
    h = `<div class="panel" style="position:absolute;left:50%;top:18px;transform:translateX(-50%);padding:10px 26px"><h2 style="margin:0">BẢN ĐỒ CỬA ẢI</h2></div>
    <div class="panel" style="position:absolute;left:28px;top:80px;width:410px;padding:16px"><div class="gold" style="font-weight:800;font-size:19px">Ải ${sel.id}: ${sel.name}</div><div class="sub" style="margin:6px 0">${sel.subtitle}</div>
    <div class="chip">👹 Boss: ${sel.boss.name} (HP ${sel.boss.hp})</div> <div class="chip">🌍 ${THEMES[sel.theme].name}</div><div class="chip">🌊 ${sel.waves.length} đợt quái + Boss</div>${statBar()}</div>
    <div class="stages">${STAGES.map(st => { const un = S.unlocked_stages.includes(st.id), cl = S.cleared_stages.includes(st.id); return `<div class="st ${st.id === selStage ? "sel" : ""} ${un ? "" : "lock"}" data-act="stage" data-v="${st.id}"><div class="num">${st.id}</div><b>${st.name}</b><small style="color:${cl ? "#7dffa0" : un ? "#ffe078" : "#e06070"}">${cl ? "ĐÃ VƯỢT QUA ★" : un ? "ĐÃ MỞ KHÓA" : "🔒 CHƯA MỞ"}</small></div>`; }).join("")}</div>
    <div style="position:absolute;left:28px;right:28px;bottom:18px;display:flex;gap:12px"><button class="s" data-act="go-menu" style="flex:1">⬅ Menu Chính</button><button class="o" data-act="go-shop" style="flex:1">🛒 Cửa Hàng</button><button class="g" data-act="start" style="flex:2;font-size:18px">⚔ VÀO CHIẾN ĐẤU!</button></div>`;
  } else if (s === "shop") h = shopHtml();
  else if (s === "board") {
    const L = S.leaderboard;
    h = `<div class="panel full" style="max-width:860px;left:50%;transform:translateX(-50%);right:auto;width:calc(100% - 36px)"><h2 style="text-align:center">🏆 BẢNG XẾP HẠNG ĐIỂM SỐ</h2><div style="text-align:center;color:#8fe6ff;font-weight:700;margin-bottom:10px">Kỷ lục cá nhân: ${S.high_score}</div>
    ${L.length ? `<table><tr><th>Hạng</th><th>Tên</th><th>Giới</th><th>Ải</th><th>Kết quả</th><th>Thời gian</th><th>Điểm</th></tr>${L.map((r, i) => `<tr style="color:${i === 0 ? "#ffe66e" : i < 3 ? "#dce8ff" : "#c8d2e6"}"><td>#${i + 1}</td><td>${(r.name || "").replace(/</g, "")}</td><td>${r.gender === "male" ? "Nam" : "Nữ"}</td><td>Ải ${r.stage}</td><td>${r.victory ? "Thắng" : "Thua"}</td><td>${r.date}</td><td><b>${r.score}</b></td></tr>`).join("")}</table>` : `<p style="text-align:center;opacity:.8">Chưa có dữ liệu điểm số. Hãy vào chơi để ghi danh!</p>`}
    <button class="s" data-act="back" style="max-width:300px;margin:18px auto 0;display:block">⬅ Quay Về</button></div>`;
  } else if (s === "settings") {
    h = `<div class="panel center" style="width:460px"><h2>🔊 CÀI ĐẶT</h2><div class="slider"><label>Âm lượng nhạc nền: <span id="vb">${Math.round(S.audio.bgm * 100)}%</span></label><input type="range" min="0" max="100" value="${Math.round(S.audio.bgm * 100)}" data-sl="bgm">
    <label>Âm lượng hiệu ứng: <span id="vs">${Math.round(S.audio.sfx * 100)}%</span></label><input type="range" min="0" max="100" value="${Math.round(S.audio.sfx * 100)}" data-sl="sfx"></div>
    <div class="row" style="margin-top:10px"><button class="${S.audio.bgmMuted ? "r" : "g"}" data-act="mute-bgm">Nhạc nền: ${S.audio.bgmMuted ? "TẮT" : "BẬT"}</button><button class="${S.audio.sfxMuted ? "r" : "g"}" data-act="mute-sfx">Hiệu ứng: ${S.audio.sfxMuted ? "TẮT" : "BẬT"}</button></div>
    <button class="p" data-act="import">📂 Nhập save_data.json cũ (bản pygame)</button><input type="file" id="impf" accept=".json" style="display:none">
    <button class="r" data-act="reset">🗑 Xóa toàn bộ dữ liệu</button><button class="g" data-act="back">💾 Lưu & Quay Lại</button></div>`;
  } else if (s === "pause") {
    h = `<div class="panel center" style="width:380px"><h2>TẠM DỪNG</h2><button class="g" data-act="resume">▶ Tiếp Tục Chiến Đấu</button><button class="o" data-act="restart">🔄 Chơi Lại Ải Này</button><button class="p" data-act="go-settings">🔊 Cài Đặt Âm Thanh</button><button class="r" data-act="go-menu">🏠 Quay Về Menu Chính</button></div>`;
  } else if (s === "end") {
    const win = run.win, more = win && run.stage.id < STAGES.length;
    h = `<div class="panel center" style="width:480px;border-color:${win ? "#6eeb96" : "#eb5a69"}"><h1 style="color:${win ? "#78fa9b" : "#ff5560"}">${win ? "CHIẾN THẮNG!" : "GAME OVER"}</h1>
    <div class="sub">${win ? `Bạn đã đánh bại ${run.stage.boss.name}!` : "Bạn đã hết 3 mạng! Hãy thử lại nhé."}</div>
    <div style="font-size:18px;line-height:1.9"><div class="gold"><b>Điểm trận này: ${run.score}</b>${run.newHigh ? " 🎉 KỶ LỤC MỚI!" : ""}</div><div>Điểm cao nhất: ${S.high_score}</div><div>Vàng kiếm được: +${run.goldEarned} (Tổng: ${S.gold})</div><div>Quái đã hạ: ${run.kills}</div></div>
    ${more ? `<button class="g" data-act="next">⏭ Tiến Tới Ải Tiếp Theo</button>` : ""}<button class="o" data-act="retry">🔄 Chơi Lại</button><button class="o" data-act="go-shop">🛒 Cửa Hàng (mua đồ)</button><button data-act="go-board">🏆 Bảng Xếp Hạng</button><button class="r" data-act="go-menu">🏠 Menu Chính</button></div>`;
  }
  ui.innerHTML = h;
}
function itemStatLine(cat, it) {
  if (cat === "swords") return `⚔ ST ${it.damage} • Tầm ${it.range} • Tốc ${(1 / it.cooldown).toFixed(1)}/s${it.element ? " • " + { fire: "🔥Lửa", lightning: "⚡Sét", ice: "❄Băng", dark: "🌑Chí mạng", all: "✨Tất cả" }[it.element] : ""}`;
  if (cat === "ranged") return `🎯 ST ${it.damage}${it.pellets > 1 ? "×" + it.pellets : ""} • Tầm ${it.range} • Xuyên ${it.pierce}${it.element ? " • " + { fire: "🔥Lửa", lightning: "⚡Sét", ice: "❄Băng", all: "✨Tất cả" }[it.element] : ""}`;
  if (cat === "armors") return `🛡 +${it.shield} Giáp • 👟 +${it.speed} tốc độ`;
  if (cat === "capes") return it.speed ? `👟 +${it.speed} tốc độ` : "Không có";
  return `Phím: ${it.hot}`;
}
function shopHtml() {
  const tabs = [["swords", "⚔ Kiếm"], ["ranged", "🔫 Vũ Khí Xa"], ["armors", "🛡 Giáp"], ["capes", "🧣 Áo Choàng"], ["items", "🧪 Vật Phẩm"]];
  let list = [], cat = shopTab;
  if (cat === "swords") list = SWORDS.map(i => ({ i, owned: S.owned_swords.includes(i.id), eq: S.equipped_sword === i.id, sw: i.color }));
  else if (cat === "ranged") list = RANGED.map(i => ({ i, owned: S.owned_ranged.includes(i.id), eq: S.equipped_ranged === i.id, sw: i.color }));
  else if (cat === "armors") list = ARMORS.map(i => ({ i, owned: S.owned_armors.includes(i.id), eq: S.equipped_armor === i.id, sw: i.color }));
  else if (cat === "capes") list = CAPES.map(i => ({ i, owned: S.owned_capes.includes(i.id), eq: S.equipped_cape === i.id, sw: i.color || 0x888888 }));
  else list = CONSUMABLES.map(i => ({ i, owned: false, eq: false, sw: 0xff6677, cnt: S[i.key] }));
  const cards = list.map(({ i, owned, eq, sw, cnt }) => {
    let btn;
    if (cat === "items") btn = `<button class="o sm" data-act="buy" data-cat="${cat}" data-id="${i.id}">Mua (${i.price} Vàng)</button>`;
    else btn = eq ? `<button class="g sm" disabled>Đang trang bị</button>` : owned ? `<button class="sm" data-act="equip" data-cat="${cat}" data-id="${i.id}">Trang bị</button>` : `<button class="o sm" data-act="buy" data-cat="${cat}" data-id="${i.id}">Mua (${i.price} Vàng)</button>`;
    const pv = cat !== "items" && !owned ? `<button class="s sm" data-act="preview" data-cat="${cat}" data-id="${i.id}">👁 Xem thử</button>` : "";
    return `<div class="card ${eq ? "eq" : ""}">${eq ? '<span class="tag">ĐANG DÙNG</span>' : owned ? '<span class="tag" style="background:#3a64b0">ĐÃ SỞ HỮU</span>' : ""}<div class="n"><span class="swatch" style="background:${hex(sw)}"></span>${i.name}${cnt !== undefined ? ` <span class="gold">(có ${cnt})</span>` : ""}</div><div class="d">${i.desc}</div><div class="st">${itemStatLine(cat, i)}</div>${btn}${pv}</div>`;
  }).join("");
  return `<div class="panel" style="position:absolute;left:18px;top:18px;bottom:18px;width:min(62%,780px);padding:16px;overflow:auto"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">🛒 CỬA HÀNG TRANG BỊ</h2><div class="gold" style="font-weight:800;font-size:18px">💰 ${S.gold} • 🧪 ${S.potions}</div></div>
  <div class="tabs" style="margin-top:10px">${tabs.map(([k, l]) => `<button class="${shopTab === k ? "on" : ""}" data-act="tab" data-v="${k}">${l}</button>`).join("")}</div>
  <div class="grid">${cards}</div><div id="notice" style="min-height:26px;margin-top:10px;color:#ffeb78;font-weight:700"></div>
  <div class="row" style="margin-top:6px"><button class="s" data-act="go-menu">⬅ Menu Chính</button><button class="g" data-act="go-map">🗺 Bản Đồ Cửa Ải</button></div></div>`;
}
function notice(t) { const n = $("notice"); if (n) n.textContent = t; }
function shopAction(kind, cat, id) {
  const map = { swords: [SWORDS, "owned_swords", "equipped_sword"], ranged: [RANGED, "owned_ranged", "equipped_ranged"], armors: [ARMORS, "owned_armors", "equipped_armor"], capes: [CAPES, "owned_capes", "equipped_cape"] };
  if (cat === "items") { const it = CONSUMABLES.find(c => c.id === id); if (S.gold >= it.price) { S.gold -= it.price; S[it.key]++; sfx("heal"); save(); renderScreen(); notice(`Đã mua ${it.name}! (Đang có: ${S[it.key]})`); } else { sfx("hurt"); notice("Không đủ vàng!"); } return; }
  const [arr, ownK, eqK] = map[cat], it = byId(arr, id);
  if (kind === "preview") { shopPreview = { sword: null, ranged: null, armor: null, cape: null }; const k = { swords: "sword", ranged: "ranged", armors: "armor", capes: "cape" }[cat]; shopPreview[k] = id; if (cat === "ranged") shopPreview.sword = null; setHero(cat === "ranged" ? 1 : 0); sfx("click"); notice(`Đang xem thử: ${it.name} — mua để sở hữu!`); return; }
  if (S[ownK].includes(id)) { S[eqK] = id; sfx("click"); }
  else if (S.gold >= it.price) { S.gold -= it.price; S[ownK].push(id); S[eqK] = id; sfx("item"); }
  else { sfx("hurt"); return notice("Không đủ vàng!"); }
  shopPreview = {}; save(); renderScreen(); setHero(cat === "ranged" ? 1 : 0); notice(`Đã trang bị ${it.name}!`);
}
$("ui").addEventListener("click", e => {
  const t = e.target.closest("[data-act]"); if (!t) return; ac(); startBgm(); const a = t.dataset.act, v = t.dataset.v;
  if (a !== "buy" && a !== "equip" && a !== "preview") sfx("click");
  switch (a) {
    case "go-map": setState("map"); break;
    case "go-shop": if (state === "end" || state === "pause") { clearRun(); } setState("shop"); break;
    case "go-board": prevBoard = state; setState("board"); break;
    case "go-settings": prevBeforeSettings = state; if (state === "pause") { state = "settings"; renderScreen(); } else setState("settings"); break;
    case "go-menu": clearRun(); save(); setState("menu"); break;
    case "back": if (state === "settings") { save(); if (prevBeforeSettings === "pause") { state = "pause"; renderScreen(); } else setState(prevBeforeSettings); } else if (state === "board") { setState(prevBoard === "end" ? "menu" : prevBoard || "menu"); } break;
    case "gender": S.gender = v; save(); renderScreen(); setHero(0); break;
    case "avatar": $("avatarf").click(); break;
    case "avatar-reset": S.avatar = ""; save(); renderScreen(); buildHud(); break;
    case "stage": { const id = +v; if (S.unlocked_stages.includes(id)) { if (selStage === id) { startStage(id); } else { selStage = id; buildEnv(STAGES[id - 1].theme); showcaseTheme = STAGES[id - 1].theme; renderScreen(); } } break; }
    case "start": if (S.unlocked_stages.includes(selStage)) startStage(selStage); break;
    case "tab": shopTab = v; shopPreview = {}; renderScreen(); setHero(shopTab === "ranged" ? 1 : 0); break;
    case "buy": shopAction("buy", t.dataset.cat, t.dataset.id); break;
    case "equip": shopAction("equip", t.dataset.cat, t.dataset.id); break;
    case "preview": shopAction("preview", t.dataset.cat, t.dataset.id); break;
    case "mute-bgm": S.audio.bgmMuted = !S.audio.bgmMuted; save(); renderScreen(); break;
    case "mute-sfx": S.audio.sfxMuted = !S.audio.sfxMuted; save(); renderScreen(); break;
    case "reset": if (confirm("Xóa toàn bộ dữ liệu đã lưu?")) { S = JSON.parse(JSON.stringify(DEF)); save(); setState("menu"); } break;
    case "import": $("impf").click(); break;
    case "resume": state = "playing"; renderScreen(); break;
    case "restart": startStage(run.stage.id); break;
    case "retry": startStage(run.stage.id); break;
    case "next": startStage(run.stage.id + 1); break;
  }
});
let prevBoard = "menu";
ui.addEventListener("input", e => {
  const sl = e.target.dataset.sl; if (sl) { S.audio[sl] = e.target.value / 100; $(sl === "bgm" ? "vb" : "vs").textContent = e.target.value + "%"; save(); if (sl === "sfx") sfx("click"); }
  if (e.target.id === "pname") { S.player_name = e.target.value.trim() || "Chiến Binh"; save(); }
});
ui.addEventListener("change", e => {
  if (e.target.id === "avatarf" && e.target.files[0]) {
    const file = e.target.files[0];
    if (!file.type.startsWith("image/")) { alert("Vui lòng chọn tệp ảnh."); return; }
    if (file.size > 4 * 1024 * 1024) { alert("Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn 4 MB."); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 256 / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        S.avatar = canvas.toDataURL("image/jpeg", .82);
        save(); renderScreen(); buildHud();
      };
      img.onerror = () => alert("Không đọc được ảnh này.");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
    return;
  }
  if (e.target.id !== "impf" || !e.target.files[0]) return;
  const fr = new FileReader(); fr.onload = () => {
    try {
      const o = JSON.parse(fr.result), ids = (arr, list) => (list || []).filter(x => arr.some(a => a.id === x));
      S.player_name = o.player_name || S.player_name; S.gender = o.gender || S.gender; S.avatar = typeof o.avatar === "string" ? o.avatar : S.avatar; S.high_score = Math.max(S.high_score, o.high_score | 0); S.gold = o.gold | 0; S.potions = o.potions | 0;
      S.unlocked_stages = (o.unlocked_stages || [1]).filter(n => n >= 1 && n <= STAGES.length); S.cleared_stages = (o.cleared_stages || []).filter(n => n >= 1 && n <= STAGES.length);
      S.owned_swords = [...new Set(["wooden_sword", ...ids(SWORDS, o.owned_swords)])]; S.owned_ranged = [...new Set(["starter_pistol", ...ids(RANGED, o.owned_swords), ...ids(RANGED, o.owned_ranged)])];
      S.owned_armors = [...new Set(["cloth_tunic", ...ids(ARMORS, o.owned_armors)])];
      S.equipped_sword = S.owned_swords.includes(o.equipped_sword) ? o.equipped_sword : "wooden_sword"; S.equipped_armor = S.owned_armors.includes(o.equipped_armor) ? o.equipped_armor : "cloth_tunic";
      S.leaderboard = Array.isArray(o.leaderboard) ? o.leaderboard.slice(0, 10) : S.leaderboard; save(); setState("menu"); alert("Đã nhập dữ liệu cũ thành công!");
    } catch (err) { alert("File không hợp lệ."); }
  }; fr.readAsText(e.target.files[0]);
});

/* ---- HUD ---- */
const SLOT_DEFS = [["Q/H", "🧪", "potion"], ["U/1", "🔥", "fire"], ["I/2", "⚡", "light"], ["O/3", "💣", "bomb"], ["J", "⚔", "sword"], ["Tab/R", "🎯", "ranged"], ["P", "💪", "elixir"], ["C", "🔄", "charm"], ["V", "🛡", "scroll"]];
function buildHud() {
  hud.innerHTML = `<div class="hud-tl"><div class="portrait" id="por">${S.avatar ? `<img src="${S.avatar}" alt="Ảnh đại diện">` : (S.gender === "male" ? "🧑‍🚀" : "👸")}</div><div class="bars"><div class="bar"><i id="lifeb" style="background:linear-gradient(180deg,#e03a3e,#a8181c)"></i><span id="lifet"></span></div><div class="hearts" id="hearts"></div><div class="bar" style="margin-top:3px"><i id="armb" style="background:linear-gradient(180deg,#3a9cf0,#1a64b0)"></i><span id="armt"></span></div><div id="wname" style="font-size:12px;margin-top:2px"></div></div></div>
  <div class="panel hud-tr"><div class="big" id="stg"></div><div id="sc"></div></div><button class="s sm" id="pausebtn" data-hudpause="1">ESC | Menu</button>
  <div id="bossbar"><div class="t" id="bname"></div><div class="bar"><i id="bhp" style="background:linear-gradient(180deg,#e0283a,#9a1020)"></i><span id="bhpt"></span></div></div>
  <div id="banner"></div><div class="slots">${SLOT_DEFS.map(([k, ic, id]) => `<div class="slot" id="sl_${id}"><b>${ic}</b><u>${k}</u><em id="slc_${id}"></em><div class="cd" id="slcd_${id}" style="height:0"></div></div>`).join("")}</div>
  <div id="hint">WASD di chuyển • Space nhảy • J/Chuột chém • ←→ xoay camera</div><canvas id="radar" width="124" height="124"></canvas>`;
  $("pausebtn").onclick = () => { if (state === "playing") { sfx("click"); state = "pause"; renderScreen(); } };
  $("pausebtn").style.pointerEvents = "auto";
}
const radar = () => $("radar") && $("radar").getContext("2d");
function updateHud() {
  if (!P || !$("lifet")) return;
  $("lifeb").style.width = (P.lives / P.maxLives * 100) + "%"; $("lifet").textContent = `Mạng ${P.lives}/${P.maxLives}`;
  $("hearts").textContent = "❤".repeat(P.lives) + "🖤".repeat(P.maxLives - P.lives);
  $("armb").style.width = (P.maxShield ? P.shield / P.maxShield * 100 : 0) + "%"; $("armt").textContent = `Giáp: ${P.shield}/${P.maxShield}`;
  $("wname").innerHTML = `<span style="color:${P.slot === 0 ? "#ffd84a" : "#999"}">[J] ${curSword().name}</span> • <span style="color:${P.slot === 1 ? "#7fe3ff" : "#999"}">[Tab] ${curRanged().name}</span>${P.power > 0 ? ` • <span style="color:#ff7a7a">💪${Math.ceil(P.power)}s</span>` : ""}`;
  $("stg").textContent = `Ải ${run.stage.id}: ${run.stage.name}`;
  const wt = run.boss ? `Đấu Boss: ${run.boss.name}` : `Đợt Quái ${Math.min(run.wave + 1, run.stage.waves.length)}/${run.stage.waves.length} • Còn ${enemies.length} quái`;
  $("sc").innerHTML = `${wt}<br>Điểm: ${run.score} | Cao nhất: ${Math.max(S.high_score, run.score)} | <span class="gold">Vàng: ${S.gold}</span>`;
  const bb = $("bossbar"); if (run.boss) { bb.style.display = "block"; $("bname").textContent = "⚔ BOSS: " + run.boss.name.toUpperCase(); $("bhp").style.width = Math.max(0, run.boss.hp / run.boss.max * 100) + "%"; $("bhpt").textContent = `${Math.max(0, Math.ceil(run.boss.hp))} / ${run.boss.max}`; } else bb.style.display = "none";
  const cd = { fire: [P.cdFire, 2.4], light: [P.cdLight, 3.6], bomb: [P.cdBomb, 4] };
  for (const k in cd) { $("slcd_" + k).style.height = (cd[k][0] / cd[k][1] * 100) + "%"; $("sl_" + k).classList.toggle("off", cd[k][0] > .05); }
  $("sl_sword").classList.toggle("act", P.slot === 0); $("sl_ranged").classList.toggle("act", P.slot === 1);
  const cnt = { potion: S.potions, elixir: S.elixirs, charm: S.charms, scroll: S.scrolls };
  for (const k in cnt) { $("slc_" + k).textContent = "x" + cnt[k]; $("sl_" + k).classList.toggle("off", cnt[k] <= 0); }
  const c = radar(); if (c) {
    c.clearRect(0, 0, 124, 124); c.save(); c.beginPath(); c.arc(62, 62, 60, 0, PI * 2); c.clip(); c.translate(62, 62);
    c.fillStyle = "#16203a"; c.fillRect(-62, -62, 124, 124); const sc = 60 / (A_R + 4);
    const plot = (x, z, col, r) => { const dx = x - P.x, dz = z - P.z, sy = Math.sin(camYaw), cy = Math.cos(camYaw); const rx = -(dx * cy - dz * sy), ry = -(dx * sy + dz * cy); c.fillStyle = col; c.beginPath(); c.arc(rx * sc * 1.1, ry * sc * 1.1, r, 0, PI * 2); c.fill(); };
    chests.forEach(ch => !ch.opened && plot(ch.x, ch.z, "#ffd84a", 3)); enemies.forEach(e => plot(e.x, e.z, e.boss ? "#ff2a5a" : "#ff6a4a", e.boss ? 5 : 3)); c.fillStyle = "#7dffa0"; c.beginPath(); c.arc(0, 0, 4, 0, PI * 2); c.fill();
    c.restore();
  }
}

/* ------------------------------ INPUT ------------------------------ */
window.addEventListener("keydown", e => {
  ac(); startBgm(); if (["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab"].includes(e.code)) e.preventDefault();
  keys[e.code] = true; if (e.repeat) return;
  if (state === "playing") {
    switch (e.code) {
      case "Escape": sfx("click"); state = "pause"; renderScreen(); break;
      case "KeyU": case "Digit1": castFire(); break; case "KeyI": case "Digit2": castLightning(); break; case "KeyO": case "Digit3": castBomb(); break;
      case "KeyQ": case "KeyH": usePotion(); break; case "Tab": case "KeyR": switchSlot(); break;
      case "KeyP": useElixir(); break; case "KeyC": useCharm(); break; case "KeyV": useScroll(); break;
    }
  } else if (state === "pause" && e.code === "Escape") { state = "playing"; renderScreen(); }
  else if ((state === "end" || state === "ending") && e.code === "Escape") {
    clearRun(); setState("menu");
  }
  else if ((state === "shop" || state === "map" || state === "board") && e.code === "Escape") setState("menu");
});
window.addEventListener("keyup", e => { keys[e.code] = false; });
window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; mouseDown = false; });
$("c").addEventListener("mousedown", e => { ac(); startBgm(); if (e.button === 0) mouseDown = true; if (e.button === 2) rightDrag = true; });
window.addEventListener("mouseup", e => { if (e.button === 0) mouseDown = false; if (e.button === 2) rightDrag = false; });
window.addEventListener("mousemove", e => { if (rightDrag && state === "playing") camYaw -= e.movementX * .006; });
$("c").addEventListener("contextmenu", e => e.preventDefault());
window.addEventListener("beforeunload", save);

/* ------------------------------ VÒNG LẶP ------------------------------ */
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  try {
    if (state === "playing" || state === "ending") { updateGame(dt); updateParts(dt); updateFx(dt); updateTexts(dt); envTick(dt, T); if (state === "playing") updateHud(); }
    else if (state === "pause" || state === "end" || (state === "settings" && prevBeforeSettings === "pause")) { updateTexts(0); }
    else { updateShowcase(dt); updateParts(dt); updateFx(dt); envTick(dt, T); }
    renderer.render(scene, camera);
  } catch (err) { console.error(err); }
}
resize(); enterShowcase("forest"); setHero(0); renderScreen(); requestAnimationFrame(loop);
