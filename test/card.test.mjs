// Rendering of the full and mini cards from the mock EcoleDirecte states (clock frozen on Tuesday 17 November 2026, 10:20).
import assert from "node:assert/strict";
import { test } from "node:test";
import { canceled, closed, config, devices, entities, homeworkDone, homeworkToDo, quiet, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const pc = load();

const makeHass = (overrides = {}, extra = {}) => ({ entities, devices, config, states: { ...states, ...overrides }, language: "en", callService() {}, ...extra });

const render = (Card, config = {}, hass = makeHass()) => {
  const card = new Card();
  card.setConfig(config);
  card.hass = hass;
  return card;
};
const html = (card) => card.shadowRoot.innerHTML;
// Values of the sandbox (another realm) compared as plain data.
const plain = (v) => JSON.parse(JSON.stringify(v));
// A click on an element of the card, as the shadow root receives it.
const click = (card, dataset) => {
  const el = { dataset };
  let stopped = 0;
  card.shadowRoot.listeners.click({ composedPath: () => [el], stopPropagation: () => stopped++ });
  return stopped;
};

test("every EcoleDirecte device with a profile is a student, its entities found by translation_key", () => {
  const hass = makeHass();
  const students = pc.resolve(hass);
  assert.deepEqual(plain(students.map((s) => s.id)), ["ed_alex", "ed_sam"], "the parent account's device is not a student");
  const e = students[0].entities;
  assert.equal(e.class, "sensor.ed_alex_moreau");
  assert.equal(e.grades, "sensor.ed_alex_moreau_notes");
  assert.equal(e.overall_average, "sensor.ed_alex_moreau_moyenne_generale");
  assert.equal(e.periods, "sensor.ed_alex_moreau_moyennes_par_periode");
  assert.equal(e.delays, "sensor.ed_alex_moreau_retards");
  assert.equal(e.messages, "sensor.ed_moreau_parent_messagerie", "the parent account's messages");
  assert.deepEqual(plain(students[0].lists.wallet), ["sensor.ed_moreau_parent_cantine"], "the account's wallet");
  assert.equal(students[0].lists.lessons.length, 3);
  assert.equal(pc.studentName(hass, students[1]), "Sam Moreau");
  const days = render(pc.EcoleDirecteCard, { device: "Alex Moreau" })._days(students[0]);
  assert.equal(days.lessons_today, "sensor.ed_alex_moreau_emploi_du_temps_aujourd_hui");
  assert.equal(days.lessons_next_day, "sensor.ed_alex_moreau_emploi_du_temps_jour_suivant");
  assert.equal(days.homework, "sensor.ed_alex_moreau_devoirs", "the whole list, not tomorrow's");
  assert.equal(pc.roleOf({ entity_id: "sensor.x", translation_key: "discipline" }), undefined, "the sensors the cards do not read are left out");
  assert.equal(pc.roleOf({ entity_id: "sensor.ed_x_notes", translation_key: null }), undefined);
});

test("a renamed daily timetable sensor is still found by its date", () => {
  const hass = makeHass();
  const ids = ["sensor.a", "sensor.b"];
  const h = { ...hass, states: { "sensor.a": { attributes: { Date: "2026-11-18" } }, "sensor.b": { attributes: { Date: "2026-11-17" } } } };
  assert.equal(pc.pickLessons(h, ids, "today", "2026-11-17"), "sensor.b");
  assert.equal(pc.pickLessons(h, ids, "next_day", "2026-11-17"), "sensor.a");
  assert.equal(pc.variantOf("sensor.ed_x_devoirs_semaine_en_cours"), "week");
  assert.equal(pc.variantOf("sensor.ed_x_devoirs"), "all");
});

test("EcoleDirecte local dates are read as written; homework HTML becomes text", () => {
  const l = plain(pc.normLesson({ lesson: "MATHS", start_at: "2026-11-17 13:30", end_at: "2026-11-17 14:30", start_time: "13:30", end_time: "14:30", salle: "B1", prof: "M. A", is_annule: false, is_modifie: true }));
  assert.equal(l.start_at, "2026-11-17T13:30", "a date Safari parses");
  assert.equal(l.day, "2026-11-17");
  assert.equal(l.start_time, "13:30");
  assert.equal(l.teacher_name, "M. A");
  assert.equal(l.changed, true);
  assert.equal(pc.isoOf("2026-11-17T08:00:00"), "2026-11-17T08:00:00");
  assert.equal(pc.wallMs("2026-11-17T08:00:00", "Europe/Paris"), Date.parse("2026-11-17T07:00:00Z"), "Home Assistant's time zone, whatever the browser's");
  assert.equal(pc.wallMs("2026-07-01T08:00", "Europe/Paris"), Date.parse("2026-07-01T06:00:00Z"), "summer time");
  assert.deepEqual(plain(pc.zoned("2026-11-17T07:00:00Z", "Europe/Paris")), { day: "2026-11-17", time: "08:00" });
  assert.equal(pc.zoneOf({ config: { time_zone: "Europe/Paris" }, locale: { time_zone: "local" } }), undefined, "the profile asks for the browser's time");
  assert.equal(pc.htmlText("<p>Read <b>p. 12</b>&nbsp;&amp; 13</p><ul><li>Ex 1</li><li>Ex 2</li></ul>"), "Read p. 12 & 13\n• Ex 1\n• Ex 2");
  assert.equal(pc.htmlText(null), "");
  assert.equal(pc.htmlText("<p>R&eacute;viser l&rsquo;&#233;quation &#x2013; &laquo;&nbsp;vite&nbsp;&raquo; &unknown;</p>"), "Réviser l’équation – « vite » &unknown;");
  assert.equal(pc.htmlText("<style>p{color:red}</style><p>Texte</p><script>x()</script>"), "Texte");
});

test("a list kept in the integration's Store is fetched once over the websocket", async () => {
  const id = "sensor.ed_alex_moreau_devoirs";
  const calls = [];
  const full = states[id].attributes.Devoirs;
  const hass = makeHass(
    { [id]: { ...states[id], attributes: { Devoirs: [{ stored_in_store: true, store_key: "ed_alex_moreau_homeworks" }] } } },
    { callWS: async (msg) => (calls.push(msg), { data: full }) },
  );
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "homework" }, hass);
  assert.match(html(card), /Loading…/, "said until it arrives");
  await new Promise((r) => setTimeout(r, 5));
  card.connectedCallback();
  card.disconnectedCallback();
  assert.match(html(card), /3 to do/);
  assert.deepEqual(plain(calls), [{ type: "ecole_directe/get_stored_data", key: "ed_alex_moreau_homeworks" }]);
});

