// ── The top bar's scenes ──
// One per tab, at the high school: the library, the day as books on a shelf, the reading table in the evening, the
// trophy case and the entrance gate. `k` is the drawing kit (hdKit), `d` what the tab says (hdFacts); each gives its
// wall (day and night), what is behind it, its picture and the part kept on a phone.

const hdToday = (k, d) => {
  const { night, p, BOOKS, num, R, C, F, L, G, TL, T, I, shade, box, card, books, flat, kid, table, backdrop } = k;
  const s = [];
  // The shelves and their ladder
  s.push(shade(104, 80, 106), box(0, 2, 208, 78, p.wood2, 3));
  for (let i = 0; i < 4; i++) {
    const x = 5 + i * 51;
    s.push(R(x, 7, 46, 70, night ? "#241a11" : "#7a5230", 1), books(x + 2, 28, 42, 19, i), R(x, 28, 46, 2.4, p.wood3), books(x + 2, 52, i === 2 ? 22 : 42, 20, i + 3), R(x, 52, 46, 2.4, p.wood3));
    if (i === 2) s.push(C(x + 34, 44, 7, "#4aa3df"), F(`M${x + 30} 41q4 -3 7 0q0 4 -4 4Z`, "#6bbf59"), L(`M${x + 28} 39a9 9 0 0 0 11 13M${x + 34} 51v1`, "#a87447", 1.4));
    s.push(i === 1 ? flat(x + 4, 76, 38, 6, BOOKS[2]) + flat(x + 7, 70, 32, 6, BOOKS[5]) + flat(x + 5, 64, 34, 5, BOOKS[0]) : books(x + 2, 76, 42, 20, i + 6));
  }
  s.push(L("M176 80L192 4M190 80L206 4", p.wood3, 2.6), L([14, 28, 42, 56, 70].map((y) => `M${num(179 + (76 - y) * 0.21)} ${y}h14`).join(""), p.wood3, 2.2));
  // The reading table
  const open = (x) => F(`M${x} 57q6 -5 12 0q6 -5 12 0v-6q-6 -5 -12 0q-6 -5 -12 0Z`, "#fff", 'stroke="#aebccd" stroke-width=".7"');
  s.push(kid(250, 82, 1.42, { top: "#3f8fe0" }), kid(318, 82, 1.42, { top: "#4aa564", hair: "#d9a441", long: true }), table(218, 58, 134, 5), G(284, 58, 1, R(-9, -3, 18, 3, "#c9a24a", 1.5) + L("M0 -3v-17", "#c9a24a", 2.4) + F("M-17 -20q2 -10 17 -10t17 10Z", night ? "#2fae7a" : "#1f8a5e") + F("M-13 -20h26l6 20h-38Z", "#ffe9a0", `opacity="${night ? 0.3 : 0.22}"`)), open(238), open(306));
  // The sign: the lesson going on or the next one
  if (!d.closed) {
    const l = d.lesson;
    const color = l?.canceled ? "#e03131" : l ? "#0f7fb5" : "#6b7a8c";
    s.push(card(366, 6, 186, 66, 7), R(366, 6, 58, 66, color, 7), R(414, 6, 10, 66, color));
    if (l) {
      s.push(T(395, l.room ? 36 : 44, 16.5, "#fff", l.time, 50), T(395, 53, 9.6, "#fff", l.room, 48), C(440, 25, 6, l.color), TL(451, 25.5, 12, p.ink, l.subject, 66, "", l.canceled ? 'text-decoration="line-through"' : ""), TL(451, 37, 8.6, p.mut, l.teacher, 66));
      const [soft, ink] = l.canceled ? (night ? ["#5a2329", "#ffb0b0"] : ["#fbdcdc", "#b3261e"]) : night ? ["#24405e", "#b5dcf6"] : ["#dcecf8", "#14587f"];
      s.push(R(432, 47, 84, 16, soft, 8), T(474, 58.3, 8.8, ink, l.note, 74));
    } else s.push(I("sleep", 395, 39, 26, "#fff"), TL(432, 43, 10.5, p.mut, d.tr("no_more_lessons"), 84));
    s.push(C(534, 26, 10, d.todo.length ? "#f08c00" : "#2f9e44"), I(d.todo.length ? "pencil" : "checkBold", 534, 26, 12, "#fff"), T(534, 57, 13, p.ink, String(d.todo.length), 20));
  }
  return { wall: ["#f6efe3", "#e7d7bd", "#30281e", "#1f1a13"], back: backdrop({ floor: "dark" }), scene: s.join(""), focus: d.closed ? [492, 84] : [428, 124] };
};

