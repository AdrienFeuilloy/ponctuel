// Lancé par GitHub (.github/workflows/chants-noel.yml) : lit la liste commune sur le relais et la garde dans liste.json.
// Réutilise relais.js, donc les mêmes contrôles que la page ; si le relais a perdu un chant, il le lui redonne.
import { readFileSync, writeFileSync } from "node:fs";
import mqtt from "mqtt"; // installé par le workflow : la version pour navigateur ne marche pas ici
const ici = (f) => new URL(f, import.meta.url);
globalThis.window = globalThis;
globalThis.mqtt = mqtt;
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.fetch = async () => ({ json: async () => JSON.parse(readFileSync(ici("liste.json"), "utf8")) });
(0, eval)(readFileSync(ici("relais.js"), "utf8"));
const liste = {};
let relie = false;
relais((id, v) => { liste[id] = v; }, (ok) => { relie ||= ok; });
setTimeout(() => {
  if (!relie) { console.log("::warning::Relais injoignable, liste inchangée."); process.exit(0); }
  const triee = Object.fromEntries(Object.entries(liste).sort(([a], [b]) => a < b ? -1 : 1));
  writeFileSync(ici("liste.json"), JSON.stringify(triee, null, 1) + "\n");
  console.log(Object.keys(triee).length + " chants modifiés dans la liste.");
  process.exit(0);
}, 15000);