test("the lunch break goes on a real gap around noon, not between back-to-back lessons", () => {
  const at = (start, end) => pc.normLesson({ lesson: "X", start: `2026-11-17T${start}:00`, end: `2026-11-17T${end}:00`, start_time: start, end_time: end });
  assert.equal(pc.isLunchBreak(at("11:00", "12:00"), at("12:00", "13:00")), false, "back to back");
  assert.equal(pc.isLunchBreak(at("12:00", "13:00"), at("14:00", "15:00")), true, "the gap after a 12:00 lesson");
  assert.equal(pc.isLunchBreak(at("11:15", "12:15"), at("13:30", "14:30")), true);
  assert.equal(pc.isLunchBreak(at("09:00", "10:00"), at("10:15", "11:15")), false, "a short morning break");
  assert.equal(pc.isLunchBreak(at("15:00", "16:00"), at("17:00", "18:00")), false, "a gap in the late afternoon");
  assert.equal(pc.isLunchBreak(undefined, at("08:00", "09:00")), false);
});

test("device and devices pick the students, by name or device id", () => {
  const hass = makeHass();
  assert.deepEqual(plain(pc.findStudents(hass, { device: "Sam Moreau" }).students.map((s) => s.id)), ["ed_sam"]);
  assert.deepEqual(plain(pc.findStudents(hass, { devices: ["ed_sam", "ED - Alex Moreau"] }).students.map((s) => s.id)), ["ed_sam", "ed_alex"]);
  assert.equal(pc.findStudents(hass, { device: "Nobody" }).error, "unknown_device");
  assert.equal(pc.findStudents({ entities: {}, devices: {}, states: {} }, {}).error, "no_student");
});

test("the card without a EcoleDirecte student says so", () => {
  const card = render(pc.EcoleDirecteCard, {}, { entities: {}, devices: {}, states: {}, language: "en" });
  assert.match(html(card), /No EcoleDirecte student found/);
  const unknown = render(pc.EcoleDirecteCard, { device: "Nobody" });
  assert.match(html(unknown), /Student not found: Nobody/);
});

test("several students get one tab each, the header naming the one shown", () => {
  const card = render(pc.EcoleDirecteCard);
  assert.match(html(card), /data-action="student" data-id="ed_alex" aria-selected="true">Alex Moreau/);
  assert.match(html(card), /<div class="name">Alex Moreau<\/div>/);
  assert.match(html(card), /4EME B · Collège des Tilleuls/);
  click(card, { action: "student", id: "ed_sam" });
  assert.match(html(card), /<div class="name">Sam Moreau<\/div>/);
  assert.match(html(card), /6EME A · Collège des Tilleuls/);
  const single = render(pc.EcoleDirecteCard, { device: "Alex Moreau", title: "Alex" });
  assert.doesNotMatch(html(single), /tabs students/);
  assert.match(html(single), /<div class="name">Alex<\/div>/);
});

