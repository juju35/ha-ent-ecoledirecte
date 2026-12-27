import { schoolNotice } from "./school.js";
// ── Lessons ──
// The lessons, homework, grades and messages of the EcoleDirecte sensors as the cards draw them, and the base of the cards.
import { esc, intlLocale, t, valid, ecoledirectePanelOf } from "./core.js";
import { addDays, dayLabel, keyOf, now, timeOf, todayKey } from "./dates.js";
import { colorOf, fmtNum, parseNum, svgIcon } from "./numbers.js";
import { findStudents, pickHomework, pickLessons, studentIds, studentName } from "./registries.js";
import { STORE_EVENT, edList } from "./store.js";
import { BASE_STYLE, CLOSE_GUARD_MS, isOutside, watchOutside } from "./styles.js";
import { sceneSvg } from "./picture.js";
import { BANNER_STYLE, deskSvg, fitScene, isNight } from "./illustrated-header.js";


export const lessonState = (l, nowMs) => {
  const start = l.start_ms ?? Date.parse(l.start_at);
  const end = l.end_ms ?? Date.parse(l.end_at);
  const running = !l.canceled && start <= nowMs && nowMs < end;
  return {
    canceled: l.canceled === true,
    running,
    past: Number.isFinite(end) && end <= nowMs,
    progress: running ? Math.round(((nowMs - start) / (end - start)) * 100) : 0,
  };
};

// Dates of other sources as instants (`2026-11-17T07:00:00Z`): their day and time read in Home Assistant's time zone.
// EcoleDirecte gives local wall-clock dates (`2026-11-17T08:00:00`, `2026-11-17`): those are read as written.
export const ZONED = {};
export const zoned = (iso, tz) => {
  if (typeof iso !== "string" || !iso) return { day: "", time: "" };
  if (!/T\d{2}:\d{2}/.test(iso)) return { day: keyOf(iso), time: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: keyOf(iso), time: timeOf(iso) };
  const id = tz || "";
  try {
    ZONED[id] ??= new Intl.DateTimeFormat("en-CA", { timeZone: tz || undefined, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  } catch (_err) {
    ZONED[id] ??= new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  }
  const p = Object.fromEntries(ZONED[id].formatToParts(d).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};
// Home Assistant's time zone, or the browser's when the user's profile asks for local time.
export const zoneOf = (hass) => (hass?.locale?.time_zone === "local" ? undefined : hass?.config?.time_zone || undefined);

// The instant of a wall-clock date-time (`2026-11-17T08:00`) in time zone `tz` (the browser's when none): read as UTC,
// then moved back by the zone's offset at that moment (looked up twice, which settles the daylight-saving changes).
export const OFFSET_FMT = {};
export const zoneOffset = (ms, tz) => {
  const id = tz || "";
  try {
    OFFSET_FMT[id] ??= new Intl.DateTimeFormat("en-US", { timeZone: tz || undefined, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return -new Date(ms).getTimezoneOffset() * 60000;
  }
  const p = Object.fromEntries(OFFSET_FMT[id].formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
};
export const wallMs = (iso, tz) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(iso || ""));
  if (!m) return Date.parse(iso);
  const utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  const first = utc - zoneOffset(utc, tz);
  return utc - zoneOffset(first, tz);
};

// A local date-time of EcoleDirecte (`2026-11-17T08:00:00` or `2026-11-17 08:00`) as an ISO string Safari parses.
export const isoOf = (v) => (typeof v === "string" ? v.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/, "$1T$2") : "");

// A lesson of the `Emploi du temps` attribute (timetable sensors) as the cards draw it.
export const normLesson = (l, tz) => {
  const start = isoOf(l.start || l.start_at);
  const end = isoOf(l.end || l.end_at);
  return {
    id: l.id,
    start_at: start,
    end_at: end,
    start_ms: wallMs(start, tz),
    end_ms: wallMs(end, tz),
    day: keyOf(start),
    start_time: l.start_time || timeOf(start),
    end_time: l.end_time || timeOf(end),
    lesson: l.lesson || "",
    classroom: l.salle || "",
    teacher_name: l.prof || "",
    background_color: l.background_color,
    canceled: l.is_annule === true,
    changed: l.is_annule !== true && l.is_modifie === true,
    exempt: !!l.dispense,
  };
};

// A gap of 30 min or more around noon between two lessons (one ending by 14:00, the next starting from 11:00).
export const isLunchBreak = (prev, l) => {
  if (!prev?.end_time || !l?.start_time) return false;
  const gap = (l.start_ms ?? Date.parse(l.start_at)) - (prev.end_ms ?? Date.parse(prev.end_at));
  return gap >= 30 * 60000 && prev.end_time <= "14:00" && l.start_time >= "11:00";
};

export const lessonsOf = (hass, st) =>
  edList(hass, st, "Emploi du temps")
    .filter((l) => l && typeof l === "object" && !l.stored_in_store)
    .map((l) => normLesson(l, zoneOf(hass)))
    .sort((a, b) => String(a.start_at).localeCompare(String(b.start_at)));

// Named HTML entities a French homework text uses; numeric ones are decoded whatever they are.
export const ENTITIES = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", eacute: "é", egrave: "è", ecirc: "ê", euml: "ë", agrave: "à",
  acirc: "â", ccedil: "ç", icirc: "î", iuml: "ï", ocirc: "ô", ugrave: "ù", ucirc: "û", uuml: "ü", oelig: "œ", aelig: "æ",
  Eacute: "É", Egrave: "È", Ecirc: "Ê", Agrave: "À", Ccedil: "Ç", Ocirc: "Ô", OElig: "Œ", laquo: "«", raquo: "»",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", ndash: "–", mdash: "—", euro: "€", deg: "°", middot: "·", bull: "•",
};
export const decodeEntities = (text) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, code) => {
    if (code[0] !== "#") return ENTITIES[code] ?? m;
    const n = code[1] === "x" || code[1] === "X" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
    return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
  });

