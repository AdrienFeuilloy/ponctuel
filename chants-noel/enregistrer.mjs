// Lancé par GitHub (.github/workflows/chants-noel.yml) : lit la liste et les réglages communs sur le relais et les garde dans liste.json et reglages.json.
// Réutilise relais.js, donc les mêmes contrôles que la page ; si le relais a perdu un chant, il le lui redonne.
import { readFileSync, writeFileSync } from "node:fs";
import mqtt from "mqtt"; // installé par le workflow : la version pour navigateur ne marche pas ici
const ici = (f) => new URL(f, import.meta.url);
globalThis.window = globalThis;
globalThis.mqtt = mqtt;
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.fetch = async (f) => ({ json: async () => JSON.parse(readFileSync(ici(f), "utf8")) });
(0, eval)(readFileSync(ici("relais.js"), "utf8") + ";Object.assign(globalThis, { LISTE, REGLAGES })");
(0, eval)(readFileSync(ici("chants.js"), "utf8") + ";globalThis.CHANTS = CHANTS");
const enLigne = new Set(CHANTS.filter((c) => c.lrclib).map((c) => c.id));
// Paroles protégées : leurs corrections restent sur le relais et les appareils, seul le calage est gardé ici.
// `m - 1` : la version complète, avec le texte, passe toujours devant celle-ci.
const sansTexte = (id, v) => !enLigne.has(id) || v.suppr || !v.l.some((x) => x[3] !== undefined) ? v
  : { ...v, l: v.l.filter((x) => x[0] >= 0).map((x) => x.slice(0, 3)), m: v.m - 1 };
const sortes = [LISTE, REGLAGES].map((sorte) => {
  const s = { sorte, contenu: {}, relie: false };
  relais((id, v) => { s.contenu[id] = v; }, (ok) => { s.relie ||= ok; }, sorte);
  return s;
});
setTimeout(() => {
  for (const { sorte, contenu, relie } of sortes) {
    if (!relie) { console.log(`::warning::Relais injoignable, ${sorte.nom} inchangé.`); continue; }
    const trie = Object.entries(contenu).sort(([a], [b]) => a < b ? -1 : 1).map(([id, v]) => [id, sorte === REGLAGES ? sansTexte(id, v) : v]);
    writeFileSync(ici(sorte.nom + ".json"), JSON.stringify(Object.fromEntries(trie), null, sorte === LISTE ? 1 : 0) + "\n");
    console.log(`${sorte.nom} : ${trie.length} chants.`);
  }
  process.exit(0);
}, 15000);