test("today's timetable: the lesson going on, the canceled and the changed ones stand out", () => {
  const out = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau" }));
  assert.match(out, /aria-pressed="true">Today/);
  assert.match(out, /<div class="lesson now"[^>]*aria-label="10:15, HISTOIRE-GEOGRAPHIE"/);
  assert.match(out, /aria-valuenow="8"/, "10:20 in a 10:15-11:15 lesson");
  assert.match(out, /<div class="lesson canceled"[^>]*aria-label="11:15, ANGLAIS LV1, Canceled"/);
  assert.match(out, /<div class="lesson changed"[^>]*aria-label="13:30, PHYSIQUE-CHIMIE, Changed"/);
  assert.match(out, /<div class="lesson past"[^>]*aria-label="08:00, MATHEMATIQUES"/);
  assert.match(out, /Mme FAURE/);
  assert.match(out, /Lunch break/);
  assert.match(out, /08:00 – 16:30/);
  assert.match(out, /13:30 PHYSIQUE-CHIMIE — Changed/);
  // The header icon turns red: a lesson of the day is canceled.
  assert.match(out, /<div class="type-icon crit">/);
});

test("the next school day, and show_canceled: false", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", show_canceled: false, show_teacher: false });
  assert.doesNotMatch(html(card), /aria-label="11:15, ANGLAIS LV1/);
  assert.doesNotMatch(html(card), /M\. GARNIER/);
  click(card, { action: "day", day: "next" });
  assert.match(html(card), /aria-pressed="true">Tomorrow/);
  assert.match(html(card), /SCIENCES VIE &amp; TERRE/);
});

test("once the day is over, the timetable opens on the next school day", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau" }, makeHass(homeworkToDo));
  assert.match(html(card), /aria-pressed="true">Tomorrow/);
});

test("homework: grouped by day, done or to do, with the details in a popup at the top of the card", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "homework" });
  const out = html(card);
  assert.match(out, /3 to do/);
  assert.match(out, /2 done/);
  assert.match(out, /Tomorrow/);
  assert.match(out, /Thursday, 19 November|Thursday 19 November|Thursday, November 19/);
  assert.match(out, /<div class="hw done"[^>]*aria-label="TECHNOLOGIE, Done"/);
  assert.match(out, /<div class="hw"[^>]*aria-label="MATHEMATIQUES, To do"/);
  assert.match(out, /MATHEMATIQUES<\/span><span class="chip warn"[^>]*>.*?Test/, "a test");
  assert.match(out, /Réviser le chapitre 4 pour le contrôle\./, "the first line");
  click(card, { action: "homework", entity: "sensor.ed_alex_moreau_devoirs", index: "0" });
  assert.match(html(card), /<ha-card class="dialog-open">/);
  assert.match(html(card), /role="dialog"[^>]*aria-label="MATHEMATIQUES"/);
  assert.match(html(card), /Réviser le chapitre 4 pour le contrôle\.\n• Exercices 12 à 15 page 86/);
  assert.match(html(card), /data-action="tick" data-student="4321" data-id="\d+" data-done="true"[\s\S]*Mark as done/);
  click(card, { action: "popup_close" });
  assert.doesNotMatch(html(card), /<ha-card class="dialog-open">/);
  const hidden = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "homework", show_done_homework: false }));
  assert.doesNotMatch(hidden, /TECHNOLOGIE/);
});

test("a homework is ticked off through the integration, shown at once", async () => {
  const calls = [];
  const hass = makeHass({}, { callService: async (...args) => calls.push(args) });
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "homework" }, hass);
  click(card, { action: "homework", entity: "sensor.ed_alex_moreau_devoirs", index: "0" });
  const id = html(card).match(/data-action="tick" data-student="4321" data-id="(\d+)"/)[1];
  await card._tick("4321", id, true);
  assert.deepEqual(plain(calls), [["ecole_directe", "devoir_effectue", { eleve_id: 4321, devoir_id: Number(id), effectue: true }]], "ids sent as numbers, as EcoleDirecte gives them");
  assert.match(html(card), /Mark as to do/);
  assert.match(html(card), /2 to do/);
  pc.TICKS.clear();
});

test("a homework document is opened through a path signed by Home Assistant", async () => {
  const calls = [];
  const opened = [];
  const hass = makeHass({}, { callWS: async (msg) => (calls.push(msg), { path: `${msg.path}?authSig=x` }) });
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "homework" }, hass);
  click(card, { action: "homework", entity: "sensor.ed_alex_moreau_devoirs", index: "2" });
  assert.match(html(card), /data-action="file" data-path="\/api\/ecole_directe\/document\/9001"[\s\S]*chant-hiver\.pdf/);
  const tab = { opener: "page", location: { href: "" }, close() {} };
  pc.window.open = (url, target, features) => {
    opened.push([url, target, features ?? null]);
    return tab;
  };
  await card._openFile("/api/ecole_directe/document/9001");
  assert.deepEqual(plain(calls), [{ type: "auth/sign_path", path: "/api/ecole_directe/document/9001", expires: 60 }]);
  assert.deepEqual(plain(opened), [["", "_blank", null]], "one tab, opened at once, without noopener (which makes window.open return null)");
  assert.equal(tab.opener, null, "the opener link is cut by hand");
  assert.equal(tab.location.href, "/api/ecole_directe/document/9001?authSig=x");
  await card._openFile("https://evil.example/x");
  assert.equal(calls.length, 1, "only the integration's own files");
});

