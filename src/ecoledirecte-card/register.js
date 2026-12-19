// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { ACCENTS, VERSION } from "./core.js";
import { EcoleDirecteCard } from "./full-card.js";
import { EcoleDirecteMiniCard } from "./mini-card.js";
import { EcoleDirecteCardEditor, EcoleDirecteMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};
define("ecoledirecte-card", EcoleDirecteCard);
define("ecoledirecte-mini-card", EcoleDirecteMiniCard);
define("ecoledirecte-card-editor", EcoleDirecteCardEditor);
define("ecoledirecte-mini-card-editor", EcoleDirecteMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "ecoledirecte-card",
    name: "EcoleDirecte Card",
    description: "Timetable (canceled and changed lessons highlighted), homework, grades, averages and school life of the EcoleDirecte integration, for one or several students.",
  },
  {
    type: "ecoledirecte-mini-card",
    name: "EcoleDirecte Mini Card",
    description: "Next lesson and homework for the next school day of a EcoleDirecte student.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type))
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-ent-ecoledirecte" });
}

console.info(`%c ECOLEDIRECTE-CARD %c v${VERSION} `, `color: white; background: ${ACCENTS[0]}; font-weight: 700;`, `color: ${ACCENTS[0]}; background: white; font-weight: 700;`);
