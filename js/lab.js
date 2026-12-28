/* 3D lab. Models come from Blender (tools/build_models.py), this file turns, explains and animates them. */
import * as T from "../vendor/three.module.min.js";
import { OrbitControls } from "../vendor/OrbitControls.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { LAB, ORDER } from "./labdata.js";

const esc = s => String(s).replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const V3 = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), D2R = Math.PI / 180;
const MONO = '"JetBrains Mono",monospace';
let live = null;                       // the open viewer

/* ---------------------------------------------------------------- list page */
export const index = (view, ctx) => {
  stop();
  view.innerHTML = `<section class="sunny"><div class="in labhead"><h1>Посмотри, как это работает</h1><p>Десять моделей из глав 3 и 4. Крути их, включай по шагам, а потом проверь себя: найдёшь ли нужную деталь без подписей.</p></div></section>
  <section class="in pad"><div class="labs">${ORDER.map(k => { const s = LAB[k], b = ctx.best(k); return `<a class="labc" href="#lab-${k}" style="--c:${s.bg};--on:${s.on}"><img src="models/${k}.webp" alt="" width="720" height="540" loading="lazy"><div><h3>${s.t}</h3><p>${s.sum}</p><span class="barl">Глава ${s.ch}${b ? `, найдено деталей: ${b} из ${Object.keys(s.parts).length}` : ""}</span></div></a>`; }).join("")}</div></section>`;
};

/* ---------------------------------------------------------------- viewer */
export const stop = () => { if (live) { live.kill(); live = null; } };