// The text of a homework's HTML (EcoleDirecte's description), without its tags.
export const htmlText = (html) => {
  if (!html) return "";
  const text = decodeEntities(
    String(html)
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
      .replace(/<\s*(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, "\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<[^>]*>/g, ""),
  );
  return text
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean)
    .join("\n");
};

// The ticks done from a card, until the integration's next refresh shows them (devoir_id → done).
export const TICKS = new Map();

// The homework of the `Devoirs` attribute: its first line as the title, the whole text in the popup, its documents.
export const homeworkOf = (hass, st) =>
  edList(hass, st, "Devoirs")
    .filter((h) => h && typeof h === "object" && !h.stored_in_store)
    .map((h) => {
      const text = htmlText(h.description || h.short_description);
      const id = h.devoir_id;
      const tick = TICKS.get(String(id));
      const reported = h.effectue === true;
      if (tick !== undefined && tick === reported) TICKS.delete(String(id));
      return {
        id,
        student: h.eleve_id,
        date: keyOf(isoOf(h.date)),
        done: tick ?? reported,
        test: h.interrogation === true,
        subject: h.matiere || "",
        short_description: text.split("\n")[0] || "",
        description: text,
        documents: (Array.isArray(h.documents) ? h.documents : []).filter((d) => d && d.id !== undefined && d.id !== null),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

// One colour per subject name, for the subjects EcoleDirecte gives no colour to (grades, homework).
export const SUBJECT_COLORS = ["#2f6fed", "#e8590c", "#2b8a3e", "#ae3ec9", "#c92a2a", "#1098ad", "#e67700", "#5f3dc4", "#d6336c", "#0b7285"];
export const subjectHue = (name) => {
  let h = 0;
  for (const ch of String(name || "").toLowerCase()) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return SUBJECT_COLORS[h % SUBJECT_COLORS.length];
};

export const FOCUS_SELECTOR = "[data-action], [data-entity], .open-panel";
export const focusKey = (el) => {
  const data = Object.entries({ ...el.dataset });
  return data.length ? `${el.tagName}|${JSON.stringify(data)}` : "";
};

// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
export const ecoledirecteTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};

export class EcoleDirecteBase extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._html = "";
    this._toggled = new Map();
    this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
    // No rewrite of the card between the press and the release: Home Assistant updates the card several times a
    // second, and a rewrite under the pointer replaces the element pressed, so that the click lands on the card
    // itself and does nothing. The pending render is done once released (after the click).
    this._onPressStart = () => {
      this._byPointer = true;
      this._pressing = true;
      window.addEventListener("pointerup", this._onPressEnd, true);
      window.addEventListener("pointercancel", this._onPressEnd, true);
    };
    this._onPressEnd = () => {
      window.removeEventListener("pointerup", this._onPressEnd, true);
      window.removeEventListener("pointercancel", this._onPressEnd, true);
      setTimeout(() => {
        this._pressing = false;
        if (!this._dirty) return;
        this._dirty = false;
        this._update();
      }, 0);
    };
    this.shadowRoot.addEventListener("pointerdown", this._onPressStart);
    // Enter / Space on an element with the button role acts as a click, as on a <button>.
    this.shadowRoot.addEventListener("keydown", (ev) => {
      // The focus is kept across rewrites for the keyboard only (no focus ring after a mouse click or a tap).
      this._byPointer = false;
      if ((ev.key !== "Enter" && ev.key !== " ") || ev.target?.getAttribute?.("role") !== "button") return;
      ev.preventDefault();
      ev.target.click();
    });
    // Escape closes the popup, listened on the window while it is open.
    this._onKey = (ev) => {
      if (ev.key !== "Escape" || !this._popup) return;
      ev.stopPropagation();
      this._closePopup();
    };
  }

  // The school closure changed after the state update that asked for it.
  _schoolRedraw() {
    this._lastDeps = null;
    this._update();
  }

  set hass(hass) {
    this._hass = hass;
    schoolNotice(this);
    const deps = this._deps();
    const prev = this._lastDeps;
    if (deps && prev && deps.length === prev.length && deps.every((d, i) => d === prev[i])) return;
    this._lastDeps = deps;
    this._update();
  }

  get hass() {
    return this._hass;
  }

  // What a render reads from hass: registries, language, theme, the students' states, and the minute (the lesson
  // going on and its progress move on their own).
  _deps() {
    const h = this._hass;
    if (!h || !this._config) return null;
    const { students } = findStudents(h, this._config);
    if (!students) return null;
    const ids = students.flatMap(studentIds);
    return [h.entities, h.devices, h.language, h.locale, h.themes?.darkMode, ecoledirectePanelOf(h)?.[0], this._closure, Math.floor(now() / 60000), ...ids.map((id) => h.states[id])];
  }

  // A click elsewhere on the page folds the sections back to their defaults and closes the popup.
  connectedCallback() {
    this._onOutside ??= (ev) => {
      if ((!this._toggled.size && !this._popup) || !isOutside(this, ev)) return;
      this._toggled = new Map();
      if (this._popup) this._closePopup();
      else this._update();
    };
    this._outside ??= watchOutside(this, (ev) => this._onOutside(ev));
    this._outside.on();
    if (this._popup) window.addEventListener("keydown", this._onKey);
    // A new width (or the web font loaded): the status pill is fitted again, in the next frame.
    if (typeof ResizeObserver === "function") {
      this._resize ??= new ResizeObserver((entries) => {
        // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
        const w = entries.at(-1).contentRect.width;
        if (w === this._fitWidth) return;
        this._fitWidth = w;
        cancelAnimationFrame(this._fitFrame);
        this._fitFrame = requestAnimationFrame(() => this._fitPill());
      });
      this._resize.observe(this);
    }
    document.fonts?.ready?.then(() => this._fitPill());
    // A list moved to the integration's Store arrived: drawn again.
    this._onStore ??= () => {
      this._lastDeps = null;
      this._html = "";
      this._update();
    };
    window.addEventListener(STORE_EVENT, this._onStore);
    // Back on the page after leaving it: rendered again in its default state.
    this._update();
    clearInterval(this._tick);
    this._tick = setInterval(() => {
      if (this._hass) this.hass = this._hass;
    }, 30000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
    this._tick = null;
    this._outside?.off();
    this._resize?.disconnect();
    this._fitWidth = null;
    window.removeEventListener("keydown", this._onKey);
    window.removeEventListener(STORE_EVENT, this._onStore);
    this._pressing = false;
    window.removeEventListener("pointerup", this._onPressEnd, true);
    window.removeEventListener("pointercancel", this._onPressEnd, true);
    // Left (another dashboard view, a conditional card hidden): back to the defaults, so that the card does not come
    // back unfolded or with its popup open.
    this._toggled = new Map();
    this._popup = null;
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...config };
    this.toggleAttribute?.("hide-title", config.show_title === false);
    this.toggleAttribute?.("hide-subtitle", config.show_subtitle === false);
    this._html = "";
    this._lastDeps = null;
    this._update();
  }

  _t(key, vars) {
    return t(this._hass, this._config, key, vars);
  }

  _locale() {
    return intlLocale(this._hass, this._config);
  }

  _s(id) {
    return id ? this._hass.states[id] : undefined;
  }

  // Writes the card, the same <ha-card> from one draw to the next: a new one stays empty until its own first render, a
  // moment later, and measuring the status pill or giving the focus back in between would lay the page out without the
  // card, which moves its scroll position.
  _fill(html) {
    const root = this.shadowRoot;
    const card = root.querySelector("ha-card");
    const next = card && document.createElement("template");
    if (next) next.innerHTML = html;
    const fresh = next?.content.querySelector("ha-card");
    if (!fresh) {
      root.innerHTML = html;
      return;
    }
    for (const { name } of [...card.attributes]) card.removeAttribute(name);
    for (const { name, value } of fresh.attributes) card.setAttribute(name, value);
    card.replaceChildren(...fresh.childNodes);
    const nodes = [...next.content.childNodes];
    for (const node of [...root.childNodes]) if (node !== card) node.remove();
    card.before(...nodes.slice(0, nodes.indexOf(fresh)));
    card.after(...nodes.slice(nodes.indexOf(fresh) + 1));
  }

  _update() {
    if (!this._hass || !this._config) return;
    // A press in progress: drawn once released (see _onPressStart).
    if (this._pressing) {
      this._dirty = true;
      return;
    }
    this.toggleAttribute?.("dark", !!this._hass.themes?.darkMode);
    let html = this._render();
    if (this._popup) {
      const popup = this._popupHtml();
      if (popup) html = html.replace(/<ha-card>([\s\S]*)<\/ha-card>\s*$/, (_, inner) => `<ha-card class="dialog-open">${inner}${popup}</ha-card>`);
      else this._popup = null;
    }
    if (html === this._html) return;
    const kept = this._popup || this._byPointer ? null : this._focusedSpot();
    this._html = html;
    this._fill(html);
    this._fitPill();
    if (kept) this._restoreFocus(kept);
    if (this._popup) this.shadowRoot.querySelector('.modal [data-action="popup_close"]')?.focus?.({ preventScroll: true });
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill goes right after the title only when the whole title and the whole label fit there; otherwise it
  // takes a line of its own under the subtitle (.below, the subtitle kept to one line, its whole text in its tooltip).
  // When the label does not fit that line either, or the banner has no room for the lines above its ground strip, the
  // pill keeps its dot only (.dot-only, back beside the title when the dot fits there). Measured after render, so that
  // it holds in every language.
  _measurePill() {
    const root = this.shadowRoot;
    if (!root?.querySelectorAll || typeof getComputedStyle !== "function") return;
    for (const t of root.querySelectorAll(".titles")) {
      const chip = t.querySelector(".trow > .chip");
      t.classList.remove("below", "dot-only");
      if (!chip?.getClientRects().length) continue;
      const row = chip.parentElement;
      const name = row.querySelector(".name");
      const fits = () => {
        let title = 0;
        if (name && getComputedStyle(name).display !== "none") {
          const cs = getComputedStyle(name);
          title = ecoledirecteTextWidth(name) + (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0) +
            (parseFloat(getComputedStyle(row).columnGap) || 0);
        }
        return title + chip.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05;
      };
      if (fits()) continue;
      t.classList.add("below");
      for (const sub of t.querySelectorAll(".sub:not(.closed), .status")) sub.title = sub.scrollWidth > sub.clientWidth ? sub.textContent.trim() : "";
      const text = chip.querySelector(".chip-text");
      const banner = t.closest(".banner");
      const tb = t.getBoundingClientRect();
      const bb = banner?.getBoundingClientRect();
      const ground = banner ? parseFloat(getComputedStyle(banner).getPropertyValue("--g")) || 0 : 0;
      const tall = !!bb && (tb.top < bb.top - 0.5 || tb.bottom > bb.bottom - ground + 0.5);
      if (!tall && !(text && ecoledirecteTextWidth(text) > text.getBoundingClientRect().width + 0.05)) continue;
      t.classList.add("dot-only");
      t.classList.remove("below");
      if (!fits()) t.classList.add("below");
    }
    fitScene(root, ".htext :is(.name, .sub, .status, .chip, .seg)", 0.5);
  }

  // The focused element, as what finds it again in the next render (its tag, data attributes and rank).
  _focusedSpot() {
    const el = this.shadowRoot.activeElement;
    if (!el?.dataset) return null;
    const key = focusKey(el);
    if (!key) return null;
    const index = this._focusables(key).indexOf(el);
    return index < 0 ? null : { key, index };
  }

  _focusables(key) {
    return [...this.shadowRoot.querySelectorAll(FOCUS_SELECTOR)].filter((n) => focusKey(n) === key);
  }

  _restoreFocus({ key, index }) {
    this._focusables(key)[index]?.focus?.({ preventScroll: true });
  }

  _onClick(ev) {
    // The click ends the press: what it changes is drawn at once.
    this._pressing = false;
    if (ev.detail === 0) this._byPointer = false;
    const path = ev.composedPath();
    const el = path.find((n) => n.dataset && (n.dataset.entity || n.dataset.action));
    if (!this._popup && now() - (this._popupClosedAt ?? 0) < CLOSE_GUARD_MS) {
      // The button to the panel is a link: its click stopped here, the browser would load the whole page.
      if (path.some((n) => n.className === "open-panel")) ev.preventDefault();
      ev.stopPropagation();
      return;
    }
    // Popup open: only its Close button, its links (the attachments, signed first) and the backdrop itself act.
    if (this._popup) {
      if (path.some((n) => n.tagName === "A")) return;
      ev.stopPropagation();
      const action = el?.dataset.action;
      if (action === "file") return this._openFile(el.dataset.path);
      if (action === "tick") return this._tick(el.dataset.student, el.dataset.id, el.dataset.done === "true");
      if (action === "popup_close" || (action === "popup_backdrop" && path[0] === el)) this._closePopup();
      return;
    }
    if (!el) return;
    ev.stopPropagation();
    const d = el.dataset;
    switch (d.action) {
      case "zoom":
        return this._toggleZoom(ev);
      case "student":
        this._student = d.id;
        return this._update();
      case "tab":
        this._tab = d.tab;
        if (this._setZoom && !this._zoomed) return this._setZoom(true);
        return this._update();
      case "day":
        this._day = d.day;
        return this._update();
      case "period":
        this._period = d.period;
        return this._update();
      case "toggle_section":
        this._toggled = new Map(this._toggled).set(d.section, !this._isCollapsed(d.section));
        return this._update();
      case "homework":
        return this._openPopup({ entity: d.entity, index: Number(d.index) });
      default:
        if (d.entity) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: d.entity }, bubbles: true, composed: true }));
    }
  }

  _openPopup(popup) {
    this._popup = popup;
    window.addEventListener("keydown", this._onKey);
    this._update();
  }

  // A homework document: served by the EcoleDirecte integration behind Home Assistant's login, so its path is signed
  // for a short while before it opens in a new tab.
  async _openFile(path) {
    if (!/^\/api\/ecole_directe\/document\/[^/]+$/.test(String(path || ""))) return;
    // The tab is opened during the click (later, Safari blocks it), without `noopener` (window.open then returns
    // null): the opener link is cut by hand before the signed address is loaded in it.
    const win = window.open("", "_blank");
    // The file opens in that tab later: cut its link back to this page (reverse tabnabbing).
    if (win) win.opener = null;
    try {
      const { path: signed } = await this._hass.callWS({ type: "auth/sign_path", path, expires: 60 });
      if (win) win.location.href = signed;
      else window.open(signed, "_blank", "noopener");
    } catch (_err) {
      win?.close();
    }
  }

  // Ticks a homework off (or back) through the integration's `devoir_effectue` action; shown at once, kept until the
  // integration's next refresh reports it.
  async _tick(student, id, done) {
    if (!student || !id) return;
    TICKS.set(String(id), done);
    this._update();
    // The integration's own card sends the ids as EcoleDirecte gives them (numbers); a data attribute reads them as text.
    const num = (v) => (/^\d+$/.test(String(v)) ? Number(v) : v);
    try {
      await this._hass.callService("ecole_directe", "devoir_effectue", { eleve_id: num(student), devoir_id: num(id), effectue: done });
    } catch (_err) {
      TICKS.delete(String(id));
      this._update();
    }
  }

  _closePopup() {
    this._popup = null;
    this._popupClosedAt = now();
    window.removeEventListener("keydown", this._onKey);
    this._update();
  }

  _toggleZoom() {}

  // ── Data of the student shown ──
  // The students of the card, the one shown and its days, or the error card.
  _context() {
    const found = findStudents(this._hass, this._config);
    if (found.error) return { error: this._errorCard(found.error, found.ref) };
    const s = this._current(found.students);
    return { students: found.students, s, days: this._days(s) };
  }

  _current(students) {
    return students.find((s) => s.id === this._student) || students[0];
  }

  // The sensors of the student's day: today's and the next school day's timetable, the whole homework list.
  _pick(s) {
    const today = todayKey();
    const ids = s.lists.lessons || [];
    return {
      lessons_today: pickLessons(this._hass, ids, "today", today),
      lessons_next_day: pickLessons(this._hass, ids, "next_day", today),
      homework: pickHomework(this._hass, s.lists.homework || []),
    };
  }

  // Today's lessons, and the next school day's (EcoleDirecte's « jour suivant » sensor).
  _days(s) {
    const e = this._pick(s);
    const today = todayKey();
    const todays = lessonsOf(this._hass, this._s(e.lessons_today)).filter((l) => !l.day || l.day === today);
    const next = lessonsOf(this._hass, this._s(e.lessons_next_day));
    const nextKey = next[0]?.day || String(this._s(e.lessons_next_day)?.attributes?.Date || "").slice(0, 10) || addDays(today, 1);
    this._lastDays = { today, todays, nextKey, next: nextKey === today ? [] : next, ...e };
    return this._lastDays;
  }

  // The day the timetable opens on: today while a lesson is still to come or going on, else the next school day.
  _autoDay(days) {
    const t0 = now();
    return days.todays.some((l) => !l.canceled && l.end_ms > t0) ? "today" : "next";
  }

  // The lesson going on or the next one (not canceled), today or else on the next school day, with the changes of
  // that day still to come.
  _nextLesson(s, days) {
    const t0 = now();
    const upcoming = (ls) => ls.filter((l) => l.end_ms > t0);
    let day = "today";
    let rest = upcoming(days.todays);
    if (!rest.some((l) => !l.canceled)) {
      day = "next";
      rest = days.next;
    }
    const lesson = rest.find((l) => !l.canceled);
    const changes = rest.filter((l) => l !== lesson && (l.canceled || l.changed));
    const entity = day === "today" ? days.lessons_today : days.lessons_next_day;
    return { day, lesson, changes, entity };
  }

  // What the picture shows (see sceneSvg).
  _sceneState(s, days, next) {
    if (next.lesson && lessonState(next.lesson, now()).running) return "class";
    if (next.changes.some((l) => l.canceled)) return "canceled";
    const hw = this._homework(s, days).filter((h) => keyOf(h.date) === days.nextKey);
    if (hw.some((h) => !h.done)) return "homework";
    if (hw.length) return "done";
    return "idle";
  }

  // Picture, current or next lesson, the changes of that day still to come and the homework for the next school day.
  _hero(s, days) {
    const locale = this._locale();
    const tr = (k) => this._t(k);
    const next = this._nextLesson(s, days);
    const l = next.lesson;
    const lines = [];
    if (l) {
      const st = lessonState(l, now());
      const start = l.start_time || timeOf(l.start_at);
      const end = l.end_time || timeOf(l.end_at);
      const when = st.running
        ? this._t("now_until", { end })
        : next.day === "next"
          ? `${dayLabel(tr, locale, days.nextKey)} · ${start} – ${end}`
          : this._t("next_at", { start, end });
      const room = this._config.show_room !== false ? l.classroom || "" : "";
      lines.push(`<div class="line${st.running ? " accent" : ""}">${svgIcon("clock")}<span>${esc(when)}</span></div>`);
      if (room) lines.push(`<div class="line">${svgIcon("room")}<span>${esc(room)}</span></div>`);
    }
    for (const c of next.changes.slice(0, 2))
      lines.push(
        `<div class="alert-line ${c.canceled ? "crit" : "warn"}">${svgIcon(c.canceled ? "cancel" : "swap")}<span>${esc(`${c.start_time} ${c.lesson || "—"} — ${this._t(c.canceled ? "canceled" : "changed")}`)}</span></div>`,
      );
    if (days.homework) {
      const hw = this._homework(s, days).filter((h) => keyOf(h.date) === days.nextKey);
      const left = hw.filter((h) => !h.done).length;
      const text = !hw.length
        ? this._t("no_homework_for", { day: dayLabel(tr, locale, days.nextKey) })
        : left
          ? this._t("homework_left", { n: left, day: dayLabel(tr, locale, days.nextKey) })
          : this._t("homework_done", { day: dayLabel(tr, locale, days.nextKey) });
      lines.push(`<div class="line clickable" role="button" tabindex="0" data-action="tab" data-tab="homework">${svgIcon(left ? "homework" : "check")}<span>${esc(text)}</span></div>`);
    }
    const state = this._sceneState(s, days, next);
    const picture =
      this._config.show_picture !== false
        ? `<div class="picture clickable" role="button" tabindex="0" aria-label="${esc(this._t(`scene_${state}`))}" data-entity="${esc(next.entity || days.homework || "")}">${sceneSvg(state)}</div>`
        : "";
    const subject = l ? l.lesson || "—" : this._t("no_more_lessons");
    return `<div class="hero">${picture}<div class="info"><div class="big">${esc(subject)}</div>${lines.join("")}</div></div>`;
  }

  // The grades with a numeric mark, latest first (the `notes` attribute).
  _marks(s) {
    return edList(this._hass, this._s(s.entities.grades), "notes")
      .filter((x) => x && typeof x === "object" && !x.stored_in_store && parseNum(x.note) !== null)
      .map((x) => ({
        date: keyOf(isoOf(x.date)),
        subject: x.matiere || "",
        title: x.commentaire || "",
        mark: parseNum(x.note),
        scale: parseNum(x.sur) ?? 20,
        coefficient: parseNum(x.coefficient),
        class_average: parseNum(x.moyenne_classe),
        min: parseNum(x.min),
        max: parseNum(x.max),
        ignored: x.non_significatif === true,
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // The colour of a subject: the timetable's colour of a lesson of that name, else one picked from its name.
  _subjectColor(name, days) {
    const n = String(name || "").trim().toLowerCase();
    if (!n) return undefined;
    const d = days || this._lastDays;
    const l = [...(d?.todays || []), ...(d?.next || [])].find((x) => x.lesson.trim().toLowerCase() === n);
    return l?.background_color || subjectHue(n);
  }

  // Unread messages: the « Non lu » count of the messaging sensor (the student's, else the parent account's).
  _unread(s) {
    const st = this._s(s.entities.messages);
    if (!valid(st)) return 0;
    return parseNum(st.attributes?.["Non lu"]) ?? parseNum(String(st.state).split("/")[0]) ?? 0;
  }

  _homework(s, days) {
    return homeworkOf(this._hass, this._s((days || this._pick(s)).homework));
  }

  _iconState(days) {
    const t0 = now();
    const ls = [...days.todays.filter((l) => l.end_ms > t0), ...days.next];
    return ls.some((l) => l.canceled) ? "crit" : ls.some((l) => l.changed) ? "warn" : "";
  }

  // Status pill on the title row, in the colour of the header icon (`icon`, see _iconState / _bannerState): the
  // canceled lesson that makes it red, otherwise the homework still to do.
  _chip(s, days, icon) {
    const st = this._s((days || this._pick(s)).homework);
    if (!st) return "";
    if (!valid(st)) return this._chipHtml("idle", this._t("unavailable"), st.entity_id);
    if (icon === "crit") return this._chipHtml("crit", this._t("canceled"), st.entity_id);
    if (icon === "warn") return this._chipHtml("warn", this._t("changed"), st.entity_id);
    const todo = this._homework(s, days).filter((h) => !h.done).length;
    // The panel (no header icon): active while homework is left, ok once all is done.
    const cls = days ? icon || "accent" : todo ? "active" : "ok";
    return this._chipHtml(cls, todo ? this._t("to_do", { n: todo }) : this._t("all_done"), st.entity_id);
  }

  _chipHtml(cls, text, entity) {
    return `<span class="chip clickable ${cls}" role="button" tabindex="0" data-entity="${esc(entity)}" title="${esc(text)}" aria-label="${esc(text)}"><span class="dot"></span><span class="chip-text">${esc(text)}</span></span>`;
  }

  _subtitle(s) {
    const p = this._s(s.entities.class);
    if (!valid(p)) return "";
    return [p.attributes?.classe, p.attributes?.etablissement].filter(Boolean).join(" · ");
  }

  // What the banner shows (see deskSvg), its status line, the entity that line opens and the icon's state colour.
  _bannerState(s, days) {
    const e = s.entities;
    const locale = this._locale();
    const tr = (k) => this._t(k);
    const day = dayLabel(tr, locale, days.nextKey);
    const hw = this._homework(s, days).filter((h) => keyOf(h.date) === days.nextKey);
    const left = hw.filter((h) => !h.done).length;
    const alert = this._iconState(days);
    const next = this._nextLesson(s, days);
    const running = !!(next.lesson && lessonState(next.lesson, now()).running);
    const pick = (scene, text, entity, calm) => ({ scene, text, entity, icon: alert || (running ? "" : calm) });
    if (left) return { ...pick("homework", this._t("homework_left", { n: left, day }), days.homework, ""), count: left };
    // A grade of the last three days (EcoleDirecte dates a grade by its test, published a few days later at most).
    const g = this._marks(s).find((x) => x.date >= addDays(days.today, -2));
    if (g) {
      const value = fmtNum(g.mark, locale);
      const text = this._t("new_grade", { grade: `${value}/${fmtNum(parseNum(g.scale) ?? 20, locale)}` });
      return { ...pick("grade", text, e.grades, ""), stamp: value.slice(0, 4) };
    }
    // Unread messages.
    const unread = this._unread(s);
    if (unread) return { ...pick("message", this._t("unread_messages", { n: unread }), e.messages, ""), count: unread };
    if (hw.length) return pick("done", this._t("homework_done", { day }), days.homework, "ok");
    return pick("none", days.homework ? this._t("no_homework_for", { day }) : "", days.homework, "idle");
  }

  // The subtitle: the class, then the school closure, which stays whole while the class is cut first.
  _subHtml(sub) {
    const c = this._closure;
    if (!c) return sub ? `<div class="sub">${esc(sub)}</div>` : "";
    return `<div class="sub closed" title="${esc([sub, c.full].filter(Boolean).join(" · "))}">${sub ? `<span class="who">${esc(sub)} ·</span>` : ""}<span>${sub ? " " : ""}${esc(c.text)}</span></div>`;
  }

  _header(s, students, days) {
    const c = this._config;
    // The title is the student shown (the one of the selected tab when the card shows several).
    const title = (students.length === 1 && c.title) || studentName(this._hass, s);
    const sub = this._subtitle(s);
    if (c.illustration !== false) return this._banner(s, days, title, sub);
    const state = this._iconState(days);
    return `
      <div class="header">
        <div class="type-icon${state ? ` ${state}` : ""}">${svgIcon("school")}</div>
        <div class="titles">
          <div class="trow"><div class="name">${esc(title)}</div>${this._chip(s, days, state)}</div>
          ${this._subHtml(sub)}
        </div>
        ${this._openPanel()}${this._zoomButton()}
      </div>`;
  }

  // The illustrated header: the icon and the texts on the wall, the desk at the right, the parquet under it all.
  _banner(s, days, title, sub) {
    const b = this._bannerState(s, days);
    const hwState = this._s(days.homework);
    const unavailable = hwState && !valid(hwState) && b.scene === "none";
    const text = unavailable ? this._t("unavailable") : b.text;
    const icon = unavailable ? "idle" : b.icon;
    const status = text
      ? b.entity
        ? `<div class="status clickable" role="button" tabindex="0" data-entity="${esc(b.entity)}" title="${esc(text)}">${esc(text)}</div>`
        : `<div class="status">${esc(text)}</div>`
      : "";
    const zoom = this._zoomButton();
    const open = this._openPanel();
    return `
      <div class="banner${isNight(this._hass, this._config) ? " night" : ""}${zoom || open ? " zoomable" : ""}${zoom && open ? " two" : ""}">
        ${deskSvg(b.scene, isNight(this._hass, this._config), b.stamp, b.count, this._closure?.scene)}
        <div class="htext">
          <div class="type-icon${icon ? ` ${icon}` : ""}">${svgIcon("school")}</div>
          <div class="titles">
            <div class="trow"><div class="name">${esc(title)}</div>${this._chip(s, days, icon)}</div>
            ${this._subHtml(sub)}
            ${status}
          </div>
        </div>
        ${open}${zoom}
      </div>`;
  }

  _bannerStyle() {
    return this._config.illustration === false ? "" : BANNER_STYLE;
  }

  // The header's round button that opens the sidebar panel, wherever `panel_custom` puts it. Nothing without the panel:
  // Home Assistant leaves out of `hass.panels` the ones the user cannot open.
  _openPanel() {
    const path = ecoledirectePanelOf(this._hass)?.[0];
    if (!path) return "";
    const label = esc(this._t("open_panel"));
    return `<a class="open-panel" data-focus="open-panel" href="/${esc(path)}" title="${label}" aria-label="${label}">${svgIcon("open")}</a>`;
  }

  _zoomButton() {
    return "";
  }

  // One text tab per student when the card shows several.
  _studentTabs(s, students) {
    if (students.length < 2) return "";
    return `<div class="tabs students" role="tablist" aria-label="${esc(this._t("students"))}">${students
      .map(
        (x) =>
          `<button class="tab" role="tab" data-action="student" data-id="${esc(x.id)}" aria-selected="${x === s}">${esc(studentName(this._hass, x))}</button>`,
      )
      .join("")}</div>`;
  }

  _errorCard(key, ref) {
    const text = key === "unknown_device" ? `${this._t(key)}: ${ref}` : this._t(key);
    return `<style>${BASE_STYLE}</style><ha-card><div class="warning">${esc(text)}</div></ha-card>`;
  }

  // ── Lessons ──
  _lesson(l, entity, { compact = false } = {}) {
    const c = this._config;
    const st = lessonState(l, now());
    const cls = st.canceled ? "canceled" : st.running ? "now" : l.changed ? "changed" : "";
    const meta = [];
    if (c.show_room !== false && l.classroom) meta.push(`<span>${svgIcon("room")}${esc(l.classroom)}</span>`);
    const teacher = l.teacher_name;
    if (c.show_teacher !== false && teacher && !compact) meta.push(`<span class="narrow-hide">${svgIcon("teacher")}${esc(teacher)}</span>`);
    const chip = st.canceled
      ? this._tag("crit", this._t("canceled"), "cancel")
      : l.changed
        ? this._tag("warn", this._t("changed"), "swap")
        : st.running
          ? this._tag("ok", this._t("now"))
          : l.exempt
            ? this._tag("idle", this._t("exempt"))
            : "";
    const subject = l.lesson || "—";
    const label = [l.start_time, subject, st.canceled ? this._t("canceled") : l.changed ? this._t("changed") : ""].filter(Boolean).join(", ");
    const classes = ["lesson", cls || (st.past ? "past" : "")].filter(Boolean).join(" ");
    return `<div class="${classes}" style="--sc:${colorOf(l.background_color)}" role="button" tabindex="0" data-entity="${esc(entity)}" aria-label="${esc(label)}">
        <div class="time"><span>${esc(l.start_time || timeOf(l.start_at))}</span><span class="end">${esc(l.end_time || timeOf(l.end_at))}</span>${st.running ? '<span class="pulse"></span>' : ""}</div>
        <div class="stripe"></div>
        <div class="body"><div class="subj">${esc(subject)}</div>${meta.length ? `<div class="meta">${meta.join("")}</div>` : ""}${
          st.running ? `<div class="progress" role="progressbar" aria-valuenow="${st.progress}" aria-valuemin="0" aria-valuemax="100"><div style="width:${st.progress}%"></div></div>` : ""
        }</div>
        ${chip}
      </div>`;
  }

  _tag(cls, text, icon) {
    return `<span class="chip ${cls}" title="${esc(text)}">${icon ? svgIcon(icon) : '<span class="dot"></span>'}<span class="chip-text">${esc(text)}</span></span>`;
  }

  // The lessons of a day with the lunch break between the morning and the afternoon.
  _lessonList(lessons, entity) {
    const shown = this._config.show_canceled === false ? lessons.filter((l) => !l.canceled) : lessons;
    if (!shown.length) return `<div class="empty">${esc(this._t("no_lessons"))}</div>`;
    const out = [];
    shown.forEach((l, i) => {
      if (isLunchBreak(shown[i - 1], l)) out.push(`<div class="break">${svgIcon("food")}<span>${esc(this._t("lunch_break"))}</span></div>`);
      out.push(this._lesson(l, entity));
    });
    return `<div class="lessons">${out.join("")}</div>`;
  }

  // ── Homework ──
  _hwItem(h, index, entity, days) {
    const status = this._t(h.done ? "done" : "not_done");
    return `<div class="hw${h.done ? " done" : ""}" style="--sc:${colorOf(this._subjectColor(h.subject, days))}" role="button" tabindex="0" data-action="homework" data-entity="${esc(entity)}" data-index="${index}" aria-label="${esc(`${h.subject || "—"}, ${status}`)}">
        ${svgIcon(h.done ? "check" : "circle")}
        <div class="main"><div class="subj"><span class="sdot"></span><span>${esc(h.subject || "—")}</span>${h.test ? this._tag("warn", this._t("test")) : ""}${
          h.documents.length ? svgIcon("paperclip", "clip") : ""
        }</div>${
          h.short_description || h.description ? `<div class="desc">${esc(h.short_description || h.description)}</div>` : ""
        }</div>
        <span></span>
      </div>`;
  }

  _popupHtml() {
    const { entity, index } = this._popup;
    const h = homeworkOf(this._hass, this._s(entity))[index];
    if (!h) return "";
    const locale = this._locale();
    const due = keyOf(h.date);
    const files = h.documents.length
      ? `<div class="files"><div class="label"><span>${esc(this._t("files"))}</span></div>${h.documents
          .map(
            (f) =>
              `<button class="flink" data-action="file" data-path="/api/ecole_directe/document/${esc(encodeURIComponent(f.id))}">${svgIcon("paperclip")}<span>${esc(f.libelle || this._t("files"))}</span></button>`,
          )
          .join("")}</div>`
      : "";
    const tick =
      h.student && h.id !== undefined && h.id !== null
        ? `<button class="btn" data-action="tick" data-student="${esc(h.student)}" data-id="${esc(h.id)}" data-done="${!h.done}">${svgIcon(h.done ? "circle" : "check")}<span>${esc(
            this._t(h.done ? "mark_not_done" : "mark_done"),
          )}</span></button>`
        : "";
    return `<div class="backdrop" data-action="popup_backdrop">
        <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(h.subject || "—")}">
          <div class="m-title" style="--sc:${colorOf(this._subjectColor(h.subject))}"><span class="sdot"></span><span>${esc(h.subject || "—")}</span></div>
          <div class="m-sub">${due ? `<span>${esc(this._t("due", { day: dayLabel((k) => this._t(k), locale, due) }))}</span>` : ""}${this._tag(
            h.done ? "ok" : "active",
            this._t(h.done ? "done" : "not_done"),
          )}${h.test ? this._tag("warn", this._t("test")) : ""}</div>
          <div class="msg">${esc(h.description || "")}</div>
          ${files}
          <div class="modal-actions">${tick}<button class="btn" data-action="popup_close">${svgIcon("close")}<span>${esc(this._t("close"))}</span></button></div>
        </div>
      </div>`;
  }
}
