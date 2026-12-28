{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const view = $("#view");
const DAY = 864e5, GAP = [0, 1, 3, 7, 16];

/* ---------- saved state ---------- */
const blank = () => ({ a: {}, d: {}, g: {}, r: {}, w: {}, l: {}, m: null });
let S = blank(), db = null, saveT;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem("byte.v1") || "{}")); } catch (e) {}
const persist = () => { try { localStorage.setItem("byte.v1", JSON.stringify(S)); } catch (e) {} };
const save = () => {
  persist();
  if (!db) return;
  clearTimeout(saveT);
  saveT = setTimeout(() => db.doc("byte/state").set({ json: JSON.stringify(S) }).catch(() => {}), 900);
};
/* On claude.ai progress is also kept in the page's own database */
(async () => {
  if (!window.claude || !window.claude.use) return;
  const d = await window.claude.use("db"); if (!d) return;
  const snap = await d.doc("byte/state").get();
  if (snap.exists) {
    const o = Object.assign(blank(), JSON.parse(snap.data().json));
    for (const k in o.a) if (!S.a[k] || S.a[k].t < o.a[k].t) S.a[k] = o.a[k];
    S.d = { ...o.d, ...S.d }; S.w = { ...o.w, ...S.w }; for (const k in o.l || {}) S.l[k] = Math.max(S.l[k] || 0, o.l[k]); S.r = Object.keys(S.r).length ? S.r : o.r; if (!S.m) S.m = o.m;
    for (const c in o.g) S.g[c] = [...(S.g[c] || []), ...o.g[c].filter(x => !(S.g[c] || []).some(y => y.key === x.key))];
    persist(); chrome(); if (!document.activeElement || !/TEXTAREA|INPUT/.test(document.activeElement.tagName)) route(true);
  }
  db = d;
})().catch(() => {});

/* ---------- questions and progress ---------- */
const extra = c => (S.g[c] || []).map(x => ({ ...x, id: c + "-" + x.key, ch: +c, max: x.parts.reduce((a, p) => a + p[1], 0) }));
const all = c => [...BANK[c], ...extra(c)];
const find = id => all(id.split("-")[0]).find(x => x.id === id);
const score = x => { const a = S.a[x.id]; return a ? a.p.reduce((s, v) => s + (v || 0), 0) : 0; };
const tried = x => !!S.a[x.id];
const prog = c => { const L = BANK[c], m = L.reduce((s, x) => s + x.max, 0), g = L.reduce((s, x) => s + score(x), 0); return { g, m, p: Math.floor(g / m * 100 + 1e-9), n: L.filter(tried).length, of: L.length }; };
const isOn = c => prog(c).p >= 70;
const dueList = () => Object.keys(S.a).filter(id => S.a[id].due <= Date.now()).map(id => { try { return find(id); } catch (e) {} }).filter(Boolean).sort((x, y) => S.a[x.id].due - S.a[y.id].due);
const record = (x, i, got) => {
  const was = isOn(x.ch);
  const a = S.a[x.id] || (S.a[x.id] = { p: [], l: [], n: 0, b: 0 });
  a.p[i] = Math.max(a.p[i] || 0, got); a.l[i] = got; a.n++; a.t = Date.now();
  if (x.parts.every((_, k) => a.l[k] != null)) {
    const f = a.l.reduce((s, v) => s + v, 0) / x.max, first = !a.due || a.due <= Date.now();
    a.b = f >= .8 ? Math.min(4, first ? (a.b || 0) + 1 : a.b || 1) : 0;
    const d = new Date(); d.setHours(4, 0, 0, 0); a.due = +d + Math.max(1, GAP[a.b]) * DAY;
  } else a.due = a.due || Date.now() + DAY;
  save(); chrome(); if (!was && isOn(x.ch)) Live.unlocked(CH[x.ch - 1]);
};
const plural = (n, a, b, c) => n % 10 == 1 && n % 100 != 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
const pts = n => n + " " + plural(n, "балл", "балла", "баллов");
const qn = n => n + " " + plural(n, "вопрос", "вопроса", "вопросов");

