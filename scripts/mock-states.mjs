// Mock Home Assistant registries and states shaped like the EcoleDirecte integration (hacf-fr/hass-ecoledirecte), used
// by the tests and the screenshots. Two fictional students of a fictional school, seen from a parent account; every
// name, teacher and text is made up. The screenshots freeze the clock at NOW (Tuesday 17 November 2026, 10:20 in
// Paris): a lesson is going on, one is canceled later in the morning and one is moved to another room.
// EcoleDirecte gives local wall-clock dates (`2026-11-17T08:00:00`), read as written.
export const NOW = "2026-11-17T10:20:00+01:00";
export const TODAY = "2026-11-17";
export const NEXT_DAY = "2026-11-18";
export const TIME_ZONE = "Europe/Paris";
export const config = { time_zone: TIME_ZONE };

export const states = {};
export const entities = {};
export const devices = {};

const ENTRY = "entry_ed";
const device = (id, name) =>
  (devices[id] = { id, name: `ED - ${name}`, manufacturer: "Ecole Directe", identifiers: [["ecole_directe", `ED - ${name}`]], config_entries: [ENTRY], name_by_user: null });
const entity = (entity_id, device_id, translation_key, state, attributes = {}) => {
  entities[entity_id] = { entity_id, device_id, platform: "ecole_directe", translation_key };
  states[entity_id] = { entity_id, state: String(state), attributes, last_updated: "2026-11-17T09:05:00+00:00" };
};

const COLORS = {
  MATHEMATIQUES: "#4f8fd6",
  FRANCAIS: "#d36b5e",
  "HISTOIRE-GEOGRAPHIE": "#e0a64a",
  "ANGLAIS LV1": "#7a73d0",
  "PHYSIQUE-CHIMIE": "#3fae8c",
  "EDUCATION PHYSIQUE ET SPORTIVE": "#c46a9a",
  "SCIENCES VIE & TERRE": "#5fb88f",
  TECHNOLOGIE: "#8a96a8",
  "EDUCATION MUSICALE": "#e58b3a",
  "ESPAGNOL LV2": "#c9a227",
};

let ids = 100;
const lesson = (day, start, end, subject, room, teacher, extra = {}) => ({
  id: ++ids,
  start: `${day}T${start}:00`,
  end: `${day}T${end}:00`,
  start_at: `${day} ${start}`,
  end_at: `${day} ${end}`,
  start_time: start,
  end_time: end,
  lesson: subject,
  salle: room,
  groupe_id: 0,
  is_annule: false,
  is_modifie: false,
  background_color: COLORS[subject] || "#888888",
  prof: teacher,
  dispense: 0,
  is_morning: start < "12:00",
  is_afternoon: start >= "12:00",
  ...extra,
});
const daily = (list, day) => ({
  "Emploi du temps": list,
  "Cours annulés": list.filter((l) => l.is_annule).length,
  "Cours modifiés": list.filter((l) => l.is_modifie).length,
  Date: day,
});

const homework = (student, due, subject, html, done, extra = {}) => ({
  devoir_id: ++ids,
  eleve_id: student,
  date: `${due}T00:00:00`,
  matiere: subject,
  short_description: html.slice(0, 125),
  description: html,
  effectue: done,
  interrogation: false,
  documents: [],
  ...extra,
});
const hwAttrs = (list) => ({ Devoirs: list, "A faire": list.filter((h) => !h.effectue).length });

const grade = (date, subject, title, note, extra = {}) => ({
  date,
  matiere: subject,
  commentaire: title,
  note: String(note).replace(".", ","),
  sur: "20",
  note_sur: `${note}/20`,
  coefficient: "1",
  moyenne_classe: "",
  max: "",
  min: "",
  non_significatif: false,
  date_saisie: date,
  elements_programme: [],
  ...extra,
});
const skill = (competence, level) => ({ competence, descriptif: competence, valeur: String(level), level });

const record = (type, date, display, justified, motif, libelle = "", comment = "") => ({
  date,
  type_element: type,
  display_date: display,
  justifie: justified,
  motif,
  libelle,
  commentaire: comment,
});