test("grades: overall average, latest grades out of their scale, averages with the class marker, terms, skill evaluations", () => {
  const out = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], max_grades: 3 }));
  assert.match(out, /13\.21<small>\/20/);
  assert.match(out, /<span>1er Trimestre · Class 11\.84<\/span>/);
  assert.match(out, /grade ok">16\.5<small>\/20/);
  assert.match(out, /Nov 16 · Contrôle fractions/);
  assert.match(out, /Nov 9 · Coef\. 2 · Le Moyen Âge/);
  assert.doesNotMatch(out, /Oral/, "max_grades: 3");
  assert.match(out, /Class 12\.4/);
  assert.match(out, /class="avg clickable warn"[\s\S]*?PHYSIQUE-CHIMIE/);
  assert.match(out, /class="class" style="left:61%"/, "class average 12.1/20");
  assert.match(out, /2ème Trimestre/);
  assert.match(out, /chip ok"[^>]*title="Observer — Exceeded">D/);
  assert.match(out, /chip warn"[^>]*title="Raisonner — Partly reached">PA/);
  assert.match(out, /chip crit"[^>]*title="Réaliser — Not reached">NA/);
  const hidden = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], show_coefficient: false, show_class_average: false, show_periods: false }));
  assert.doesNotMatch(hidden, /Coef\./);
  assert.doesNotMatch(hidden, /Class 12\.4|class="class"/);
  assert.doesNotMatch(hidden, /2ème Trimestre/);
  const fr = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades", collapsed: [], language: "fr" }));
  assert.match(fr, /13,21<small>\/20/);
  const sam = html(render(pc.EcoleDirecteCard, { device: "Sam Moreau", default_tab: "grades" }));
  assert.match(sam, /15<small>\/20/);
  // A grade the school does not count: greyed, said so.
  const id = "sensor.ed_alex_moreau_notes";
  const notes = states[id].attributes.notes.map((g, i) => (i === 0 ? { ...g, non_significatif: true } : g));
  const ns = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades" }, makeHass({ [id]: { ...states[id], attributes: { notes } } })));
  assert.match(ns, /class="row clickable ignored"[\s\S]*?<small>Not counted<\/small><span class="grade idle">16\.5/);
});

test("school life: counters, messages and wallets, folding sections folded back by a click elsewhere", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "school_life", collapsed: ["encouragements"] });
  let out = html(card);
  assert.match(out, /Late arrivals/);
  assert.match(out, /Maladie · Certificat médical fourni<\/div><\/div><div class="end"><span class="chip ok"[^>]*>.*?Justified/);
  assert.match(out, /13 novembre 2026 de 13:30 à 14:30[\s\S]*?chip warn"[^>]*>.*?Not justified/);
  assert.match(out, /1 not justified/);
  assert.match(out, /Unread messages<\/span><\/div><div class="v">2</);
  assert.match(out, /Cantine<\/span><\/div><div class="v">€23\.40</);
  assert.match(out, /data-section="encouragements" aria-expanded="false"/);
  assert.doesNotMatch(out, /Très bonne participation/);
  click(card, { action: "toggle_section", section: "encouragements" });
  out = html(card);
  assert.match(out, /data-section="encouragements" aria-expanded="true"/);
  assert.match(out, /Félicitations/);
  const sam = html(render(pc.EcoleDirecteCard, { device: "Sam Moreau", default_tab: "school_life" }));
  assert.doesNotMatch(sam, /Encouragements|Punishments/, "sensors the student does not have");
});

test("folding: a tap elsewhere (pointer), not a drag that ends outside; leaving the page folds back too", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades" });
  card.connectedCallback();
  const open = () => /data-section="periods" aria-expanded="true"/.test(html(card));
  click(card, { action: "toggle_section", section: "periods" });
  assert.ok(open());
  // Pressed in the card and released outside of it (a slider dragged out): nothing folds.
  card._outside.tap({ composedPath: () => [card] });
  assert.ok(open());
  // A tap on a spot that sends no click (iOS): the pointer alone folds it.
  card._outside.tap({ composedPath: () => [] });
  assert.ok(!open());
  // Left unfolded and back on the page: folded.
  click(card, { action: "toggle_section", section: "periods" });
  card.disconnectedCallback();
  card.connectedCallback();
  assert.ok(!open());
  card.disconnectedCallback();
  // The mini card goes back to its compact view, on a tap elsewhere and when it leaves the page.
  const mini = render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau" });
  mini.connectedCallback();
  click(mini, { action: "zoom" });
  mini._unzoom.tap({ composedPath: () => [] });
  assert.doesNotMatch(html(mini), /tabs sections/);
  click(mini, { action: "zoom" });
  mini.disconnectedCallback();
  mini.connectedCallback();
  assert.doesNotMatch(html(mini), /tabs sections/);
  mini.disconnectedCallback();
});

