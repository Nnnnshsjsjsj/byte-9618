/* One flat illustration per chapter, drawn on the chapter's own colour */
const ART = (() => {
  const W = "#fff", K = "#1a1730", Y = "#ffd02e", S = "rgba(26,23,48,.22)";
  const r = (x, y, w, h, f, rx = 0, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const c = (x, y, R, f, e = "") => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${e}/>`;
  const l = (d, s, w, e = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const t = (x, y, s, f, z, e = "") => `<text x="${x}" y="${y}" fill="${f}" font-size="${z}" font-family="JetBrains Mono,monospace" font-weight="700" text-anchor="middle" ${e}>${s}</text>`;
  const wrap = s => `<svg viewBox="0 0 360 220" aria-hidden="true">${s}</svg>`;

  const wave = () => {
    let bars = "", d = "", bits = "";
    const f = x => 92 - 52 * Math.sin((x - 20) / 320 * Math.PI * 3) * (1 - (x - 20) / 640);
    for (let i = 0; i < 16; i++) { const x = 24 + i * 20, y = f(x + 7); bars += r(x, Math.min(y, 92), 14, Math.max(4, Math.abs(92 - y)), i % 4 == 1 ? Y : "rgba(255,255,255,.55)", 3, `class="a-bar" style="animation-delay:${-i * .17}s;transform-origin:${y < 92 ? "bottom" : "top"}"`); }
    for (let x = 14; x <= 346; x += 4) d += (d ? "L" : "M") + x + " " + f(x).toFixed(1);
    "1011001110100101".split("").forEach((b, i) => bits += r(24 + i * 20, 172, 14, 26, b == 1 ? W : S, 4) + t(31 + i * 20, 190, b, b == 1 ? K : W, 12));
    return bars + l(d, W, 5, 'class="a-draw" pathLength="100"') + bits;
  };
  const net = () => {
    const P = [[52, 48], [52, 172], [180, 192], [308, 172], [308, 48]];
    const pc = ([x, y]) => r(x - 30, y - 22, 60, 38, K, 6) + r(x - 25, y - 17, 50, 28, W, 3) + r(x - 38, y + 16, 76, 7, K, 3) + r(x - 18, y - 9, 24, 4, "#1b62f0", 2) + r(x - 18, y - 1, 36, 4, S, 2);
    const env = (x, y) => r(x - 11, y - 8, 22, 16, Y, 3) + l(`M${x - 9} ${y - 5}L${x} ${y + 2}L${x + 9} ${y - 5}`, K, 2);
    return P.map(p => l(`M180 104L${p[0]} ${p[1]}`, "rgba(255,255,255,.7)", 5)).join("") + P.map((p, i) => `<g class="a-go" style="--x:${p[0] - 180}px;--y:${p[1] - 104}px;animation-delay:${-i * .9}s">${env(180, 104)}</g>`).join("") +
      P.map(pc).join("") + r(126, 80, 108, 44, S, 8, 'transform="translate(4 6)"') + r(126, 80, 108, 44, W, 8) + [0, 1, 2, 3, 4].map(i => r(138 + i * 18, 100, 12, 12, K, 2) + c(144 + i * 18, 91, 3, i % 2 ? Y : "#0fa968", `class="a-led" style="animation-delay:${i * .23}s"`)).join("");
  };
  const hard = () => {
    let s = r(28, 26, 168, 168, S, 18, 'transform="translate(6 8)"') + r(28, 26, 168, 168, K, 18) + c(108, 104, 66, "#cfd3e6") + c(108, 104, 66, "none", `stroke="${W}" stroke-width="3"`);
    [54, 42, 30].forEach(R => s += c(108, 104, R, "none", 'stroke="#a5abc9" stroke-width="2"'));
    s += l("M108 104L62 58A65 65 0 0 1 108 39Z", W, 0, 'class="a-spin" style="fill:rgba(255,255,255,.55);transform-origin:108px 104px"') + c(108, 104, 14, K) + c(108, 104, 5, W) + `<g class="a-arm" style="transform-origin:178px 176px">${l("M178 178L128 118", W, 9)}${l("M128 118L118 112", Y, 8)}</g>` + c(178, 176, 12, Y) + c(178, 176, 4, K);
    s += r(222, 62, 118, 50, "#0a7f4f", 5) + [0, 1, 2, 3].map(i => r(230 + i * 27, 70, 20, 26, K, 3)).join("") + Array.from({ length: 13 }, (_, i) => r(226 + i * 8.6, 104, 5, 12, Y)).join("");
    return s + r(222, 138, 118, 50, W, 10) + r(232, 148, 60, 30, K, 4) + t(262, 169, "SSD", W, 15) + c(312, 163, 9, Y, 'class="a-led"') + c(328, 163, 4, S);
  };
  const cpu = () => {
    let s = "";
    for (let i = 0; i < 9; i++) { const p = 104 + i * 18; s += r(p, 16, 8, 188, Y, 2); if (i < 9) s += r(82, 38 + i * 17, 196, 7, Y, 2); }
    s += r(98, 32, 164, 156, K, 14) + r(112, 46, 136, 128, "#2c2656", 8);
    s += r(122, 56, 54, 46, W, 6) + t(149, 85, "ALU", K, 17) + r(184, 56, 54, 46, "#ff86b8", 6) + t(211, 85, "CU", K, 17);
    ["PC", "MAR", "MDR", "CIR"].forEach((n, i) => s += r(122 + (i % 2) * 62, 112 + (i >> 1) * 27, 54, 21, i % 2 ? "#35c3ee" : "#9af0c8", 4) + t(149 + (i % 2) * 62, 127 + (i >> 1) * 27, n, K, 12) + r(122 + (i % 2) * 62, 112 + (i >> 1) * 27, 54, 21, W, 4, `class="a-reg" style="animation-delay:${i * .6}s"`));
    [60, 110, 160].forEach((y, i) => s += l(`M8 ${y}H70`, [W, "#ff86b8", "#35c3ee"][i], 7, `class="a-flow" style="animation-delay:${i * -.4}s"`) + l(`M60 ${y - 9}L72 ${y}L60 ${y + 9}`, [W, "#ff86b8", "#35c3ee"][i], 6) + l(`M290 ${y}H352`, [W, "#ff86b8", "#35c3ee"][i], 7, `class="a-flow" style="animation-delay:${i * -.4}s"`));
    return s;
  };
  const win = () => {
    const w = (x, y, b, f, inner) => r(x + 6, y + 8, 190, 120, S, 12) + r(x, y, 190, 120, f, 12) + r(x, y, 190, 26, b, 12) + r(x, y + 14, 190, 12, b) + c(x + 14, y + 13, 4, W) + c(x + 28, y + 13, 4, Y) + inner(x, y);
    return w(18, 14, K, "#eef0fb", (x, y) => [0, 1, 2].map(i => r(x + 16, y + 42 + i * 24, 158, 12, "#d3d7ee", 6) + r(x + 16, y + 42 + i * 24, [120, 74, 146][i], 12, ["#e23d28", "#6a3df0", "#0fa968"][i], 6, `class="a-load" style="animation-delay:${i * -.8}s"`)).join("")) +
      w(148, 82, "#e23d28", K, (x, y) => [["#ff86b8", 20, 44], [W, 70, 70], ["#9af0c8", 36, 60], [Y, 36, 96], ["#ff86b8", 20, 30]].map((a, i) => r(x + a[1] - (i == 1 ? 50 : 0) + (i == 1 ? 50 : 0), y + 40 + i * 15, a[2], 7, a[0], 3, `class="a-type" style="animation-delay:${i * .25}s"`)).join("") + r(x + 116, y + 70, 8, 14, W, 0, 'class="a-blink"'));
  };
  const lock = () => {
    let s = "";
    const B = ["10110100", "01101100", "11010011", "00100111", "00100100"];
    B.forEach((row, y) => [...row].forEach((b, x) => { const bad = y == 2 && x == 4; s += (bad ? '<g class="a-bad">' : "") + r(150 + x * 25, 26 + y * 34, 21, 28, bad ? "#e23d28" : b == 1 ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.28)", 5) + t(160.5 + x * 25, 45 + y * 34, b, bad ? W : b == 1 ? "#0a7f4f" : W, 14) + (bad ? "</g>" : ""); }));
    return s + l("M40 96V66a34 34 0 0 1 68 0V96", K, 15, 'class="a-shk"') + r(18, 92, 118, 104, S, 16, 'transform="translate(5 7)"') + r(14, 90, 120, 104, Y, 16) + r(14, 158, 120, 36, "#f0b400", 16) + r(14, 150, 120, 24, "#f0b400") + c(74, 130, 13, K) + r(68, 134, 12, 32, K, 5);
  };
  const scale = () => {
    let s = r(172, 40, 16, 142, K, 4) + r(120, 180, 120, 16, K, 8) + c(180, 38, 14, Y) + l("M66 66L294 42", K, 10);
    s = s.replace(/<path/, '<g class="a-tilt" style="transform-origin:180px 54px"><path'); s += l("M66 66L30 132M66 66L102 132", W, 4) + l("M294 42L258 108M294 42L330 108", W, 4) + `<path d="M18 132h96a48 34 0 0 1-96 0Z" fill="${W}"/><path d="M246 108h96a48 34 0 0 1-96 0Z" fill="${W}"/>`;
    s += r(40, 78, 52, 54, K, 6) + [0, 1, 2].map(i => r(48, 88 + i * 13, [32, 20, 28][i], 5, [Y, "#9af0c8", "#ff86b8"][i], 2)).join("");
    return s + c(294, 80, 27, Y) + `<text x="294" y="92" font-size="34" font-weight="700" fill="${K}" text-anchor="middle" font-family="Onest,sans-serif">©</text></g>`;
  };
  const db = () => {
    const tb = (x, y, w, h, rows) => r(x + 5, y + 7, w, 26 + rows * 20, S, 9) + r(x, y, w, 26 + rows * 20, W, 9) + r(x, y, w, 24, K, 9) + r(x, y + 14, w, 10, K) + t(x + w / 2, y + 17, h, W, 12) +
      Array.from({ length: rows }, (_, i) => r(x + 9, y + 34 + i * 20, 16, 9, Y, 3) + r(x + 32, y + 34 + i * 20, w - 44 - (i % 2) * 16, 9, "#c9cde6", 3, `class="a-row" style="animation-delay:${i * .5 + x / 100}s"`)).join("");
    return l("M124 74H152M236 126H222", K, 0) + l("M116 78H190V118", K, 5) + l("M208 150H250V128", K, 5) + c(116, 78, 7, Y, 'class="a-led"') + c(250, 128, 7, Y, 'class="a-led" style="animation-delay:.6s"') + tb(14, 24, 104, "FILM", 4) + tb(130, 118, 104, "LINK", 3) + tb(242, 20, 104, "STUDIO", 4);
  };
  return { 1: wrap(wave()), 2: wrap(net()), 3: wrap(hard()), 4: wrap(cpu()), 5: wrap(win()), 6: wrap(lock()), 7: wrap(scale()), 8: wrap(db()) };
})();