const hdTimetable = (k, d) => {
  const { night, p, num, R, C, F, G, T, I, shade, box, mark, book, kid, clock, plant, backdrop } = k;
  const s = [];
  s.push(shade(200, 80, 200), box(0, 68, 408, 6, p.wood), R(10, 74, 7, 6, p.wood2), R(390, 74, 7, 6, p.wood2));
  s.push(G(26, 68, 1, F("M-16 0V-52Q-16 -58 -10 -58H14V0Z", p.wood2) + C(0, -30, 11, p.metal) + C(0, -30, 6, p.wood2) + F("M-16 -9H14V0H-16Z", "#000", 'opacity=".2"')));
  // One book per lesson, a bookmark in the one going on
  const shown = d.lessons;
  const step = 344 / Math.max(6, shown.length);
  const w = step - 3;
  shown.forEach((l, i) => {
    const x = 44 + i * step;
    const h = [48, 58, 50, 55, 47, 53][i % 6];
    const y = 68 - h;
    const c = x + w / 2 - (l.running ? 5 : 2);
    const ink = l.canceled && !night ? "#5b6470" : "#fff";
    s.push(R(x + 2, y + 2, w, h, "#0b1d33", 2, 'opacity=".18"'));
    if (l.canceled) s.push(R(x, y, w, h, night ? "#46566c" : "#c4ced9", 2, 'stroke="#e03131" stroke-width="1.6" stroke-dasharray="4 3"'));
    else s.push(R(x, y, w, h, l.color, 2), R(x + w * 0.84, y, w * 0.16, h, "#000", 2, 'opacity=".14"'), R(x, y + 5, w, 1.4, "#fff", 0, 'opacity=".6"'), R(x, 60, w, 1.4, "#fff", 0, 'opacity=".6"'));
    s.push(T(c, y + 19, 13, ink, l.time, w - 14), T(x + w / 2 - 2, y + 31, 9.4, ink, l.subject, w - 11, l.canceled ? 'text-decoration="line-through"' : ""), T(x + w / 2 - 2, y + 41, 7.6, ink, l.room, w - 12));
    if (l.running) s.push(F(`M${num(x + w - 12)} ${y - 7}h9v19l-4.5 -4l-4.5 4Z`, "#e5383b"), C(x + w - 7.5, y - 2, 2, "#fff", 'class="hd-blink"'));
    if (l.canceled || l.changed) s.push(mark(x + w - 4, y + 2, l.canceled ? "crit" : "warn"));
  });
  if (!shown.length) s.push(I("sleep", 215, 48, 30, p.mut));
  s.push(G(398, 68, 1, F("M-10 0L-10 -44Q-10 -50 -4 -50H8V0Z", p.wood2)));
  s.push(clock(448, 37, 27, d.clock, "#0f7fb5"), kid(502, 80, 1.6, { top: "#0f9bb5", leg: "#2b3a55", hair: "#2b2320", skin: "#c98f63", bag: "#e2574c" }), `<g transform="rotate(-10 516 54)">${book(511, 62, 12, 17, "#8f6bd0")}</g>`, plant(540, 80, 0.95));
  return { wall: ["#e4f1fa", "#c4def0", "#1a2f40", "#101f2c"], back: backdrop({ pattern: "stripe", floor: "dark" }), scene: s.join(""), focus: [418, 104] };
};