export const open = async (view, id, ctx) => {
  stop(); const D = LAB[id]; if (!D) return index(view, ctx);
  const names = Object.keys(D.parts), i = ORDER.indexOf(id), nextId = ORDER[(i + 1) % ORDER.length];
  view.innerHTML = `<section class="lab" style="--c:${D.bg};--on:${D.on}">
    <div class="stage" id="stage"><div class="labt"><a href="#lab">Все модели</a><h1>${D.t}</h1></div><canvas id="cv" aria-label="3D-модель: ${D.t}. Поворачивается мышью или пальцем."></canvas><svg class="wires" aria-hidden="true"></svg><div class="tags" id="tags"></div><div class="load" id="load"><i class="spin"></i><span>Загружаю модель</span></div>
      <div class="ctl"><button type="button" id="home">Вернуть вид</button><button type="button" id="tagb" aria-pressed="true">Подписи</button></div></div>
    <div class="side"><div class="tabs" role="tablist"><button role="tab" data-m="steps">Как работает</button><button role="tab" data-m="parts">Детали</button><button role="tab" data-m="quiz">Проверь себя</button></div><div class="pane" id="pane" aria-live="polite"></div>
      <div class="foot">${D.q.length ? `<button class="btn sm" id="solve">Решить вопросы</button>` : ""}<a class="link" href="#lab-${nextId}">Дальше: ${LAB[nextId].t}</a></div></div></section>`;
  const $ = s => view.querySelector(s), pane = $("#pane"), stage = $("#stage"), cv = $("#cv"), tags = $("#tags"), wires = $(".wires");
  const sb = $("#solve"); if (sb) sb.onclick = () => ctx.solve(D.q, "lab-" + id, D.t);
  const me = live = { dead: false, kill() { this.dead = true; } };

  /* ---- three.js set-up ---- */
  let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!ctx.shot }); } catch (e) {
    $("#load").innerHTML = `<img src="models/${id}.webp" alt=""><span>Этот браузер не показывает 3D. Пояснения и шаги справа работают и без модели.</span>`; R = null;
  }
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 400), clock = new T.Clock();
  const S = { D, T: {}, V: {}, scene, cam, t: 0, extra: [], node: {}, say: () => {} };   // T targets, V eased values
  let ctrl, root, homePos, homeAt, fit = 30, camTo = null, mode = "steps", step = 0, sel = null, hot = [], playing = false, playT = 0, labels = innerWidth > 700, token = 0, impl = {}, STEPS = D.steps || [];
  const parent = new Map();                                   // mesh -> part name

  const size = () => { if (!R) return; const w = stage.clientWidth, h = stage.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const P = n => { const o = S.node[n]; if (!o) return V3(0, 0, 0); return new T.Box3().setFromObject(o).getCenter(V3()); };
  const top = n => { const b = new T.Box3().setFromObject(S.node[ANCH[n]] || S.node[n]), c = b.getCenter(V3()); c.y = b.max.y; return c; };
  S.P = P; S.top = top; S.hot = () => sel ? [sel] : hot;
  const fly = (at, d = 1) => {                                 // glide the camera, keep its direction
    if (!ctrl) return; const dir = homePos.clone().sub(homeAt).normalize(), a = at ? P(at) : homeAt.clone(), asp = Math.max(1, 1.25 / cam.aspect);
    camTo = { p: a.clone().add(dir.multiplyScalar(fit * d * asp)), a }; if (calm()) { cam.position.copy(camTo.p); ctrl.target.copy(a); camTo = null; }
  };

  /* ---- live text on the panels that Blender left blank ---- */
  const screens = {};
  const write = (n, o) => {
    const s = screens[n]; if (!s) return; s.o = { ...s.o, ...o }; const { name = "", big = "", sub = "", fg = "#fff", bg = "#0f0d1f", hide } = s.o, g = s.g, W = s.c.width, H = s.c.height; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textBaseline = "middle"; g.textAlign = "center";
    const line = (t, x, y, z, c, al = "center") => { g.font = `700 ${z}px ${MONO}`; const w = g.measureText(t).width; if (w > W * .92) g.font = `700 ${z * W * .92 / w}px ${MONO}`; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
    if (s.o.cell != null) { line(s.o.cell, W * .05, H * .54, H * .5, "#a79fe0", "left"); line(big, W * .95, H * .54, H * .62, fg, "right"); }
    else if (hide) line("?", W / 2, H * .54, H * .66, "#ffd02e");
    else if (big !== "") { line(name, W / 2, H * .24, H * .3, "#b9b2ee"); line(big, W / 2, H * .66, H * .48, fg); }
    else { line(name, W / 2, sub ? H * .38 : H * .54, H * (sub ? .4 : .52), fg); if (sub) line(sub, W / 2, H * .75, H * .26, "#b9b2ee"); }
    s.tex.needsUpdate = true;
  };
  const flash = n => { const s = screens[n]; if (!s) return; write(n, { bg: "#ffd02e", fg: "#1a1730" }); setTimeout(() => { if (!me.dead) write(n, { bg: "#0f0d1f", fg: "#fff" }); }, 420); };
  S.write = write; S.flash = flash;
  S.canvas = (o, w, h, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const tex = new T.CanvasTexture(c); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; if (o) o.material = new T.MeshBasicMaterial({ map: tex, toneMapped: false, side: T.DoubleSide, ...rep }); return { c, g: c.getContext("2d"), tex }; };
  S.sprite = (t, bg = "#ffd02e", fg = "#1a1730", z = 1) => { const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = `700 54px ${MONO}`; const w = Math.ceil(g.measureText(t).width) + 44; c.width = w; c.height = 84; g.font = `700 54px ${MONO}`; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, 84, 22); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, 46); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: x, depthTest: false, toneMapped: false })); s.scale.set(w / 84 * z, z, 1); s.renderOrder = 9; return s; };
  S.add = (o, to) => { (to || scene).add(o); return o; };
  S.glow = (r, c, o = 1) => new T.Mesh(new T.SphereGeometry(r, 18, 12), new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false }));
  S.beam = (c, r = .06) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, toneMapped: false, depthWrite: false })); m.set = (a, b) => { m.position.copy(a).lerp(b, .5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); }; return m; };

  /* packets travelling between parts */
  const flights = [];
  S.send = (pts, label, { color = "#ffd02e", fg = "#1a1730", ms, z = .95 } = {}) => new Promise(ok => { const s = S.sprite(label, color, fg, z); scene.add(s); const c = new T.CatmullRomCurve3(pts, false, "centripetal"); flights.push({ s, c, t: 0, d: (ms || clamp(c.getLength() * 95, 550, 1500)) / 1000, ok, k: token }); });

  /* ---- load ---- */
  if (R) {
    R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.localClippingEnabled = true;
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; pm.dispose();
    let gl; try { [gl] = await Promise.all([new GLTFLoader().loadAsync(ctx.url(`models/${id}.glb`)), document.fonts.load(`700 20px ${MONO}`), document.fonts.load(`700 20px ${MONO}`, "Я")]); } catch (e) { if (!me.dead) $("#load").innerHTML = `<span>Модель не загрузилась. Проверь интернет и обнови страницу.</span>`; }
    if (me.dead) { R.dispose(); return; }
    if (gl) {
      root = gl.scene; scene.add(root); const own = {};
      root.traverse(o => {
        S.node[o.name] = S.node[o.name] || o; if (!o.isMesh) return; o.material = o.material.clone(); const see = o.material.transparent || o.material.opacity < 1; o.castShadow = !see; o.receiveShadow = !see; if (see) { o.material.transparent = true; o.material.depthWrite = false; }
        if (o.name.startsWith("D_")) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, w = b.max.x - b.min.x, h = b.max.z - b.min.z || b.max.y - b.min.y; screens[o.name.slice(2)] = { ...S.canvas(o, 512, Math.round(512 * h / w)), o: {} }; o.castShadow = false; }
        let p = o; while (p && !D.parts[p.name.replace(/\d$/, "")] && !D.parts[p.name]) p = p.parent; if (p) { const n = D.parts[p.name] ? p.name : p.name.replace(/\d$/, ""); parent.set(o, n); (own[n] = own[n] || []).push(o); }
      });
      S.own = own; S.tie = (m, n) => { parent.set(m, n); (own[n] = own[n] || []).push(m); }; names.forEach(n => { if (!S.node[n]) S.node[n] = S.node[n + "2"] || S.node[n + "0"]; });
      ["lid", "cover"].forEach(k => S.node[k] && S.node[k].removeFromParent()); const box = new T.Box3().setFromObject(root), sp = box.getBoundingSphere(new T.Sphere()), L = new T.DirectionalLight("#fff", 1.9); L.position.copy(sp.center).add(V3(-.45, 1, .5).multiplyScalar(sp.radius * 1.9)); L.target.position.copy(sp.center); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -.0006; L.shadow.normalBias = .03; const c = L.shadow.camera; c.left = c.bottom = -sp.radius; c.right = c.top = sp.radius; c.near = .1; c.far = sp.radius * 4; scene.add(L, L.target);
      impl = (SCENES[id] || (() => ({})))(S) || {}; if (impl.steps) STEPS = impl.steps;
      const view0 = VIEW[id]; homeAt = sp.center.clone().add(V3(...(view0.o || [0, 0, 0]))); const dir = V3(...view0.d).normalize(), cs = [0, 1, 2, 3, 4, 5, 6, 7].map(i => V3(i & 1 ? box.min.x : box.max.x, i & 2 ? box.min.y : box.max.y, i & 4 ? box.min.z : box.max.z)); const cam2 = new T.PerspectiveCamera(32, 1.25, .1, 900);
      for (fit = sp.radius; fit < sp.radius * 8; fit += sp.radius * .04) { cam2.position.copy(homeAt).addScaledVector(dir, fit); cam2.lookAt(homeAt); cam2.updateMatrixWorld(); if (cs.every(c => { const p = c.clone().project(cam2); return Math.abs(p.x) < .95 && p.y < .8 && p.y > -.86; })) break; } homePos = homeAt.clone().addScaledVector(dir, fit);
      size(); const asp = Math.max(1, 1.25 / cam.aspect); cam.position.copy(homeAt).add(homePos.clone().sub(homeAt).multiplyScalar(asp)); ctrl = new OrbitControls(cam, cv); ctrl.target.copy(homeAt); ctrl.enableDamping = true; ctrl.dampingFactor = .09; ctrl.enablePan = false; ctrl.minDistance = sp.radius * .5; ctrl.maxDistance = fit * 2.4 * asp; ctrl.maxPolarAngle = Math.PI * .62; ctrl.addEventListener("start", () => { camTo = null; });
      if (!calm()) { const f = cam.position.clone(); cam.position.sub(homeAt).multiplyScalar(1.7).applyAxisAngle(V3(0, 1, 0), -.9).add(homeAt); camTo = { p: f, a: homeAt.clone() }; }
      $("#load").remove();
    }
  }

  /* ---- labels ---- */
  const tagEl = {};
  names.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.className = "tag"; b.textContent = D.parts[n][0].replace(/ \(.*(microphone|speaker|resistive|capacitive)\)/, ""); b.onclick = () => mode === "quiz" ? guess(n) : pickPart(n); tags.append(b); tagEl[n] = b; });
  const layout = () => {
    const W = stage.clientWidth, H = stage.clientHeight, act = []; let sv = "";
    names.forEach(n => {
      const el = tagEl[n], on = root && mode !== "quiz" && (n === sel || (id === "cpu" ? labels && (n === "cache" || n === "ram") : hot.includes(n) || labels)) && !(impl.hidden && impl.hidden(n)) && !!S.node[n].parent; el.hidden = !on; if (!on) return;
      const p = top(n).project(cam); if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) { el.hidden = true; return; }
      const x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H, w = el.offsetWidth, h = el.offsetHeight; el.classList.toggle("sel", n === sel); el.classList.toggle("hot", hot.includes(n) && n !== sel); act.push({ el, x, y, w, h, X: clamp(x - w / 2, 8, W - w - 8), Y: clamp(y - h - 22, 84, H - h - 60) });
    });
    act.sort((a, b) => a.Y - b.Y);
    for (let k = 0; k < 14; k++) for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { const a = act[i], b = act[j], ox = Math.min(a.X + a.w, b.X + b.w) - Math.max(a.X, b.X) + 6, oy = Math.min(a.Y + a.h, b.Y + b.h) - Math.max(a.Y, b.Y) + 5; if (ox > 0 && oy > 0) { if (oy < ox) { const s = a.Y <= b.Y ? oy / 2 : -oy / 2; a.Y = clamp(a.Y - s, 84, H - a.h - 60); b.Y = clamp(b.Y + s, 84, H - b.h - 60); } else { const s = a.X <= b.X ? ox / 2 : -ox / 2; a.X = clamp(a.X - s, 8, W - a.w - 8); b.X = clamp(b.X + s, 8, W - b.w - 8); } } }
    act.forEach(a => { a.el.style.transform = `translate(${a.X.toFixed(1)}px,${a.Y.toFixed(1)}px)`; const ax = clamp(a.x, a.X + 8, a.X + a.w - 8), ay = a.Y + a.h < a.y ? a.Y + a.h : a.Y; sv += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${a.x.toFixed(1)} ${a.y.toFixed(1)}"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="4"/>`; });
    wires.innerHTML = sv;
  };

  /* ---- picking ---- */
  const ray = new T.Raycaster(); let down = null;
  const hit = e => { if (!root) return null; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const L = ray.intersectObject(root, true).filter(x => shown(x.object) && !(impl.through && impl.through(parent.get(x.object)))); const f = L.find(x => parent.has(x.object)); return f ? parent.get(f.object) : null; };
  const shown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  cv.onpointerdown = e => down = [e.clientX, e.clientY];
  cv.onpointerup = e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const n = hit(e); if (!n) return; mode === "quiz" ? guess(n) : pickPart(n); };
  cv.onpointermove = e => { if (!e.buttons && e.pointerType === "mouse") cv.style.cursor = hit(e) ? "pointer" : "grab"; };

  /* ---- modes ---- */
  const hideNames = q => { for (const n in screens) if (D.parts[n]) write(n, { hide: q }); };
  const setMode = m => { mode = m; playing = false; token++; view.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.m === m)); hot = []; sel = null; $("#tagb").hidden = m === "quiz"; hideNames(m === "quiz"); if (m === "steps") goStep(step); else if (m === "parts") { calmValues(); fly(); showParts(); } else startQuiz(); };
  const calmValues = () => { S.T = { ...(impl.base || {}), ...(impl.rest || {}) }; if (impl.idle) impl.idle(); };

  const showParts = () => {
    pane.innerHTML = `<p class="mute">Нажми на деталь на модели или в списке.</p><div class="plist">${names.map(n => `<button type="button" data-n="${n}">${esc(D.parts[n][0])}</button>`).join("")}</div>`;
    pane.querySelectorAll("[data-n]").forEach(b => b.onclick = () => pickPart(b.dataset.n));
  };
  const pickPart = n => {
    if (mode !== "parts") { mode = "parts"; playing = false; token++; view.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.m === "parts")); calmValues(); hot = []; }
    sel = n; const p = D.parts[n], k = names.indexOf(n);
    pane.innerHTML = `<h2>${esc(p[0])}</h2><p>${esc(p[1])}</p><div class="exam"><b>На экзамене</b><p>${esc(p[2])}</p></div><div class="acts"><button type="button" class="btn ghost sm" id="all">Все детали</button><button type="button" class="btn sm" id="nx">Следующая</button></div>`;
    pane.querySelector("#all").onclick = () => { sel = null; fly(); showParts(); }; pane.querySelector("#nx").onclick = () => pickPart(names[(k + 1) % names.length]);
  };

  const goStep = (n, auto) => {
    if (!STEPS.length) return; step = clamp(n, 0, STEPS.length - 1); token++; flights.splice(0).forEach(f => { scene.remove(f.s); }); const s = STEPS[step], my = token; hot = s.h || []; sel = null; S.T = { ...(impl.base || {}), ...(s.v || {}) };
    pane.innerHTML = `${impl.head ? impl.head() : ""}<div class="sp">${STEPS.map((x, i) => `<button type="button" data-i="${i}" aria-label="Шаг ${i + 1}" class="${x.br ? "br" : ""} ${i < step ? "was" : ""}" ${i === step ? 'aria-current="step"' : ""}></button>`).join("")}</div>
      ${s.ph ? `<span class="ph ph-${s.ph.split(" ")[0].toLowerCase()}">${s.ph}</span>` : ""}<h2>${esc(s.t)}</h2>${s.r ? `<div class="rtn">${esc(s.r)}</div>` : ""}<p>${esc(s.x)}</p>${s.e ? `<div class="exam"><b>На экзамене</b><p>${esc(s.e)}</p></div>` : ""}
      <div class="acts"><button type="button" class="btn ghost sm" id="pv" ${step ? "" : "disabled"}>Назад</button><button type="button" class="btn sm" id="nx" ${step < STEPS.length - 1 ? "" : "disabled"}>Дальше</button><button type="button" class="btn ghost sm" id="pl">${playing ? "Пауза" : step < STEPS.length - 1 ? "Авто" : "Сначала"}</button></div>`;
    pane.querySelectorAll(".sp button").forEach(b => b.onclick = () => { playing = false; goStep(+b.dataset.i); });
    pane.querySelector("#pv").onclick = () => { playing = false; goStep(step - 1); }; pane.querySelector("#nx").onclick = () => { playing = false; goStep(step + 1); };
    pane.querySelector("#pl").onclick = () => { if (playing) { playing = false; goStep(step); } else { playing = true; goStep(step < STEPS.length - 1 ? step : 0, 1); } };
    if (impl.wire) impl.wire(pane, k => { STEPS = impl.steps; playing = false; goStep(0); });
    if (root) { fly(s.at, s.d); if (impl.enter) impl.enter(s, () => my === token && !me.dead); }
    playT = 0; if (ctx.done && step === STEPS.length - 1) ctx.done(id);
  };
  const need = () => { const s = STEPS[step]; return Math.max(3.2, Math.min(9, (s.x.length) / 22)) + (s.wait || 0); };

  /* ---- quiz: find the part by what it does ---- */
  let ask = [], q = 0, right = 0, lock = false;
  const startQuiz = () => { calmValues(); fly(); ask = names.filter(n => root ? S.own[n] && S.node[n].parent : true).sort(() => Math.random() - .5); q = right = 0; next(); };
  const next = () => {
    lock = false; hot = []; sel = null;
    if (q >= ask.length) { const all = right === ask.length; ctx.save(id, right); pane.innerHTML = `<h2>${right} из ${ask.length}</h2><p>${all ? "Все детали с первого раза. Можно идти решать вопросы." : "Посмотри ещё раз те, на которых ошибся, и попробуй снова."}</p><div class="acts"><button type="button" class="btn sm" id="ag">Ещё раз</button></div>`; pane.querySelector("#ag").onclick = startQuiz; if (all && ctx.party) ctx.party(pane.querySelector("h2")); return; }
    pane.innerHTML = `<p class="mute">Деталь ${q + 1} из ${ask.length}</p><h2>${esc(D.parts[ask[q]][3])}</h2><p>Найди её на модели и нажми.</p><div id="qr"></div><div class="acts"><button type="button" class="btn ghost sm" id="sk">Показать</button></div>`;
    pane.querySelector("#sk").onclick = () => reveal(false);
  };
  let miss = false;
  const guess = n => { if (lock || q >= ask.length) return; if (n === ask[q]) { if (!miss) right++; reveal(true); } else { miss = true; const r = pane.querySelector("#qr"); r.innerHTML = `<div class="res zero"><p style="margin:0">Это ${esc(D.parts[n][0])}. ${esc(D.parts[n][3])}. Ищи дальше.</p></div>`; if (ctx.shake) ctx.shake(r); } };
  const reveal = ok => { lock = true; const n = ask[q]; if (!ok) miss = true; hot = [n]; if (screens[n]) write(n, { hide: false }); pane.querySelector("#qr").innerHTML = `<div class="res ${ok && !miss ? "full" : ""}"><p style="margin:0"><b>${esc(D.parts[n][0])}</b>. ${esc(D.parts[n][2])}</p></div>`; const b = pane.querySelector("#sk"); b.className = "btn sm"; b.textContent = "Дальше"; b.onclick = () => { if (screens[n]) write(n, { hide: true }); q++; miss = false; next(); }; if (ok && !miss && ctx.party) ctx.party(b, 14); };

  view.querySelectorAll(".tabs button").forEach(b => b.onclick = () => setMode(b.dataset.m));
  $("#home").onclick = () => fly(); $("#tagb").onclick = e => { labels = !labels; e.target.setAttribute("aria-pressed", labels); }; $("#tagb").setAttribute("aria-pressed", labels);
  const key = e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || mode !== "steps") return; if (e.key === "ArrowRight") { playing = false; goStep(step + 1); } else if (e.key === "ArrowLeft") { playing = false; goStep(step - 1); } };
  addEventListener("keydown", key); const ro = new ResizeObserver(size); ro.observe(stage);

  /* ---- loop ---- */
  const base = new T.Color(), warm = new T.Color("#ffb400");
  const frame = () => {
    if (me.dead) return; requestAnimationFrame(frame); if (document.hidden || !root) return;
    const dt = Math.min(.05, clock.getDelta()); S.t += dt; for (const k in S.T) { const v = S.T[k]; S.V[k] = S.V[k] == null || calm() ? v : S.V[k] + (v - S.V[k]) * (1 - Math.exp(-dt * 3.4)); } for (const k in S.V) if (!(k in S.T)) S.V[k] += (0 - S.V[k]) * (1 - Math.exp(-dt * 3.4));
    for (let k = flights.length; k--;) { const f = flights[k]; f.t += dt / f.d; const u = clamp(f.t), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; f.s.position.copy(f.c.getPoint(calm() ? 1 : e)); if (u >= 1 || calm()) { scene.remove(f.s); flights.splice(k, 1); if (f.k === token) f.ok(); } }
    if (impl.tick) impl.tick(dt, S.t, S.V);
    const pulse = .3 + .16 * Math.sin(S.t * 5); parent.forEach((n, o) => { const on = n === sel || hot.includes(n); if (o.material.emissive) { o.material.emissive.copy(on ? warm : base.set(0)); o.material.emissiveIntensity = on ? pulse : 0; } });
    if (camTo) { const k = 1 - Math.exp(-dt * 3.2); cam.position.lerp(camTo.p, k); ctrl.target.lerp(camTo.a, k); if (cam.position.distanceTo(camTo.p) < .03) camTo = null; }
    ctrl.update(); R.render(scene, cam); layout();
    if (playing) { playT += dt; if (playT > need() && !flights.length) { if (step < STEPS.length - 1) goStep(step + 1); else { playing = false; goStep(step); } } }
  };
  me.kill = () => { me.dead = true; removeEventListener("keydown", key); ro.disconnect(); if (ctrl) ctrl.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) [].concat(m).forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); }); if (R) { R.dispose(); R.forceContextLoss(); } };
  me.S = S; me.go = goStep; me.count = () => STEPS.length; me.P = n => { const p = top(n).project(cam), r = cv.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; }; me.ask = () => ask[q]; me.hit = hit; if (ctx.shot) window.__lab = me;
  setMode("steps"); frame();
};

