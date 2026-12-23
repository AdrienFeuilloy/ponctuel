const ING = [
  "3,5 kg de jarrets de porc",
  "5 oignons", "5 gousses d'ail", "6 carottes", "5 tiges de poireau ou de céleri",
  "2 bières brunes de 33 cl",
  "1 litre de bouillon peu dosé (la viande est déjà salée)",
  "1 à 2 litres de lait",
  "4 c. à soupe de moutarde", "2 c. à café de poivre",
  "6 feuilles de laurier", "4 clous de girofle", "1 c. à café bombée de cannelle",
  "140 g de beurre + une noix pour les spaetzle", "Un peu d'huile", "3 c. à soupe de fécule",
  "Du miel (3 c. à soupe) : il fait la croûte",
  "Spaetzle déjà prêts",
  "Bonus : thym, cumin",
];
const SOIR = [
  ["", "Passe les jarrets 2 min à l'eau froide."],
  ["", "Plonge-les 10 min dans l'eau bouillante avec le lait, sans sel, en deux fois si besoin. Jette le bain."],
  ["", "Sèche-les bien, puis quadrille la couenne en losanges sans entailler la viande."],
  ["", "Frotte-les de moutarde et de poivre (et de cumin). Au frigo, couverts."],
  ["", "Coupe tous les légumes, en boîte au frigo."],
];
const DEMAIN = [
  ["11:45", "Sors les jarrets du frigo. Four à 200 °C."],
  ["12:00", "Enfourne les jarrets 20 min avec 70 g de beurre en morceaux. Pendant ce temps, fais dorer les légumes à l'huile, verse la bière, le bouillon et les épices, porte à ébullition."],
  ["12:25", "Verse tout autour des jarrets, aux deux tiers de leur hauteur. Couvre. Four à 160 °C pour 3 h. Toutes les 30 min : arrose et retourne-les de temps en temps."],
  ["15:30", "Pique : la viande doit se détacher de l'os. Sinon, encore 30 min."],
  ["16:00", "Jarrets dans un plat avec 2 louches de jus, bien couverts, four à 90 °C. Filtre le reste du jus, dégraisse, lie-le avec la fécule délayée à l'eau froide. Goûte avant de saler."],
  ["17:00", "Les invités arrivent. Un verre à la main."],
  ["18:20", "Sors le plat, laisse-le couvert. Four à 220 °C, position gril."],
  ["18:35", "Découvre, badigeonne avec 70 g de beurre fondu et 3 c. à soupe de miel. Gril 15 à 20 min en les tournant. Reste devant, ça brûle vite. Réchauffe la sauce à feu doux."],
  ["18:45", "Spaetzle : 8 min à la poêle avec une noix de beurre, à feu moyen, pendant que les jarrets grillent."],
  ["19:00", "À table."],
];
const CLE = "jarrets-coches";
let coches;
try { coches = new Set(JSON.parse(localStorage.getItem(CLE) || "[]")); } catch { coches = new Set(); }
const $ = id => document.getElementById(id);
const etapes = []; // ordre : soir puis demain

function ligne(ul, id, heure, texte, etape) {
  const li = document.createElement("li");
  const lab = document.createElement("label");
  const cb = document.createElement("input");
  cb.type = "checkbox";
  const corps = document.createElement("span");
  if (heure) { const h = document.createElement("span"); h.className = "h"; h.textContent = heure.replace(":", " h "); corps.append(h); }
  const t = document.createElement("span"); t.className = "t"; t.textContent = texte; corps.append(t);
  lab.append(cb, corps); li.append(lab); ul.append(li);
  const o = { id, li, cb, heure, texte };
  cb.addEventListener("change", () => bascule(o, cb.checked));
  if (etape) etapes.push(o);
  return o;
}
function bascule(o, v) {
  v ? coches.add(o.id) : coches.delete(o.id);
  try { localStorage.setItem(CLE, JSON.stringify([...coches])); } catch {}
  maj();
}
const tous = [];
ING.forEach((x, i) => tous.push(ligne($("l-ing"), "i" + i, "", x)));
SOIR.forEach((x, i) => tous.push(ligne($("l-soir"), "s" + i, x[0], (i + 1) + ". " + x[1], true)));
DEMAIN.forEach((x, i) => tous.push(ligne($("l-demain"), "d" + i, x[0], x[1], true)));

function maj() {
  let cur = null;
  for (const o of tous) {
    const f = coches.has(o.id);
    o.cb.checked = f;
    o.li.classList.toggle("fait", f);
    o.li.classList.remove("cur");
  }
  cur = etapes.find(o => !coches.has(o.id));
  $("encours").hidden = !cur;
  if (cur) {
    cur.li.classList.add("cur");
    $("enc-heure").textContent = cur.heure ? cur.heure.replace(":", " h ") : "Ce soir";
    $("enc-texte").textContent = cur.texte;
    $("enc-fait").onclick = () => bascule(cur, true);
  }
}
$("raz").addEventListener("click", () => {
  if (confirm("Tout décocher ?")) { coches.clear(); try { localStorage.removeItem(CLE); } catch {} maj(); }
});
maj();
// Écran allumé, mains sales. Sans effet si le navigateur refuse.
const veille = () => navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {});
veille();
document.addEventListener("visibilitychange", () => { if (!document.hidden) veille(); });