// ── The parent account (« ED - <login> »): the family's messages and the canteen wallet ──
const ACC = "ed_account";
devices[ACC] = { id: ACC, name: "ED - moreau.parent", manufacturer: "Ecole Directe", identifiers: [["ecole_directe", "ED - moreau.parent"]], config_entries: [ENTRY], name_by_user: null };
entity("sensor.ed_moreau_parent_messagerie", ACC, "messagerie", "2/14", { Reçus: 14, Envoyés: 3, Archivés: 0, "Non lu": 2, Brouillons: 0 });
entity("sensor.ed_moreau_parent_cantine", ACC, "wallet", 23.4, { unit_of_measurement: "EUR", friendly_name: "ED - moreau.parent Cantine" });

// ── Alex Moreau, 4EME B ──
const A = "ed_alex";
const ALEX_ID = "4321";
device(A, "Alex Moreau");
const a = (key, translationKey, state, attrs = {}) =>
  entity(`sensor.ed_alex_moreau_${key}`, A, translationKey, state, { prenom: "Alex", ...attrs });
entity("sensor.ed_alex_moreau", A, "child", "Alex Moreau", {
  prenom: "Alex",
  nom: "Moreau",
  "nom complet": "Alex Moreau",
  classe: "4EME B",
  etablissement: "Collège des Tilleuls",
  via_parent_account: true,
});
const alexToday = [
  lesson(TODAY, "08:00", "09:00", "MATHEMATIQUES", "B12", "M. GARNIER"),
  lesson(TODAY, "09:00", "10:00", "FRANCAIS", "A04", "Mme LAMBERT"),
  lesson(TODAY, "10:15", "11:15", "HISTOIRE-GEOGRAPHIE", "B07", "M. ROUSSEL"),
  lesson(TODAY, "11:15", "12:15", "ANGLAIS LV1", "A11", "Mme PERRIN", { is_annule: true }),
  lesson(TODAY, "13:30", "14:30", "PHYSIQUE-CHIMIE", "LABO 2", "Mme FAURE", { is_modifie: true }),
  lesson(TODAY, "14:30", "16:30", "EDUCATION PHYSIQUE ET SPORTIVE", "GYMNASE", "M. CARON"),
];
const alexNext = [
  lesson(NEXT_DAY, "08:00", "09:00", "EDUCATION MUSICALE", "C02", "Mme RENAUD"),
  lesson(NEXT_DAY, "09:00", "10:00", "TECHNOLOGIE", "C10", "M. PICARD"),
  lesson(NEXT_DAY, "10:15", "11:15", "MATHEMATIQUES", "B12", "M. GARNIER"),
  lesson(NEXT_DAY, "11:15", "12:15", "SCIENCES VIE & TERRE", "LABO 1", "Mme BRUNET"),
];
a("emploi_du_temps_aujourd_hui", "lessons", alexToday.length, daily(alexToday, TODAY));
a("emploi_du_temps_jour_suivant", "lessons", alexNext.length, daily(alexNext, NEXT_DAY));
a("emploi_du_temps_demain", "lessons", alexNext.length, daily(alexNext, NEXT_DAY));
const alexHomework = [
  homework(ALEX_ID, NEXT_DAY, "MATHEMATIQUES", "<p>Réviser le chapitre 4 pour le contrôle.</p><ul><li>Exercices 12 à 15 page 86</li></ul>", false, {
    interrogation: true,
  }),
  homework(ALEX_ID, NEXT_DAY, "TECHNOLOGIE", "<p>Terminer le croquis de la maquette du pont et apporter du carton.</p>", true),
  homework(ALEX_ID, NEXT_DAY, "EDUCATION MUSICALE", "<p>Apprendre le premier couplet du chant.</p>", false, {
    documents: [{ id: 9001, libelle: "chant-hiver.pdf", type: "FICHIER_CDT" }],
  }),
  homework(ALEX_ID, "2026-11-19", "FRANCAIS", "<p>Lire les chapitres 3 et 4 du roman et noter trois questions.</p>", false),
  homework(ALEX_ID, "2026-11-20", "ANGLAIS LV1", "<p>Écrire dix lignes sur votre lieu préféré.</p>", true),
];
a("devoirs", "homeworks", alexHomework.length, hwAttrs(alexHomework));
a("devoirs_demain", "homeworks", 3, hwAttrs(alexHomework.slice(0, 3)));
const alexGrades = [
  grade("2026-11-16", "MATHEMATIQUES", "Contrôle fractions", 16.5, { moyenne_classe: "12,4", min: "6", max: "19" }),
  grade("2026-11-12", "FRANCAIS", "Dictée", 13, { moyenne_classe: "11,8" }),
  grade("2026-11-09", "HISTOIRE-GEOGRAPHIE", "Le Moyen Âge", 9.5, { moyenne_classe: "11,2", coefficient: "2" }),
  grade("2026-11-05", "ANGLAIS LV1", "Oral", 17, { moyenne_classe: "13,5" }),
  grade("2026-10-15", "PHYSIQUE-CHIMIE", "États de la matière", 7.5, { moyenne_classe: "10,9", coefficient: "2" }),
];
a("notes", "grades", alexGrades.length, { notes: alexGrades });
a("evaluations", "evaluations", 2, {
  Evaluations: [
    { devoir: "Compte rendu de TP", date: "2026-11-10", date_saisie: "2026-11-10", matiere: "SCIENCES VIE & TERRE", elements_programme: [skill("Observer", 4), skill("Rendre compte", 3), skill("Raisonner", 2)] },
    { devoir: "Projet", date: "2026-10-20", date_saisie: "2026-10-20", matiere: "TECHNOLOGIE", elements_programme: [skill("Concevoir", 3), skill("Réaliser", 1)] },
  ],
  level_mapping: { 1: "Non atteint", 2: "Partiellement atteint", 3: "Atteint", 4: "Dépassé" },
});
const disciplines = [
  ["MATHEMATIQUES", 15.2, 12.1],
  ["FRANCAIS", 12.8, 11.6],
  ["HISTOIRE-GEOGRAPHIE", 10.4, 11.3],
  ["ANGLAIS LV1", 16.1, 13.2],
  ["PHYSIQUE-CHIMIE", 8.6, 10.8],
].map(([nom, m, c]) => ({ code: nom.slice(0, 4), nom, moyenne: String(m).replace(".", ","), moyenneClasse: String(c).replace(".", ","), moyenneMin: "4,5", moyenneMax: "18,2", appreciations: [], calculee: false }));
a("moyenne_generale", "moyenne_generale", 13.21, {
  Période: "1er Trimestre",
  "Moyenne classe": "11,84",
  "Moyenne minimum": "6,2",
  "Moyenne maximum": "17,9",
  "Date de calcul": "2026-11-16 18:00",
  "Moyenne calculée": false,
  Disciplines: disciplines,
});
const period = (id, code, name, from, to, avg, cls, extra = {}) => ({
  idPeriode: id,
  codePeriode: code,
  nomPeriode: name,
  annuel: false,
  examenBlanc: false,
  cloture: false,
  dateDebut: from,
  dateFin: to,
  moyenne_generale: { moyenneGenerale: avg, moyenneClasse: cls, moyenneMin: "", moyenneMax: "", dateCalcul: "", calculee: false },
  ...extra,
});
a("moyennes_par_periode", "periodes_moyennes", 3, {
  periodes: [
    period("A001", "A001", "1er Trimestre", "2026-09-01", "2026-11-29", "13,21", "11,84"),
    period("A002", "A002", "2ème Trimestre", "2026-11-30", "2027-03-06", "", ""),
    period("A003", "A003", "3ème Trimestre", "2027-03-07", "2027-07-04", "", ""),
  ],
});
a("absences", "absences", 2, {
  Absences: [
    record("Absence", "2026-11-03", "le mardi 3 novembre 2026 de 08:00 à 16:30", true, "Maladie", "", "Certificat médical fourni"),
    record("Absence", "2026-11-13", "le vendredi 13 novembre 2026 de 13:30 à 14:30", false, "", ""),
  ],
});
a("retards", "retards", 1, { Retards: [record("Retard", "2026-11-10", "le mardi 10 novembre 2026 à 08:00 (12 min)", true, "Bus en retard")] });
a("sanctions", "sanctions", 0, { Sanctions: [] });
a("encouragements", "encouragements", 1, {
  Encouragements: [record("Encouragement", "2026-11-12", "le jeudi 12 novembre 2026", true, "Très bonne participation", "Félicitations", "")],
});