test("no rewrite under a press: drawn by the click, or once released; focus kept for the keyboard only", async () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades" });
  const before = html(card);
  card.shadowRoot.listeners.pointerdown({});
  card._html = "";
  card._update();
  assert.equal(html(card), before, "no rewrite under the pointer");
  // The click renders at once.
  click(card, { action: "toggle_section", section: "periods" });
  assert.match(html(card), /data-section="periods" aria-expanded="true"/);
  // A press with no click: drawn once released.
  card.shadowRoot.listeners.pointerdown({});
  card._toggled = new Map();
  card._update();
  assert.match(html(card), /aria-expanded="true"/, "held");
  card._onPressEnd();
  await new Promise((r) => setTimeout(r, 5));
  assert.match(html(card), /data-section="periods" aria-expanded="false"/);
  // After a pointer press, no focus put back on a rewrite; after a key, kept.
  let spots = 0;
  card._focusedSpot = () => (spots++, null);
  card._html = "";
  card._update();
  assert.equal(spots, 0, "pointer: focus not kept");
  card.shadowRoot.listeners.keydown({ key: "Tab", target: {} });
  card._html = "";
  card._update();
  assert.equal(spots, 1, "keyboard: focus kept");
});

test("tabs: the list and order of the tabs, and the default one", () => {
  const out = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", tabs: ["grades", "homework"] }));
  assert.match(out, /data-tab="grades" aria-selected="true"[\s\S]*data-tab="homework" aria-selected="false"/);
  assert.doesNotMatch(out, /data-tab="timetable"/);
  const one = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", tabs: ["homework"] }));
  assert.doesNotMatch(one, /tabs sections/);
});

