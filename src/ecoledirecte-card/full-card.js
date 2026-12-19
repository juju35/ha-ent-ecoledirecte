// ---------------------------------------------------------------------------
// Full card
// ---------------------------------------------------------------------------
import { DEFAULT_COLLAPSED, DEFAULT_MAX_GRADES, TABS, TAB_ICONS, esc, valid } from "./core.js";
import { dayLabel, keyOf, shortDay, timeOf } from "./dates.js";
import { colorOf, fmtNum, fmtMoney, gradeClass, parseNum, svgIcon } from "./numbers.js";
import { BASE_STYLE, DIALOG_STYLE, FULL_STYLE } from "./styles.js";
import { SCENE_STYLE } from "./picture.js";
import { EcoleDirecteBase, isoOf } from "./lessons.js";
import { edList, edLoading } from "./store.js";

export class EcoleDirecteCard extends EcoleDirecteBase {
  static getConfigElement() {
    return document.createElement("ecoledirecte-card-editor");
  }

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 9;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  _tabs() {
    const c = this._config.tabs;
    const tabs = (Array.isArray(c) ? c : c ? [c] : TABS).filter((x) => TABS.includes(x));
    return tabs.length ? tabs : TABS;
  }

  _isCollapsed(key) {
    if (this._toggled.has(key)) return this._toggled.get(key);
    const c = this._config.collapsed ?? DEFAULT_COLLAPSED;
    return (Array.isArray(c) ? c : [c]).includes(key);
  }

  _sectionTitle(key, icon, label, count = "") {
    const closed = this._isCollapsed(key);
    return `<div class="section-title" role="button" tabindex="0" data-action="toggle_section" data-section="${key}" aria-expanded="${!closed}">${svgIcon(icon)}<span>${esc(
      label,
    )}</span>${count !== "" ? `<span class="count">· ${esc(count)}</span>` : ""}${svgIcon("chevron_down", "chevron")}</div>`;
  }

  _section(key, icon, label, body, count = "") {
    return `<div class="section">${this._sectionTitle(key, icon, label, count)}${this._isCollapsed(key) ? "" : body}</div>`;
  }

  _render() {
    const ctx = this._context();
    if (ctx.error) return ctx.error;
    const { students, s, days } = ctx;
    const tabs = this._tabs();
    const tab = tabs.includes(this._tab) ? this._tab : tabs.includes(this._config.default_tab) ? this._config.default_tab : tabs[0];
    const todo = this._homework(s, days).filter((h) => !h.done).length;
    const tabBar =
      tabs.length > 1
        ? `<div class="tabs sections" role="tablist" aria-label="${esc(this._t("sections"))}">${tabs
            .map(
              (x) =>
                `<button class="tab" role="tab" data-action="tab" data-tab="${x}" aria-selected="${x === tab}">${svgIcon(TAB_ICONS[x])}<span>${esc(this._t(x))}</span>${
                  x === "homework" && todo ? `<span class="badge">${todo}</span>` : ""
                }</button>`,
            )
            .join("")}</div>`
        : "";
    const body = {
      timetable: () => this._timetable(s, days),
      homework: () => this._homeworkTab(s, days),
      grades: () => this._grades(s, { days }),
      school_life: () => this._schoolLife(s),
    }[tab]();
    return `<style>${BASE_STYLE}${SCENE_STYLE}${FULL_STYLE}${DIALOG_STYLE}${this._bannerStyle()}</style>
      <ha-card>
        ${this._header(s, students, days)}
        ${this._studentTabs(s, students)}
        <div class="content hero-wrap">${this._hero(s, days)}</div>
        ${tabBar}
        <div class="content">${body}</div>
      </ha-card>`;
  }

