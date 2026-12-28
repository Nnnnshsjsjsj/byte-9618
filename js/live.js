/* Motion. Everything here is decoration: with reduced motion switched on, or in a hidden tab,
   pages change at once and nothing below runs. Only transform and opacity are animated. */
const Live = (() => {
  const q = (s, r = document) => r.querySelector(s), qa = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const off = () => calm.matches || document.hidden || !document.body.animate;
  const OUT = "cubic-bezier(.16,1,.3,1)", IN = "cubic-bezier(.7,0,.84,0)", POP = "cubic-bezier(.34,1.56,.64,1)";
  const an = (el, kf, o) => el.animate(kf, { fill: "backwards", easing: OUT, ...o });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---- between pages: eight bits close and open like a curtain ---- */
  let cur = null, busy = false, again = false;
  const curtain = async (cols, label, on, swap) => {
    if (busy) { again = true; return; }
    busy = true;
    if (!cur) { cur = document.createElement("div"); cur.className = "curtain"; cur.setAttribute("aria-hidden", "true"); document.body.append(cur); }
    cur.innerHTML = cols.map(c => `<i style="background:${c}"></i>`).join("") + `<b></b>`; const t = q("b", cur); t.textContent = label; t.style.color = on; cur.hidden = false;
    const s = qa("i", cur), end = f => { const a = s.map((el, i) => el.animate(f, { duration: 340, delay: i * 26, easing: "cubic-bezier(.76,0,.24,1)", fill: "both" })); return Promise.race([Promise.all(a.map(x => x.finished)), wait(900)]).catch(() => {}); };
    s.forEach(x => x.style.transformOrigin = "bottom"); t.animate([{ opacity: 0, transform: "translateY(60%)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 190, easing: OUT, fill: "both" });
    await end([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }]);
    try { swap(); } catch (e) { cur.hidden = true; busy = false; throw e; }
    await wait(90);
    t.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-60%)" }], { duration: 200, easing: IN, fill: "both" });
    s.forEach(x => x.style.transformOrigin = "top"); enter();
    await end([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }]);
    cur.hidden = true; busy = false; if (again) { again = false; swap(); }
  };
  /* ---- between questions: a short slide, so practice stays fast ---- */
  const slide = async (dir, swap) => {
    const w = q(".work"); if (w) await Promise.race([w.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-56 * dir}px)` }], { duration: 130, easing: IN, fill: "forwards" }).finished, wait(260)]).catch(() => {});
    swap(); const n = q(".work"); if (!n) return;
    qa(".stem,.part,.aside>*,.pn", n).forEach((el, i) => an(el, [{ opacity: 0, transform: `translateX(${64 * dir}px)` }, { opacity: 1, transform: "none" }], { duration: 460, delay: Math.min(i, 6) * 45 }));
  };

  /* ---- a page arrives ---- */
  let io = null;
  const lines = h => {
    if (!h || h.dataset.l) return; h.dataset.l = 1;
    const w = h.textContent.split(" "); h.setAttribute("aria-label", h.textContent); h.innerHTML = w.map(x => `<span class="ln" aria-hidden="true"><span></span></span>`).join(" ");
    qa(".ln>span", h).forEach((s, i) => { s.textContent = w[i]; an(s, [{ transform: "translateY(115%) rotate(4deg)" }, { transform: "none" }], { duration: 800, delay: 60 + i * 70 }); });
  };
  const count = el => { const m = el.textContent.match(/\d+/); if (!m || !+m[0]) return; const n = +m[0], a = el.textContent, t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 800); el.textContent = a.replace(m[0], Math.round(n * (1 - (1 - p) ** 3))); if (p < 1 && el.isConnected) requestAnimationFrame(f); else el.textContent = a; }; requestAnimationFrame(f); };
  const see = els => {
    if (io) io.disconnect(); if (!els.length) return;
    io = new IntersectionObserver(E => { E.filter(e => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); const el = e.target; el.style.opacity = ""; an(el, [{ opacity: 0, transform: "translateY(46px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 640, delay: i * 70 }); qa(".bar i", el).forEach(b => an(b, [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 900, delay: 250 + i * 70 })); }); }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => { el.style.opacity = 0; io.observe(el); });
    setTimeout(() => els.forEach(el => { if (el.style.opacity === "0" && el.getBoundingClientRect().top < innerHeight) el.style.opacity = ""; }), 1500);
  };
  const enter = () => {
    if (off()) return; const v = q("#view");
    lines(q("h1", v));
    const bits = qa(".bit", v);
    if (bits.length) {
      an(q(".hero .head p", v), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 260 });
      bits.forEach((b, i) => {
        an(q(".sw", b), [{ transform: "translateY(-130%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 760, delay: 90 + i * 60, easing: POP });
        an(q(".pc", b), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 560 + i * 60 }); an(q(".pv", b), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500 + i * 60 }); an(q(".nm", b), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 600 + i * 60 });
      });
      wave(bits, 900);
      an(q(".read", v), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 700 });
    }
    const c = q(".cover", v);
    if (c) { qa(".crumb,.lead,.bar,.barl,.acts,.vids", c).forEach((el, i) => an(el, [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: 200 + i * 60 })); an(q("svg", c), [{ opacity: 0, transform: "translateX(80px) rotate(5deg) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 1000, delay: 160 }); an(q(".bar i", c), [{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 1000, delay: 600 }); }
    if (q(".work", v)) qa(".stem,.part,.aside>*", v).forEach((el, i) => an(el, [{ opacity: 0, transform: "translateY(34px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: 60 + Math.min(i, 6) * 55 }));
    if (q(".final", v)) { count(q(".final", v)); if (+v.dataset.pc >= 70) burst(q(".final", v), 60); }
    if (matchMedia("(hover:none)").matches) { const t = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle("vis", e.isIntersecting)), { rootMargin: "-25% 0px -25% 0px" }); qa(".panel", v).forEach(p => t.observe(p)); }
    see(qa(".panel,.sec,.rows>div,.tal>div,.form fieldset", v));
  };
  /* a wave runs through the byte, then every switch returns to its real value */
  const wave = (bits, d) => bits.forEach((b, i) => setTimeout(() => {
    if (!b.isConnected || off()) return; const k = q(".sw i", b), up = b.classList.contains("up"); b.classList.toggle("up"); k.textContent = up ? 0 : 1;
    setTimeout(() => { b.classList.toggle("up", up); k.textContent = up ? 1 : 0; }, 330);
  }, d + i * 95));

  /* ---- header: the yellow pill travels to the open section ---- */
  let last = null;
  const pill = () => { const a = q("#nav [aria-current]"); if (a && last && last.isConnected !== false && last.id !== a.getAttribute("href") && !off()) { const r = a.getBoundingClientRect(), p = last.r; if (p) { const g = document.createElement("i"); g.className = "pill"; a.append(g); g.animate([{ transform: `translateX(${p.left - r.left}px) scaleX(${p.width / r.width})` }, { transform: "none" }], { duration: 480, easing: OUT }).onfinish = () => g.remove(); } } last = a ? { id: a.getAttribute("href"), r: a.getBoundingClientRect() } : null; };

  /* ---- answers ---- */
  const burst = (el, n = 26) => {
    if (off() || !el) return; const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width, 160) / 2, y = r.top + r.height / 2, C = ["#e23d28", "#1b62f0", "#ff9a26", "#6a3df0", "#35c3ee", "#ff86b8", "#12b3a2", "#ffd02e"];
    for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.className = "bitf"; s.textContent = i % 2; s.style.cssText = `left:${x}px;top:${y}px;background:${C[i % 8]};color:${[2, 4, 5, 6, 7].includes(i % 8) ? "#1a1730" : "#fff"}`; document.body.append(s);
      const a = Math.random() * Math.PI - Math.PI, f = 90 + Math.random() * 230, dx = Math.cos(a) * f * 1.3, dy = Math.sin(a) * f, z = Math.random() * 720 - 360;
      s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${z / 2}deg) scale(1)`, opacity: 1, offset: .35, easing: "cubic-bezier(.4,0,1,1)" }, { transform: `translate(${dx * 1.35}px,${dy + 420}px) rotate(${z}deg) scale(.9)`, opacity: 0 }], { duration: 1300 + Math.random() * 600, easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => s.remove(); }
  };
  const result = (el, got, max, was) => {
    const m = got >= max ? "full" : got ? "part" : "zero"; Bit.say(pick(LINES[m]), m); if (off()) return;
    const r = q(".res", el); if (!r) return; an(r, [{ opacity: 0, transform: "translateY(18px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: POP });
    qa(".pips i", r).forEach((p, i) => { if (p.classList.contains("y")) an(p, [{ transform: "scale(0)" }, { transform: "scale(1.5)", offset: .6 }, { transform: "none" }], { duration: 420, delay: 160 + i * 110 }); });
    qa("li", r).forEach((p, i) => an(p, [{ opacity: 0, transform: "translateX(-16px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 260 + i * 90 }));
    if (m === "full" && !(was >= max)) burst(q(".pips", r)); if (m === "zero") r.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420, delay: 120 });
  };
  /* a chapter passed 70%: its bit turns on */
  const unlocked = c => {
    const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.style.cssText = `--c:${c.bg};--on:${c.on};--p:0%`;
    d.innerHTML = `<span class="bit"><span class="sw"><i>0</i></span></span><p><b>Бит ${2 ** (8 - c.n)} включён</b></p>`; const s = document.createElement("span"); s.textContent = c.t + ": больше 70% баллов"; q("p", d).append(s); document.body.append(d);
    if (!off()) an(d, [{ transform: "translate(-50%,160%)" }, { transform: "translate(-50%,0)" }], { duration: 620, easing: POP });
    setTimeout(() => { q(".bit", d).classList.add("up"); q("i", d).textContent = 1; burst(d, 50); }, 650); setTimeout(() => d.remove(), 5200);
  };
  const shake = el => { if (!off() && el) el.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 }); };
  const roll = el => { if (off()) return; const t = el.textContent; el.innerHTML = [...t].map(c => c === "\n" ? "\n" : `<span class="rl"></span>`).join(""); let i = 0; const S = qa(".rl", el); [...t].filter(c => c !== "\n").forEach((c, k) => { S[k].textContent = c; if (c.trim()) an(S[k], [{ transform: "translateY(-70%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: i++ * 26, easing: POP }); }); };
  /* number chip flies into its slot */
  const fly = (from, to) => { if (off()) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), g = from.cloneNode(true); g.className = "chip fly"; g.style.cssText = `background:${getComputedStyle(from).backgroundColor};color:${getComputedStyle(from).color}`; document.body.append(g); to.classList.add("wait");
    const at = r => `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px) translate(-50%,-50%)`; g.animate([{ transform: at(a) }, { transform: at(b) }], { duration: 300, easing: OUT }).onfinish = () => { g.remove(); to.classList.remove("wait"); an(to, [{ transform: "scale(1.14)" }, { transform: "none" }], { duration: 260 }); }; };
  const pop = el => { if (!off()) el.animate([{ transform: "scale(.72)" }, { transform: "scale(1.1)", offset: .6 }, { transform: "none" }], { duration: 230 }); };

  /* ---- Bit, the switch who lives on question pages ---- */
  const LINES = {
    full: ["Есть! Полный балл.", "Вот так и пиши на экзамене.", "Единица. Моё любимое состояние.", "Экзаменатору даже придраться не к чему.", "Чисто. Следующий!"],
    part: ["Почти. Какой-то мысли не хватает.", "Баллы в скобках подсказывают, сколько мыслей нужно.", "Половина бита не бывает, а половина ответа бывает. Допиши.", "Уже тепло. Добавь «because»."],
    zero: ["Ноль это тоже бит. Давай ещё раз.", "Меня тоже иногда выключают. Попробуй снова.", "Открой подсказку, я никому не скажу."],
    1: ["Я состою из одной цифры. Зато какой.", "Есть 10 типов людей: кто понимает binary и кто нет."], 2: ["CSMA/CD: сначала послушай, потом говори. Полезно и людям.", "192.168.0.1. Дом, милый дом."],
    3: ["DRAM всё забывает, если её не обновлять. Повторяй темы.", "SSD не крутится. И ты не крутись, пиши."], 4: ["MAR хранит адрес, MDR хранит то, что там живёт.", "Fetch, decode, execute. Чай, задача, ответ."],
    5: ["Дефрагментация: собрать мысли в одно место.", "Interpreter останавливается на первой ошибке. Ты не останавливайся."], 6: ["Пароль 12345 я даже комментировать не буду.", "Validation: разумно. Verification: совпадает. Не путай."],
    7: ["Скопировать ответ у друга это open source без лицензии.", "Этично ли будить соседа ради SQL?"], 8: ["SELECT ответ FROM голова WHERE кофе = TRUE;", "Много ко многим? Ставь таблицу посередине."]
  };
  const Bit = (() => {
    let el = null, tm = 0;
    const html = `<div class="mr"><button type="button" class="mrb" aria-label="Бит, тумблер. Нажми, он что-нибудь скажет"><svg viewBox="0 0 84 128" aria-hidden="true"><rect x="4" y="4" width="76" height="120" rx="38" fill="#1a1730"/><g class="mk"><circle cx="42" cy="84" r="31" class="mc"/><g class="me"><ellipse cx="31" cy="80" rx="8" ry="9.5" fill="#fff"/><ellipse cx="53" cy="80" rx="8" ry="9.5" fill="#fff"/><g class="mp"><circle cx="31" cy="81" r="4.2" fill="#1a1730"/><circle cx="53" cy="81" r="4.2" fill="#1a1730"/></g></g><path class="mm" d="M33 97q9 7 18 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></g></svg></button><p class="mb" aria-live="off"></p></div>`;
    const M = { full: "M31 95q11 13 22 0", part: "M33 98h18", zero: "M34 101q8-7 16 0", idle: "M33 97q9 7 18 0" };
    const say = (t, m = "idle") => { el = q(".mr"); if (!el) return; q(".mb", el).textContent = t; el.dataset.m = m; q(".mm", el).setAttribute("d", M[m] || M.idle); if (!off()) an(q(".mb", el), [{ opacity: 0, transform: "scale(.8) translateX(-12px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: POP }); clearTimeout(tm); if (m !== "idle") tm = setTimeout(() => { if (el.isConnected) { el.dataset.m = "idle"; q(".mm", el).setAttribute("d", M.idle); } }, 6000); };
    const mount = ch => { el = q(".mr"); if (!el) return; let n = Math.floor(Math.random() * 2); const L = LINES[ch] || LINES[1]; q(".mb", el).textContent = L[n]; q(".mrb", el).onclick = () => { n = (n + 1) % L.length; say(L[n]); if (!off()) q(".mrb", el).animate([{ transform: "none" }, { transform: "translateY(-14px) rotate(-6deg)" }, { transform: "none" }], { duration: 420, easing: POP }); }; };
    addEventListener("pointermove", e => { const p = q(".mr .mp"); if (!p || off()) return; const r = p.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(3.4, d / 40); p.setAttribute("transform", `translate(${(dx / d * k).toFixed(1)} ${(dy / d * k).toFixed(1)})`); }, { passive: true });
    return { html, say, mount };
  })();
  return { off, curtain, slide, enter, pill, result, unlocked, shake, roll, fly, pop, burst, Bit };
})();
