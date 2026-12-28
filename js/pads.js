/* Calculation pads: click, drag or type instead of writing working by hand.
   grid  : rows of cells (bits, weights to pick, numbers)
   chain : a formula with empty slots and number chips to drag in
   keys  : a palette that inserts code symbols into the textarea
   Every pad turns its state into plain text, so checking works as before. */
const Pad = (() => {
  const E = s => String(s).replace(/[&<>"']/g, m => "&#" + m.charCodeAt(0) + ";");
  const W8 = [128, 64, 32, 16, 8, 4, 2, 1], T8 = [-128, 64, 32, 16, 8, 4, 2, 1], N4 = [8, 4, 2, 1];
  const nice = n => (Math.round(n * 1e6) / 1e6).toString();
  const show = s => { const [a, b] = String(s).replace("-", "−").split("."); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u2009") : a) + (b ? "." + b : ""); };
  const grp = a => a.length % 4 ? a.join("") : a.join("").replace(/(.{4})(?=.)/g, "$1 ");
  const row = (l, o = {}) => ({ l, ...o }), given = (l, v) => ({ l, v: v.replace(/\s/g, "") });
  const res = (l = "Ответ", o = {}) => ({ l, res: 1, ...o });

  /* ---- ready-made pads ---- */
  const toBin = () => ({ w: W8, g: [res("Нажми на веса, которые дают число", { sum: 1 })] });
  const twos = n => ({ w: W8, g: [row("+" + n, { sum: 1 }), row("Инвертируй"), res("Прибавь 1")] });
  const add = (a, b) => ({ w: W8, dir: -1, g: [row("Carry", { o: "Carries", small: 1 }), given("", a), given("+", b), res("Сумма", { line: 1 })] });
  const shift = v => ({ w: W8, g: [given("Было", v), res("Стало", { tools: v.replace(/\s/g, "") })] });
  const mask = (v, op, m) => ({ w: W8, g: [given("ACC", v), given(op, m), res("ACC после", { line: 1 })] });
  const bcd = n => ({ w: N4, join: 1, g: [...("" + n)].map(d => res("Цифра " + d, { sum: 1 })) });
  const pick = (v, w = W8) => ({ w, pick: 1, g: [given("Биты", v), res("Нажми на веса под единицами", { k: "w" })] });
  const toHex = v => ({ w: [...N4, ...N4], g: [v ? given("Биты", v) : row("Сначала в binary", { nib: 1 })], ans: { l: "Две цифры hex", keys: "0123456789ABCDEF", n: 2 }, nibs: v });
  const truth = (cols, out) => ({ tt: cols, out });
  const mib = { chips: [3, 8, 1000, 1024, 1024], lines: [{ s: ["mebibytes", "KiB в MiB", "bytes в KiB"], op: "×", u: "bytes" }] };
  const image = (w, h, d, kb) => ({ chips: [w, h, d, 8, ...(kb ? [1000, 1024] : [1000, 1024, 1024])], lines: [{ s: ["ширина", "высота", "colour depth"], op: "×", u: "bits" }, { prev: 1, s: ["bits в byte"], op: "÷", u: "bytes" }, kb ? { prev: 1, s: ["bytes в kB"], op: "÷", u: "kB" } : { prev: 1, s: ["bytes в KiB", "KiB в MiB"], op: "÷", u: "MiB" }] });
  const sound = (f, b, s, kb) => ({ chips: [f, b, s, 8, ...(kb ? [1000, 1024] : [1000000, 1048576])], lines: [{ s: ["sampling rate", "resolution", "секунды"], op: "×", u: "bits" }, { prev: 1, s: ["bits в byte"], op: "÷", u: "bytes" }, { prev: 1, s: [kb ? "bytes в kB" : "bytes в MB"], op: "÷", u: kb ? "kB" : "MB" }] });
  const hexDen = h => { const v = [...h].map(c => parseInt(c, 16)), p = v.map((_, i) => 16 ** (v.length - 1 - i)); return { chips: [...new Set([...v, ...p, 4096, 8])].sort((a, b) => a - b), lines: [...[...h].map(c => ({ s: ["цифра " + c, "вес"], op: "×" })), { sum: 1, u: "denary" }] }; };
  const SQL = ["SELECT ", "FROM ", "WHERE ", "ORDER BY ", "GROUP BY ", "INNER JOIN ", "ON ", "COUNT(", "SUM(", "INSERT INTO ", "VALUES (", "UPDATE ", "SET ", "DELETE FROM ", "CREATE TABLE ", "ALTER TABLE ", "ADD ", "PRIMARY KEY (", "FOREIGN KEY (", "REFERENCES ", "VARCHAR(", "INTEGER", "DATE", "BOOLEAN", "TRUE", "FALSE", "(", ")", ", ", "'", " = ", " > ", ";", "\n"];
  const keys = (...k) => ({ keys: k });

  const MAP = {
    "1-1.1": mib, "1-2.0": toBin(), "1-2.1": toHex(), "1-2.2": hexDen("3FA"), "1-3.0": twos(77),
    "1-3.1": { w: W8, g: [row("+77", { sum: 1 }), res("Инвертируй")] }, "1-4.0": add("01101101", "01011010"),
    "1-5.0": { w: W8, dir: -1, g: [given("Вычитаем", "00011101"), row("Инвертируй"), row("Прибавь 1"), row("Carry", { o: "Carries", small: 1, line: 1 }), given("Из чего", "01010010"), res("Сумма двух строк", { line: 1 })] },
    "1-6.0": bcd(479), "1-10.0": image(1024, 768, 24), "1-14.0": sound(44100, 16, 60),
    "1-16.0": keys("W ", "B ", "R ", "1", "2", "3", "4", "5", "6", "7", "8", "9"),
    "3-16.0": truth(["NOT B", "A AND NOT B", "B XOR C", "X"]), "3-17.0": truth(["A NOR B", "X"]),
    "3-17.1": keys("X = ", "A", "B", "C", " AND ", " OR ", " NAND ", " NOR ", " XOR ", "NOT ", "(", ")"),
    "3-18.0": keys("X = ", "T", "F", "P", " AND ", " OR ", "NOT ", "(", ")"),
    "4-7.0": keys("PC", "MAR", "MDR", "CIR", "ACC", " ← ", "[", "]", "[[", "]]", " + 1", "\n"),
    "4-13.0": { trace: ["ACC", "80", "81"], n: 14, last: 2 },
    "4-15.0": shift("10110011"), "4-15.1": shift("10110011"), "4-15.2": shift("10110011"), "4-15.3": shift("10110011"),
    "4-16.0": mask("01001010", "AND", "00001111"), "4-16.1": mask("01001010", "OR", "10000001"), "4-16.2": mask("01001010", "XOR", "11111111"),
    "4-17.0": { w: W8, ops: ["AND", "OR", "XOR"], g: [res("Маска")] },
    "6-7.0": { w: ["parity", 1, 2, 3, 4, 5, 6, 7], g: [{ l: "Поставь parity bit", v: "_1011001", res: 1 }], parity: 1 },
    "6-8.0": { spot: ["10110100", "01101100", "11010011", "00100111", "00100100"] },
    "6-8.2": { w: [1, 2, 3, 4, 5, 6, 7, 8], g: [given("Пришло", "11010011"), res("Исправлено", { tools: "11010011", copy: 1 })] }
  };
  ["8-7.0", "8-7.1", "8-8.0", "8-8.1", "8-8.2", "8-9.0", "8-9.1", "8-9.2"].forEach(k => MAP[k] = { keys: SQL });
  const free = { w: W8, g: [row("Строка 1", { sum: 1 }), row("Строка 2", { sum: 1 }), res("Ответ", { sum: 1 })] };
  const freeCalc = p => ({ chips: [...new Set((p.match(/\d[\d ,]*(\.\d+)?/g) || []).map(s => +s.replace(/[ ,]/g, "")).filter(Boolean)), 8, 1000, 1024], swap: 1, lines: [{ s: ["", "", ""], op: "×" }, { prev: 1, s: ["", ""], op: "÷" }, { prev: 1, s: ["", ""], op: "÷" }] });
  const get = (x, i) => {
    const p = x.parts[i][0]; if (!x.ai) return MAP[x.id + "." + i];
    if (/\bSQL\b/.test(p)) return { keys: SQL };
    if (/calculate/i.test(p) && /size|bytes|bits|MB|KB|MiB|KiB|seconds/i.test(p + x.stem)) return freeCalc(x.stem + " " + p);
    if (/(convert|represent|binary|complement|shift|mask)/i.test(p) && /^(convert|show|give|write|represent|perform|calculate)/i.test(p) && /[01]{4}|binary|complement/i.test(p)) return free;
  };
  const drill = q => {
    const b = String(q.big), bits = b.replace(/[^01\n]/g, "");
    switch (q.id) {
      case "d2b": return toBin(); case "b2d": return pick(bits); case "t2d": return pick(bits, T8); case "b2h": return toHex(bits); case "h2d": return hexDen(b);
      case "d2t": return twos(+b.replace(/\D/g, "")); case "bcd": return bcd(b); case "add": return add(...bits.split("\n")); case "shf": return shift(bits);
      case "msk": { const m = q.ask.match(/(AND|OR|XOR) B(\d{8})/); return mask(bits, m[1], m[2]); }
      case "img": { const n = b.match(/\d+/g).map(Number); return image(n[0], n[1], n[2], 1); }
      case "snd": { const n = b.match(/\d+/g).map(Number); return sound(n[0] * 1000, n[1], n[2], 1); }
    }
  };

  /* ---- grid ---- */
  const grid = (el, sp, st, done) => {
    if (sp.tt) { sp = { ...sp, w: ["A", "B", "C", ...sp.tt], fix: 3, g: Array.from({ length: 8 }, (_, n) => ({ l: "", v: n.toString(2).padStart(3, "0") + "_".repeat(sp.tt.length) })) }; }
    if (sp.trace) sp = { ...sp, w: sp.trace, g: Array.from({ length: sp.n }, () => ({ l: "", k: "n" })) };
    if (sp.spot) sp = { ...sp, w: [1, 2, 3, 4, 5, 6, 7, 8], g: sp.spot.map((v, i) => given(i < 4 ? "Byte " + (i + 1) : "Parity byte", v)) };
    const cols = sp.w.length, G = sp.g; st.r = st.r || G.map(() => Array(cols).fill("")); st.a = st.a || ""; if (sp.ops) st.op = st.op || "";
    const fixed = (r, c) => { const v = G[r].v; return v && v[c] !== "_" ? v[c] : null; };
    const val = (r, c) => { const f = fixed(r, c); return f != null ? f : st.r[r][c]; };
    const num = w => String(w).replace("-", "−");
    el.innerHTML = `${sp.ops ? `<div class="ops">${sp.ops.map(o => `<button type="button" data-op="${o}">${o}</button>`).join("")}</div>` : ""}<div class="scroll"><div class="gr ${sp.tt || sp.trace ? "tab" : ""} ${G.some(g => g.l) ? "" : "nol"}" style="--n:${cols}" role="group" aria-label="Клеточки для вычислений">
      <span class="gl"></span>${sp.w.map((w, c) => `<span class="gw" data-w="${c}">${E(num(w))}</span>`).join("")}<span class="gs"></span>
      ${G.map((g, r) => `<span class="gl ${g.line ? "ln" : ""}">${E(g.l)}</span>${sp.w.map((_, c) => { const f = fixed(r, c); const cls = (g.res ? "rs " : "") + (g.small ? "sm " : "") + (g.line ? "ln" : "");
        if (g.k === "n") return `<input class="gc n" data-r="${r}" data-c="${c}" inputmode="numeric" autocomplete="off" aria-label="Строка ${r + 1}, ${E(sp.w[c])}">`;
        if (f != null && !sp.spot) return `<span class="gc fx ${cls} ${f == 1 ? "one" : ""}">${f}</span>`;
        return `<button type="button" class="gc ${cls} ${g.k === "w" ? "wt" : ""}" data-r="${r}" data-c="${c}"></button>`; }).join("")}<span class="gs" data-s="${r}"></span>`).join("")}</div></div>
      ${G.map((g, r) => g.tools ? `<div class="ops">${g.copy ? `<button type="button" data-t="copy" data-r="${r}">Скопировать строку</button>` : `<button type="button" data-t="left" data-r="${r}">← Сдвинуть влево</button><button type="button" data-t="right" data-r="${r}">Сдвинуть вправо →</button><button type="button" data-t="copy" data-r="${r}">Вернуть</button>`}</div>` : "").join("")}
      ${sp.ans ? `<div class="an"><span>${sp.ans.l}</span><output></output></div><div class="ops hx">${[...sp.ans.keys].map(k => `<button type="button" data-k="${k}">${k}</button>`).join("")}<button type="button" data-k="del">Стереть</button></div>` : ""}`;
    const cell = (r, c) => el.querySelector(`.gc[data-r="${r}"][data-c="${c}"]`);
    const sumOf = r => sp.w.reduce((s, w, c) => s + (val(r, c) == 1 ? +w : 0), 0);
    const out = () => {
      const L = [], full = r => sp.w.every((_, c) => val(r, c) !== ""); let fin = "", n = 0;
      if (sp.spot) { if (st.pos) { fin = `Byte ${st.pos[0] + 1}, column ${st.pos[1] + 1}`; if (st.pos[0] > 3) fin = `Parity byte, column ${st.pos[1] + 1}`; } return done(fin, fin); }
      if (sp.tt) { sp.tt.forEach((h, j) => { const v = G.map((_, r) => val(r, 3 + j)); if (v.every(z => z !== "")) { L.push(`${h} = ${grp(v)}`); if (j === sp.tt.length - 1) fin = v.join(""); } }); return done(L.join("\n"), fin); }
      if (sp.trace) { const rows = st.r.filter(r => r.some(Boolean)); if (!rows.length) return done("", ""); const v = st.r.map(r => r[sp.last]).filter(Boolean); fin = v[v.length - 1] || ""; return done(`Trace: ${rows.map(r => r.map(z => z || "-").join(" | ")).join("; ")}${fin ? `\nFinal value in ${sp.trace[sp.last]}: ${fin}` : ""}`, fin); }
      if (sp.parity) { fin = val(0, 0); return done(fin === "" ? "" : "Parity bit: " + fin, fin); }
      if (sp.join) { const all = G.flatMap((_, r) => sp.w.map((_, c) => val(r, c))); if (all.every(z => z !== "")) fin = all.join(""); return done(fin && grp([...fin]), fin); }
      G.forEach((g, r) => {
        if (g.k === "w") { const on = sp.w.filter((_, c) => val(r, c) == 1); if (on.length) { fin = String(sumOf(r)); L.push(on.join(" + ") + " = " + fin); } return; }
        if (g.v && !g.res) return; const v = sp.w.map((_, c) => val(r, c));
        if (g.small ? v.some(z => z == 1) : full(r)) { const t = grp(v.map(z => z || "0")); if (g.res) { fin = v.join(""); L.push((L.length || sp.ops ? (sp.ops ? (st.op ? st.op + " B" : "Mask ") : "Answer: ") : "") + (sp.ops ? v.join("") : t)); } else L.push((g.o || "Step " + ++n) + ": " + t); }
      });
      if (sp.ans) { fin = st.a.length === sp.ans.n ? st.a : ""; if (st.a) L.push("Answer: " + st.a); }
      done(L.join("\n"), fin);
    };
    const paint = () => {
      el.querySelectorAll(".gc[data-r]").forEach(b => { const r = +b.dataset.r, c = +b.dataset.c, v = val(r, c), g = G[r];
        if (g.k === "n") { if (b.value !== v) b.value = v; return; }
        b.textContent = g.k === "w" ? num(sp.w[c]) : v; b.classList.toggle("one", v == 1); b.classList.toggle("nil", v === "");
        if (sp.spot) b.classList.toggle("hit", !!st.pos && st.pos[0] === r && st.pos[1] === c);
        b.setAttribute("aria-label", `${g.l || "Строка " + (r + 1)}, ${sp.w[c]}: ${v === "" ? "пусто" : v}`); });
      el.querySelectorAll("[data-s]").forEach(s => { const g = G[s.dataset.s], r = +s.dataset.s; const any = sp.w.some((_, c) => val(r, c) == 1);
        s.textContent = g.nib ? (st.r[r].some(Boolean) ? `${N4.reduce((a, w, c) => a + (val(r, c) == 1 ? w : 0), 0)} и ${N4.reduce((a, w, c) => a + (val(r, c + 4) == 1 ? w : 0), 0)}` : "") : (g.sum || g.k === "w") && any ? "= " + num(sumOf(r)) : ""; });
      el.querySelectorAll("[data-op]").forEach(b => b.setAttribute("aria-pressed", st.op === b.dataset.op));
      const o = el.querySelector("output"); if (o) o.textContent = st.a || "–";
    };
    const set = (r, c, v) => { st.r[r][c] = v; paint(); out(); if (typeof Live !== "undefined") Live.pop(cell(r, c)); };
    const step = (r, c, d) => { for (let k = c + d; k >= 0 && k < cols; k += d) { const b = cell(r, k); if (b) return b.focus(); } };
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c;
      if (b.dataset.op) { st.op = b.dataset.op; paint(); return out(); }
      if (b.dataset.k) { st.a = b.dataset.k === "del" ? st.a.slice(0, -1) : (st.a.length >= sp.ans.n ? "" : st.a) + b.dataset.k; paint(); return out(); }
      if (b.dataset.t) { const base = [...G[r].tools], cur = st.r[r].some(Boolean) ? st.r[r] : base; st.r[r] = b.dataset.t === "copy" ? base : b.dataset.t === "left" ? [...cur.slice(1), ""] : ["", ...cur.slice(0, -1)]; paint(); return out(); }
      if (!b.classList.contains("gc")) return;
      if (sp.spot) { st.pos = [r, c]; paint(); return out(); }
      const v = val(r, c); set(r, c, G[r].k === "w" ? (v == 1 ? "" : "1") : v === "" ? "1" : v == 1 ? "0" : "1");
    };
    el.onkeydown = e => {
      const b = e.target.closest(".gc[data-r]"); if (!b) return; const r = +b.dataset.r, c = +b.dataset.c, n = G[r].k === "n";
      const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (n && e.key === "Enter") { e.preventDefault(); const t = cell(r + 1, c); if (t) t.focus(); return; }
      if (mv && !(n && mv[1])) { e.preventDefault(); if (mv[1]) return step(r, c, mv[1]); for (let k = r + mv[0]; k >= 0 && k < G.length; k += mv[0]) { const t = cell(k, c); if (t) return t.focus(); } return; }
      if (n || sp.spot || G[r].k === "w") return;
      if (e.key === "0" || e.key === "1") { e.preventDefault(); set(r, c, e.key); if (sp.tt) { const t = cell(r + 1, c); if (t) t.focus(); } else step(r, c, sp.dir || 1); }
      else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); set(r, c, ""); step(r, c, -(sp.dir || 1)); }
    };
    el.oninput = e => { const b = e.target; if (b.classList.contains("n")) { st.r[b.dataset.r][b.dataset.c] = b.value.trim(); out(); } };
    /* cells of short rows filled with 0 in one go */
    paint();
    if (!sp.tt && !sp.trace && !sp.spot && !sp.parity && G.some(g => !g.v && g.k !== "w")) {
      const z = document.createElement("button"); z.type = "button"; z.className = "link"; z.textContent = "Пустые клетки = 0"; el.append(z);
      z.onclick = ev => { ev.stopPropagation(); G.forEach((g, r) => { if (!g.v && g.k !== "w" && (st.r[r].some(Boolean) || g.res && G.length === 1)) st.r[r] = st.r[r].map(v => v || "0"); }); paint(); out(); };
    }
  };

  /* ---- formula with slots ---- */
  const chain = (el, sp, st, done) => {
    st.s = st.s || sp.lines.map(l => (l.s || []).map(() => "")); st.t = st.t || sp.lines.map(() => ""); st.o = st.o || sp.lines.map(l => l.op || "+");
    el.innerHTML = `<p class="mute">Перетащи число в клетку или просто нажми на него. Можно и вписать с клавиатуры.</p><div class="chs">${sp.chips.map(c => `<button type="button" class="chip" data-v="${c}">${show(c)}</button>`).join("")}</div>
      ${sp.lines.map((l, i) => { const op = sp.swap ? `<button type="button" class="op" data-o="${i}" aria-label="Сменить действие">${st.o[i]}</button>` : `<span class="op">${st.o[i]}</span>`;
        const sl = l.sum ? sp.lines.slice(0, i).map((_, j) => `<span class="slot"><b data-p="${j}">?</b><small>строка ${j + 1}</small></span>`).join('<span class="op">+</span>') :
          (l.prev ? `<span class="slot"><b data-p="${i - 1}">?</b><small>${E(sp.lines[i - 1].u || "итог выше")}</small></span>${op}` : "") + l.s.map((t, j) => `<label class="slot"><input data-i="${i}" data-j="${j}" inputmode="decimal" autocomplete="off" aria-label="${E(t || "число")}"><small>${E(t) || "&nbsp;"}</small></label>`).join(op);
        return `<div class="ch">${sl}<span class="op">=</span><span class="slot tot"><b data-t="${i}"></b><input data-t="${i}" inputmode="decimal" autocomplete="off" aria-label="Результат" hidden><small>${E(l.u || "")}&nbsp;</small></span></div>`; }).join("")}
      <label class="self"><input type="checkbox" ${st.self ? "checked" : ""}><span>Считаю сам, как на экзамене. На Paper 1 калькулятор запрещён.</span></label>`;
    const N = s => { const v = parseFloat(String(s).replace(/[\s\u2009]/g, "").replace(",", ".")); return isFinite(v) ? v : null; };
    let last = null;
    const paint = () => {
      const R = [], L = []; let fin = "";
      sp.lines.forEach((l, i) => {
        const own = l.sum ? [] : st.s[i].map(N), need = l.sum ? R.slice() : l.prev ? [R[i - 1], ...own] : own, got = sp.swap ? need.filter(v => v != null) : need;
        const ok = got.length > 0 && got.every(v => v != null) && (!l.prev || (R[i - 1] != null && own.some(v => v != null))) && !(sp.swap && !own.some(v => v != null)), o = st.o[i];
        let v = ok ? got.reduce((a, b) => o === "×" ? a * b : o === "÷" ? a / b : o === "−" ? a - b : a + b) : null; if (v != null && !isFinite(v)) v = null;
        const b = el.querySelector(`b[data-t="${i}"]`), inp = el.querySelector(`input[data-t="${i}"]`); b.hidden = !!st.self; inp.hidden = !st.self;
        if (st.self) { if (document.activeElement !== inp) inp.value = st.t[i]; v = N(st.t[i]); } else b.textContent = v == null ? "?" : show(nice(v));
        R.push(v); if (v != null) { fin = nice(v); L.push((got.every(z => z != null) && got.length ? got.map(nice).join(` ${o} `) + " = " : "") + fin + (l.u ? " " + l.u : "")); }
      });
      el.querySelectorAll("b[data-p]").forEach(b => b.textContent = R[b.dataset.p] == null ? "?" : show(nice(R[b.dataset.p])));
      el.querySelectorAll("input[data-j]").forEach(n => { if (document.activeElement !== n) n.value = st.s[n.dataset.i][n.dataset.j]; n.classList.toggle("in", !!st.s[n.dataset.i][n.dataset.j]); });
      const end = R[R.length - 1]; done(L.length ? L.join("\n") + (end != null && R.length > 1 ? "\nAnswer: " + nice(end) : "") : "", end != null ? nice(end) : "");
    };
    const put = (n, v) => { st.s[n.dataset.i][n.dataset.j] = String(v); n.value = v; last = null; paint(); };
    const empty = () => last && !last.value ? last : [...el.querySelectorAll("input[data-j]")].find(n => !n.value);
    el.addEventListener("focusin", e => { if (e.target.matches("input[data-j]")) last = e.target; });
    el.oninput = e => { const n = e.target; if (n.dataset.j != null) { st.s[n.dataset.i][n.dataset.j] = n.value; paint(); } else if (n.dataset.t != null) { st.t[n.dataset.t] = n.value; paint(); } else if (n.type === "checkbox") { st.self = n.checked; paint(); } };
    el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const a = ["×", "÷", "+", "−"], i = b.dataset.o; st.o[i] = a[(a.indexOf(st.o[i]) + 1) % 4]; el.querySelectorAll(`[data-o="${i}"]`).forEach(z => z.textContent = st.o[i]); paint(); });
    el.querySelectorAll(".chip").forEach(b => {
      let g = null, sx, sy, moved = false, over = null;
      b.onpointerdown = e => { if (e.button) return; sx = e.clientX; sy = e.clientY; moved = false; b.setPointerCapture(e.pointerId); };
      b.onpointermove = e => {
        if (sx == null) return; if (!g && Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return;
        if (!g) { g = b.cloneNode(true); g.className = "chip fly"; document.body.append(g); moved = true; }
        g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
        const t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest(".slot"), n = s && el.contains(s) && s.querySelector("input[data-j]");
        if (over && over !== n) over.classList.remove("over"); over = n || null; if (over) over.classList.add("over");
      };
      const end = ok => { sx = null; if (g) { g.remove(); g = null; } if (over) { over.classList.remove("over"); if (ok) put(over, b.dataset.v); over = null; } };
      b.onpointerup = () => end(true); b.onpointercancel = () => end(false);
      b.onclick = () => { if (moved) { moved = false; return; } const n = empty(); if (n) { put(n, b.dataset.v); if (typeof Live !== "undefined") Live.fly(b, n); } };
    });
    paint();
  };

  const mount = (el, sp, st, done) => sp.lines ? chain(el, sp, st, done) : grid(el, sp, st, done);
  const palette = (el, sp, ta) => {
    el.innerHTML = `<div class="ops ks">${sp.keys.map((k, i) => `<button type="button" data-n="${i}">${k === "\n" ? "Новая строка" : E(k.trim() || k)}</button>`).join("")}</div>`;
    el.onmousedown = e => { if (e.target.closest("button")) e.preventDefault(); };
    el.onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = sp.keys[b.dataset.n], a = ta.selectionStart, z = ta.selectionEnd; ta.setRangeText(k, a, z, "end"); if (matchMedia("(hover:hover)").matches) ta.focus(); ta.dispatchEvent(new Event("input")); };
  };
  return { get, drill, mount, palette, MAP };
})();
if (typeof module !== "undefined") module.exports = Pad;