  _timetable(s, days) {
    if (!days.lessons_today && !days.lessons_next_day) return `<div class="empty">${esc(this._t("no_lessons"))}</div>`;
    const locale = this._locale();
    const day = this._day === "today" || this._day === "next" ? this._day : this._autoDay(days);
    const lessons = day === "today" ? days.todays : days.next;
    const entity = day === "today" ? days.lessons_today : days.lessons_next_day;
    const tr = (k) => this._t(k);
    const btn = (key, label) =>
      `<button class="btn" data-action="day" data-day="${key}" aria-pressed="${day === key}">${esc(label)}</button>`;
    if (!lessons.length && edLoading(this._s(entity), "Emploi du temps"))
      return `<div class="daybar">${btn("today", tr("today"))}${btn("next", dayLabel(tr, locale, days.nextKey))}</div><div class="empty">${esc(this._t("loading"))}</div>`;
    const real = lessons.filter((l) => !l.canceled);
    const hours = real.length ? `${real[0].start_time || timeOf(real[0].start_at)} – ${real.at(-1).end_time || timeOf(real.at(-1).end_at)}` : "";
    return `<div class="daybar">${btn("today", tr("today"))}${btn("next", dayLabel(tr, locale, days.nextKey))}${hours ? `<span class="hours">${esc(hours)}</span>` : ""}</div>
      ${this._lessonList(lessons, entity)}`;
  }

  _homeworkTab(s, days) {
    const entity = days.homework;
    if (!entity) return `<div class="empty">${esc(this._t("no_homework"))}</div>`;
    const all = this._homework(s, days);
    if (!all.length && edLoading(this._s(entity), "Devoirs")) return `<div class="empty">${esc(this._t("loading"))}</div>`;
    const shown = all.map((h, i) => [h, i]).filter(([h]) => this._config.show_done_homework !== false || !h.done);
    const todo = all.filter((h) => !h.done).length;
    const locale = this._locale();
    const tr = (k) => this._t(k);
    const summary = `<div class="summary">${this._tag(todo ? "active" : "ok", todo ? this._t("to_do", { n: todo }) : this._t("all_done"))}${
      all.length - todo ? this._tag("ok", this._t("done_count", { n: all.length - todo })) : ""
    }</div>`;
    if (!shown.length) return `${all.length ? summary : ""}<div class="empty">${esc(this._t("no_homework"))}</div>`;
    const groups = new Map();
    for (const item of shown) {
      const k = keyOf(item[0].date);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(item);
    }
    const html = [...groups]
      .map(([k, items]) => {
        const left = items.filter(([h]) => !h.done).length;
        return `<div class="hw-day"><div class="label">${svgIcon("calendar")}<span>${esc(k ? dayLabel(tr, locale, k) : "—")}</span>${
          left ? `<span class="aside">${esc(this._t("to_do", { n: left }))}</span>` : ""
        }</div><div class="hw-list">${items.map(([h, i]) => this._hwItem(h, i, entity, days)).join("")}</div></div>`;
      })
      .join("");
    return `${summary}${html}`;
  }

  // The terms of the year (`periodes` of the « Moyennes par période » sensor), oldest first, the year itself last.
  _periodList(s) {
    return edList(this._hass, this._s(s.entities.periods), "periodes")
      .filter((p) => p && typeof p === "object" && p.idPeriode !== undefined && !p.examenBlanc)
      .sort((a, b) => (a.annuel === b.annuel ? String(a.dateDebut || "").localeCompare(String(b.dateDebut || "")) : a.annuel ? 1 : -1));
  }

