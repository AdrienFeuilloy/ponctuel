const ING = [
  "Cocotte de 9 L (induction et four)",
  "2 morceaux de lard cru, en gros lardons",
  "5 oignons, 5 gousses d'ail, 6 carottes, 5 tiges de poireau ou de céleri",
  "2 bières brunes de 33 cl",
  "Bouillon peu dosé : les deux tiers d'un litre",
  "6 feuilles de laurier, 4 clous de girofle, 1 c. à café bombée de cannelle, 2 c. à café de poivre",
  "3 c. à soupe de fécule",
  "Moutarde (2 c. à soupe) et 70 g de beurre pour la croûte",
  "Spaetzle déjà prêts + une noix de beurre",
];
const SOIR = [
  ["", "Coupe tous les légumes (oignons, ail, carottes, poireau ou céleri) et mets-les de côté."],
];
const DEMAIN = [
  ["11:15", "Sors les jarrets du frigo. Les jarrets sont déjà dessalés, quadrillés et frottés à la moutarde."],
  ["11:30", "Cocotte sur la plaque, feu 5. Lard en gros lardons : fais-le revenir jusqu'à ce qu'il rende son gras, puis sors-le (garde le gras)."],
  ["11:45", "Four à 160 °C. Fais dorer les jarrets dans le gras du lard, en deux fournées, feu 6, sans autre matière grasse. Sors-les au fur et à mesure."],
  ["12:10", "Dans le gras : les légumes, 8 min. Remets les lardons, ajoute laurier, girofle, cannelle, poivre. Verse la bière et les deux tiers du bouillon, porte à ébullition."],
  ["12:25", "Remets les jarrets dans la cocotte. Couvre. Four à 160 °C pour 3 h."],
  ["14:00", "À mi-cuisson : retourne les jarrets."],
  ["14:55", "Teste au couteau (dès 2 h 30). La viande doit se détacher de l'os. Sinon, encore 30 min."],
  ["15:30", "Sors les jarrets de la cocotte et garde-les au chaud. Filtre le jus dans une casserole, dégraisse, lie-le avec la fécule délayée à l'eau froide. Goûte avant de saler. Remets les jarrets dans la cocotte avec 2 louches de jus, couvre, four à 90 °C."],
  ["17:00", "Les invités arrivent. Un verre à la main."],
  ["18:20", "Sors la cocotte, laisse-la couverte. Four à 220 °C, position gril. Mélange 70 g de beurre fondu et 2 c. à soupe de moutarde."],
  ["18:35", "Cocotte découverte, badigeonne les jarrets de beurre à la moutarde. Gril 15 min. Reste devant, ça brûle vite. Réchauffe la sauce à feu doux."],
  ["18:45", "Spaetzle : 8 min à la poêle avec une noix de beurre, à feu moyen, pendant que les jarrets grillent."],
  ["19:00", "À table."],
];
const CLE = "jarrets-coches-v2";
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
SOIR.forEach((x, i) => tous.push(ligne($("l-soir"), "s" + i, x[0], x[1], true)));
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
    $("enc-heure").textContent = cur.heure ? cur.heure.replace(":", " h ") : "En rentrant";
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