/* camera direction (three.js axes) and where a label points when a part has several pieces */
const ANCH = { access: "ac3", audio: "au5", eyes: "ey19", lenses: "ln19", grille: "gr5", cache: "ca3", ram: "cell0" };
const VIEW = { cpu: { d: [.06, 1, .52] }, ram: { d: [.35, .75, 1] }, hdd: { d: [.35, 1, .8] }, ssd: { d: [.4, .7, 1] }, optical: { d: [.42, .34, 1] }, printer: { d: [.2, .3, 1] }, sound: { d: [.08, .42, 1] }, touch: { d: [.3, .55, 1] }, printer3d: { d: [.55, .42, 1] }, vr: { d: [.85, .62, 1] } };

/* ---------------------------------------------------------------- scenes */
const SCENES = {
  cpu(S) {
    const prog = ["LDD 200", "ADD 201", "STO 202", "END"], C = { PC: "#9af0c8", A: "#35c3ee", D: "#ffd02e", K: "#ff86b8" }, up = (p, y) => { const q = p.clone(); q.y += y; return q; }, { P, top } = S;
    const cell = i => { const p = top("cell" + i); p.y += .5; return p; }, at = n => up(top(n), .5), mid = n => up(P(n), .75);
    const N = { pc: "PC", mar: "MAR", mdr: "MDR", cir: "CIR", acc: "ACC", ix: "IX", sr: "Status" };
    ["bus_address", "bus_data", "bus_control"].forEach((b, i) => S.write(b, { name: ["address bus", "data bus", "control bus"][i] })); S.write("cu", { name: "CU" }); S.write("alu", { name: "ALU" }); S.write("clock", { name: "clock" });
    const put = (s, fl = []) => { for (const k in N) { S.write(k, { name: N[k], big: s[k] ?? "–", hide: false }); if (fl.includes(k)) S.flash(k); } s.mem.forEach((v, i) => { S.write("cell" + i, { cell: s.adr[i], big: v }); if (fl.includes("c" + i)) S.flash("cell" + i); }); };
    /* build the steps by really running the program */
    const build = () => {
      let s = { pc: "100", mar: "–", mdr: "–", cir: "–", acc: "–", ix: "0", sr: "0000", adr: ["100", "101", "102", "103", "200", "201", "202", "стек"], mem: [...prog, "7", "5", "0", ""] }; const L = [], cp = () => ({ ...s, mem: [...s.mem] });
      const add = (o, ch) => { const b = cp(); ch && ch(s); L.push({ ...o, before: b, after: cp() }); };
      const idx = a => s.adr.indexOf(a), read = (ph, a, what) => { const i = idx(a), v = s.mem[i]; add({ ph, t: what ? "Память отдаёт данные" : "Память отдаёт инструкцию", r: "MDR ← [[MAR]]", x: `По address bus уходит адрес ${a}, CU шлёт сигнал read по control bus. Из ячейки ${a} по data bus приезжает «${v}» и ложится в MDR.`, e: what ? "The data at the address in the MAR is copied to the MDR along the data bus." : "The instruction at the address held in the MAR is copied to the MDR along the data bus.", h: ["mar", "bus_address", "bus_control", "bus_data", "mdr"], mv: [[["mar", "bus_address", "c" + i], a, C.A, ["cu", "bus_control", "c" + i], "read", C.K], [["c" + i, "bus_data", "mdr"], v, C.D]], fl: ["mdr"], wait: 2 }, z => z.mdr = v); };
      prog.forEach((ins, k) => {
        const [op, ad] = ins.split(" "), a = s.pc, nx = String(+a + 1), ph = "Fetch";
        add({ br: k > 0, ph, t: "Адрес идёт в MAR", r: "MAR ← [PC]", x: `PC знает, где лежит следующая инструкция: ${a}. Копируем этот адрес в MAR, потому что к памяти CPU обращается только через него.`, e: "The address stored in the PC is copied to the MAR.", h: ["pc", "mar"], mv: [[["pc", "mar"], a, C.PC]], fl: ["mar"] }, z => z.mar = a);
        add({ ph, t: "PC сразу смотрит вперёд", r: "PC ← [PC] + 1", x: `PC увеличивается на 1 и теперь указывает на ${nx}. В конспектах Save My Exams этот шаг стоит чуть позже, после чтения памяти. Так тоже верно.`, e: "The PC is incremented so that it holds the address of the next instruction.", h: ["pc"], fl: ["pc"] }, z => z.pc = nx);
        read(ph, a);
        add({ ph, t: "Инструкция переходит в CIR", r: "CIR ← [MDR]", x: `MDR скоро понадобится для данных, поэтому «${ins}» переезжает в CIR и лежит там, пока её выполняют.`, e: "The instruction is copied from the MDR to the CIR.", h: ["mdr", "cir"], mv: [[["mdr", "cir"], ins, C.D]], fl: ["cir"] }, z => z.cir = ins);
        add({ ph: "Decode", t: "CU разбирает инструкцию", x: ad ? `CU делит «${ins}» на части. Opcode ${op} говорит, что сделать: ${{ LDD: "загрузить число", ADD: "прибавить число", STO: "сохранить число" }[op]}. Operand ${ad} говорит, по какому адресу.` : "CU видит END. Operand у этой инструкции нет.", e: "The instruction is decoded by the Control Unit: it is split into an opcode and an operand.", h: ["cir", "cu"], mv: [[["cir", "cu"], op, C.PC]] });
        const E = "Execute";
        if (ad) add({ ph: E, t: "Адрес данных идёт в MAR", x: `Число лежит в памяти по адресу ${ad}, значит снова нужен MAR. Туда попадает operand из CIR.`, e: "The operand (address) is copied from the CIR to the MAR.", h: ["cir", "mar"], mv: [[["cir", "mar"], ad, C.A]], fl: ["mar"] }, z => z.mar = ad);
        if (op === "LDD") { read(E, ad, 1); add({ ph: E, t: "Число попадает в ACC", r: "ACC ← [MDR]", x: "Инструкция LDD выполнена: число 7 лежит в accumulator, с ним можно считать.", e: "The data is copied from the MDR to the ACC.", h: ["mdr", "acc"], mv: [[["mdr", "acc"], s.mdr, C.D]], fl: ["acc"] }, z => z.acc = z.mdr); }
        if (op === "ADD") { read(E, ad, 1); const r = String(+s.acc + +s.mdr); add({ ph: E, t: "ALU складывает", r: "ACC ← [ACC] + [MDR]", x: `В ALU приходят два числа: ${s.acc} из ACC и ${s.mdr} из MDR. Результат ${r} возвращается в ACC, а флаги в Status Register обновляются.`, e: "The ALU adds the value in the MDR to the value in the ACC and stores the result in the ACC.", h: ["alu", "acc", "mdr", "sr"], mv: [[["acc", "alu"], s.acc, "#ff9a26", ["mdr", "alu"], s.mdr, C.D], [["alu", "acc"], r, "#ffffff"]], fl: ["acc", "sr"], wait: 1.5 }, z => z.acc = r); }
        if (op === "STO") { const v = s.acc, i = idx(ad); add({ ph: E, t: "Число готовится к записи", r: "MDR ← [ACC]", x: "MDR работает в обе стороны. Чтобы что-то записать в память, это надо сначала положить в MDR.", e: "The value in the ACC is copied to the MDR.", h: ["acc", "mdr"], mv: [[["acc", "mdr"], v, "#ff9a26"]], fl: ["mdr"] }, z => z.mdr = v); add({ ph: E, t: "Запись в память", r: "[MAR] ← [MDR]", x: `Адрес ${ad} уходит по address bus, сигнал write по control bus, а число ${v} едет по data bus в память. Старое значение стирается.`, e: "The CU sends a write signal and the value in the MDR is sent along the data bus to the address held in the MAR.", h: ["mar", "mdr", "bus_address", "bus_data", "bus_control"], mv: [[["mar", "bus_address", "c" + i], ad, C.A, ["cu", "bus_control", "c" + i], "write", C.K], [["mdr", "bus_data", "c" + i], v, C.D]], fl: ["c" + i], wait: 2 }, z => z.mem[i] = v); }
        if (op === "END") add({ ph: E, t: "Программа закончилась", x: "7 + 5 = 12, и ответ лежит в памяти по адресу 202. Каждая инструкция прошла один и тот же круг: fetch, decode, execute.", e: "The fetch-execute cycle repeats until the program ends.", h: ["ram"] });
      }); return L;
    };
    const intr = () => {
      let s = { pc: "102", mar: "201", mdr: "5", cir: "ADD 201", acc: "12", ix: "0", sr: "0000", adr: ["100", "101", "102", "103", "500", "501", "202", "стек"], mem: [...prog, "ISR", "RETURN", "0", ""] }; const L = [], cp = () => ({ ...s, mem: [...s.mem] }), add = (o, ch) => { const b = cp(); ch && ch(s); L.push({ ph: "Interrupt", ...o, before: b, after: cp() }); };
      add({ t: "Пришёл сигнал", x: "Процессор считал своё, и тут у принтера закончилась бумага. Принтер посылает прерывание, в Status Register поднимается флаг interrupt.", e: "An interrupt is a signal from a device or program that requests the attention of the processor.", h: ["sr"], mv: [[["ram", "bus_control", "sr"], "нет бумаги", C.K]], fl: ["sr"] }, z => z.sr = "0001");
      add({ t: "Когда его заметят", x: "Инструкцию на середине не бросают. CPU проверяет флаг в начале или в конце каждого F-E cycle.", e: "At the start or end of each F-E cycle the processor checks for an interrupt.", h: ["cu", "sr"], mv: [[["sr", "cu"], "есть!", C.K]] });
      add({ t: "Что важнее", x: "Сравнивается приоритет. Если текущая работа важнее, прерывание подождёт в очереди.", e: "The priority of the interrupt is compared with the priority of the current task.", h: ["cu"] });
      add({ t: "Сохранить всё на стек", x: "Регистры сейчас займёт другая программа. Поэтому PC = 102 и ACC = 12 копируются в память, на стек.", e: "The contents of the registers are saved on the stack.", h: ["pc", "acc", "ram"], mv: [[["pc", "mdr", "bus_data", "c7"], "102", C.PC, ["acc", "mdr", "bus_data", "c7"], "12", "#ff9a26"]], fl: ["c7"] }, z => z.mem[7] = "102, 12");
      add({ t: "Перейти к ISR", r: "PC ← 500", x: "В PC загружается адрес Interrupt Service Routine. Это маленькая программа именно для такого случая.", e: "The address of the Interrupt Service Routine (ISR) is loaded into the PC.", h: ["pc"], mv: [[["cu", "pc"], "500", C.K]], fl: ["pc"] }, z => z.pc = "500");
      add({ t: "ISR работает", x: "ISR проходит обычный fetch-execute cycle, инструкция за инструкцией, и выводит на экран «Вставьте бумагу».", e: "The ISR is executed to deal with the interrupt.", h: ["ram", "cir", "cu"], mv: [[["c4", "bus_data", "mdr", "cir"], "ISR", C.D]], fl: ["cir", "acc"] }, z => { z.cir = "ISR"; z.acc = "–"; z.pc = "501"; z.mar = "500"; z.mdr = "ISR"; });
      add({ t: "Вернуть регистры", x: "Со стека возвращаются 102 и 12. CPU в том же состоянии, что и до прерывания.", e: "The contents of the registers are restored from the stack.", h: ["pc", "acc", "ram"], mv: [[["c7", "bus_data", "mdr", "pc"], "102", C.PC, ["c7", "bus_data", "mdr", "acc"], "12", "#ff9a26"]], fl: ["pc", "acc", "sr"] }, z => { z.pc = "102"; z.acc = "12"; z.sr = "0000"; z.mem[7] = ""; });
      add({ t: "Программа едет дальше", x: "Следующей выполнится инструкция по адресу 102, как будто ничего не было.", e: "The original program continues from where it stopped.", h: ["pc"], r: "MAR ← [PC]", mv: [[["pc", "mar"], "102", C.PC]], fl: ["mar"] }, z => z.mar = "102");
      return L;
    };
    const sets = [build(), intr()]; let which = 0; const names = ["Программа 7 + 5", "Прерывание"];
    const route = r => { const L = []; r.forEach((n, i) => { const c = /^c\d/.test(n); if (n.startsWith("bus_")) { const p = P(n), prev = r[i - 1], z = p.z; L.push(V3(p.x - 2.1, .95, z), V3(p.x + 2.1, .95, z)); if (/^c/.test(prev) && prev !== "cu" || prev === "ram") { const b = L.pop(), a = L.pop(); L.push(b, a); } } else L.push(c ? cell(n[1]).setX(P("ram").x - 1.4) : at(n)); }); const out = L.map(p => p.clone()); if (!r.some(n => n.startsWith("bus_"))) { const m = out[0].clone().lerp(out[out.length - 1], .5); m.y += 1.5; out.splice(1, 0, m); } return out; };
    const blocks = ["pc", "mar", "mdr", "cir", "acc", "ix", "sr", "cu", "alu"].map(k => ({ k, o: S.node[k], y: S.node[k].position.y })), lift = dt => blocks.forEach(b => { const y = b.y + (S.hot().includes(b.k) ? .42 : 0); b.o.position.y += (y - b.o.position.y) * (1 - Math.exp(-dt * 9)); });
    const api = {
      steps: sets[0], base: {}, rest: {}, idle() { put(sets[0][0].before); },
      head: () => `<div class="seg">${names.map((n, i) => `<button type="button" data-w="${i}" aria-pressed="${i === which}">${n}</button>`).join("")}</div>`,
      wire(p, re) { p.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { which = +b.dataset.w; api.steps = sets[which]; re(); }); },
      async enter(s, ok) { put(s.before); tickN = 1; for (const m of s.mv || []) { const f = []; for (let i = 0; i < m.length; i += 3) f.push(S.send(route(m[i]), m[i + 1], { color: m[i + 2] })); await Promise.all(f); if (!ok()) return; } if (ok()) put(s.after, s.fl); },
      tick(dt, t) { lift(dt); S.node.ck_hand.rotation.y = -Math.floor(t * 2) * Math.PI / 6; }
    }; let tickN = 0; return api;
  },
  hdd(S) {
    const { P } = S, n = S.node, pl = n.platters, col = new T.Group(); pl.add(col); const y = .76, rT = 3.2, mk = (a, b, s, l, c, o) => { const m = new T.Mesh(new T.RingGeometry(a, b, 72, 1, s, l), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, opacity: o, toneMapped: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.userData.o = o; m.renderOrder = 3; col.add(m); return m; };
    const tr = []; for (let i = 0; i < 6; i++) tr.push(mk(1.7 + i * .5 - .012, 1.7 + i * .5 + .025, 0, 6.29, "#6a3df0", .75)); const ra = []; for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.PlaneGeometry(3.4, .03), new T.MeshBasicMaterial({ color: "#6a3df0", transparent: true, opacity: .75, toneMapped: false, side: T.DoubleSide })); m.userData.o = .75; m.position.set(Math.cos(i * Math.PI / 6) * 3, y, Math.sin(i * Math.PI / 6) * 3); m.rotation.set(-Math.PI / 2, 0, -i * Math.PI / 6); col.add(m); ra.push(m); }
    const track = mk(rT - .16, rT + .16, 0, 6.29, "#ffd02e", .75), sec = mk(rT - .2, rT + .2, 0, Math.PI / 6, "#e23d28", 1), dom = []; for (let i = 0; i < 40; i++) { const m = new T.Mesh(new T.BoxGeometry(.32, .16, .3), new T.MeshStandardMaterial({ color: "#1b62f0", roughness: .5 })); const a = i * Math.PI / 20; m.position.set(Math.cos(a) * rT, y + .06, Math.sin(a) * rT); m.rotation.y = -a + Math.PI / 2; m.userData.b = +(i * 7 % 5 < 2 ^ i % 3 == 0); col.add(m); dom.push(m); }
    const bits = []; let lastI = -1, line = ""; const tag = {}; const N0 = new T.Color("#1b62f0"), N1 = new T.Color("#e23d28");  const G = S.glow(.32, "#ffd02e", .6); S.add(G, n.head2);
    let spr = null; const show = s => { if (spr) { spr.parent.remove(spr); spr.material.map.dispose(); } spr = S.sprite(s, "#1a1730", "#ffd02e", .75); const p = S.P("head2"); spr.position.set(p.x, p.y + 2, p.z); S.scene.add(spr); };
    return { base: { spin: .35, arm: -8 }, rest: { spin: 1.2, arm: 9.6 }, through: () => false,
      enter(s) { line = ""; lastI = -1; if (spr) { S.scene.remove(spr); spr = null; } if (s.v.write) dom.forEach((m, i) => m.userData.b = 0); },
      tick(dt, t, V) {
        pl.rotation.y += (V.spin || 0) * dt; n.arm.rotation.y = (V.arm || 0) * D2R; const f = (m, k) => { m.material.opacity = m.userData.o * clamp(k); m.visible = k > .02; }; tr.forEach(m => f(m, V.map || 0)); ra.forEach(m => f(m, V.map || 0)); f(track, V.map || 0); f(sec, V.sec || 0); const d = V.dom || 0; dom.forEach(m => { m.visible = d > .05; m.scale.setScalar(Math.max(.01, d)); m.material.color.copy(m.userData.b ? N1 : N0); });
        G.visible = (V.read || 0) + (V.write || 0) > .4; G.scale.setScalar(.7 + .3 * Math.sin(t * 14)); G.material.color.set(V.write > .4 ? "#e23d28" : "#ffd02e");
        if (d > .7) { const h = P("head2"), c = pl.getWorldPosition(V3()), a = Math.atan2(h.z - c.z, h.x - c.x) + pl.rotation.y; const i = ((Math.round(a / (Math.PI / 20)) % 40) + 40) % 40; if (i !== lastI) { lastI = i; if (V.write > .4) dom[i].userData.b = +(Math.floor(t * 3) % 3 > 0); line = (line + dom[i].userData.b).slice(-8); show(line); } }
      } };
  },
  ssd(S) {
    const { P } = S, n = S.node, E = [], c = P("floating"), b = P("substrate"); S.write("controller", { name: "Controller" }); ["0", "1"].forEach(i => S.write("nand" + i, { name: "NAND" }));
    for (let i = 0; i < 18; i++) { const m = S.glow(.17, "#ffd02e"); m.a = V3(c.x - 1.7 + (i % 6) * .68, b.y + .95, c.z - 1.1 + Math.floor(i / 6) * 1.1); m.b = V3(c.x - 1.7 + (i % 6) * .68, c.y - .15 + (i % 2) * .3, c.z - 1.1 + Math.floor(i / 6) * 1.1); S.add(m); E.push(m); }
    const F = []; for (let i = 0; i < 9; i++) { const m = S.glow(.15, "#ffffff"); S.add(m); F.push(m); } let volt = null; const back = S.sprite("1", "#0a7f4f", "#fff", 1.1), zero = S.sprite("0", "#e23d28", "#fff", 1.1); [back, zero].forEach(s => { s.position.set(c.x + 5.2, c.y + .6, c.z); S.add(s); });
    return { base: { e: 0, volt: 0 }, rest: { e: 1 }, through: k => false,
      tick(dt, t, V) { const T0 = Math.round(S.T.volt || 0); if (T0 !== volt) { volt = T0; S.write("control", { name: "Control gate", big: volt ? (volt > 0 ? "+" : "−") + Math.abs(volt) + " V" : "0 V" }); }
        E.forEach((m, i) => { const k = clamp((V.e || 0) * 1.7 - i * .038); m.position.lerpVectors(m.a, m.b, k * k * (3 - 2 * k)); m.position.x += Math.sin(t * 2 + i) * .05; m.position.y += Math.cos(t * 2.3 + i * 2) * .04; });
        const go = V.flow || 0, te = V.test || 0; F.forEach((m, i) => { const u = (t * .45 + i / 9) % 1; m.visible = go > .3 || te > .3; const lim = go > .3 ? 1 : .24; m.position.set(b.x - 3.4 + 6.8 * u * lim, b.y + 1.15, b.z + 2.15); m.scale.setScalar(te > .3 && go < .3 ? 1 - u : 1); }); back.visible = go > .5; zero.visible = te > .5; } };
  },
  ram(S) {
    const n = S.node, q = n.charge, D = S.P("dram"), drops = []; S.write("dram", { name: "DRAM: 1 transistor + 1 capacitor" }); S.write("sram", { name: "SRAM: flip-flop" }); S.write("refresh", { name: "refresh" });
    for (let i = 0; i < 6; i++) { const m = S.glow(.13, "#ffd02e"); S.add(m); drops.push(m); } const c = S.P("capacitor"), f = ["ft0", "ft1", "ft2", "ft3"].map(k => n[k]); let shown = null;
    const lamps = [0, 1].map(i => { const p = S.P(i ? "ft2" : "ft0"), s = [S.sprite("1", "#ffd02e", "#1a1730", 1), S.sprite("0", "#1a1730", "#fff", 1)]; s.forEach(x => { x.position.set(p.x, p.y + 2.2, p.z); S.add(x); }); return s; }), rf = S.P("refresh"), tr = S.P("transistor");
    const cs = [S.sprite("1", "#ffd02e", "#1a1730", 1), S.sprite("0", "#1a1730", "#fff", 1), S.sprite("1 или 0?", "#e23d28", "#fff", 1)]; cs.forEach(x => { x.position.set(c.x, c.y + 3.2, c.z); S.add(x); });
    return { base: { q: 1 }, rest: { q: 1 }, tick(dt, t, V) { q.scale.y = Math.max(.015, V.q); const leak = V.q < .97 && S.T.q < .9 && V.q > .06; drops.forEach((m, i) => { const u = (t * .8 + i / 6) % 1, a = i * 1.05; m.visible = leak; m.position.set(c.x + Math.cos(a) * (1.35 + u * .9), c.y - 1.2 - u * .5, c.z + Math.sin(a) * (1.35 + u * .9)); m.scale.setScalar(1 - u); if (V.pulse > .3 && S.T.pulse) { m.visible = true; const w = (t * .7 + i / 6) % 1; m.position.lerpVectors(w < .5 ? rf : tr, w < .5 ? tr : c, w < .5 ? w * 2 : w * 2 - 1); m.position.y += .9; m.scale.setScalar(1.1); } });
      const off = V.off > .5, st = off ? 2 : +(S.T.flip && Math.floor(t / 1.4) % 2 == 0); lamps.forEach((l, i) => l.forEach((x, k) => x.visible = !off && ((st ^ i) ? k === 1 : k === 0))); f.forEach((o, i) => o.position.y = off ? .2 : ((i < 2) ^ st ? .35 : .22)); cs[0].visible = V.q > .6; cs[1].visible = V.q < .12; cs[2].visible = !cs[0].visible && !cs[1].visible; } };
  },
  optical(S) {
    const { P } = S, n = S.node, la = P("laser"), B1 = S.add(S.beam("#ff3b1f", .07)), B2 = S.add(S.beam("#ff3b1f", .07)), B3 = S.add(S.beam("#ff9a8a", .05)), Z = P("zoom"), x0 = n.sled.position.x, dot = S.glow(.3, "#ff3b1f", .9), zb = S.add(S.beam("#ff3b1f", .09)), hal = [0, 1, 2, 3, 4].map(() => S.add(S.beam("#ffb3a6", .035))); S.add(dot);
    const pits = [0, 1, 2, 3].map(i => new T.Box3().setFromObject(n["pit" + i])), on = x => pits.some(b => x > b.min.x + .1 && x < b.max.x - .1); let bits = "", was = null, acc = 0, spr = null; const say = s => { if (spr) { S.scene.remove(spr); spr.material.map.dispose(); } spr = s ? S.sprite(s, "#1a1730", "#ffd02e", .95) : null; if (spr) { spr.position.set(Z.x, Z.y + 2.9, Z.z + .4); S.scene.add(spr); } };
    const dm = n.disc; dm.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { base: { spin: .6, sled: 0 }, rest: { spin: .5, beam: 1, back: .5, sled: .3 }, enter() { bits = ""; was = null; say(null); pitsShow = 1; }, tick(dt, t, V) {
      dm.rotation.y += V.spin * dt; n.sled.position.x = x0 + (V.sled || 0) * 2.1; const b = V.beam || 0, p = P("prism"), l = P("laser"), s = P("sensor"), h = P("lens"), d = V3(h.x, P("disc").y - .1, h.z);
      [B1, B2].forEach(m => m.visible = b > .1); B1.set(l, p); B2.set(p, d); B2.scale.x = B2.scale.z = b > 1.5 ? 1.8 : 1; B3.visible = (V.back || 0) > .08; B3.set(p, s); B3.material.opacity = clamp(V.back || 0) * .9;
      const m = S.T.scan, xs = m == null ? null : m === 0 ? pits[0].min.x - .55 : m === 1 ? (pits[0].min.x + pits[0].max.x) / 2 : Z.x - 6 + (t * 1.5 % 12); dot.visible = zb.visible = xs != null && b > .1; hal.forEach(q => q.visible = false); if (xs == null) return;
      const pit = on(xs), zp = V3(xs, Z.y + .1 + (pit ? .25 : 0), P("pit0").z); dot.position.copy(zp); dot.scale.setScalar(1 + .15 * Math.sin(t * 12)); zb.set(V3(xs, zp.y + 2.1, zp.z), zp); if (m !== 3) hal.forEach((q, i) => { q.visible = true; const a = pit ? (i - 2) * .55 : (i - 2) * .06; q.set(zp, V3(xs + Math.sin(a) * 2 + .25, zp.y + Math.cos(a) * 2, zp.z + .1)); q.material.opacity = pit ? .3 : .85; });
      if (m === 2) { acc += dt; if (acc > .27) { acc = 0; bits = (bits + (was !== null && was !== pit ? 1 : 0)).slice(-10); was = pit; say(bits); } }
      if (m === 3) [0, 1, 2, 3].forEach(i => { const k = clamp((xs - pits[i].min.x) / (pits[i].max.x - pits[i].min.x)); n["pit" + i].scale.x = Math.max(.01, k); n["pit" + i].position.x = pits[i].min.x + (pits[i].max.x - pits[i].min.x) * k / 2; }); else [0, 1, 2, 3].forEach(i => { n["pit" + i].scale.x = 1; n["pit" + i].position.x = (pits[i].min.x + pits[i].max.x) / 2; });
    } }; var pitsShow;
  },
  printer(S) {
    const { P } = S, n = S.node, dr = n.drum; S.write("toner", { name: "Toner" });
    const skin = (r, draw) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 5.2, 72, 1, true)), c = S.canvas(m, 1536, 768, { transparent: true, side: T.FrontSide }); c.tex.flipY = true; draw(c.g); c.tex.needsUpdate = true; m.rotation.x = Math.PI / 2; dr.add(m); m.material.depthWrite = false; return m; };
    const word = (g, col) => { g.fillStyle = col; g.font = `700 330px "Unbounded",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; [.17, .5, .83].forEach(u => { g.save(); g.translate(1536 * u, 384); g.rotate(Math.PI / 2); g.fillText("CS", 0, 20); g.restore(); }); };
    const chg = skin(1.715, g => { g.fillStyle = "#ffffff"; g.font = "700 60px sans-serif"; for (let x = 20; x < 1536; x += 96) for (let y = 40; y < 768; y += 92) g.fillText("+", x + (y % 184 ? 0 : 40), y); }), lat = skin(1.725, g => word(g, "#ffd02e")), ton = skin(1.735, g => word(g, "#1a1730"));
    const sheet = n.sheet, sc = S.canvas(sheet, 768, 594), ink = o => { const g = sc.g; g.fillStyle = "#fff"; g.fillRect(0, 0, 768, 594); g.fillStyle = `rgba(26,23,48,${o})`; g.font = `700 250px "Unbounded",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CS", 384, 300); sc.tex.needsUpdate = true; }; ink(0); sheet.receiveShadow = true;
    const b1 = S.add(S.beam("#ff3b1f", .06)), b2 = S.add(S.beam("#ff3b1f", .06)), hot = new T.PointLight("#ff7a1a", 0, 9); hot.position.copy(P("fuser")).add(V3(0, 0, 3)); S.add(hot); const x0 = n.paper.position.x; let last = -1; const steam = [0, 1, 2, 3, 4, 5].map(i => { const m = S.glow(.22, "#ffffff", .5); S.add(m); return m; }), fu = P("fuser");
    return { base: { rot: .4 }, rest: { rot: .3, lat: 1, ton: 1, chg: .4, pap: .3, ink: 1 }, tick(dt, t, V) {
      const w = (V.rot || 0) * dt; dr.rotation.z -= w; n.charger.rotation.z += w * 3; n.devroll.rotation.z += w * 2.6; n.transfer.rotation.z += w * 2.8; n.fu_a.rotation.y += w * 0; n.mirror.rotation.y += dt * ((V.beam || 0) > .1 ? 5 : .8);
      chg.material.opacity = clamp(V.chg || 0) * .85; lat.material.opacity = clamp((V.lat || 0) - (V.ton || 0) * .8); ton.material.opacity = clamp(V.ton || 0); n.paper.position.x = x0 - (V.pap || 0) * 10.6; n.paper.visible = (V.pap || 0) > .02 || S.T.pap != null; const k = Math.round(clamp((V.ink || 0) * clamp(((V.pap || 0) - .2) * 4)) * 10) / 10; if (k !== last) { last = k; ink(k); }
      const on = (V.beam || 0) > .2, m = P("mirror"), l = P("ls_n"), d = P("drum"); b1.visible = b2.visible = on; if (on) { b1.set(l, V3(m.x + .7, m.y, m.z)); const sw = (t * 1.6 % 1) * 4.6 - 2.3; b2.set(V3(m.x - .5, m.y, m.z), V3(d.x + .55, d.y + 1.62, d.z + sw)); }
      hot.intensity = (V.hot || 0) * 60; steam.forEach((s, i) => { const u = (t * .4 + i / 6) % 1; s.visible = (V.hot || 0) > .3; s.position.set(fu.x - 1 + Math.sin(i * 2 + t) * .3, fu.y + 1 + u * 2.6, fu.z - 2 + i * .8); s.material.opacity = .5 * (1 - u); s.scale.setScalar(.6 + u); });
    } };
  },
  sound(S) {
    const { P } = S, n = S.node, my = n.m_move.position.y, sy = n.s_move.position.y, mk = c => { const m = new T.Mesh(new T.TorusGeometry(1, .035, 8, 60), new T.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false })); m.rotation.x = Math.PI / 2; S.add(m); return m; }, wi = [0, 1, 2, 3].map(() => mk("#1b62f0")), wo = [0, 1, 2, 3].map(() => mk("#e23d28")), mp = P("diaphragm"), cp = P("cone"), cur = [...Array(10)].map(() => S.add(S.glow(.19, "#1b62f0")));
    const cable = new T.CatmullRomCurve3([[-5, -5, 0], [-5, -6, 0], [-3.5, -6.6, 0], [0, -6.4, 0], [2.5, -5.4, 0], [4.4, -3.6, 0], [4.4, -3.1, 0]].map(a => V3(...a))); S.scene.children.find(o => o.shadow);
    return { base: {}, rest: { mic: .4, spk: .5 }, tick(dt, t, V) { const a = Math.sin(t * 9); n.m_move.position.y = my + a * .13 * (V.mic || 0); n.s_move.position.y = sy + a * .3 * (V.spk || 0);
      wi.forEach((m, i) => { const u = (t * .55 + i / 4) % 1; m.visible = (V.win || 0) > .1; m.position.set(mp.x, mp.y + 5.4 - u * 5, mp.z); m.scale.setScalar(2.5 - u * .4); m.material.opacity = Math.sin(u * Math.PI) * (V.win || 0); }); wo.forEach((m, i) => { const u = (t * .55 + i / 4) % 1; m.visible = (V.wout || 0) > .1; m.position.set(cp.x, cp.y + 1.3 + u * 4.6, cp.z); m.scale.setScalar(2.6 + u * 2.4); m.material.opacity = (1 - u) * (V.wout || 0); });
      cur.forEach((m, i) => { const u = (((i / 10) + a * .03 + t * .12) % 1 + 1) % 1; m.visible = (V.cur || 0) > .2; m.position.copy(cable.getPoint(u)); m.material.color.set(a > 0 ? "#1b62f0" : "#e23d28"); m.scale.setScalar(.8 + Math.abs(a) * .5); }); } };
  },
  touch(S) {
    const n = S.node, fr = n.finger_r, fc = n.finger_c, ry = fr.position.y, soft = (src, name) => { const m = n[src], g = new T.PlaneGeometry(name === "rt" ? 8 : 7.6, name === "rt" ? 8 : 7.6, 36, 36); g.rotateX(-Math.PI / 2); const k = new T.Mesh(g, m.material); k.material.side = T.DoubleSide; m.visible = false; const h = new T.Box3().setFromObject(m); m.parent.add(k); k.position.y = m.position.y + .06; k.userData.z = g.attributes.position.array.slice(); return k; };
    const a = soft("rt", "rt"), b = soft("ri1", "ri1"); S.tie(a, "r_top"); S.tie(b, "r_ito1"); const hx = -5.4, cx = 5.4, tz = -.4 + 1.0, dot = S.add(S.glow(.32, "#ffd02e")), L = [0, 1, 2, 3].map(i => S.add(S.beam(i < 2 ? "#ffd02e" : "#ff86b8", .07))), field = [], ry2 = S.P("r_ito2").y, cy = S.P("c_x").y; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const m = S.add(S.glow(.15, "#ffffff", .9)); m.position.set(cx - 3.1 + i * 1.24, cy + .1, -3.1 + j * 1.24); field.push(m); } let tag = null;
    S.write("chip", { name: "x = 3, y = 4" }); const px = cx + .62, pz = tz;
    return { base: { fr: 1.2, fc: 1.2 }, rest: { fr: 1.2, fc: 1.2, field: 1 }, tick(dt, t, V) {
      const be = V.bend || 0; fr.position.y = ry - 1.52 + (V.fr ?? 1.2) * 1.3 - be * 1.25; fc.position.y = ry - 1.52 + (V.fc ?? 1.2) * 1.3; [[a, 1.25], [b, 1.22]].forEach(([m, d]) => { const p = m.geometry.attributes.position, z = m.userData.z; for (let i = 0; i < p.count; i++) { const r = Math.hypot(z[i * 3], z[i * 3 + 2] - tz); p.array[i * 3 + 1] = z[i * 3 + 1] - be * d * Math.exp(-r * r / 3.2); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
      dot.visible = be > .85; dot.position.set(hx, ry2 + .12, tz); dot.scale.setScalar(.8 + .3 * Math.sin(t * 8)); const x = V.rxy || 0, c = V.cxy || 0; L[0].visible = L[1].visible = x > .1; if (x > .1) { L[0].set(V3(hx - 3.8 * x, ry2 + .12, tz), V3(hx, ry2 + .12, tz)); L[1].set(V3(hx, ry2 + .12, tz + 3.4 * x), V3(hx, ry2 + .12, tz)); } L[2].visible = L[3].visible = c > .1; if (c > .1) { L[2].set(V3(px - (px - cx + 3.7) * c, cy + .15, pz), V3(px, cy + .15, pz)); L[3].set(V3(px, cy + .15, pz + 3.3 * c), V3(px, cy + .15, pz)); }
      field.forEach((m, i) => { const r = Math.hypot(m.position.x - cx, m.position.z - tz), k = (V.field || 0) * (1 - (V.take || 0) * Math.exp(-r * r / 2.2)); m.scale.setScalar(Math.max(.01, k * (1 + .15 * Math.sin(t * 4 + i)))); m.material.color.set(r < 1.6 && V.take > .5 ? "#ffd02e" : "#ffffff"); }); } };
  },
  printer3d(S) {
    const n = S.node, H = 5.15, clip = new T.Plane(V3(0, -1, 0), 0), v = n.vase, ghost = new T.Mesh(v.geometry, new T.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: .35, toneMapped: false })); v.parent.add(ghost); v.material.clippingPlanes = [clip]; v.material.side = T.DoubleSide; v.castShadow = true;
    const prof = [[0, 1.9], [.7, 2.3], [1.4, 2.35], [2.3, 1.9], [3.1, 1.25], [3.8, 1.05], [4.5, 1.2], [5.1, 1.7], [5.2, 1.6]], rad = h => { let i = 0; while (i < prof.length - 2 && prof[i + 1][0] < h) i++; const [a, b] = [prof[i], prof[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((h - a[0]) / (b[0] - a[0])); }, sl = []; for (let i = 0; i < 14; i++) { const h = .2 + i * .36, m = new T.Mesh(new T.RingGeometry(rad(h) - .02, rad(h) + .14, 60), new T.MeshBasicMaterial({ color: "#ffd02e", side: T.DoubleSide, transparent: true, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = h; S.add(m); sl.push(m); }
    const hot = S.glow(.2, "#ffd02e"), thread = S.add(S.beam("#35c3ee", .07)); S.add(hot); const gy = n.gantry.position.y - n.extruder.position.y;
    return { base: { grow: 0 }, rest: { grow: .8 }, enter(s) { if (s.v.grow > .3 && s.v.grow < .8) S.V.grow = .06; }, tick(dt, t, V) { S.V.grow = V.grow; const g = clamp(V.grow || 0), h = g * H * 1.02, r = rad(h), w = g > .01 && g < .99 ? 1 : 0, a = t * 2.6; clip.constant = h; v.visible = g > .005; ghost.visible = (V.ghost || 0) > .1; ghost.material.opacity = .4 * (V.ghost || 0); sl.forEach((m, i) => { const k = clamp((V.slice || 0) * 2 - i * .07); m.material.opacity = k; m.visible = k > .02; m.position.y = .2 + i * .36 * (1 + .12 * (V.slice || 0)); });
      const e = n.extruder; e.position.y = Math.max(h, V.ghost > .3 ? 6.6 : h) + 2.25 + (g > .98 ? 1.2 : 0); e.position.x = w ? Math.cos(a) * r : e.position.x * .95; e.position.z = w ? Math.sin(a) * r : e.position.z * .95; n.gantry.position.y = e.position.y + gy; n.spool.rotation.z -= dt * w * .8; const tip = V3(e.position.x, h + .05, e.position.z); hot.visible = (V.hot || 0) > .3; hot.position.copy(tip); hot.scale.setScalar(.8 + .25 * Math.sin(t * 12)); thread.set(S.P("spool").add(V3(0, -1.4, 0)), V3(e.position.x, e.position.y + 1.2, e.position.z - 1.7)); } };
  },
  vr(S) {
    const n = S.node, A = S.canvas(n.D_left, 384, 336), B = S.canvas(n.D_right, 384, 336), head = n.shell.parent, rays = [], root0 = head; S.write("gyro", { name: "gyro" });
    const draw = (c, off, yaw) => { const g = c.g; const s = g.createLinearGradient(0, 0, 0, 336); s.addColorStop(0, "#35c3ee"); s.addColorStop(.62, "#ffe9a8"); g.fillStyle = s; g.fillRect(0, 0, 384, 336); const X = k => 192 + (k - yaw * 190) ; g.fillStyle = "#ffd02e"; g.beginPath(); g.arc(X(110) + off * 2, 80, 30, 0, 7); g.fill(); g.fillStyle = "#6a3df0"; [[-200, 130], [-40, 170], [150, 120], [330, 160]].forEach(([k, h]) => { g.beginPath(); g.moveTo(X(k) - 130 + off * 4, 230); g.lineTo(X(k) + off * 4, 230 - h * .8); g.lineTo(X(k) + 130 + off * 4, 230); g.fill(); }); g.fillStyle = "#0fa968"; g.fillRect(0, 225, 384, 111); const x = X(0) + off * 34; g.fillStyle = "#e23d28"; g.fillRect(x - 45, 170, 90, 90); g.fillStyle = "#b02a18"; g.beginPath(); g.moveTo(x + 45, 170); g.lineTo(x + 45 + 26 * (1 - off * .8), 148); g.lineTo(x + 45 + 26 * (1 - off * .8), 236); g.lineTo(x + 45, 260); g.fill(); g.fillStyle = "#ff7a66"; g.beginPath(); g.moveTo(x - 45, 170); g.lineTo(x - 19, 148); g.lineTo(x + 71, 148); g.lineTo(x + 45, 170); g.fill(); c.tex.needsUpdate = true; };
    draw(A, 1, 0); draw(B, -1, 0); const ex = [-1.95, 1.95]; ex.forEach(x => [-1, 0, 1].forEach(k => { const a = S.add(S.beam("#ffd02e", .035), head), b = S.add(S.beam("#ffd02e", .035), head); a.k = [x, k, 0]; b.k = [x, k, 1]; rays.push(a, b); }));
    const wv = [...Array(6)].map((_, i) => { const m = new T.Mesh(new T.TorusGeometry(1, .04, 8, 48), new T.MeshBasicMaterial({ color: "#ffd02e", transparent: true, toneMapped: false })); m.rotation.y = Math.PI / 2; head.add(m); return m; }); let ly = 9;
    return { base: { par: 1 }, rest: { par: 1 }, tick(dt, t, V) { const y = Math.sin(t * 1.3) * .42 * (V.turn || 0); head.rotation.y = y; if (Math.abs(y - ly) > .004) { ly = y; draw(A, 1, -y); draw(B, -1, -y); } n.gimbal.rotation.set(t * .6, t * .9 + y * 4, 0); rays.forEach(r => { const [x, k, e] = r.k; r.visible = (V.rays || 0) > .1; r.material.opacity = .85 * (V.rays || 0); e ? r.set(V3(x, k * .75, 1.8), V3(x, k * .06, 4.3)) : r.set(V3(x, k * 1.45, -.45), V3(x, k * .75, 1.8)); });
      wv.forEach((m, i) => { const s = i < 3 ? -1 : 1, u = (t * .6 + (i % 3) / 3) % 1; m.visible = (V.snd || 0) > .1; m.position.set(s * (5.9 + u * 2.6), -.4, 3.6); m.scale.setScalar(.6 + u * 1.1); m.material.opacity = (1 - u) * (V.snd || 0) * (s < 0 ? 1 : .45); }); } };
  }
};
