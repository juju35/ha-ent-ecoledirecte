// The optional sidebar panel, from the mock EcoleDirecte states (clock frozen on Tuesday 17 November 2026, 10:20).
import assert from "node:assert/strict";
import { test } from "node:test";
import { config, devices, entities, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const pc = load();
const hass = { entities, devices, states, config, language: "en", callService() {} };

const open = (config = {}, path = "") => {
  const panel = new pc.EcoleDirectePanel();
  panel.hass = hass;
  panel.route = { prefix: "/ecoledirecte", path };
  panel.panel = { config };
  return panel;
};
const html = (p) => p.shadowRoot.innerHTML;
const click = (p, dataset) => p.shadowRoot.listeners.click({ composedPath: () => [{ dataset }], stopPropagation() {} });

test("the panel is defined by the same bundle, the cards do not need it", () => {
  assert.ok(pc.EcoleDirectePanel);
  assert.ok(pc.EcoleDirecteCard);
  assert.ok(!pc.window.customCards.some((c) => c.type === "ecoledirecte-panel"), "the panel is not offered as a card");
});

test("the Today tab shows the student, the next lesson, the homework, the grades and the school life", () => {
  const out = html(open());
  assert.match(out, /<ha-menu-button>/);
  assert.match(out, /class="pbar banner at-today"/);
  assert.doesNotMatch(out, /class="welcome"|class="toolbar"/, "the illustrated bar replaces the toolbar and the welcome line");
  assert.match(out, /Alex Moreau/);
  assert.match(out, /aria-selected="true"><span>Today</);
  assert.match(out, /class="hero"/);
  assert.match(out, /Latest grades/);
  assert.match(out, /class="tiles"/);
  assert.doesNotMatch(out, /data-action="toggle_section"/, "sections do not fold on the panel");
  assert.doesNotMatch(out, /2ème Trimestre/, "the terms are on the Grades tab only");
});

test("the tab comes from the address and goes back to it", () => {
  const p = open({}, "/grades");
  assert.match(html(p), /data-tab="grades" aria-selected="true"/);
  assert.match(html(p), /Averages/);
  assert.match(html(p), /2ème Trimestre/);
  click(p, { action: "tab", tab: "school_life" });
  assert.match(html(p), /data-tab="school_life" aria-selected="true"/);
  assert.match(html(p), /class="content cols"/);
  click(p, { action: "tab", tab: "nope" });
  assert.match(html(p), /data-tab="school_life" aria-selected="true"/);
});

test("the timetable shows today and the next school day side by side", () => {
  const out = html(open({}, "/timetable"));
  assert.equal((out.match(/class="lessons"/g) || []).length, 2);
});

test("several students: one button each in the toolbar, the YAML config picks them", () => {
  const p = open();
  assert.match(html(p), /data-action="student" data-id="ed_sam"/);
  click(p, { action: "student", id: "ed_sam" });
  assert.match(html(p), /<div class="name">Sam Moreau</);
  assert.doesNotMatch(html(open({ device: "Sam Moreau" })), /data-action="student"/);
});

test("the homework popup opens inside the page", () => {
  const p = open({ device: "Alex Moreau" }, "/homework");
  click(p, { action: "homework", entity: "sensor.ed_alex_moreau_devoirs", index: "0" });
  assert.match(html(p), /class="backdrop"[\s\S]*<\/div>\s*$/);
});

test("the top bar is the illustrated banner, the student shown as its title", () => {
  const p = open();
  const bar = html(p).match(/<div class="pbar[\s\S]*?<div class="tabs sections"/)[0];
  assert.match(bar, /<ha-menu-button>/);
  assert.match(bar, /class="hd-back"/);
  assert.match(bar, /class="hd-scene today"/, "the scene of the tab");
  // The pill and the icon in the cards' colours: red for the canceled lesson of the mock day, else the homework left.
  assert.match(bar, /<div class="type-icon crit">/);
  assert.match(bar, /<div class="name">Alex Moreau<\/div><span class="chip clickable crit"[^>]*>.*?Canceled/);
  assert.match(bar, /<div class="sub">[^<]*·[^<]*<\/div>/, "the class and the school under the name");
  assert.match(bar, /<div class="seg" role="group" aria-label="Students"><button data-action="student" data-id="ed_alex" aria-pressed="true" title="Alex Moreau">Alex<\/button><button data-action="student" data-id="ed_sam" aria-pressed="false" title="Sam Moreau">Sam<\/button><\/div>/);
  assert.match(bar, /class="rbtn" data-action="refresh" title="Refresh"/);
  click(p, { action: "student", id: "ed_sam" });
  assert.match(html(p), /<div class="name">Sam Moreau<\/div>/, "switching student changes the title");
  assert.match(html(p), /data-id="ed_sam" aria-pressed="true"/);
  const one = html(open({ device: "Alex Moreau", title: "School" }));
  assert.match(one, /<div class="name">School<\/div>/, "one student: the YAML title, when set");
  assert.doesNotMatch(one, /class="seg"/);
});

test("the top bar is the night picture with Home Assistant's dark theme only, or when forced", () => {
  const dark = new pc.EcoleDirectePanel();
  dark.hass = { ...hass, themes: { darkMode: true } };
  dark.route = { prefix: "/ecoledirecte", path: "" };
  dark.panel = { config: {} };
  assert.match(html(dark), /class="pbar banner at-today night"/);
  assert.match(html(open()), /class="pbar banner at-today"/);
  assert.match(html(open({ illustration_theme: "night" })), /class="pbar banner at-today night"/);
});

test("the refresh button asks for fresh data of the student shown", () => {
  const calls = [];
  const p = new pc.EcoleDirectePanel();
  p.hass = { ...hass, callService: (...a) => calls.push(a) };
  p.route = { prefix: "/ecoledirecte", path: "" };
  p.panel = { config: { device: "Sam Moreau" } };
  click(p, { action: "refresh" });
  assert.equal(calls.length, 1);
  const [domain, service, data] = calls[0];
  assert.equal(`${domain}.${service}`, "homeassistant.update_entity");
  assert.ok(data.entity_id.length > 3 && data.entity_id.every((id) => id.includes("sam")));
});

test("the sidebar badge counts the homework not done of the panel's students", () => {
  assert.equal(pc.ecoledirecteBadgeCount(hass, {}), 4, "3 for Alex, 1 for Sam");
  assert.equal(pc.ecoledirecteBadgeCount(hass, { device: "Sam Moreau" }), 1);
  assert.equal(pc.ecoledirecteBadgeCount(hass, { device: "Nobody" }), 0);
  const panels = { ecoledirecte: { component_name: "custom", url_path: "ecoledirecte", config: { _panel_custom: { name: "ecoledirecte-panel" }, device: "Sam Moreau" } } };
  const [path, panel] = pc.ecoledirectePanelOf({ panels });
  assert.equal(path, "ecoledirecte");
  assert.equal(panel.config.device, "Sam Moreau");
  assert.equal(pc.ecoledirectePanelOf({ panels: { other: { component_name: "custom", config: { _panel_custom: { name: "x" } } } } }), undefined);
});

test("the panel is not rewritten under a press: the update waits for the release", () => {
  const p = open();
  const before = html(p);
  p._pressing = true;
  p._goTab("grades");
  assert.equal(html(p), before, "held while pressed");
  assert.equal(p._dirty, true);
  p._pressing = false;
  p._update();
  assert.match(html(p), /aria-selected="true"><span>Grades</);
});

const barOf = (p) => html(p).match(/<div class="pbar[\s\S]*?<div class="tabs sections"/)[0];
const TABS = { today: "Alex Moreau", timetable: "Timetable", homework: "Homework", grades: "Grades", school_life: "School life" };

test("each tab has its own header: its name, its pill and its scene", () => {
  const pills = { timetable: /Canceled/, homework: /3 to do/, grades: /1\d(\.\d)? \/ 20/, school_life: /1 (unjustified|pending|not justified)/ };
  for (const [tab, title] of Object.entries(TABS)) {
    const bar = barOf(open({}, `/${tab}`));
    assert.match(bar, new RegExp(`class="pbar banner at-${tab}"`));
    assert.match(bar, new RegExp(`<div class="name">${title}</div><span class="chip`), tab);
    assert.match(bar, new RegExp(`class="hd-scene ${tab}"`));
    assert.match(bar, /class="seg"/, `${tab}: the students stay one press away`);
    if (pills[tab]) assert.match(bar.match(/<span class="chip-text">([^<]*)</)[1], pills[tab]);
  }
});

test("one student: the name is told on every tab, without the choice", () => {
  for (const tab of Object.keys(TABS)) {
    const bar = barOf(open({ device: "Alex Moreau" }, `/${tab}`));
    assert.doesNotMatch(bar, /class="seg"/);
    if (tab === "today") continue;
    assert.match(bar, new RegExp(`<div class="name">${TABS[tab]}<span class="who"> · Alex</span></div>`));
    assert.match(bar, /<div class="sub"><span class="w">Alex Moreau/);
  }
});

test("the header scenes never draw a missing value, and are the same from one render to the next", () => {
  const bare = { ...hass, states: Object.fromEntries(Object.entries(states).map(([id, st]) => [id, { ...st, state: "unavailable", attributes: { friendly_name: st.attributes?.friendly_name } }])) };
  for (const tab of Object.keys(TABS))
    for (const device of ["Alex Moreau", "Sam Moreau"])
      for (const h of [hass, bare]) {
        const p = open({ device }, `/${tab}`);
        p.hass = h;
        p._update();
        const bar = barOf(p);
        assert.doesNotMatch(bar, /undefined|NaN|\[object|\bnull\b/, `${device} ${tab}`);
        assert.equal(bar, p._render().match(/<div class="pbar[\s\S]*?<div class="tabs sections"/)[0]);
      }
});

test("the texts of the header scenes are escaped", () => {
  const evil = '<img src=x onerror="1">';
  const swap = (v) => (typeof v === "string" ? v.replace(/Mathematics|MATHEMATIQUES/g, evil) : Array.isArray(v) ? v.map(swap) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v);
  for (const tab of Object.keys(TABS)) {
    const p = new pc.EcoleDirectePanel();
    p.hass = { ...hass, states: swap(states) };
    p.route = { prefix: "/x", path: `/${tab}` };
    p.panel = { config: {} };
    assert.doesNotMatch(barOf(p), /<img/, tab);
  }
});