const hdHomework = (k, d) => {
  const { night, p, BOOKS, R, C, F, L, G, A, TL, T, I, glow, box, card, mark, flat, table, pencil, pane, backdrop } = k;
  const s = [];
  s.push(pane(12, 7, 66, 46, night ? "#1f5a45" : "#2f8a68"), table(0, 64, 372, 6));
  // The banker's lamp, the books and the glasses
  s.push(glow(130, 48, 70, 34, "#ffe08a", 0.7), G(130, 64, 1, R(-14, -4, 28, 4, "#c9a24a", 2) + L("M0 -4v-28", "#c9a24a", 3.4) + F("M-30 -32q3 -18 30 -18t30 18Z", night ? "#2fae7a" : "#1f8a5e") + F("M-24 -35q4 -10 18 -11", "#fff", 'opacity=".35"') + R(-30, -33, 60, 2.6, "#0f5a3c", 1) + L("M16 -30v10", "#c9a24a", 1.4) + C(16, -19, 1.8, "#c9a24a")));
  s.push(flat(28, 64, 58, 9, BOOKS[0]), flat(33, 55, 50, 8, BOOKS[1]), G(56, 47, 1, C(-7, -4, 6, "none", `stroke="${night ? "#a9b7ca" : "#33445c"}" stroke-width="1.8"`) + C(8, -4, 6, "none", `stroke="${night ? "#a9b7ca" : "#33445c"}" stroke-width="1.8"`) + L("M-1 -5h3", night ? "#a9b7ca" : "#33445c", 1.8)));
  // The laptop on the first homework left
  const first = d.todo[0];
  s.push(R(182, 12, 92, 48, "#1b2738", 4), R(186, 16, 84, 40, "#fff", 1), R(186, 16, 84, 10, first?.color || "#2f9e44"), first ? TL(190, 23.8, 7.4, "#fff", first.subject, 74) + L("M192 33h44M192 39h70M192 45h70M192 51h38", "#c0ccdc", 2.2) + R(233, 48, 1.8, 6, "#22303f", 0, 'class="hd-blink"') : I("checkDecagram", 228, 41, 22, "#2f9e44"), F("M172 64l10 -5h92l10 5Z", p.metal2));
  s.push(G(304, 64, 1, box(-10, -19, 18, 19, "#e2574c", 3) + L("M8 -15q8 1 0 9", "#e2574c", 2.8) + A("float", L("M-5 -23q-2 -4 0 -7M2 -23q2 -4 0 -7", night ? "#cfd8e6" : "#fff", 2))), G(340, 64, 1, F("M-9 0L-11 -20H9L7 0Z", "#3f7fd0")), pencil(334, 46, 20, "#f2b03d", -10, 4.4), pencil(340, 46, 24, "#e2574c", 2, 4.4), pencil(346, 46, 19, "#4aa564", 12, 4.4));
  // The two trays: to do and done
  const tray = (x, label, color, rows) => {
    s.push(card(x, 4, 84, 68, 6), R(x, 4, 84, 14, color, 6), R(x, 11, 84, 7, color), T(x + 42, 14.6, 9, "#fff", label, 74));
    rows.slice(0, 3).forEach((h, i) => {
      const y = 21 + i * 16.5;
      s.push(R(x + 5, y, 74, 14.5, night ? "#384863" : "#f1f5f9", 3), R(x + 5, y, 3.4, 14.5, h.color, 1), TL(x + 12, y + 10.3, 8.8, p.ink, h.subject, 44), TL(x + 77, y + 10.3, 7.4, p.mut, h.weekday, 18, "end"));
    });
  };
  tray(382, d.tr("not_done"), "#b36200", d.todo);
  tray(474, d.tr("done"), "#23803a", d.done);
  if (d.todo.length > 3) s.push(mark(460, 8, "warn", `+${d.todo.length - 3}`));
  if (!d.todo.length) s.push(I("partyPopper", 424, 46, 30, "#ffb01f"));
  if (!d.done.length) s.push(R(484, 28, 64, 34, "none", 4, `stroke="${p.line}" stroke-width="1.4" stroke-dasharray="4 3"`));
  return { wall: ["#dbe7e0", "#b7cfc2", "#1c2f29", "#111f1a"], back: backdrop({ floor: "dark" }), scene: s.join(""), focus: [378, 92] };
};

