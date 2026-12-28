/* node test/check.js : checks the question bank and the number drills */
const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..", "js");
const { BANK, CH, WORDS } = new Function(fs.readFileSync(dir + "/data1.js", "utf8") + fs.readFileSync(dir + "/data2.js", "utf8") + ";return{BANK,CH,WORDS}")();
const Grade = require("../js/grade.js"), Drill = require("../js/drill.js");
/* answers that must be typed as code: full marks expected for these */
const CODE = {
  "8-5 b": "CUSTOMER(CustomerID PK, CustomerName, Phone)\nPART(PartID PK, PartName, Price)\nJOB(JobID PK, Date, CustomerID)\nJOB_PART(JobID PK, PartID PK, Quantity)",
  "8-7 a": "CREATE TABLE FILM (\n FilmID VARCHAR(6),\n Title VARCHAR(50),\n Duration INTEGER,\n ReleaseDate DATE,\n StudioID VARCHAR(6),\n PRIMARY KEY (FilmID),\n FOREIGN KEY (StudioID) REFERENCES STUDIO(StudioID)\n);",
  "8-7 b": "ALTER TABLE FILM\nADD AgeRating INTEGER;",
  "8-8 a": "SELECT Title\nFROM FILM\nWHERE Duration > 120\nORDER BY Title ASC;",
  "8-8 b": "SELECT FILM.Title, STUDIO.StudioName\nFROM FILM INNER JOIN STUDIO\nON FILM.StudioID = STUDIO.StudioID\nWHERE STUDIO.Country = 'Serbia';",
  "8-8 c": "SELECT StudioID, COUNT(FilmID)\nFROM FILM\nGROUP BY StudioID;",
  "8-9 a": "INSERT INTO BOOKING\nVALUES ('B207','F12','Ana Petrovic',3,TRUE);",
  "8-9 b": "UPDATE BOOKING\nSET Seats = 4\nWHERE BookingID = 'B207';",
  "8-9 c": "DELETE FROM BOOKING\nWHERE Paid = FALSE;",
  "4-7 a": "MAR <- [PC]\nPC <- [PC] + 1\nMDR <- [[MAR]]\nCIR <- [MDR]",
  "3-18 a": "X = (T AND NOT F) OR (P AND NOT T)",
  "4-17 a": "OR B00000100"
};
/* ordinary student answers and the mark each should get */
const REAL = [
  ["2-9 a", "The device listens to the channel. If it is idle it sends the data. If there is a collision it stops transmitting and waits a random amount of time before trying again.", 5],
  ["1-1 a", "kibibyte is 1024 bytes, kilobyte is 1000 bytes", 1], ["1-1 b", "3 x 1024 x 1024 = 3,145,728", 2], ["1-1 b", "3 x 1024 x 1024 = 3072", 1], ["1-1 b", "3000000", 0],
  ["1-10 a", "1024 x 768 x 24 / 8 = 2359296 bytes, = 2.25 MiB", 3], ["4-12 d", "7", 1], ["4-12 d", "12", 0], ["3-16 a", "0,1,1,0,1,1,1,0", 4],
  ["6-1 a", "Security is protecting data from hackers. Privacy is about who can see personal data. Integrity means data is accurate.", 3], ["4-2 b", "it is a register", 0]
];
let bad = 0; const fail = m => { bad++; console.log("FAIL", m); };
const Q = Object.values(BANK).flat();
for (const x of Q) {
  if (!CH[x.ch - 1].subs[x.sub]) fail(x.id + " unknown subtopic");
  x.parts.forEach((p, i) => {
    const id = x.id + " " + "abcdef"[i], ex = p[2].some(s => s.startsWith("== "));
    if (!ex && p[2].length < p[1]) fail(id + " has fewer points than marks");
    if (Grade.quick(p, "").got) fail(id + " gives marks for nothing");
    if (Grade.quick(p, "I do not remember this topic").got) fail(id + " gives marks for a non-answer: " + Grade.quick(p, "I do not remember this topic").hit);
    const full = Grade.quick(p, CODE[id] || p[2].map(Grade.text).join(". "));
    if (full.got < p[1]) fail(id + " model answer gets " + full.got + "/" + p[1]);
    if (!CODE[id]) p[2].forEach((s, j) => { if (!s.startsWith("== ") && !Grade.quick(p, Grade.text(s)).hit[j]) fail(id + " point " + j + " does not match its own text: " + Grade.text(s)); });
  });
}
for (const [id, a, want] of REAL) { const [q, l] = id.split(" "), g = Grade.quick(Q.find(x => x.id === q).parts["abcdef".indexOf(l)], a); if (g.got !== want) fail(`${id} "${a}" gets ${g.got}, expected ${want} (${g.hit})`); }
/* logic, arithmetic and parity answers recomputed from scratch */
const tt = f => [0,1,2,3,4,5,6,7].map(n => +!!f(n >> 2 & 1, n >> 1 & 1, n & 1)).join("");
const eq = (n, a, b) => { if (String(a) !== String(b)) fail(n + ": " + a + " != " + b); };
eq("3-16", tt((a, b, c) => (a && !b) || (b ^ c)), "01101110"); eq("3-17", tt((a, b, c) => +!(a || b) ^ c), "10010101");
const b8 = n => (n & 255).toString(2).padStart(8, "0");
eq("187", b8(187), "10111011"); eq("BB", (187).toString(16), "bb"); eq("3FA", 0x3FA, 1018); eq("-77", b8(-77), "10110011"); eq("~77", b8(~77), "10110010"); eq("add", b8(0b01101101 + 0b01011010), "11000111"); eq("sub", b8(82 - 29), "00110101");
eq("img", 1024 * 768 * 3 / 1048576, 2.25); eq("snd", 44100 * 2 * 60 / 1e6, 5.292); eq("mib", 3 * 1048576, 3145728);
const v = 0b10110011; eq("lsl", b8(v << 2), "11001100"); eq("lsr", b8(v >> 3), "00010110"); eq("asr", b8((v - 256) >> 2), "11101100"); eq("rol", b8(v << 1 | v >> 7), "01100111");
const m = 0b01001010; eq("and", b8(m & 15), "00001010"); eq("or", b8(m | 129), "11001011"); eq("xor", b8(m ^ 255), "10110101");
const mem = { 60: 63, 61: 12, 62: 60, 63: 45, 64: 7 }; eq("ldi", mem[mem[60]], 45); eq("ldx", mem[61 + 3], 7);
const rows = BANK[6].find(x => /parity block/.test(x.stem)).stem.split("\n").slice(2).map(r => r.split("|").slice(2, 10).map(Number)); eq("parity rows", rows.map(r => r.reduce((a, b) => a + b) % 2).join(""), "00100"); eq("parity cols", rows[0].map((_, i) => rows.reduce((a, r) => a + r[i], 0) % 2).join(""), "00001000");
for (const id in Drill.T) for (let i = 0; i < 400; i++) { const d = Drill.make(id); if (!Drill.ok(d, d.ans)) fail("drill " + id); if (d.bits && !/^[01]{8}$/.test(d.ans)) fail("drill bits " + id + " " + d.ans); }
console.log(Q.length + " questions, " + Q.reduce((s, x) => s + x.parts.length, 0) + " parts, " + Q.reduce((s, x) => s + x.max, 0) + " marks, " + bad + " problems");
process.exit(bad ? 1 : 0);
