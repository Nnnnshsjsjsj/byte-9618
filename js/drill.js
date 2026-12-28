/* Endless number drills. Each generator returns { ask, big, ans, bits?, how } */
const Drill = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)];
  const bin = (n, w = 8) => (n >>> 0).toString(2).padStart(w, "0").slice(-w), hex = n => n.toString(16).toUpperCase();
  const nib = s => s.replace(/(.{4})(?=.)/g, "$1 ");
  const sum = b => [...b].map((x, i) => x == 1 ? 2 ** (b.length - 1 - i) : 0).filter(Boolean).join(" + ") || "0";
  const T = {
    d2b: ["Denary → binary", () => { const n = R(17, 255), b = bin(n); return { ask: "Переведи в 8-bit binary", big: n, ans: b, bits: 1, how: `${n} = ${sum(b)}, значит ${nib(b)}` }; }],
    b2d: ["Binary → denary", () => { const n = R(17, 255), b = bin(n); return { ask: "Переведи в denary (unsigned)", big: nib(b), ans: "" + n, how: `${sum(b)} = ${n}` }; }],
    b2h: ["Binary → hex", () => { const n = R(17, 255), b = bin(n); return { ask: "Переведи в hexadecimal", big: nib(b), ans: hex(n).padStart(2, "0"), how: `${b.slice(0, 4)} = ${hex(n >> 4)}, ${b.slice(4)} = ${hex(n & 15)}` }; }],
    h2d: ["Hex → denary", () => { const n = R(256, 4095), h = hex(n); return { ask: "Переведи в denary", big: h, ans: "" + n, how: [...h].map((c, i) => `${parseInt(c, 16)} × ${16 ** (2 - i)}`).join(" + ") + ` = ${n}` }; }],
    t2d: ["Two's complement → denary", () => { const n = R(-128, -1), b = bin(n); return { ask: "Это 8-bit two's complement. Запиши в denary", big: nib(b), ans: "" + n, how: `−128${b.slice(1).includes("1") ? " + " + sum(b.slice(1)) : ""} = ${n}`.replace("= -", "= −") }; }],
    d2t: ["Denary → two's complement", () => { const n = R(-127, -2), p = bin(-n), b = bin(n); return { ask: "Запиши в 8-bit two's complement", big: "−" + -n, ans: b, bits: 1, how: `+${-n} = ${nib(p)}, инвертируй: ${nib(bin(~-n))}, прибавь 1: ${nib(b)}` }; }],
    bcd: ["Denary → BCD", () => { const n = R(12, 99), b = [...("" + n)].map(d => bin(+d, 4)).join(""); return { ask: "Запиши в BCD", big: n, ans: b, bits: 1, how: [...("" + n)].map(d => `${d} = ${bin(+d, 4)}`).join(", ") }; }],
    add: ["Binary addition", () => { const a = R(20, 127), c = R(20, 255 - a), b = bin(a + c); return { ask: "Сложи (unsigned, 8 bits)", big: nib(bin(a)) + "\n+ " + nib(bin(c)), ans: b, bits: 1, how: `Проверка: ${a} + ${c} = ${a + c} = ${nib(b)}` }; }],
    shf: ["Shifts", () => { const n = R(17, 254), s = R(1, 3), b = bin(n), k = pick([["logical shift left", b.slice(s) + "0".repeat(s), "справа заходят нули"], ["logical shift right", "0".repeat(s) + b.slice(0, 8 - s), "слева заходят нули"], ["arithmetic shift right", b[0].repeat(s) + b.slice(0, 8 - s), "слева повторяется знаковый бит " + b[0]], ["cyclic shift left", b.slice(s) + b.slice(0, s), "выпавшие биты заходят справа"]]); return { ask: `Выполни ${k[0]} на ${s}`, big: nib(b), ans: k[1], bits: 1, how: `${k[2]}: ${nib(k[1])}` }; }],
    msk: ["Маски AND, OR, XOR", () => { const a = R(17, 254), m = R(1, 254), o = pick(["AND", "OR", "XOR"]), v = o == "AND" ? a & m : o == "OR" ? a | m : a ^ m; return { ask: `Что будет в ACC после ${o} B${bin(m)}?`, big: "ACC " + nib(bin(a)), ans: bin(v), bits: 1, how: `${nib(bin(a))} ${o} ${nib(bin(m))} = ${nib(bin(v))}` }; }],
    img: ["Размер картинки", () => { const w = pick([200, 400, 800, 1000, 1200, 2000]), h = pick([100, 300, 500, 600, 1000]), d = pick([1, 4, 8, 16, 24]), kb = w * h * d / 8 / 1000; return { ask: "Размер файла в kilobytes (kB), без header", big: `${w} × ${h} px\n${d} bit colour depth`, ans: "" + kb, how: `${w} × ${h} × ${d} ÷ 8 = ${w * h * d / 8} bytes, ÷ 1000 = ${kb} kB` }; }],
    snd: ["Размер звука", () => { const f = pick([8000, 16000, 22000, 44000]), b = pick([8, 16]), s = pick([5, 10, 20, 30, 60]), kb = f * b * s / 8 / 1000; return { ask: "Размер mono-записи в kilobytes (kB)", big: `${f / 1000} kHz, ${b} bit\n${s} секунд`, ans: "" + kb, how: `${f} × ${b} × ${s} ÷ 8 = ${f * b * s / 8} bytes, ÷ 1000 = ${kb} kB` }; }]
  };
  const ok = (q, a) => { const n = s => s.replace(/[\s,_]/g, "").replace(/−|–/g, "-").toUpperCase(); let x = n(a), y = n(q.ans); if (q.bits) return x === y; if (/^-?[\d.]+$/.test(x) && /^-?[\d.]+$/.test(y)) return +x === +y; return x.replace(/^0+(?=.)/, "") === y.replace(/^0+(?=.)/, ""); };
  return { T, ok, make: id => ({ id, ...T[id][1]() }) };
})();
if (typeof module !== "undefined") module.exports = Drill;