const hdGrades = (k, d) => {
  const { night, p, num, R, F, L, G, A, TL, T, I, glow, shade, box, kid, backdrop } = k;
  const s = [];
  const cup = (x, y, size, color, dark) => G(x, y, num(size), R(-9, -4, 18, 4, "#4a3527", 1) + R(-6, -7, 12, 3.4, "#6b4d35", 1) + R(-1.7, -13, 3.4, 7, dark) + F("M-10 -33H10Q11 -13 0 -12Q-11 -13 -10 -33Z", color) + L("M-10 -30q-7 0 -5 7q2 5 7 5M10 -30q7 0 5 7q-2 5 -7 5", color, 2.2) + F("M4 -33h6q1 18 -9 21q5 -6 3 -21Z", "#000", 'opacity=".14"') + L("M-6 -30q0 9 3 13", "#fff", 2, 'opacity=".6"'));
  // The trophy case: one cup per subject, higher and brighter with the average
  s.push(shade(170, 80, 172), box(0, 2, 342, 78, p.wood2, 3), R(5, 7, 332, 60, night ? "#2a1d2f" : "#5b3f66", 1), glow(170, 12, 170, 40, "#fff0c0", 0.4), R(5, 64, 332, 4, p.wood3));
  const rows = d.averages.slice(0, 6);
  const step = 332 / Math.max(6, rows.length);
  rows.forEach(({ name, value, text }, i) => {
    const x = 5 + step * (i + 0.5) + (332 - step * rows.length) / 2;
    const v = Math.max(0, Math.min(20, value));
    const size = 0.78 + v * 0.017;
    const [color, dark] = v >= 14 ? ["#ffc531", "#b98510"] : v >= 10 ? ["#cfd8e2", "#8b98a8"] : ["#d99663", "#96592c"];
    const y = 64 - Math.max(2, (v - 6) * 1.1);
    s.push(R(x - 23, y, 46, 64 - y, night ? "#8f7a98" : "#efe3f2", 1), cup(x, y, size, color, dark), T(x, 77, 8.4, "#fff", name, step - 6), T(x, y - 19.5 * size, 9.4, "#33240a", text, 17));
  });
  if (!rows.length) s.push(I("trophyOutline", 171, 40, 34, "#fff", 'opacity=".5"'));
  s.push(L("M20 66L62 8M34 66L76 8M232 66L274 8", "#fff", 3.4, 'opacity=".1"'));
  // The honour board: the overall average, the class's marked on its bar
  const o = d.overall;
  const color = { ok: "#1e7a45", active: "#1864ab", warn: "#a85a00", crit: "#c62828" }[o?.tone] || "#6b5a38";
  s.push(R(362, 7, 128, 68, "#0b1d33", 3, 'opacity=".2"'), R(360, 4, 128, 68, "#c9a24a", 3), R(365, 9, 118, 58, night ? "#efe9da" : "#fffdf4", 1), T(424, 21, 8.8, "#7a5a14", d.tr("overall_average"), 108), T(406, 50, 29, color, o?.text || "–", 60), TL(440, 50, 13, "#6b5a38", "/20"), R(374, 57, 100, 5, "#e3d9c0", 2.5));
  if (o) s.push(R(374, 57, Math.max(5, (o.value / 20) * 100), 5, color, 2.5));
  if (d.group) s.push(R(373 + (d.group.value / 20) * 100, 54, 2.4, 11, "#33240a", 1));
  const proud = o?.tone === "ok";
  s.push(kid(518, 80, 1.6, { top: "#c2417f", leg: "#2b3a55", hair: "#8a4a24", long: true, wave: proud }));
  if (proud) s.push(I("medal", 519, 52, 17, "#ffb01f"), A("pulse", I("starFourPoints", 546, 16, 12, "#ffb01f")), A("pulse", I("starFourPoints", 552, 34, 8, "#ffb01f")));
  return { wall: ["#f7eef8", "#e6d2ea", "#312437", "#1f1624"], back: backdrop({ floor: "dark" }), scene: s.join(""), focus: [358, 132] };
};