  // `brief`: the overall average and the latest grades alone (the panel's Today tab).
  _grades(s, { brief = false, days } = {}) {
    const locale = this._locale();
    const c = this._config;
    const e = s.entities;
    const parts = [];
    const avg = this._s(e.overall_average);
    const overall = valid(avg) ? parseNum(avg.state) : null;
    const classOverall = parseNum(avg?.attributes?.["Moyenne classe"]);
    if (overall !== null) {
      const period = avg.attributes?.["Période"];
      const cls = c.show_class_average !== false && classOverall !== null ? this._t("class_avg", { v: fmtNum(classOverall, locale) }) : "";
      parts.push(`<div class="overall ${gradeClass(overall)} clickable" role="button" tabindex="0" data-entity="${esc(e.overall_average)}">
          <div class="big">${esc(fmtNum(overall, locale))}<small>/20</small></div>
          <div class="what"><b>${esc(this._t("overall_average"))}</b>${[period, cls].filter(Boolean).length ? `<span>${esc([period, cls].filter(Boolean).join(" · "))}</span>` : ""}</div>
        </div>`);
    }
    if (e.grades) {
      const max = Number.isFinite(Number(c.max_grades)) && Number(c.max_grades) > 0 ? Number(c.max_grades) : DEFAULT_MAX_GRADES;
      const marks = this._marks(s).slice(0, max);
      const rows = marks.length
        ? `<div class="rows">${marks
            .map((g) => {
              const v = parseNum(g.mark);
              const out = parseNum(g.scale) ?? 20;
              const cl = parseNum(g.class_average);
              const coef = c.show_coefficient !== false ? parseNum(g.coefficient) : null;
              const t2 = [g.date ? shortDay(g.date, locale) : "", coef !== null && coef !== 1 ? this._t("coef", { v: fmtNum(coef, locale) }) : "", g.title].filter(Boolean).join(" · ");
              return `<div class="row clickable${g.ignored ? " ignored" : ""}" role="button" tabindex="0" data-entity="${esc(e.grades)}" style="--sc:${colorOf(this._subjectColor(g.subject, days))}">
                  <div class="main"><div class="t1"><span class="sdot"></span><span>${esc(g.subject || "—")}</span></div>${t2 ? `<div class="t2">${esc(t2)}</div>` : ""}</div>
                  <div class="end">${g.ignored ? `<small>${esc(this._t("not_counted"))}</small>` : ""}<span class="grade ${g.ignored ? "idle" : gradeClass(v, out)}">${esc(fmtNum(v, locale))}<small>/${esc(fmtNum(out, locale))}</small></span>${
                    c.show_class_average !== false && cl !== null ? `<small>${esc(this._t("class_avg", { v: fmtNum(cl, locale) }))}</small>` : ""
                  }</div>
                </div>`;
            })
            .join("")}</div>`
        : `<div class="empty">${esc(this._t(edLoading(this._s(e.grades), "notes") ? "loading" : "no_grades"))}</div>`;
      parts.push(this._section("grades", "star", this._t("latest_grades"), rows));
    }
    if (brief) return parts.join("");
    // Averages per subject of the current term (`Disciplines` of the overall average).
    const subjects = edList(this._hass, avg, "Disciplines").filter((x) => x && typeof x === "object" && parseNum(x.moyenne) !== null);
    if (subjects.length) {
      const pct = (x) => Math.max(0, Math.min(100, Math.round((x / 20) * 100)));
      const rows = `<div class="rows">${subjects
        .map((a) => {
          const v = parseNum(a.moyenne);
          const cl = parseNum(a.moyenneClasse);
          return `<div class="avg clickable ${gradeClass(v)}" role="button" tabindex="0" data-entity="${esc(e.overall_average)}" style="--sc:${colorOf(this._subjectColor(a.nom, days))}">
              <div class="s"><span class="sdot row-dot" style="width:8px;height:8px;border-radius:50%;background:var(--sc);flex:none"></span><span>${esc(a.nom || "—")}</span></div>
              <div class="track"><div class="fill" style="width:${pct(v)}%"></div>${
                c.show_class_average !== false && cl !== null ? `<div class="class" style="left:${pct(cl)}%" title="${esc(this._t("class_avg", { v: fmtNum(cl, locale) }))}"></div>` : ""
              }</div>
              <div class="v">${esc(fmtNum(v, locale))}</div>
            </div>`;
        })
        .join("")}</div>${c.show_class_average !== false ? `<div class="legend"><i></i><span>${esc(this._t("class_average"))}</span></div>` : ""}`;
      parts.push(this._section("averages", "average", this._t("averages"), rows));
    }
    // Overall average of each term, the current one first marked.
    const periods = c.show_periods !== false ? this._periodList(s) : [];
    if (periods.length) {
      const rows = `<div class="rows">${periods
        .map((p) => {
          const m = p.moyenne_generale || {};
          const v = parseNum(m.moyenneGenerale);
          const cl = parseNum(m.moyenneClasse);
          const t2 = [p.dateDebut && p.dateFin ? `${shortDay(keyOf(isoOf(p.dateDebut)), locale)} – ${shortDay(keyOf(isoOf(p.dateFin)), locale)}` : "", c.show_class_average !== false && cl !== null ? this._t("class_avg", { v: fmtNum(cl, locale) }) : ""]
            .filter(Boolean)
            .join(" · ");
          return `<div class="row clickable" role="button" tabindex="0" data-entity="${esc(e.periods)}">
              <div class="main"><div class="t1"><span>${esc(p.nomPeriode || p.codePeriode || "—")}</span>${p.cloture ? this._tag("idle", this._t("status_closed")) : ""}</div>${t2 ? `<div class="t2">${esc(t2)}</div>` : ""}</div>
              <div class="end">${v !== null ? `<span class="grade ${gradeClass(v)}">${esc(fmtNum(v, locale))}<small>/20</small></span>` : `<small>—</small>`}</div>
            </div>`;
        })
        .join("")}</div>`;
      parts.push(this._section("periods", "calendar", this._t("periods"), rows, String(periods.length)));
    }
    // Skill-based evaluations: one chip per skill, in the colour of its level (1 not reached … 4 exceeded).
    const evals = edList(this._hass, this._s(e.evaluations), "Evaluations").filter(
      (x) => x && typeof x === "object" && Array.isArray(x.elements_programme) && x.elements_programme.length,
    );
    if (evals.length) {
      const LEVEL = { 1: "crit", 2: "warn", 3: "ok", 4: "ok" };
      const ABBR = { 1: "NA", 2: "PA", 3: "A", 4: "D" };
      const rows = `<div class="rows">${evals
        .slice()
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
        .map((ev) => {
          const k = keyOf(isoOf(ev.date));
          const acq = ev.elements_programme
            .filter((a) => a && typeof a === "object")
            .map((a) => {
              const n = Number(a.level);
              const label = this._t(`level_${n}`) === `level_${n}` ? String(a.valeur || "?") : this._t(`level_${n}`);
              return `<span class="chip ${LEVEL[n] || "idle"}" title="${esc([a.competence, label].filter(Boolean).join(" — "))}">${esc(ABBR[n] || "?")}</span>`;
            })
            .join("");
          return `<div class="row clickable" role="button" tabindex="0" data-entity="${esc(e.evaluations)}">
              <div class="main"><div class="t1"><span>${esc(ev.matiere || "—")}</span></div><div class="t2">${esc([ev.devoir, k ? shortDay(k, locale) : ""].filter(Boolean).join(" · "))}</div></div>
              <div class="acq">${acq}</div>
            </div>`;
        })
        .join("")}</div>`;
      parts.push(this._section("evaluations", "eval", this._t("evaluations"), rows));
    }
    return parts.join("") || `<div class="empty">${esc(this._t("no_grades"))}</div>`;
  }

