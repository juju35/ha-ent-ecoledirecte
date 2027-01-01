# ha-ent-ecoledirecte

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-ent-ecoledirecte/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-ent-ecoledirecte)](https://github.com/juju35/ha-ent-ecoledirecte/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-ent-ecoledirecte/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/brand/icon.png" alt="EcoleDirecte Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-ent-ecoledirecte">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center"><a href="https://www.ecoledirecte.com/"><img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/images/ecoledirecte.png" alt="EcoleDirecte" height="40"></a></p>

Lovelace cards for Home Assistant showing the school life of your children from **EcoleDirecte**, the school workspace used by most French private schools: today's and the next school day's **timetable** (canceled and changed lessons stand out), **homework** (tick it off from the card, open its documents), latest **grades**, **averages** per subject and per term, **skill-based evaluations** and **school life** (absences and late arrivals justified or not, punishments, encouragements, unread messages and canteen wallet), for one or several students. An optional **sidebar panel** shows the same on a full page.

The cards work on top of the [EcoleDirecte integration](https://github.com/hacf-fr/hass-ecoledirecte) of the HACF (Home Assistant Communauté Francophone). Entities are **discovered automatically** from the Home Assistant registries: every EcoleDirecte student is found with its sensors, you don't pick them one by one, and it works whatever your Home Assistant language.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-ent-ecoledirecte&category=plugin)

| EcoleDirecte Card | EcoleDirecte Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card.png" alt="ecoledirecte card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card.png" alt="ecoledirecte mini card" width="380"><br><img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-class.gif" alt="lesson in progress animation" width="380"> |

## Features

- Two cards: a full **EcoleDirecte Card** (`custom:ecoledirecte-card`) and a compact **EcoleDirecte Mini Card** (`custom:ecoledirecte-mini-card`)
- **Several students** (a parent account with several children, or one entry per student): one text tab per student, the header naming the one shown; or pick them with `device` / `devices`
- **Illustrated header** (90 px, full and mini card): the school library (bookcases, window, work table), following the student's day — homework to do (the pen writes on the sheet, a badge counts it), a new grade of the last days (the teacher's stamp lands on the test paper), unread messages (an envelope with its count), homework done (a green check) or no homework (the books put away, an apple on top) — over a parquet strip, in day and night versions (night with a dark Home Assistant theme; `illustration_theme` forces one). The round header icon takes the colour of the status: red when a lesson still to come is canceled, orange when one is changed, the accent while there is something to do, green when the homework is done, grey when there is none. `illustration: false` brings back the classic header with its status chip
- Animated picture of the school, following the day: lesson going on, lesson canceled, homework to do, homework done (see [Animations](#animations)); beside it the lesson going on or the next one, the canceled and changed lessons still to come and the homework for the next school day
- **Timetable** tab: today and the next school day, the lesson going on with a pulsing dot, its progress and a green **Now** badge, past lessons dimmed, **canceled lessons struck through in red**, **changed lessons** (another room, another teacher) with an orange badge, exemptions, the lunch break between the morning and the afternoon, rooms and teachers, each subject in its EcoleDirecte colour
- **Homework** tab: grouped by due day, a check circle for the homework done and an empty one for the homework to do, a **Test** badge on the homework announcing a test, a paperclip when documents come with it; a click opens its full text (EcoleDirecte's formatting turned into plain text) and its documents in a popup at the top of the card, with a **Mark as done** button (and back) that ticks it off on EcoleDirecte through the integration
- **Grades** tab: overall average of the current term with the class average, latest grades on their own scale with their coefficient and the class average, averages per subject with a bar and the class marker, the overall average of **each term** of the year, and skill-based evaluations with one chip per skill in the colour of its level (not reached, partly reached, reached, exceeded)
- **School life** tab: counters (absences, late arrivals, punishments, encouragements, unread messages, canteen wallets), absences and late arrivals with their **justified / not justified** status, punishments and encouragements
- Collapsible sections (chevron to the right when folded, down when unfolded), folded back by a click elsewhere on the page
- Mini card: next lesson, the canceled and changed lessons of the day still to come and the homework for the next school day; the detail button (top right) switches it to the full card's content and back, a click anywhere outside the card brings the compact view back
- Click any value to open its Home Assistant history (more-info dialog)
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, 22 languages (see [Translations](#translations))
- Single file, no external dependency

## School closures in France

While school is closed, the illustrated header of the cards and of the panel goes on holiday: a suitcase and a picture of the season, with the name of the closure in the subtitle. What is still waiting stays in the picture. With `illustration: false`, the name alone is shown.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-christmas.png" alt="Christmas holidays" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-christmas-dark.png" alt="Christmas holidays dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-winter.png" alt="winter holidays" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-winter-dark.png" alt="winter holidays dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-spring.png" alt="spring holidays" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-spring-dark.png" alt="spring holidays dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-summer.png" alt="summer holidays" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-summer-dark.png" alt="summer holidays dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-autumn.png" alt="autumn holidays" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-autumn-dark.png" alt="autumn holidays dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-public-holiday.png" alt="public holiday" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-public-holiday-dark.png" alt="public holiday dark" width="380"> |

The header reads `calendar.vacances_scolaires` and `calendar.france` independently. An available calendar with no event takes precedence over open data. Use dedicated all-day calendars for closures only. School bridges are read from the school calendar.

Override the entity IDs with `school_calendar` and `holiday_calendar`. For panels, set the corresponding HA text helpers `input_text.school_calendar` and `input_text.holiday_calendar`. Card configuration takes precedence over helpers.

If a source is missing or unavailable, the browser can contact [the public holiday API](https://calendrier.api.gouv.fr/jours-feries/) and [the school calendar](https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire/). Set `school_academy` or `input_text.school_academy` to the official academy name (for example `Rennes`) to enable the school fallback. The holiday fallback uses `metropole` by default on French installations. Override it with `holiday_zone` or `input_text.holiday_zone`. Dates use Paris time. Official data cannot predict local closures missing from both calendars.

Only the academy or holiday region and year are requested. Successful responses are cached in memory for 24 hours. Set `school_api: false` on a card or turn off `input_boolean.school_api` globally to disable external requests.

## Supported integrations

| Integration | What the cards show |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/images/ecoledirecte.png" alt="" width="16"> [EcoleDirecte](https://github.com/hacf-fr/hass-ecoledirecte) (custom, `ecole_directe`) | Everything: class and school, today's and the next school day's timetable, homework (ticked off through its `devoir_effectue` action, documents opened through Home Assistant), grades, averages per subject and per term, skill-based evaluations, absences, late arrivals, punishments, encouragements, messages and wallets |

The cards read these sensors, found by their `translation_key`: `child` (the student's profile, one per student device), `lessons` (the « today » and « next school day » timetables), `homeworks` (the whole list), `grades`, `evaluations`, `moyenne_generale`, `periodes_moyennes`, `absences`, `retards`, `sanctions`, `encouragements`, `messagerie` and `wallet`. The parent account's own sensors (messages, wallets) are shown with each of its children. A sensor that is missing or disabled simply hides its part of the card. When the integration keeps a long list in its own storage instead of the sensor's attributes, the cards fetch it through the integration.

> [!NOTE]
> EcoleDirecte gives a colour to each subject in the timetable only: the grades and the homework take the colour of the lesson of the same name, or a colour picked from the subject's name.

## Prerequisites

Home Assistant 2024.8 or later, with the [EcoleDirecte integration](https://github.com/hacf-fr/hass-ecoledirecte) **1.2.7 or later** configured (parent or student account).

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-ent-ecoledirecte&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-ent-ecoledirecte` — Type: **Dashboard**
3. Open **EcoleDirecte Card** and click **Install**
4. Check that **Settings → Dashboards → ⋮ → Resources** lists `/local/community/ha-ent-ecoledirecte/ecoledirecte-card.js`, then clear your browser cache and refresh

### Manual

1. Download `ecoledirecte-card.js` and the `ecoledirecte-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-ent-ecoledirecte/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/ecoledirecte-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| EcoleDirecte Card | `custom:ecoledirecte-card` |
| EcoleDirecte Mini Card | `custom:ecoledirecte-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **EcoleDirecte Card** or **EcoleDirecte Mini Card**. All students are shown by default; pick some of them (full card) or one (mini card) in the list, choose the tabs and their order, the default tab, the sections folded by default, what to show, and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:ecoledirecte-card
```

```yaml
type: custom:ecoledirecte-mini-card
```

### Full options

```yaml
type: custom:ecoledirecte-card
devices:
  - Alex Moreau
  - Sam Moreau
tabs:
  - timetable
  - homework
  - grades
  - school_life
default_tab: timetable
illustration: true
illustration_theme: auto
show_title: true
show_subtitle: true
show_picture: true
show_room: true
show_teacher: true
show_canceled: true
show_done_homework: true
show_class_average: true
show_coefficient: true
show_periods: true
max_grades: 5
collapsed:
  - evaluations
  - periods
language: fr
```

```yaml
type: custom:ecoledirecte-mini-card
device: Alex Moreau
title: Alex
show_picture: true
show_room: true
zoom: true
language: fr
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `device` | both | All students | One student: its name (the device name without `ED - `, or the name you gave the device) or its device id |
| `devices` | both | All students | Several students, in the order of their tabs (set by the visual editor of the full card) |
| `title` | both | Student name | Card title, when the card shows one student |
| `illustration` | both | `true` | Illustrated header (library scene following the homework, grades and messages, with the status on the wall); `false` shows the classic header with the status chip |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Day or night version of the illustration: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the class and the school under the title (the name of a school closure is always shown) |
| `show_picture` | both | `true` | Show the animated picture of the school |
| `show_room` | both | `true` | Show the rooms of the lessons |
| `show_teacher` | both | `true` | Show the teachers of the lessons |
| `show_canceled` | both | `true` | Show the canceled lessons in the timetable (they stay in the alerts beside the picture) |
| `tabs` | both | all four | Tabs shown, in this order, among `timetable`, `homework`, `grades` and `school_life` (one tab only: no tab bar) |
| `default_tab` | both | `timetable` | Tab shown when the card opens |
| `show_done_homework` | both | `true` | Show the homework already done (checked) in the Homework tab |
| `show_class_average` | both | `true` | Show the class average of each grade and the class marker on the averages |
| `show_coefficient` | both | `true` | Show the coefficient of each grade, beside its date |
| `show_periods` | both | `true` | Show the overall average of each term in the Grades tab |
| `max_grades` | both | `5` | Number of latest grades shown |
| `collapsed` | both | `[evaluations, periods]` | Sections folded by default, among `grades`, `averages`, `periods`, `evaluations`, `absences`, `delays`, `punishments` and `encouragements` (`[]` to unfold everything). Click a section title (or Tab to it and press Enter or Space) to fold or unfold it; a click elsewhere on the page folds them back |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, so `tabs`, `collapsed`… can be set on the mini card too, in its visual editor as well) and switches back to the compact view; a click outside the card also brings the compact view back. `false` removes the button |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## Sidebar panel (optional)

The same bundle also holds an **EcoleDirecte** page for the sidebar. The cards never need it: add it only if you want it. It draws its own full-page layout (it does not embed the cards): an **illustrated top bar** across the page (the cards' 90 px banner with a picture for each tab; the night picture with a dark Home Assistant theme only, `illustration_theme: day|night` forces it) whose title is the **student shown** on Today, with the status pill, the class and the school, and the **tab** on the others, with its own result (the canceled lesson, the homework left, the average, what is still to justify), the students as a segmented choice (first names) and a round **refresh** button (asks the integration for fresh data), then text tabs: **Today** (the student, the lesson going on or the next one, the timetable, the homework for the next school day, the latest grades and the school life counters), **Timetable** (today and the next school day side by side), **Homework**, **Grades** and **School life** (laid out in columns). The tab is in the address (`/ecoledirecte/homework`), and with several students the segmented choice in the bar switches the student (the one picked is remembered by the browser).

The pictures are drawn from your data, by day and by night: the library, one book per lesson of the day, the study desk, the trophy case with a cup per subject, the school gate and the student's card. With one student, the name is written under the title; on a phone, beside it.

**Sidebar badge**: the panel's sidebar item shows the number of homework still to do (all the panel's students, the same count as the Homework tab badge), like Home Assistant's notifications count. It is drawn whenever the bundle is loaded — the panel or a dashboard with an EcoleDirecte card; to have it from the first page you open, also load the bundle on every page:

```yaml
frontend:
  extra_module_url:
    - /local/community/ha-ent-ecoledirecte/ecoledirecte-card.js
```

Declare it in `configuration.yaml`, pointing at the file the Marketplace installed, then restart Home Assistant:

```yaml
panel_custom:
  - name: ecoledirecte-panel
    sidebar_title: EcoleDirecte
    sidebar_icon: mdi:school
    url_path: ecoledirecte
    module_url: /local/community/ha-ent-ecoledirecte/ecoledirecte-card.js
    # require_admin: true   # to keep it for administrators
    config:                 # optional, the card options below
      devices: [Alex Moreau, Sam Moreau]
      default_tab: today    # today, timetable, homework, grades or school_life
      max_grades: 10        # 10 by default on the panel
      phone_header: tall    # normal by default; tall: 118 px on phones, the scene under the title
```

`config` takes the options of the full card (`device`, `devices`, `title`, `show_room`, `show_teacher`, `show_canceled`, `show_done_homework`, `show_class_average`, `show_coefficient`, `show_periods`, `show_picture`, `max_grades`, `illustration_theme`, `language`), plus `default_tab`, which can also be `today`. `phone_header: tall` gives phones a 118 px header, with the whole picture under the title and the students; from the Companion app, the header runs up to the edges of the screen either way. Sections are always unfolded on the panel.

| Today | Grades (dark theme) |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel.png" alt="panel today" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-grades-dark.png" alt="panel grades dark" width="480"> |

With the panel in your configuration, a round button at the top right of the cards' header opens it, whatever its `url_path`; it stays hidden for the users who cannot open the panel (`require_admin`).

## Screenshots

All screenshots use made-up students, schools and teachers, with the clock set on a Tuesday at 10:20.

### Timetable

Today, with the lesson going on (pulsing dot and progress bar), English canceled and Physics-Chemistry changed; the next school day:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card.png" alt="timetable" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-dark.png" alt="timetable dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-next-day.png" alt="next school day" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-next-day-dark.png" alt="next school day dark" width="400"> |

### Homework

Grouped by due day, done or to do, a test flagged; a click opens the full text, the documents and the **Mark as done** button at the top of the card:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-homework.png" alt="homework" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-homework-dark.png" alt="homework dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-homework-popup.png" alt="homework details" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-homework-popup-dark.png" alt="homework details dark" width="400"> |

### Grades

Overall average of the term with the class average, latest grades on their own scale with their coefficient and the class average (green from 14/20, blue from 10, orange from 8, red below), averages per subject with the class marker, the average of each term, skill-based evaluations with their levels:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-grades.png" alt="grades" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-grades-dark.png" alt="grades dark" width="400"> |

### School life

Counters with the unread messages and the canteen wallet, absences and late arrivals (justified or not), punishments and encouragements:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-school-life.png" alt="school life" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/card-school-life-dark.png" alt="school life dark" width="400"> |

### Mini card

The lesson going on or the next one, the canceled and changed lessons still to come and the homework for the next school day; with several students, one tab each:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-dark.png" alt="mini card dark" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-students.png" alt="mini card with two students" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-students-dark.png" alt="mini card with two students dark" width="380"> |

Expanded by its detail button: the full card.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-zoom.png" alt="mini card expanded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/mini-card-zoom-dark.png" alt="mini card expanded, dark" width="400"> |

### Sidebar panel

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel.png" alt="panel today" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-dark.png" alt="panel today dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-timetable.png" alt="panel timetable" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-timetable-dark.png" alt="panel timetable dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-homework.png" alt="panel homework" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-homework-dark.png" alt="panel homework dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-grades.png" alt="panel grades" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-grades-dark.png" alt="panel grades dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-school-life.png" alt="panel school life" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/panel-school-life-dark.png" alt="panel school life dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/phone.png" alt="On a phone" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/phone-dark.png" alt="On a phone, dark" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/phone-tall.png" alt="On a phone, tall header" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/phone-tall-dark.png" alt="On a phone, tall header, dark" width="260"> |

### Animations

The picture of the school follows the student's day, on both cards, and settles back to a still picture when nothing is going on. Each state plays its own animation, and every one of them honours `prefers-reduced-motion`.

A lesson is going on: the clock hand turns, the flag waves and the classroom windows glow:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-class.gif" alt="lesson in progress animation" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-class-dark.gif" alt="lesson in progress animation dark" width="380"> |

A lesson of the day still to come is canceled: a red badge pops up on the school and shakes, the windows go dark:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-canceled.gif" alt="lesson canceled animation" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-canceled-dark.gif" alt="lesson canceled animation dark" width="380"> |

The school day is over and homework is still to do for the next one: a pencil writes line after line in the open book:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-homework.gif" alt="homework to do animation" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-homework-dark.gif" alt="homework to do animation dark" width="380"> |

All the homework for the next school day is done: a green check is drawn and sparkles twinkle:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-done.gif" alt="homework done animation" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-ent-ecoledirecte/main/screenshots/anim-done-dark.gif" alt="homework done animation dark" width="380"> |

## How it works

The cards read the Home Assistant entity and device registries instead of entity ids: every entity of the `ecole_directe` platform is matched by its `translation_key` and grouped by the device it belongs to, one device per student (`ED - <name>`, the device holding the student's profile sensor). The parent account's device (`ED - <login>`) holds the family's messages and wallets: they are shown with each child of the same account. The lessons, homework, grades and the rest come from the attributes of the sensors, as the integration writes them.

- **Timetable sensors**: the integration makes several per student (today, tomorrow, next school day, weeks) under one `translation_key`; the cards take the « today » and « next school day » ones by their entity id (`…_aujourd_hui`, `…_jour_suivant`), or by the date they cover when they were renamed. The timetable opens on today while a lesson is still to come, then on the next school day.
- **Homework**: the sensor with the whole list (`…_devoirs`). **Mark as done** calls the integration's `ecole_directe.devoir_effectue` action; the card shows the tick at once and keeps it until the next refresh of the integration reports it.
- **Times**: EcoleDirecte gives local wall-clock times, shown as they are.
- **Big lists**: when a list is too big for a sensor attribute, the integration keeps it in its own storage; the cards fetch it once per update over the `ecole_directe/get_stored_data` websocket command.
- **Picture**: lesson going on → *class*; else a canceled lesson still to come that day → *canceled*; else homework to do for the next school day → *homework*; else all of it done → *done*; else still.
- **Documents** of the homework are served by the integration behind Home Assistant's login: the card asks Home Assistant for a short-lived signed link before opening them.

## Development

```bash
npm install
npm run build        # bundles src/i18n.js + src/ecoledirecte-card.js + src/ecoledirecte-panel.js into dist/ecoledirecte-card.js (+ one translation file per language)
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (node --test)
npm run screenshots  # renders the cards and the panel (and one GIF per animated state, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/i18n/` (entry `src/i18n/index.js`), `src/ecoledirecte-card/` (entry `src/ecoledirecte-card/index.js`), `src/ecoledirecte-panel/` (entry `src/ecoledirecte-panel/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs it from. The screenshots are rendered by the **Screenshots** workflow on every pull request and committed to its branch.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-ent-ecoledirecte/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections since the previous tag as notes, and attaches `ecoledirecte-card.js` and its translation files (other bumps: `gh workflow run release.yml`)

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Built on the [EcoleDirecte integration](https://github.com/hacf-fr/hass-ecoledirecte) of the HACF (giga77 and contributors). EcoleDirecte is a trademark of Aplim; this project is not affiliated with EcoleDirecte nor with the authors of the EcoleDirecte integration.

## License

[MIT](https://github.com/juju35/ha-ent-ecoledirecte/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