const hdLife = (k, d) => {
  const { night, p, TONE, uid, R, C, L, A, TL, T, I, shade, box, card, kid, tree, backdrop, stars } = k;
  const s = [];
  const lit = night ? "#ffd86b" : "#a9d6ef";
  const a = night ? "#4a5568" : "#dfe3e8";
  const b = night ? "#3a4456" : "#c6ccd4";
  const roof = night ? "#1f6f94" : "#0f7fb5";
  // The school
  s.push(stars(), tree(12, 80, 1.1), shade(134, 80, 108), box(30, 16, 128, 64, a, 1), box(158, 4, 74, 76, b, 1), R(27, 13, 134, 5, roof), R(155, 1, 80, 5, roof));
  for (let i = 0; i < 12; i++) s.push(R(37 + (i % 6) * 20, 24 + Math.floor(i / 6) * 19, 15, 13, lit, 1), R(37 + (i % 6) * 20, 24 + Math.floor(i / 6) * 19, 4, 13, "#fff", 0, 'opacity=".3"'));
  for (let j = 0; j < 3; j++) s.push(R(165, 11 + j * 14, 60, 9, lit, 1), L(`M180 ${11 + j * 14}v9M195 ${11 + j * 14}v9M210 ${11 + j * 14}v9`, b, 1.6));
  s.push(R(172, 54, 46, 26, p.glass, 1), L("M195 54v26", p.metal2, 1.8), R(37, 62, 116, 13, "#0f7fb5", 2), T(95, 71.6, 9, "#fff", d.school || d.tr("school_life"), 108));
  // The gate: open, or its bar down while something is to justify
  s.push(R(258, 8, 106, 7, p.metal2, 3), R(260, 10, 7, 70, p.metal2, 1), R(355, 10, 7, 70, p.metal2, 1), R(283, 1, 56, 18, "#22303f", 4), I(d.pending ? "closeThick" : "arrowDownBold", 311, 10, 14, d.pending ? "#ff7d7d" : "#5fe08e"), box(330, 46, 18, 34, p.metal, 3), R(333, 50, 12, 8, "#16243a", 1), A("glow", C(339, 63, 3.6, d.pending ? TONE.crit : TONE.ok)), C(330, 60, 3.4, p.metal2), d.pending ? L("M330 60H280", "#e2574c", 4.4) + L("M330 60H280", "#fff", 4.4, 'stroke-dasharray="7 7"') : L("M330 60L308 40M330 60L312 78", p.metal2, 3.6));
  s.push(kid(290, 80, 1.42, { top: "#3f8fe0", leg: "#2b3a55", bag: "#ef7f4d" }));
  // The student's badge
  const u = uid();
  s.push(L("M398 -2L420 10M446 -2L428 10", "#0f7fb5", 3.4), card(382, 9, 82, 64, 6), R(382, 9, 82, 12, "#0f7fb5", 6), R(382, 16, 82, 5, "#0f7fb5"), R(414, 11.5, 18, 3.6, "#fff", 1.8), R(388, 26, 27, 34, night ? "#46607c" : "#cfe6f4", 3), `<defs><clipPath id="${u}"><rect x="388" y="26" width="27" height="34"/></clipPath></defs><g clip-path="url(#${u})">${kid(401.5, 74, 1.02, { top: "#3f8fe0" })}</g>`, TL(419, 34, 9.6, p.ink, d.first, 42), TL(419, 45, 8, p.mut, d.group_name, 42), Array.from({ length: 13 }, (_, i) => R(419 + i * 3, 50, i % 3 ? 1 : 2, 10, p.ink)).join(""), T(423, 69.5, 7.4, d.pending ? (night ? "#ffb0b0" : "#b3261e") : night ? "#6fdc93" : "#1e7a45", d.state, 74));
  // The counters
  const rows = d.life.slice(0, 4);
  const two = rows.length > 2;
  rows.forEach(({ icon, label, count, tone }, i) => {
    const h = two ? 16 : 31;
    const y = two ? 4 + i * 17.6 : 7 + i * 35;
    const m = y + h / 2;
    const r = two ? 6.4 : 10;
    s.push(card(474, y, 82, h, two ? 5 : 6), C(476 + r + 2, m, r, TONE[tone]), I(icon, 476 + r + 2, m, r * 1.3, "#fff"), T(two ? 499 : 508, m + (two ? 3.8 : 6), two ? 10.5 : 16, p.ink, count, 14), TL(two ? 507 : 517, m + 3, 7.6, p.mut, label, two ? 46 : 36));
  });
  return { wall: ["#bcd9ee", "#eff7fb", "#14233f", "#33507a"], back: backdrop({ floor: "concrete", hills: night ? ["#214454", "#22503d"] : ["#c5dcc0", "#a3c997"] }), scene: s.join(""), focus: [256, 110] };
};

export const HD_SCENES = { today: hdToday, timetable: hdTimetable, homework: hdHomework, grades: hdGrades, school_life: hdLife };