  // The wallets of the student and of the account: their name (the sensor's, without the device's) and balance.
  _wallets(s) {
    return (s.lists.wallet || [])
      .map((id) => this._s(id))
      .filter(valid)
      .map((st) => {
        const dev = this._hass.devices?.[this._hass.entities?.[st.entity_id]?.device_id]?.name || "";
        const name = String(st.attributes?.friendly_name || "").replace(dev, "").trim() || this._t("wallet");
        return { id: st.entity_id, name, value: parseNum(st.state), unit: st.attributes?.unit_of_measurement || "EUR" };
      })
      .filter((w) => w.value !== null);
  }

  // `tilesOnly`: the counters alone (the panel's Today tab).
  _schoolLife(s, { tilesOnly = false } = {}) {
    const e = s.entities;
    const locale = this._locale();
    const items = (role, attr) => edList(this._hass, this._s(e[role]), attr).filter((a) => a && typeof a === "object" && !a.stored_in_store);
    const absences = items("absences", "Absences");
    const delays = items("delays", "Retards");
    const punishments = items("punishments", "Sanctions");
    const encouragements = items("encouragements", "Encouragements");
    const unjustified = (list) => list.filter((a) => a.justifie === false).length;
    const unread = this._unread(s);
    const wallets = this._wallets(s);
    const tile = (id, icon, label, v, cls = "") =>
      id
        ? `<div class="tile clickable ${cls}" role="button" tabindex="0" data-entity="${esc(id)}"><div class="k">${svgIcon(icon)}<span>${esc(label)}</span></div><div class="v">${esc(v)}</div></div>`
        : "";
    const tiles = [
      tile(e.absences, "absence", this._t("absences"), absences.length, unjustified(absences) ? "warn" : ""),
      tile(e.delays, "delay", this._t("delays"), delays.length, unjustified(delays) ? "warn" : ""),
      tile(e.punishments, "gavel", this._t("punishments"), punishments.length, punishments.length ? "crit" : ""),
      tile(e.encouragements, "star", this._t("encouragements"), encouragements.length, encouragements.length ? "ok" : ""),
      tile(e.messages, "mail", this._t("messages"), unread, unread ? "active" : ""),
      ...wallets.map((w) => tile(w.id, "wallet", w.name, fmtMoney(w.value, w.unit, locale), w.value < 0 ? "crit" : w.value < 5 ? "warn" : "")),
    ];
    const parts = [`<div class="tiles">${tiles.join("")}</div>`];
    if (tilesOnly) return parts[0];
    const empty = `<div class="empty">${esc(this._t("nothing"))}</div>`;
    const rows = (list, fn) => (list.length ? `<div class="rows">${list.map(fn).join("")}</div>` : empty);
    const when = (a) => a.display_date || (keyOf(isoOf(a.date)) ? shortDay(keyOf(isoOf(a.date)), locale) : "");
    const justified = (a) =>
      a.justifie === true ? this._tag("ok", this._t("justified")) : a.justifie === false ? this._tag("warn", this._t("not_justified")) : "";
    const record = (entity, withStatus) => (a) =>
      `<div class="row clickable" role="button" tabindex="0" data-entity="${esc(entity)}"><div class="main"><div class="t1"><span>${esc(
        (withStatus ? when(a) : a.libelle || a.motif) || "—",
      )}</span></div><div class="t2">${esc(
        (withStatus ? [a.motif, a.commentaire] : [when(a), a.libelle ? a.motif : "", a.commentaire]).filter(Boolean).join(" · "),
      )}</div></div>${withStatus && justified(a) ? `<div class="end">${justified(a)}</div>` : ""}</div>`;
    const sorted = (list) => list.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const pendingCount = (list) => (unjustified(list) ? this._t("not_justified_count", { n: unjustified(list) }) : "");
    if (e.absences) parts.push(this._section("absences", "absence", this._t("absences"), rows(sorted(absences), record(e.absences, true)), pendingCount(absences)));
    if (e.delays) parts.push(this._section("delays", "delay", this._t("delays"), rows(sorted(delays), record(e.delays, true)), pendingCount(delays)));
    if (e.punishments) parts.push(this._section("punishments", "gavel", this._t("punishments"), rows(sorted(punishments), record(e.punishments, false))));
    if (e.encouragements) parts.push(this._section("encouragements", "star", this._t("encouragements"), rows(sorted(encouragements), record(e.encouragements, false))));
    return parts.join("");
  }
}