// ── Sam Moreau, 6EME A ──
const S = "ed_sam";
const SAM_ID = "4322";
device(S, "Sam Moreau");
const s = (key, translationKey, state, attrs = {}) =>
  entity(`sensor.ed_sam_moreau_${key}`, S, translationKey, state, { prenom: "Sam", ...attrs });
entity("sensor.ed_sam_moreau", S, "child", "Sam Moreau", {
  prenom: "Sam",
  nom: "Moreau",
  "nom complet": "Sam Moreau",
  classe: "6EME A",
  etablissement: "Collège des Tilleuls",
  via_parent_account: true,
});
const samToday = [
  lesson(TODAY, "08:00", "10:00", "ESPAGNOL LV2", "D03", "Mme VIDAL"),
  lesson(TODAY, "10:15", "12:15", "MATHEMATIQUES", "D05", "M. LEMOINE"),
  lesson(TODAY, "14:00", "16:00", "FRANCAIS", "D02", "Mme COLIN"),
];
const samNext = [lesson(NEXT_DAY, "08:00", "10:00", "HISTOIRE-GEOGRAPHIE", "D08", "M. ARNAUD"), lesson(NEXT_DAY, "10:00", "12:00", "ANGLAIS LV1", "D11", "Mme ROYER")];
s("emploi_du_temps_aujourd_hui", "lessons", samToday.length, daily(samToday, TODAY));
s("emploi_du_temps_jour_suivant", "lessons", samNext.length, daily(samNext, NEXT_DAY));
const samHomework = [
  homework(SAM_ID, NEXT_DAY, "ANGLAIS LV1", "<p>Préparer les arguments du débat.</p>", true),
  homework(SAM_ID, "2026-11-19", "FRANCAIS", "<p>Apprendre la poésie par cœur.</p>", false),
];
s("devoirs", "homeworks", samHomework.length, hwAttrs(samHomework));
s("notes", "grades", 1, { notes: [grade("2026-11-13", "ESPAGNOL LV2", "Vocabulaire", 15, { moyenne_classe: "13" })] });
s("moyenne_generale", "moyenne_generale", 15, { Période: "1er Trimestre", "Moyenne classe": "13", Disciplines: [] });
s("absences", "absences", 0, { Absences: [] });
s("retards", "retards", 0, { Retards: [] });

