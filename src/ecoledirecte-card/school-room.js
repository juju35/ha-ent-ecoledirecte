// ── The illustrated header's picture ──
// The school library: two bookcases with their ladder, a window, and the work table with its green lamp and an open book.
export const schoolRoomSvg = (night) => {
  const k = (day, dark) => (night ? dark : day);
  const colors = [["#e2574c", "#f2b03d", "#8f6bd0"], ["#4f86c6", "#6bb04f", "#2fae9a"]];
  // A bookcase of four shelves, `n` books on each; `s` shifts the colours and the heights.
  const bookcase = (x, w, n, s) =>
    `<rect x="${x}" y="2" width="${w}" height="78" rx="1" fill="${k("#9a6336", "#4f3524")}"/>${[0, 1, 2, 3]
      .map((r) => {
        const y = 6 + r * 18.5;
        const book = (_, i) => {
          const h = [14, 11, 12, 13][(i - r + 4 + s * 2) % 4];
          return `<rect x="${(x + 4 + i * 4.4).toFixed(1)}" y="${y + 16 - h}" width="4" height="${h}" rx=".4" fill="${colors[r % 2][(i + (r >> 1) + s) % 3]}"/>`;
        };
        return `<rect x="${x + 3}" y="${y}" width="${w - 6}" height="16" fill="${k("#6b4022", "#2e1f15")}"/>${Array.from({ length: n }, book).join("")}`;
      })
      .join("")}`;
  return `${bookcase(222, 86, 17, 0)}${bookcase(352, 78, 15, 1)}
    <rect x="315.5" y="5.5" width="29" height="39" rx="1.5" fill="${k("#fff", "#8b95a6")}"/>
    <rect x="318" y="8" width="24" height="34" fill="${k("#b7dff8", "#1f3255")}"/>
    <svg x="318" y="8" width="24" height="34" viewBox="318 8 24 34">${night ? `<circle cx="334.8" cy="17.52" r="9.6" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="334.8" cy="17.52" r="3.2" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="332.8" cy="16.02" r="0.77"/><circle cx="337" cy="18.92" r="0.96"/><circle cx="334.2" cy="20.92" r="0.48"/></g>` : `<circle cx="335.28" cy="18.2" r="10.8" fill="${k("#ffdf70", "#dfe8ff")}" opacity="${k("0.26", "0.14")}"/><circle cx="335.28" cy="18.2" r="3.6" fill="#ffb400"/>`}<g transform="translate(325.2 22.28) scale(0.32)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M318 35.88q7.2 -6.12 14.4 -1.7t12 0V42H318Z" fill="${k("#8ccb6d", "#1f4a3a")}"/></svg>
    <path d="M330 8V42M318 25H342" stroke="${k("#fff", "#8b95a6")}" stroke-width="1.7"/>
    <rect x="313.5" y="44" width="33" height="2.4" rx="1" fill="${k("#e6e9ee", "#717b8c")}"/>
    <path d="M286 80L298 4M296 80L308 4" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M288 70h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M289.9 58h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M291.8 46h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M293.7 34h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M295.6 22h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M297.5 10h9.5" stroke="${k("#d9a86a", "#8b6a45")}" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="314" y="60" width="86" height="4" fill="${k("#c98850", "#7a5236")}" rx="1"/>
    <path d="M320 64V80M394 64V80" stroke="${k("#a86a38", "#5b3b26")}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M332 60V46" stroke="#c9a227" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="325" y="58" width="14" height="2.2" fill="#c9a227" rx="1"/>
    <path d="M320 48q0 -8 12 -8t12 8Z" fill="#2f8f5a"/>
    <ellipse cx="332" cy="52" rx="26" ry="18" fill="#ffe08a" opacity="${k("0.14", "0.21")}"/>
    <path d="M348 58q8 -4 14 0q6 -4 14 0v2h-28Z" fill="#fff" stroke="#c3ccd6" stroke-width=".6"/>
    <path d="M362 58v2" stroke="#c3ccd6" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="384" y="54" width="12" height="6" fill="#e2574c" rx="0.5"/>
    <rect x="386" y="51" width="9" height="3" fill="#4f86c6" rx="0.5"/>
    <path d="M334 80v-9h16v9M334 71v-3" fill="#59636f"/>`;
};
