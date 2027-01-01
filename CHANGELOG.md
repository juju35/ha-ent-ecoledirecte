# Changelog

## 1.8.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.7.3 - 2026-12-27

### Fixes
- **Icon**: the card has its own icon in the Updates tab of System Hub, instead of the generic one.

## 1.7.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.7.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.
- The panel no longer jumps back to its top when it is drawn again.
- The keyboard focus stays on its button when the card is drawn again.

## 1.7.0 - 2026-12-25

### Features
- **Cards**: with the sidebar panel in the configuration, a round button at the top right of the header opens it.

## 1.6.0 - 2026-12-22

### Features
- Each tab of the panel has its own illustrated header, drawn from your data by day and by night: the library, one book per lesson of the day, the study desk, the trophy case with a cup per subject, the school gate and the student's card.
- The title of the Timetable, Homework, Grades and School life tabs is the tab's name, with its result beside it; Today keeps the student's name, class and school.
- With several students, the choice stays under the title of every tab; with one, the name is written there, or beside the title on a phone.
- On a phone, the most telling part of the picture stays beside the text, and the tall header (`phone_header: tall`) shows all of it.
- The picture turns grey when none of the student's sensors can be read.

## 1.5.0 - 2026-12-22

### Features
- The illustrated header is redrawn as the school library: the bookcases and their ladder, a window, and the work table with its lamp and an open book.
- The homework, the new grade, the message and the finished homework keep their animations on the table; a badge now counts the homework left, and the books are put away with an apple when there is none.
- During the school holidays a suitcase waits with a decorated fir tree, a snowman, tulips, a parasol, a pumpkin, or bunting and balloons on a public holiday; what is waiting stays shown over it.
- The picture fades in right of the text, whatever the length of the title and the width of the card; the panel shows it too, on the tall phone header as well.

## 1.4.0 - 2026-12-22

### Features
- Add `phone_header: tall` to the panel's configuration: a 118 px header on phones, with the scene under the title and the buttons.
- Draw the header, the tabs and the folded bar up to the edges of the screen on phones with a status bar, a camera or a status capsule, their content staying clear of it.

## 1.3.0 - 2026-12-22

### Features
- Add detail to the schoolbag and books in the illustrated header.

## 1.2.0 - 2026-12-22

### Features
- School closures are drawn in the illustrated header instead of a plain bar above it, on the cards and the panel: the schoolbag becomes a suitcase with a picture of the season (fir tree, snowman, blossom, parasol, autumn leaves, bunting for public holidays and bridge days), and the closure's name joins the subtitle. The status pill stays, and whatever is waiting (homework, new grade, unread information) stays in the picture.

### Fixes
- The closure no longer disappears while the open data is read again, nor when it cannot be reached.

## 1.1.0 - 2026-12-21

### Features
- Show active school breaks, French public holidays and school bridge days in a status banner.

## 1.0.0 - 2026-12-19

### Features
- First release: Lovelace cards (`custom:ecoledirecte-card`, `custom:ecoledirecte-mini-card`) and an optional sidebar panel for the HACF EcoleDirecte integration (hacf-fr/hass-ecoledirecte), one or several students found on their own.
- Timetable of today and of the next school day: lesson going on, canceled and changed lessons, exemptions, lunch break, rooms and teachers in the subjects' EcoleDirecte colours.
- Homework by due day, tests flagged, full text and documents in a popup, ticked off on EcoleDirecte from the card.
- Grades: overall average with the class average, latest grades, averages per subject, average of each term, skill-based evaluations.
- School life: absences and late arrivals justified or not, punishments, encouragements, unread messages and canteen wallets of the parent account.
- Illustrated header and animated school picture following the student's day; sidebar badge with the homework still to do; 22 languages.