// ── State variants of the screenshots and GIFs ──
const at = (id, attrs) => ({ [id]: { ...states[id], attributes: { ...states[id].attributes, ...attrs } } });
export const AT = "sensor.ed_alex_moreau_emploi_du_temps_aujourd_hui";
export const AH = "sensor.ed_alex_moreau_devoirs";
export const AN = "sensor.ed_alex_moreau_notes";
export const MSG = "sensor.ed_moreau_parent_messagerie";
// A lesson going on (the default states): "class".
export const inClass = {};
// Between lessons, with History-Geography canceled: "canceled".
export const canceled = at(AT, { "Emploi du temps": alexToday.map((l) => (l.lesson === "HISTOIRE-GEOGRAPHIE" ? { ...l, is_annule: true } : l)) });
// School day over (yesterday's lessons): homework still to do for the next day: "homework".
const yesterday = (v) => v.replace(TODAY, "2026-11-16");
export const homeworkToDo = at(AT, {
  "Emploi du temps": alexToday.map((l) => ({ ...l, is_annule: false, is_modifie: false, start: yesterday(l.start), end: yesterday(l.end), start_at: yesterday(l.start_at), end_at: yesterday(l.end_at) })),
  Date: "2026-11-16",
});
// School day over, all homework for the next day done: "done".
export const homeworkDone = {
  ...homeworkToDo,
  ...at(AH, hwAttrs(alexHomework.map((h) => (h.date.startsWith(NEXT_DAY) ? { ...h, effectue: true } : h)))),
};
// The grades of the last days older, no unread message: the banner shows the homework only.
export const quiet = {
  ...at(AN, { notes: alexGrades.map((g) => ({ ...g, date: g.date.replace("2026-11-16", "2026-11-02") })) }),
  [MSG]: { ...states[MSG], state: "0/14", attributes: { ...states[MSG].attributes, "Non lu": 0 } },
};

// A school closure read from the calendars (school break, or public holiday), the homework done and nothing new.
export const closed = (message, isPublic = false) => ({
  ...homeworkDone,
  ...quiet,
  "calendar.vacances_scolaires": { entity_id: "calendar.vacances_scolaires", state: isPublic ? "off" : "on", attributes: isPublic ? {} : { message } },
  "calendar.france": { entity_id: "calendar.france", state: isPublic ? "on" : "off", attributes: isPublic ? { message } : {} },
});
