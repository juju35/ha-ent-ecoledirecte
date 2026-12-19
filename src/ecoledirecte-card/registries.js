// ── Registries ──
// Every EcoleDirecte device that carries a profile sensor is a student (device « ED - First Last »). The account's own
// device (« ED - <login> ») holds the parent's messaging and wallets: they go to every student of the same entry.
import { MULTI, PLATFORM, roleOf } from "./core.js";

export const _cache = new WeakMap();
export const DEVICE_PREFIX = /^ED\s*-\s*/i;

export const resolve = (hass) => {
  const ents = hass?.entities || {};
  const hit = _cache.get(ents);
  if (hit && hit.devices === hass.devices) return hit.students;
  const byDevice = new Map();
  for (const e of Object.values(ents)) {
    if (e.platform !== PLATFORM || !e.device_id) continue;
    const role = roleOf(e);
    if (!role) continue;
    let d = byDevice.get(e.device_id);
    if (!d) {
      const dev = hass.devices?.[e.device_id] || {};
      d = { id: e.device_id, deviceName: dev.name || "", entries: dev.config_entries || [], entities: {}, lists: {} };
      byDevice.set(e.device_id, d);
    }
    if (MULTI.includes(role)) (d.lists[role] ??= []).push(e.entity_id);
    else d.entities[role] ??= e.entity_id;
  }
  const devices = [...byDevice.values()];
  const students = devices.filter((d) => d.entities.class).sort((a, b) => a.deviceName.localeCompare(b.deviceName));
  // The account device (no profile sensor): its messaging and wallets, shared by the students of its entry.
  for (const acc of devices.filter((d) => !d.entities.class)) {
    for (const s of students) {
      if (!acc.entries.some((x) => s.entries.includes(x))) continue;
      if (acc.entities.messages) s.entities.messages ??= acc.entities.messages;
      if (acc.lists.wallet) s.lists.wallet = [...(s.lists.wallet || []), ...acc.lists.wallet];
    }
  }
  for (const s of students) for (const k of Object.keys(s.lists)) s.lists[k].sort();
  _cache.set(ents, { devices: hass.devices, students });
  return students;
};

// Every entity id of a student (single roles and lists), what a render reads.
export const studentIds = (s) => [...Object.values(s.entities), ...Object.values(s.lists).flat()];

// The student's name: the name set on the device, else the device name without its "ED - " prefix.
export const studentName = (hass, s) => {
  const d = hass.devices?.[s.id];
  if (d?.name_by_user) return d.name_by_user;
  return s.deviceName.replace(DEVICE_PREFIX, "") || s.id;
};

export const matches = (hass, s, ref) => {
  const r = String(ref).toLowerCase();
  return s.id === ref || s.deviceName.toLowerCase() === r || studentName(hass, s).toLowerCase() === r;
};

// The students a card shows: `device` (one) or `devices` (a list, in its order), else all of them.
export const findStudents = (hass, config) => {
  const all = resolve(hass);
  if (!all.length) return { error: "no_student" };
  const refs = config.devices ? [].concat(config.devices) : config.device ? [config.device] : [];
  if (!refs.length) return { students: all };
  const students = [];
  for (const ref of refs) {
    const s = all.find((x) => matches(hass, x, ref));
    if (!s) return { error: "unknown_device", ref };
    if (!students.includes(s)) students.push(s);
  }
  return { students };
};

export const listStudents = (hass) => resolve(hass).map((s) => ({ value: s.id, label: studentName(hass, s) }));

// ── Variants of the homework and timetable sensors ──
// The integration names them « … - Aujourd'hui / Demain / Jour suivant / Semaine … » (entity ids ending in
// `_aujourd_hui`, `_demain`, `_jour_suivant`, `_semaine_…`), the whole list without a suffix. The daily timetable
// sensors also carry their `Date`: a renamed entity is still found by it.
export const VARIANT_RE = {
  today: /_aujourd_hui(?:_\d+)?$/,
  tomorrow: /_demain(?:_\d+)?$/,
  next_day: /_jour_suivant(?:_\d+)?$/,
  week: /_semaine_/,
};
export const variantOf = (id) => {
  for (const [k, re] of Object.entries(VARIANT_RE)) if (re.test(id)) return k;
  return "all";
};

// The daily timetable sensor of `which` (today | next_day): by its entity id, else by the date it covers.
export const pickLessons = (hass, ids = [], which, today) => {
  const byId = ids.find((id) => variantOf(id) === which);
  if (byId) return byId;
  const dated = ids
    .map((id) => ({ id, date: String(hass.states?.[id]?.attributes?.Date || "").slice(0, 10) }))
    .filter((x) => x.date);
  if (which === "today") return dated.find((x) => x.date === today)?.id;
  return dated.filter((x) => x.date > today).sort((a, b) => a.date.localeCompare(b.date))[0]?.id;
};

// The homework sensor with the whole list (no suffix), else the one with the most homework.
export const pickHomework = (hass, ids = []) =>
  ids.find((id) => variantOf(id) === "all" && !/_\d+$/.test(id)) ||
  [...ids].sort((a, b) => (Number(hass.states?.[b]?.state) || 0) - (Number(hass.states?.[a]?.state) || 0))[0];