test("the picture follows the day: class, canceled, homework, done", () => {
  const state = (overrides) => html(render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau" }, makeHass(overrides))).match(/class="scene (\w+)"/)[1];
  assert.equal(state({}), "class");
  assert.equal(state(canceled), "canceled");
  assert.equal(state(homeworkToDo), "homework");
  assert.equal(state(homeworkDone), "done");
  const none = html(render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau", show_picture: false }));
  assert.doesNotMatch(none, /class="scene/);
});

test("every animated state has its animation, the still one none", () => {
  for (const s of ["class", "canceled", "homework", "done"]) assert.match(pc.sceneSvg(s), new RegExp(`class="scene ${s}"`));
  assert.match(pc.sceneSvg("class"), /windows lit/);
  assert.match(pc.sceneSvg("homework"), /class="pencil"/);
  assert.match(pc.sceneSvg("done"), /class="check"/);
  assert.match(pc.sceneSvg("canceled"), /class="shake"/);
  assert.doesNotMatch(pc.sceneSvg("idle"), /pencil|check|shake|lit/);
});

test("mini card: next lesson, upcoming changes, homework of the next school day", () => {
  const card = render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau" });
  const out = html(card);
  assert.match(out, /<div class="big">HISTOIRE-GEOGRAPHIE<\/div>/);
  assert.match(out, /Now · until 11:15/);
  assert.match(out, /11:15 ANGLAIS LV1 — Canceled/);
  assert.match(out, /Homework · Tomorrow/);
  assert.match(out, /aria-label="MATHEMATIQUES, To do"/);
  assert.doesNotMatch(out, /FRANCAIS/, "homework of another day");
  // On the canceled variant, the next lesson is the afternoon one.
  const later = html(render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau" }, makeHass(canceled)));
  assert.match(later, /<div class="big">PHYSIQUE-CHIMIE<\/div>/);
  assert.match(later, /Next · 13:30 – 14:30/);
});

test("mini card: the detail button switches to the full card and back", () => {
  const card = render(pc.EcoleDirecteMiniCard, { device: "Alex Moreau" });
  assert.match(html(card), /class="zoom" data-action="zoom"/);
  click(card, { action: "zoom" });
  assert.match(html(card), /tabs sections/);
  assert.deepEqual(plain(card.getGridOptions()), { columns: 12, min_columns: 6, rows: "auto" });
  click(card, { action: "zoom" });
  assert.doesNotMatch(html(card), /tabs sections/);
  assert.doesNotMatch(html(render(pc.EcoleDirecteMiniCard, { zoom: false })), /data-action="zoom"/);
});

test("show_title and show_subtitle hide the header texts", () => {
  const card = render(pc.EcoleDirecteCard, { show_title: false, show_subtitle: false });
  assert.ok(card.attrs.has("hide-title") && card.attrs.has("hide-subtitle"));
});

test("dark theme switches the accent", () => {
  const card = render(pc.EcoleDirecteCard, {}, makeHass({}, { themes: { darkMode: true } }));
  assert.ok(card.attrs.has("dark"));
});

test("a value click opens Home Assistant's more-info", () => {
  const card = render(pc.EcoleDirecteCard, { device: "Alex Moreau" });
  click(card, { entity: "sensor.ed_alex_moreau_notes" });
  assert.equal(card.events.at(-1).type, "hass-more-info");
  assert.equal(card.events.at(-1).detail.entityId, "sensor.ed_alex_moreau_notes");
});

test("an unavailable homework sensor shows a grey chip (classic header)", () => {
  const id = "sensor.ed_alex_moreau_devoirs";
  const out = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", illustration: false }, makeHass({ [id]: { entity_id: id, state: "unavailable", attributes: {} } })));
  assert.match(out, /chip clickable idle[^>]*title="Unavailable"/);
  assert.doesNotMatch(out, /class="banner/);
});

// ── Illustrated header ──
const ALEX = { device: "Alex Moreau" };
const HW = "sensor.ed_alex_moreau_devoirs";
const GRADES = "sensor.ed_alex_moreau_notes";
const withAttr = (id, attrs) => ({ [id]: { ...states[id], attributes: { ...states[id].attributes, ...attrs } } });
const noHomework = withAttr(HW, { Devoirs: [] });
const banner = (out) => out.match(/<div class="banner[\s\S]*?<\/svg>[\s\S]*?<div class="type-icon[^"]*"/)[0];

test("the illustrated header shows homework to do: the pen writes, the icon in the accent colour", () => {
  for (const Card of [pc.EcoleDirecteCard, pc.EcoleDirecteMiniCard]) {
    const out = html(render(Card, ALEX, makeHass(homeworkToDo)));
    assert.match(out, /<svg class="pc-desk homework"/);
    assert.match(out, /class="pen"/);
    assert.match(out, /<div class="pc-ground"/);
    assert.match(banner(out), /<div class="type-icon"$/);
    assert.match(out, /class="status clickable"[^>]*data-entity="sensor.ed_alex_moreau_devoirs"[^>]*>Tomorrow: \d homework to do</);
  }
});

test("the illustrated header shows a grade of the last days stamped on the paper", () => {
  const out = html(render(pc.EcoleDirecteCard, ALEX, makeHass(homeworkDone)));
  assert.match(out, /<svg class="pc-desk grade"/);
  assert.match(out, /class="stamp"[\s\S]*?>16\.5<\/text>/);
  assert.match(out, />New grade · 16\.5\/20</);
  assert.doesNotMatch(html(render(pc.EcoleDirecteCard, ALEX, makeHass({ ...homeworkDone, ...quiet }))), /pc-desk grade/, "an older grade");
});

test("the illustrated header shows unread messages, then done and no homework", () => {
  let out = html(render(pc.EcoleDirecteCard, ALEX, makeHass({ ...homeworkDone, [GRADES]: quiet[GRADES] })));
  assert.match(out, /<svg class="pc-desk message"/);
  assert.match(out, />2 unread messages</);
  out = html(render(pc.EcoleDirecteCard, ALEX, makeHass({ ...homeworkDone, ...quiet })));
  assert.match(out, /<svg class="pc-desk done"/);
  assert.match(banner(out), /type-icon ok"$/);
  out = html(render(pc.EcoleDirecteCard, ALEX, makeHass({ ...homeworkToDo, ...noHomework, ...quiet })));
  assert.match(out, /<svg class="pc-desk none"/);
  assert.match(banner(out), /type-icon idle"$/);
  assert.match(out, />Tomorrow: no homework</);
});

test("the header icon turns red on a canceled lesson whatever the picture", () => {
  const out = html(render(pc.EcoleDirecteCard, ALEX, makeHass(canceled)));
  assert.match(banner(out), /type-icon crit"$/);
});

test("the illustrated header has the status pill on the title row, in the colour of the icon", () => {
  const pill = (over) => html(render(pc.EcoleDirecteMiniCard, ALEX, makeHass(over))).match(/<div class="trow"><div class="name">[^<]*<\/div><span class="chip clickable ([a-z]+)"[^>]*title="([^"]*)"/);
  assert.deepEqual(pill(canceled).slice(1), ["crit", "Canceled"]);
  assert.deepEqual(pill(homeworkToDo).slice(1), ["accent", "3 to do"]);
  assert.deepEqual(pill({ ...homeworkDone, ...quiet }).slice(1), ["ok", "1 to do"]);
  assert.deepEqual(pill({ [HW]: { ...states[HW], state: "unavailable" } }).slice(1), ["idle", "Unavailable"]);
});

test("night: illustration_theme first, then the dark theme alone (a light theme stays day after sunset)", () => {
  const sun = (state) => ({ "sun.sun": { entity_id: "sun.sun", state, attributes: {} } });
  const night = (config, over, extra) => /class="banner night"/.test(html(render(pc.EcoleDirecteCard, { ...ALEX, ...config }, makeHass(over, extra))));
  assert.equal(night({}, {}), false);
  assert.equal(night({}, {}, { themes: { darkMode: true } }), true);
  assert.equal(night({}, sun("below_horizon")), false, "light theme after sunset: day");
  assert.equal(night({}, sun("above_horizon"), { themes: { darkMode: true } }), true);
  assert.equal(night({}, sun("above_horizon"), { themes: { darkMode: false } }), false);
  assert.equal(night({}, sun("unavailable"), { themes: { darkMode: true } }), true);
  assert.equal(night({ illustration_theme: "day" }, sun("above_horizon"), { themes: { darkMode: true } }), false);
  assert.equal(night({ illustration_theme: "night" }, sun("above_horizon"), { themes: { darkMode: false } }), true);
  assert.equal(night({ illustration_theme: "night" }, sun("above_horizon")), true);
  assert.equal(night({ illustration_theme: "day" }, sun("below_horizon")), false);
});

test("the header's picture has no id to share between two cards", () => {
  const picture = html(render(pc.EcoleDirecteCard, ALEX)).match(/<svg class="pc-desk[\s\S]*?<div class="htext">/)[0];
  assert.doesNotMatch(picture, /\bid=/);
  assert.match(picture, /class="count"/, "the homework left is counted");
  assert.doesNotMatch(picture, /cl-bag/, "no suitcase on a school day");
});

test("the card is translated, numbers and dates in the card's language", () => {
  const out = html(render(pc.EcoleDirecteCard, { device: "Alex Moreau", default_tab: "grades", language: "fr" }));
  assert.match(out, /Moyenne générale/);
  assert.match(out, /13,21/);
  assert.match(out, /Emploi du temps/);
  assert.match(out, /Dernières notes|Notes/);
});

test("numbers with a comma, and grade levels", () => {
  assert.equal(pc.parseNum("13,45"), 13.45);
  assert.equal(pc.parseNum("Abs"), null);
  assert.equal(pc.gradeClass(16), "ok");
  assert.equal(pc.gradeClass(11), "active");
  assert.equal(pc.gradeClass(9), "warn");
  assert.equal(pc.gradeClass(3, 10), "crit");
  assert.equal(pc.esc('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
});

test("acquisition levels: the negative wordings are not taken for acquired", () => {
  assert.equal(pc.levelClass({ level: "Très bonne maîtrise", abbreviation: "A+" }), "ok");
  assert.equal(pc.levelClass({ level: "Maîtrise satisfaisante", abbreviation: "A" }), "ok");
  assert.equal(pc.levelClass({ level: "Acquis" }), "ok");
  assert.equal(pc.levelClass({ level: "En cours d'acquisition" }), "warn");
  assert.equal(pc.levelClass({ level: "Maîtrise fragile", abbreviation: "C" }), "warn", "the text decides over the abbreviation");
  assert.equal(pc.levelClass({ level: "Non acquis" }), "crit");
  assert.equal(pc.levelClass({ level: "Maîtrise insuffisante" }), "crit");
  assert.equal(pc.levelClass({ abbreviation: "R" }), "crit");
  assert.equal(pc.levelClass({ level: "?" }), "idle");
});

test("both cards and their editors are registered, with a stub config and the visual editor", () => {
  assert.deepEqual(plain(pc.EcoleDirecteCard.getStubConfig()), {});
  assert.deepEqual(plain(pc.window.customCards.map((c) => c.type)), ["ecoledirecte-card", "ecoledirecte-mini-card"]);
  assert.ok(pc.EcoleDirecteCardEditor && pc.EcoleDirecteMiniCardEditor);
});

test("mini editor: every option of the full card used by the detailed view, with labels, plus zoom", () => {
  const names = (Editor) => {
    const ed = new Editor();
    ed._hass = makeHass({}, { language: "fr" });
    ed._config = {};
    return ed._schema().flatMap((f) => (f.schema ? f.schema.map((x) => x.name) : [f.name]));
  };
  const full = names(pc.EcoleDirecteCardEditor);
  const mini = names(pc.EcoleDirecteMiniCardEditor);
  for (const name of full.filter((n) => n !== "devices")) assert.ok(mini.includes(name), name);
  for (const name of ["device", "zoom", "tabs", "default_tab", "max_grades", "collapsed", "show_periods"]) assert.ok(mini.includes(name), name);
  assert.ok(!mini.includes("devices"));
  for (const name of mini) assert.ok(pc.STRINGS.fr[name], name);
  assert.deepEqual(plain(pc.EcoleDirecteMiniCardEditor.defaults), plain(pc.EcoleDirecteCardEditor.defaults));
});

test("visual editor: schema and labels set again once the language's translations are in", () => {
  // Until its file has loaded, a language reads the English texts (scripts/i18n-split.mjs).
  const fr = { ...pc.STRINGS.fr };
  for (const k of Object.keys(fr)) pc.STRINGS.fr[k] = pc.STRINGS.en[k];
  try {
    const ed = new pc.EcoleDirecteCardEditor();
    const config = { type: "custom:ecoledirecte-card", language: "fr" };
    ed.setConfig(config);
    ed.hass = makeHass();
    const form = ed._form;
    const [schema, label] = [form.schema, form.computeLabel];
    assert.equal(label({ name: "title" }), pc.STRINGS.en.title);
    Object.assign(pc.STRINGS.fr, fr);
    // The redraw the translations loader asks for once the file is in.
    ed.setConfig(config);
    assert.notEqual(form.schema, schema);
    assert.notEqual(form.computeLabel, label);
    assert.ok(JSON.stringify(form.schema).includes(JSON.stringify(fr.lang_auto)));
    assert.equal(form.computeLabel({ name: "title" }), fr.title);
  } finally {
    Object.assign(pc.STRINGS.fr, fr);
  }
});

test("charter: no filled button, the pressed one outlined in the accent colour, 10 px tiles", () => {
  const card = render(pc.EcoleDirecteCard);
  const css = html(card).match(/<style>([\s\S]*?)<\/style>/g).join("\n");
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()[\]"]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".btn"), /background: transparent/);
  assert.match(rule(".btn"), /border: 1px solid color-mix/);
  assert.match(rule(".btn"), /border-radius: 18px/);
  assert.doesNotMatch(rule('.btn[aria-pressed="true"]'), /background/);
  assert.match(rule('.btn[aria-pressed="true"]'), /60%, transparent/);
  assert.doesNotMatch(css, /\.daybar \.btn\[aria-pressed="true"\] \{[^}]*background/);
  for (const sel of [".tile", ".overall"]) assert.match(rule(sel), /border-radius: 10px/, sel);
  // The folded panel bar: its active tab pill is outlined, not filled.
  assert.doesNotMatch(pc.ecoledirectePanel_FOLD_CSS.match(/\.pf-pill\[aria-selected="true"\] \{([^}]*)\}/)[1], /background/);
});

test("a school closure is drawn in the header: the season's picture, its name in the subtitle, no bar above", () => {
  for (const Card of [pc.EcoleDirecteCard, pc.EcoleDirecteMiniCard]) {
    let out = html(render(Card, ALEX, makeHass(closed("Christmas holidays"))));
    assert.match(out, /<div class="sub closed" title="[^"]*Christmas holidays">[\s\S]*?<span> ?Christmas holidays<\/span><\/div>/);
    assert.match(out, /class="cl-bag"/, "a suitcase");
    assert.match(out, /class="cl-snow"/, "the snow of the Christmas picture");
    assert.match(out, /class="chip/, "the status pill stays");
    out = html(render(Card, { ...ALEX, illustration: false }, makeHass(closed("Christmas holidays"))));
    assert.match(out, /class="sub closed"/, "named without the picture too");
    assert.doesNotMatch(html(render(Card, ALEX, makeHass({}))), /sub closed/);
  }
});

test("the header's button opens the sidebar panel at its address, only with the panel", () => {
  const panels = { school: { component_name: "custom", config: { _panel_custom: { name: "ecoledirecte-panel" } } }, map: { component_name: "map" } };
  const link = /<a class="open-panel" data-focus="open-panel" href="\/school" title="Open the panel" aria-label="Open the panel">/;
  for (const Card of [pc.EcoleDirecteCard, pc.EcoleDirecteMiniCard])
    for (const illustration of [true, false]) {
      assert.match(html(render(Card, { illustration }, makeHass({}, { panels }))), link);
      assert.doesNotMatch(html(render(Card, { illustration }, makeHass({}, { panels: { map: panels.map } }))), /<a class="open-panel"/);
    }
  // It comes with the panel, without waiting for a new state.
  const card = render(pc.EcoleDirecteCard);
  card.hass = { ...card.hass, panels };
  assert.match(html(card), link);
});

test("a click on the button to the panel, stopped just after the popup closes, does not load the page", () => {
  const card = render(pc.EcoleDirecteCard);
  let prevented = 0;
  const press = () => card._onClick({ composedPath: () => [{ className: "open-panel", dataset: { focus: "open-panel" } }], stopPropagation() {}, preventDefault: () => prevented++ });
  press();
  assert.equal(prevented, 0, "in normal use, Home Assistant handles the link");
  card._popupClosedAt = Number.POSITIVE_INFINITY; // closed this very moment, whatever the frozen clock
  press();
  assert.equal(prevented, 1);
});