/* ---------- small templates ---------- */
const vars = c => `--c:${CH[c - 1].bg};--on:${CH[c - 1].on}`;
const rich = s => {
  let out = "", tb = [];
  const flush = () => { if (tb.length) out += `<div class="scroll"><table>${tb.map((r, i) => `<tr>${r.map(x => i ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join("")}</tr>`).join("")}</table></div>`; tb = []; };
  s.split(/```\n?/).forEach((b, i) => {
    if (i % 2) { out += `<pre>${esc(b.replace(/\n$/, ""))}</pre>`; return; }
    b.split("\n").forEach(l => { if (/^\|.*\|$/.test(l.trim())) tb.push(l.trim().slice(1, -1).split("|").map(x => x.trim())); else { flush(); if (l.trim()) out += `<p>${esc(l)}</p>`; } });
    flush();
  });
  return out;
};
const plain = s => s.replace(/```[\s\S]*?```/g, " ").replace(/^\|.*\|$/gm, " ").replace(/\s+/g, " ").trim();
const sc = x => { const g = score(x); return `<em class="sc ${!tried(x) ? "" : g >= x.max ? "full" : g ? "half" : "zero"}">${tried(x) ? g : "0"}/${x.max}</em>`; };
const rowQ = x => `<li><a href="#q-${x.id}">${sc(x)}<span>${esc(plain(x.stem) || x.parts[0][0])}</span></a></li>`;
const codey = x => /SQL|assembly|register transfer|normalised design/i.test(x);

/* ---------- queue: what "next" means ---------- */
let Q = { ids: [], from: "home", name: "" };
try { Q = JSON.parse(sessionStorage.getItem("byte.q")) || Q; } catch (e) {}
const start = (ids, from, name) => { if (!ids.length) return; Q = { ids, from, name }; try { sessionStorage.setItem("byte.q", JSON.stringify(Q)); } catch (e) {} go("q-" + ids[0]); };
const go = h => { if (location.hash === "#" + h) route(); else location.hash = h; };
const mix = (L, n) => L.map(x => [Math.random() + (tried(x) ? score(x) / x.max : 0), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1].id);

/* ---------- pages ---------- */
const V = {};
V.home = () => {
  const on = CH.map(c => isOn(c.n) ? 1 : 0), val = parseInt(on.join(""), 2);
  const cur = CH.find(c => { const p = prog(c.n); return p.n < p.of; }) || CH[0], p = prog(cur.n), due = dueList().length, any = Object.keys(S.a).length;
  view.innerHTML = `<section class="sunny hero"><div class="in">
    <div class="head"><h1>Собери полный байт</h1><p>Восемь глав Paper 1, восемь битов. Набери 70% баллов в главе, и её переключатель станет единицей.</p></div>
    <div class="byte">${CH.map((c, i) => { const g = prog(c.n); return `<a class="bit ${on[i] ? "up" : ""}" href="#ch-${c.n}" style="${vars(c.n)};--p:${g.p}%"><span class="pv">${2 ** (7 - i)}</span><span class="sw"><i>${on[i]}</i></span><span class="pc">${g.p}%</span><span class="nm"><span>${c.t}</span><u>${c.s}</u></span></a>`; }).join("")}</div>
    <div class="read"><dl><div><dt>binary</dt><dd>${on.slice(0, 4).join("")} ${on.slice(4).join("")}</dd></div><div><dt>denary</dt><dd>${val} из 255</dd></div><div><dt>hex</dt><dd>${val.toString(16).toUpperCase().padStart(2, "0")}</dd></div></dl>
    <div class="acts"><button class="btn" id="go">${any ? "Продолжить главу " + cur.n : "Начать с главы 1"}</button>${due ? `<button class="btn ghost" id="rep">Повторить ${qn(due)}</button>` : `<button class="btn ghost" id="mixb">10 вопросов вперемешку</button>`}</div></div>
  </div></section>${chaptersHTML()}`;
  $("#go").onclick = () => start(BANK[cur.n].filter(x => p.n == p.of || !tried(x)).map(x => x.id), "ch-" + cur.n, "Глава " + cur.n);
  const m = $("#mixb"); if (m) m.onclick = () => start(mix(CH.flatMap(c => all(c.n)), 10), "home", "Вперемешку");
  const r = $("#rep"); if (r) r.onclick = () => start(dueList().map(x => x.id), "review", "Повтор");
};
const chaptersHTML = () => `<section class="in pad"><h2>Главы</h2><div class="panels">${CH.map(c => { const g = prog(c.n); return `<a class="panel" href="#ch-${c.n}" style="${vars(c.n)}"><div><h3>${c.n}. ${c.t}</h3><p>${c.ru}</p><div class="bar"><i style="width:${g.p}%"></i></div><span class="barl">${g.g} из ${g.m} баллов, ${qn(g.of)}</span></div>${ART[c.n]}</a>`; }).join("")}</div></section>`;
V.chapters = () => { view.innerHTML = chaptersHTML(); };

V.ch = n => {
  const c = CH[n - 1]; if (!c) return V.home();
  const g = prog(n), L = all(n), left = L.filter(x => !tried(x));
  view.innerHTML = `<section class="on" style="${vars(n)}"><div class="in cover"><div><a class="crumb" href="#chapters">Все главы</a><h1>${c.t}</h1><p class="lead">${c.ru}.</p>
    <div class="bar"><i style="width:${g.p}%"></i></div><span class="barl">${g.g} из ${g.m} баллов${g.p >= 70 ? ", бит включён" : `, до включения бита ещё ${Math.ceil(g.m * .7) - g.g}`}</span>
    <div class="acts"><button class="btn" id="seq">${left.length && left.length < L.length ? "Продолжить" : "Решать по порядку"}</button><button class="btn ghost" id="weak">Слабые места</button>${n === 3 || n === 4 ? `<a class="btn ghost" href="#lab${n === 4 ? "-cpu" : ""}">${n === 4 ? "Процессор в 3D" : "Модели в 3D"}</a>` : ""}</div>
    ${c.v.length ? `<div class="vids">${c.v.map(v => `<a href="${v[1]}" target="_blank" rel="noopener">Crash Course: ${esc(v[0])}</a>`).join("")}</div>` : ""}</div>${ART[n]}</div></section>
    <section class="in">${Object.entries(c.subs).map(([k, t]) => { const l = L.filter(x => x.sub === k); return `<div class="sec"><div class="side"><h3>${k} ${t}</h3><p class="mute">${qn(l.length)}, ${pts(l.reduce((s, x) => s + x.max, 0))}</p>${Grade.on() ? `<button class="btn ghost sm" data-gen="${k}">Новый вопрос от Claude</button><p class="mute" data-msg="${k}"></p>` : ""}</div><ul class="qs">${l.map(rowQ).join("")}</ul></div>`; }).join("")}</section>`;
  const from = "ch-" + n, name = "Глава " + n;
  $("#seq").onclick = () => start((left.length ? left : L).map(x => x.id), from, name);
  $("#weak").onclick = () => start([...L].sort((a, b) => score(a) / a.max - score(b) / b.max).slice(0, 8).map(x => x.id), from, name + ", слабые места");
  $$(".qs a").forEach(a => a.onclick = () => { Q = { ids: L.map(x => x.id), from, name }; try { sessionStorage.setItem("byte.q", JSON.stringify(Q)); } catch (e) {} });
  $$("[data-gen]").forEach(b => b.onclick = async () => {
    const k = b.dataset.gen, msg = $(`[data-msg="${k}"]`); b.disabled = true; b.innerHTML = `<i class="spin"></i>Пишу вопрос`; msg.textContent = "";
    try {
      const x = await Grade.make(c.t, k, c.subs[k], L.filter(y => y.sub === k).map(y => plain(y.stem).slice(0, 70)));
      x.key = "g" + Date.now().toString(36); (S.g[n] = S.g[n] || []).push(x); save();
      start([n + "-" + x.key], from, name + ", новый вопрос");
    } catch (e) { b.disabled = false; b.textContent = "Новый вопрос от Claude"; msg.textContent = e.message || "Не получилось. Попробуй ещё раз."; }
  });
};

/* one part of a question: textarea, check, result, mark scheme */
const letter = i => "abcdefgh"[i];
const partHTML = (x, i, mock) => {
  const p = x.parts[i], w = p[0].split(" ")[0].toLowerCase().replace(/\W/g, ""), k = x.id + "." + i;
  return `<section class="part" data-i="${i}"><div class="ask"><b>(${letter(i)})</b><p class="br">${esc(p[0])}</p><span class="mk">[${p[1]}]</span></div>
  ${!mock && WORDS[w] ? `<p class="word">${p[0].split(" ")[0]}: ${WORDS[w][0].toLowerCase() + WORDS[w].slice(1)}</p>` : ""}
  <div class="calc" hidden></div><textarea id="t-${k.replace(".", "-")}" data-k="${k}" class="${codey(p[0]) ? "mono" : ""}" aria-label="Ответ на часть ${letter(i)}" placeholder="Ответь на английском, как на экзамене" ${codey(p[0]) ? 'spellcheck="false" autocapitalize="off"' : ""}>${esc((mock ? S.m.ans[k] : S.d[k]) || "")}</textarea>
  ${mock ? "" : `<div class="acts"><button class="btn sm chk">Проверить</button><button class="link msb">Показать mark scheme</button></div><div class="out" aria-live="polite"></div><div class="msx"></div>`}</section>`;
};
/* calculation pad above (or instead of) the textarea */
const bindPad = (el, x, i, W) => {
  const sp = Pad.get(x, i), box = $(".calc", el), ta = $("textarea", el), k = x.id + "." + i; if (!sp) return;
  if (sp.keys) { box.hidden = false; box.className = "calc plain"; return Pad.palette(box, sp, ta); }
  const st = W[k] = W[k] || {}, bar = document.createElement("div"); bar.className = "acts calcbar"; bar.innerHTML = `<button type="button" class="link sw2"></button><button type="button" class="link cl">Очистить</button>`; ta.after(bar);
  let live = false;
  const put = t => { if (!live || st.txt) return; ta.value = t; ta.dispatchEvent(new Event("input")); };
  const draw = () => {
    if (ta.value.trim() && !st.r && !st.s) st.txt = true;
    box.hidden = !!st.txt; ta.hidden = !st.txt; $(".sw2", bar).textContent = st.txt ? "Считать по клеточкам" : "Ответить текстом"; $(".cl", bar).hidden = !!st.txt;
    live = false; box.innerHTML = ""; const inner = document.createElement("div"); box.append(inner); if (!st.txt) Pad.mount(inner, sp, st, put); live = true;
  };
  $(".sw2", bar).onclick = () => {
    if (st.txt) { ["txt", "r", "s", "t", "a", "o", "pos", "op"].forEach(z => delete st[z]); ta.value = ""; ta.dispatchEvent(new Event("input")); } else st.txt = true;
    draw(); save(); if (st.txt) ta.focus();
  };
  $(".cl", bar).onclick = () => { Object.keys(st).forEach(z => { if (z !== "self") delete st[z]; }); ta.value = ""; ta.dispatchEvent(new Event("input")); draw(); };
  draw();
};
const pips = (g, m) => `<span class="pips" aria-hidden="true">${Array.from({ length: m }, (_, i) => `<i class="${i < g ? "y" : ""}"></i>`).join("")}</span>`;
const bindPart = (el, x, i) => {
  const p = x.parts[i], ta = $("textarea", el), out = $(".out", el), box = $(".msx", el), btn = $(".chk", el), k = ta.dataset.k;
  let last = null, shown = false;
  ta.oninput = () => { S.d[k] = ta.value; save(); };
  ta.onkeydown = e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); btn.click(); } };
  bindPad(el, x, i, S.w);
  const draw = (r, note, was) => {
    const cls = r.got >= p[1] ? "full" : r.got ? "" : "zero", miss = p[1] - r.got;
    const hits = p[2].filter((_, j) => r.hit[j]).map(Grade.text);
    out.innerHTML = `<div class="res ${cls}"><div class="hd">${pips(r.got, p[1])}${r.got} из ${pts(p[1]).replace(/^\d+ (балл|балла|баллов)$/, m => m.split(" ")[0] + (p[1] % 10 == 1 && p[1] != 11 ? " балла" : " баллов"))}</div>
      ${r.note ? `<p>${esc(r.note)}</p>` : ""}${note ? `<p>${esc(note)}</p>` : ""}
      ${r.by === "quick" && hits.length ? `<ul>${hits.map(h => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
      ${r.by === "quick" ? `<p>${miss ? `Не хватает ещё ${miss}. Дополни ответ и проверь снова.` : "Всё, что нужно для полного балла, есть."} Это быстрая проверка по ключевым словам, она может ошибиться: сверься с mark scheme.${Grade.inClaude() ? "" : ` <a href="https://claude.ai/new?q=${encodeURIComponent(Grade.markPrompt(x, p, ta.value).replace(/Return only JSON[\s\S]*$/, "Finish with the mark out of " + p[1] + "."))}" target="_blank" rel="noopener">Спросить Claude</a>`}</p>` : ""}</div>`;
    btn.textContent = miss ? "Проверить ещё раз" : "Проверить"; Live.result(el, r.got, p[1], was);
  };
  const scheme = () => {
    shown = true;
    box.innerHTML = `<div class="ms"><h3>Mark scheme, до ${p[1]}</h3>${p[2].map((q, j) => `<label><input type="checkbox" data-j="${j}" ${last && last.hit[j] ? "checked" : ""}><span>${esc(Grade.text(q))}</span></label>`).join("")}<p class="mute">Отметь пункты, которые есть в твоём ответе, и балл пересчитается.</p></div>`;
    $$("input", box).forEach(c => c.onchange = () => {
      const hit = p[2].map((_, j) => $(`[data-j="${j}"]`, box).checked), full = p[2].some((q, j) => hit[j] && q.startsWith("== "));
      last = { got: full ? p[1] : Math.min(p[1], hit.filter(Boolean).length), hit, by: "self" };
      const a = S.a[x.id]; if (a && a.p[i] != null) a.p[i] = Math.min(a.p[i], last.got);
      const was = a && a.p[i]; record(x, i, last.got); draw(last, "Балл поставлен по твоим отметкам.", was); segs(x);
    });
    $(".msb", el).textContent = "Скрыть mark scheme";
  };
  $(".msb", el).onclick = () => { if (shown) { shown = false; box.innerHTML = ""; $(".msb", el).textContent = "Показать mark scheme"; } else scheme(); };
  btn.onclick = async () => {
    const v = ta.value.trim();
    if (!v) { out.innerHTML = `<div class="res"><p style="margin:0">${ta.hidden ? "Сначала заполни клеточки до конца." : "Сначала напиши ответ, хотя бы одну мысль."}</p></div>`; Live.shake(ta.hidden ? $(".calc", el) : ta); if (!ta.hidden) ta.focus(); return; }
    let note = "";
    if (Grade.on()) {
      btn.disabled = true; btn.innerHTML = `<i class="spin"></i>Читаю ответ`;
      try { last = await Grade.ai(x, p, v); } catch (e) { last = null; note = "Claude не ответил" + (e && e.message ? ": " + e.message : "") + ". Показываю быструю проверку."; }
      btn.disabled = false;
    } else last = null;
    if (!last) last = Grade.quick(p, v);
    const was = S.a[x.id] && S.a[x.id].p[i]; record(x, i, last.got); draw(last, note, was); if (shown) scheme(); segs(x);
  };
};
const segs = cur => { $$(".segs a").forEach(a => { const x = find(a.dataset.id); a.className = !x || !tried(x) ? "" : score(x) >= x.max ? "full" : "half"; }); };

V.q = id => {
  let x; try { x = find(id); } catch (e) {} if (!x) return V.home();
  if (!Q.ids.includes(id)) Q = { ids: all(x.ch).map(y => y.id), from: "ch-" + x.ch, name: "Глава " + x.ch };
  const i = Q.ids.indexOf(id), c = CH[x.ch - 1], prev = Q.ids[i - 1], next = Q.ids[i + 1];
  view.innerHTML = `<section class="on qbar" style="${vars(x.ch)}"><div class="in"><div class="row"><a href="#${Q.from}">${esc(Q.name || "Назад")}</a><span>${i + 1} из ${Q.ids.length}</span></div>
    <div class="segs">${Q.ids.map((d, j) => `<a href="#q-${d}" data-id="${d}" aria-label="Вопрос ${j + 1}" ${d === id ? 'aria-current="true"' : ""}><i></i></a>`).join("")}</div></div></section>
  <div class="in work" style="${vars(x.ch)}"><div><div class="stem">${rich(x.stem)}</div>${x.parts.map((_, j) => partHTML(x, j)).join("")}
    <div class="pn">${prev ? `<a class="btn ghost" href="#q-${prev}">Назад</a>` : "<span></span>"}${next ? `<a class="btn" href="#q-${next}">Следующий вопрос</a>` : `<a class="btn" href="#${Q.from}">Закончить</a>`}</div></div>
  <aside class="aside">${Live.Bit.html}<div class="extra"><h3>${x.sub} ${esc(c.subs[x.sub] || "")}</h3><p class="mute">${pts(x.max)}, около ${Math.max(1, Math.round(x.max * 1.2))} мин на экзамене${x.ai ? ". Вопрос написал Claude, числа в нём стоит перепроверить" : ""}</p></div>
    ${IN3D[x.id] ? `<a class="btn ghost sm" href="#lab-${IN3D[x.id]}">Посмотреть в 3D</a>` : ""}
    ${x.hint ? `<details><summary>Подсказка</summary><p>${esc(x.hint)}</p></details>` : ""}
    <div class="extra"><h3>Проверка</h3><p class="mute">${Grade.on() ? "Ответ читает Claude и объясняет, чего не хватает." : `Быстрая, по ключевым словам. <a href="#checking">Включить Claude</a>`} Ctrl или ⌘ + Enter проверяет часть.</p></div></aside></div>`;
  $$(".part").forEach(el => bindPart(el, x, +el.dataset.i)); segs(x); Live.Bit.mount(x.ch);
};

V.drill = () => {
  const ids = Object.keys(Drill.T); let set = S.r._set || ["d2b", "b2d", "b2h", "h2d", "t2d", "d2t"], q, done = false, streak = 0;
  view.innerHTML = `<section class="sunny"><div class="in drill"><div><h1 style="font-size:clamp(20px,2.4vw,28px)" id="ask"></h1><div class="big" id="big"></div></div><div>
    <div class="calc" id="dp"></div><form id="f"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ответ" placeholder="Ответ"><div class="acts" style="margin-top:12px"><button class="btn" id="ok">Проверить</button><button class="btn ghost" type="button" id="skip">Пропустить</button><span id="str"></span></div></form><div id="o" aria-live="polite"></div></div></div></section>
    <section class="in pad"><h2>Что тренируем</h2><div class="chips" style="margin-top:18px;--c:#1b62f0;--on:#fff">${ids.map(d => `<label><input type="checkbox" value="${d}" ${set.includes(d) ? "checked" : ""}><span>${Drill.T[d][0]}</span></label>`).join("")}</div>
    <h2 style="margin-top:44px">Точность</h2><div class="tal" id="tal"></div></section>`;
  const tal = () => { const L = ids.filter(d => S.r[d]); $("#tal").innerHTML = L.length ? L.map(d => { const [a, b] = S.r[d]; return `<div><span>${Drill.T[d][0]}: <b>${a} из ${b}</b></span><div class="bar"><i style="width:${a / b * 100}%"></i></div></div>`; }).join("") : `<p class="mute">Реши первую задачу, и здесь появится счёт по каждому типу.</p>`; };
  const nw = () => {
    done = false; q = Drill.make(set[Math.floor(Math.random() * set.length)]); $("#ask").textContent = q.ask; $("#big").textContent = q.big; Live.roll($("#big")); $("#ans").value = ""; $("#o").innerHTML = ""; $("#ok").textContent = "Проверить"; $("#skip").hidden = false;
    const el = document.createElement("div"); $("#dp").replaceChildren(el); let live = false;
    Pad.mount(el, Pad.drill(q), { self: S.r._self }, (t, v) => { if (live && !done) $("#ans").value = q.bits ? v.replace(/(.{4})(?=.)/, "$1 ") : v; }); live = true;
    el.addEventListener("change", e => { if (e.target.type === "checkbox") { S.r._self = e.target.checked; save(); } });
  };
  $("#f").onsubmit = e => {
    e.preventDefault(); if (done) { nw(); $("#ans").focus({ preventScroll: true }); return; }
    const v = $("#ans").value.trim(); if (!v) return $("#ans").focus();
    const y = Drill.ok(q, v); done = true; streak = y ? streak + 1 : 0; const r = S.r[q.id] || [0, 0]; S.r[q.id] = [r[0] + y, r[1] + 1]; save(); tal();
    $("#str").textContent = streak > 1 ? streak + " подряд" : ""; $("#ok").textContent = "Дальше"; $("#skip").hidden = true;
    $("#o").innerHTML = `<div class="res ${y ? "full" : ""}"><div class="hd">${y ? "Верно" : "Нет, правильно: " + esc(q.bits ? q.ans.replace(/(.{4})(?=.)/, "$1 ") : q.ans)}</div><p class="mono">${esc(q.how)}</p></div>`;
    if (y) Live.burst($("#ok"), streak > 4 ? 40 : 14); else Live.shake($("#o"));
  };
  $("#skip").onclick = nw;
  $$(".chips input").forEach(c => c.onchange = () => { const s = $$(".chips input:checked").map(z => z.value); if (!s.length) { c.checked = true; return; } set = S.r._set = s; save(); if (!done && !set.includes(q.id)) nw(); });
  tal(); nw();
};

let tick;
V.mock = () => {
  if (S.m && !S.m.done) return mockRun(); if (S.m && S.m.done) return mockEnd();
  view.innerHTML = `<section class="in pad"><div class="form"><div><h1>Пробник на время</h1><p class="mute" style="margin-top:12px">Темп как на настоящем Paper 1: 1,2 минуты на балл. Проверка будет в конце.</p></div>
    <fieldset><legend>Главы</legend><div class="chips">${CH.map(c => `<label style="${vars(c.n)}"><input type="checkbox" name="c" value="${c.n}" ${c.n < 5 ? "checked" : ""}><span>${c.n}. ${c.t}</span></label>`).join("")}</div></fieldset>
    <fieldset><legend>Длина</legend><div class="chips" style="--c:#1b62f0;--on:#fff">${[[20, "20 баллов, 24 мин"], [40, "40 баллов, 48 мин"], [75, "75 баллов, 90 мин"]].map(([m, t], i) => `<label><input type="radio" name="m" value="${m}" ${i ? "" : "checked"}><span>${t}</span></label>`).join("")}</div></fieldset>
    <div class="acts"><button class="btn" id="st">Начать пробник</button><span id="e"></span></div></div></section>`;
  $("#st").onclick = () => {
    const ch = $$("[name=c]:checked").map(x => +x.value), want = +$("[name=m]:checked").value; if (!ch.length) { $("#e").textContent = "Выбери хотя бы одну главу."; return; }
    const pools = ch.map(c => mix(BANK[c], 99)); let ids = [], sum = 0;
    for (let i = 0, idle = 0; sum < want && idle < pools.length; i++) { const P = pools[i % pools.length], j = P.findIndex(d => find(d).max <= want - sum); if (j < 0) { idle++; continue; } idle = 0; const d = P.splice(j, 1)[0]; ids.push(d); sum += find(d).max; }
    ids.sort((a, b) => a.split("-")[0] - b.split("-")[0]);
    S.m = { ids, sum, end: Date.now() + sum * 72e3, ans: {}, done: 0 }; save(); route();
  };
};
const mockRun = () => {
  const L = S.m.ids.map(find);
  view.innerHTML = `<div class="clock"><div class="in"><b id="cl" role="timer"></b><span>${qn(L.length)}, ${pts(S.m.sum)}</span><button class="btn sm" id="fin">Сдать</button></div></div>
    <div class="in">${L.map((x, i) => `<article class="mq" data-id="${x.id}" style="${vars(x.ch)}"><h3 style="margin-bottom:12px">Вопрос ${i + 1}</h3><div class="stem">${rich(x.stem)}</div>${x.parts.map((_, j) => partHTML(x, j, 1)).join("")}</article>`).join("")}<div class="acts pad"><button class="btn" id="fin2">Сдать пробник</button><button class="link" id="quit">Выйти без проверки</button></div></div>`;
  $$("textarea").forEach(t => t.oninput = () => { S.m.ans[t.dataset.k] = t.value; save(); });
  S.m.w = S.m.w || {}; $$(".mq").forEach((a, n) => $$(".part", a).forEach(el => bindPad(el, L[n], +el.dataset.i, S.m.w)));
  const clock = () => { const s = Math.max(0, Math.round((S.m.end - Date.now()) / 1000)), el = $("#cl"); if (!el) return clearInterval(tick); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (!s) { clearInterval(tick); finish(); } };
  let busy = false;
  const finish = async () => {
    if (busy) return; busy = true; clearInterval(tick); $$("#fin,#fin2").forEach(b => { b.disabled = true; b.innerHTML = `<i class="spin"></i>Проверяю`; });
    const jobs = L.flatMap(x => x.parts.map((p, i) => ({ x, p, i, v: (S.m.ans[x.id + "." + i] || "").trim() }))), res = {}; let by = Grade.on() ? "ai" : "quick", at = 0;
    const work = async () => { while (at < jobs.length) { const j = jobs[at++]; let r = null; if (j.v && Grade.on()) try { r = await Grade.ai(j.x, j.p, j.v); } catch (e) { by = "mixed"; } if (!r) r = j.v ? Grade.quick(j.p, j.v) : { got: 0, hit: [] }; res[j.x.id + "." + j.i] = r.got; if (j.v) S.w[j.x.id + "." + j.i] = (S.m.w || {})[j.x.id + "." + j.i]; S.d[j.x.id + "." + j.i] = j.v || S.d[j.x.id + "." + j.i] || ""; record(j.x, j.i, r.got); } };
    await Promise.all([work(), work(), work()]);
    S.m.res = res; S.m.by = by; S.m.done = Date.now(); save(); if (location.hash === "#mock") { route(); scrollTo(0, 0); Live.enter(); }
  };
  $("#fin").onclick = $("#fin2").onclick = finish; $("#quit").onclick = () => { S.m = null; save(); route(); };
  clearInterval(tick); clock(); if (S.m && S.m.end > Date.now()) tick = setInterval(clock, 1000);
};
const mockEnd = () => {
  const L = S.m.ids.map(find).filter(Boolean), sc1 = x => x.parts.reduce((s, _, i) => s + (S.m.res[x.id + "." + i] || 0), 0), got = L.reduce((s, x) => s + sc1(x), 0), chs = [...new Set(L.map(x => x.ch))];
  view.dataset.pc = got / S.m.sum * 100;
  view.innerHTML = `<section class="sunny"><div class="in pad"><h1 style="font-size:24px">Результат пробника</h1><div class="final">${got}/${S.m.sum}</div><p style="font-size:18px;margin-top:14px">${Math.round(got / S.m.sum * 100)}% баллов.${S.m.by === "ai" ? "" : " Часть ответов проверена по ключевым словам, поэтому балл приблизительный: открой вопросы и сверься с mark scheme."}</p><div class="acts" style="margin-top:22px"><button class="btn" id="err">Разобрать ошибки</button><button class="btn ghost" id="again">Новый пробник</button></div></div></section>
  <section class="in pad"><h2>По главам</h2><div class="rows">${chs.map(c => { const l = L.filter(x => x.ch === c), m = l.reduce((s, x) => s + x.max, 0), g = l.reduce((s, x) => s + sc1(x), 0); return `<div style="${vars(c)}"><span>${CH[c - 1].t}</span><div class="bar"><i style="width:${g / m * 100}%"></i></div><b>${g}/${m}</b></div>`; }).join("")}</div></section>`;
  $("#again").onclick = () => { S.m = null; save(); route(); };
  const bad = L.filter(x => sc1(x) < x.max).map(x => x.id); if (!bad.length) $("#err").hidden = true; $("#err").onclick = () => start(bad, "mock", "Разбор пробника");
};

V.review = () => {
  const due = dueList(), later = Object.keys(S.a).filter(id => S.a[id].due > Date.now()).sort((a, b) => S.a[a].due - S.a[b].due).map(id => { try { return find(id); } catch (e) {} }).filter(Boolean);
  const when = x => { const d = Math.ceil((S.a[x.id].due - Date.now()) / DAY); return d <= 1 ? "завтра" : "через " + d + " " + plural(d, "день", "дня", "дней"); };
  view.innerHTML = `<section class="in pad"><h1>${due.length ? "Пора повторить " + qn(due.length) : "На сегодня повторов нет"}</h1><p class="mute" style="margin:14px 0 22px;max-width:60ch">Каждый решённый вопрос возвращается: после ошибки завтра, после хорошего ответа через 1, 3, 7 и 16 дней.</p>
  ${due.length ? `<button class="btn" id="b">Начать повтор</button><ul class="qs" style="margin-top:24px">${due.map(rowQ).join("")}</ul>` : `<a class="btn" href="#chapters">Выбрать главу</a>`}
  ${later.length ? `<h2 style="margin:44px 0 12px">Дальше по расписанию</h2><ul class="qs">${later.slice(0, 40).map(x => rowQ(x).replace("</span>", `<br><small class="mute">${when(x)}</small></span>`)).join("")}</ul>` : ""}</section>`;
  const b = $("#b"); if (b) b.onclick = () => start(due.map(x => x.id), "review", "Повтор");
};

V.checking = () => {
  view.innerHTML = `<section class="in pad text"><h1>Как проверяются ответы</h1>
  <h2>Быстрая проверка</h2><p>Работает всегда и без интернета после загрузки. Сайт ищет в ответе ключевые термины и точные числа из mark scheme. Смысл фразы он не понимает, поэтому после проверки открой mark scheme и поправь отметки сам.</p>
  <h2>Проверка с Claude</h2>${Grade.inClaude() ? `<p>Включена. Claude читает каждый ответ, ставит баллы по mark scheme и подсказывает, какой идеи не хватает. Ещё он пишет новые вопросы на странице главы.</p>` : `<p>Claude читает ответ целиком, ставит баллы, подсказывает, какой идеи не хватает, и пишет новые вопросы. Для этого нужен твой ключ Claude API.</p>
  <ol><li>Открой <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console, раздел API keys</a>, и создай отдельный ключ для этого сайта.</li><li>Вставь ключ сюда. Сайт сразу проверит, работает ли он.</li></ol>
  <p class="mute">Запросы оплачиваются с баланса Claude Console. В планы Max и Team входят ежемесячные API credits, их надо один раз активировать: <a href="https://support.claude.com/en/articles/17154008-api-credits-for-max-and-team-plans" target="_blank" rel="noopener">как это сделать</a>.</p>
  <form id="kf"><label for="key" style="font-weight:600">API key</label><input type="password" id="key" autocomplete="off" placeholder="${Grade.hasKey() ? "Ключ сохранён" : "sk-ant-…"}" style="margin-top:8px"><div class="acts" style="margin-top:12px"><button class="btn sm">Сохранить ключ</button>${Grade.hasKey() ? `<button class="link" type="button" id="del">Удалить ключ</button>` : ""}</div><p id="km" role="status"></p></form>
  <p class="mute">Ключ хранится только в этом браузере и отправляется только в api.anthropic.com. Не вводи его на чужом компьютере и поставь лимит расходов в консоли Anthropic.</p>
  <p>Без ключа под каждым ответом есть ссылка «Спросить Claude»: она откроет claude.ai с готовым запросом.</p>`}
  <h2>Прогресс</h2><p>Черновики, баллы и расписание повторов ${Grade.inClaude() ? "сохраняются вместе с этой страницей" : "хранятся в этом браузере. На другом устройстве счёт начнётся с нуля"}.</p></section>`;
  const f = $("#kf"); if (f) f.onsubmit = e => { e.preventDefault(); const v = $("#key").value.trim(); if (!/^sk-ant-/.test(v)) { $("#km").textContent = "Ключ Anthropic начинается с sk-ant-. Скопируй его целиком."; return; } Grade.setKey(v); V.checking(); const km = $("#km"); km.textContent = "Проверяю ключ…";
    Grade.test().then(() => { km.textContent = "Ключ работает. Теперь ответы проверяет Claude."; Live.burst(km, 30); }).catch(z => { km.textContent = "Ключ сохранён, но Claude не ответил: " + z.message; }); };
  const d = $("#del"); if (d) d.onclick = () => { Grade.setKey(""); V.checking(); };
};

/* ---------- 3D lab: loaded only when it is opened ---------- */
const IN3D = { "4-1": "cpu", "4-2": "cpu", "4-3": "cpu", "4-4": "cpu", "4-5": "cpu", "4-7": "cpu", "4-8": "cpu", "3-3": "printer", "3-4": "printer3d", "3-5": "sound", "3-6": "hdd", "3-7": "ssd", "3-8": "optical", "3-9": "touch", "3-10": "vr", "3-12": "ram", "3-13": "ram" };
let Lab = null, ver = ((document.currentScript || {}).src || "").split("?")[1] || "";
const labCtx = { best: k => S.l[k] || 0, save: (k, n) => { S.l[k] = Math.max(S.l[k] || 0, n); save(); }, url: u => u + (ver ? "?" + ver : ""), solve: (ids, from, name) => start(ids, from, name), party: (el, n) => Live.burst(el, n), shake: el => Live.shake(el), shot: /[?&]shot/.test(location.search) };
V.lab = async id => {
  const here = location.hash; view.innerHTML = `<section class="in pad"><p class="mute">Открываю 3D…</p></section>`;
  try { Lab = Lab || await import("./lab.js" + (ver ? "?" + ver : "")); } catch (e) { view.innerHTML = `<section class="in pad text"><h1>3D не загрузилось</h1><p>Проверь интернет и обнови страницу.</p></section>`; return; }
  if (location.hash !== here) return; id ? Lab.open(view, id, labCtx) : (Lab.index(view, labCtx), Live.enter());
};

/* ---------- routing ---------- */
const chrome = () => { $("#mini").innerHTML = CH.map(c => `<i style="${isOn(c.n) ? "background:" + c.bg : ""}"></i>`).join(""); const n = dueList().length; $("#due").hidden = !n; $("#due").textContent = n; };
let seen = null;
const route = keep => {
  clearInterval(tick);
  const h = decodeURIComponent(location.hash.slice(1)) || "home", m = h.match(/^(ch|q)-(.+)$/), L3 = h.match(/^lab(?:-(.+))?$/);
  if (L3 && keep === true && view.querySelector(".lab,.labs")) return;
  if (Lab) Lab.stop(); L3 ? V.lab(L3[1]) : m ? V[m[1]](m[1] === "ch" ? +m[2] : m[2]) : (V[h] || V.home)();
  const tab = m ? "chapters" : L3 ? "lab" : h; $$("#nav a").forEach(a => a.getAttribute("href") === "#" + tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  chrome(); Live.pill(); seen = location.hash; if (keep !== true) scrollTo({ top: 0, behavior: "instant" });
};
/* choose the transition: a slide between questions, a curtain of bits between pages */
addEventListener("hashchange", () => {
  if (Live.off() || seen === location.hash) return route();
  const id = h => (h || "").match(/^#q-(.+)$/), a = id(seen), b = id(location.hash);
  if (a && b) return Live.slide(Q.ids.indexOf(b[1]) >= Q.ids.indexOf(a[1]) ? 1 : -1, () => route());
  const m = location.hash.match(/^#(?:ch|q)-(\d)/), c = m && CH[m[1] - 1], N = { "#lab": "3D", "#drill": "Конвертер", "#mock": "Пробник", "#review": "Повтор", "#chapters": "Главы", "#checking": "Проверка" };
  Live.curtain(c ? CH.map(() => c.bg) : N[location.hash] ? CH.map(() => "#ffd02e") : CH.map(x => x.bg), c ? c.t : N[location.hash] || (location.hash.startsWith("#lab") ? "3D" : "Байт"), c ? c.on : N[location.hash] ? "#1a1730" : "#fff", () => route());
});
Grade.ready.then(() => { if (Grade.inClaude() && !/TEXTAREA|INPUT/.test((document.activeElement || {}).tagName || "")) route(true); });
route(); Live.enter();
}
