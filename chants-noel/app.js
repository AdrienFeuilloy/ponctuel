const $ = (id) => document.getElementById(id);
const page = document.body.classList;
const cle = (ch) => "chantsNoel.decalage." + ch.video;

// ---- Pochettes en tricot : chaque # est une maille ----
const MOTIFS = {
  etoile: ["....#....", "....#....", "...###...", "#########", ".#######.", "..#####..", "..#####..", ".###.###.", ".#.....#."],
  cloche: ["....#....", "...###...", "..#####..", "..#####..", "..#####..", ".#######.", ".#######.", "#########", "....#...."],
  flocon: ["....#....", ".#..#..#.", "..#.#.#..", "...###...", "#########", "...###...", "..#.#.#..", ".#..#..#.", "....#...."],
  sapin: ["....#....", "...###...", "..#####..", "...###...", "..#####..", ".#######.", "..#####..", "#########", "....#...."],
  cadeau: ["..##.##..", "...###...", "#########", "#...#...#", "#########", "#...#...#", "#...#...#", "#...#...#", "#########"],
  coeur: [".........", ".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."],
};
function tricot(ch) {
  let m = "";
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    const plein = MOTIFS[ch.motif][y - 1]?.[x - 1] === "#" || (y === 11 && x % 2);
    m += `<path d="M${x * 8 + .8} ${y * 8}l3.2 3.4 3.2-3.4v4.6l-3.2 3.4-3.2-3.4z" fill="${plein ? ch.fil : "#000"}"${plein ? "" : ' opacity=".09"'}/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${m}</svg>`)}")`;
}
for (const ch of CHANTS) {
  const li = document.createElement("li");
  li.innerHTML = '<button class="pochette" type="button" aria-pressed="false"><span class="vinyle"></span><span class="tricot"></span><span class="nom"></span></button>';
  const b = li.firstChild;
  b.style.setProperty("--fond", ch.fond);
  b.style.setProperty("--tricot", tricot(ch));
  b.querySelector(".nom").textContent = ch.titre;
  b.onclick = () => poser(ch, b);
  $("bac").append(li);
}

// ---- Guirlande et neige ----
{
  const couleurs = ["#ffd23f", "#ff4d5e", "#4be08a", "#5cc8ff", "#ff8ad4"], arches = 4, n = 5;
  let d = "M0 4", h = "";
  for (let a = 0; a < arches; a++) d += `Q${(a + .5) * 25} 52 ${(a + 1) * 25} 4`;
  for (let i = 0; i < arches * n; i++) {
    const u = (i % n + .5) / n, y = 4 + 96 * u * (1 - u);
    h += `<i style="left:${(Math.floor(i / n) + u) * 100 / arches}%;top:${y}px;--c:${couleurs[i % 5]};--d:${-(i % 3) * .8}s"></i>`;
  }
  $("guirlande").innerHTML = `<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#1c4d3a" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>` + h;
}
let neige = { c: "#fff", v: 1, vent: 0 };
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const c = $("neige"), g = c.getContext("2d");
  const taille = () => { c.width = c.clientWidth; c.height = c.clientHeight; };
  taille(); addEventListener("resize", taille);
  const flocons = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3, d: Math.random() * 6 }));
  (function tombe() {
    g.clearRect(0, 0, c.width, c.height); g.fillStyle = neige.c;
    for (const f of flocons) {
      f.y = (f.y + f.r * .0009 * neige.v) % 1; f.x = (f.x + f.r * .0009 * neige.vent) % 1; f.d += .012;
      g.beginPath(); g.arc(f.x * c.width + Math.sin(f.d) * 14, f.y * c.height, f.r, 0, 7); g.fill();
    }
    requestAnimationFrame(tombe);
  })();
}

// ---- Paroles ----
const lireLRC = (texte) => [...texte.matchAll(/^\[(\d+):([\d.]+)\] ?(.*)$/gm)].map(([, m, s, mots]) => ({ t: m * 60 + +s, mots: mots.trim() }));
// Dernière ligne commencée à l'instant t, -1 avant la première.
const ligneA = (lignes, t) => lignes.findLastIndex((l) => l.t <= t);

let courant = null, brutes = [], lignes = [], active = null;
const deBase = (l, b) => ({ b, t: l.t, cale: false, mots: l.mots });
// Paroles d'origine + réglages communs (texte et calage) = ce qui s'affiche.
function composer() {
  const r = reglages.lire(courant.id);
  lignes = r?.l && r.video === courant.video && r.n === brutes.length
    ? r.l.map(([b, t, cale, texte]) => ({ b, t, cale: !!cale, mots: texte ?? brutes[b]?.mots ?? "" }))
    : brutes.map(deBase);
  $("lignes").replaceChildren(...lignes.map((l) => Object.assign(document.createElement("p"), { textContent: l.mots || "♪" })));
  active = null; suivre();
}
const reglages = relais((id) => { if (id === courant?.id && brutes.length && $("editeur").hidden) composer(); }, (ok) => { if (ok) setTimeout(reprendre, 3500); }, REGLAGES);
const enReglage = (ch, brutes, lignes) => lignes.length === brutes.length && lignes.every((l, i) => l.b === i && !l.cale && l.t === brutes[i].t && l.mots === brutes[i].mots)
  ? { suppr: true }
  : { video: ch.video, n: brutes.length, l: lignes.map((l) => { const x = [l.b, +l.t.toFixed(2), l.cale ? 1 : 0]; if (l.mots !== brutes[l.b]?.mots) x.push(l.mots); return x; }) };
async function garderReglage(texte) {
  const ch = courant, envoi = reglages.garder(ch.id, enReglage(ch, brutes, lignes));
  composer();
  let suite = "Enregistré pour tous les appareils.";
  try { await envoi; } catch { suite = "Pas de liaison : gardé ici, envoyé dès que possible."; }
  if (ch === courant) $("info").textContent = texte + " " + suite;
}
// Cale la ligne i à l'instant t : elle et la suite bougent, jusqu'à la prochaine ligne déjà calée. Le début suit le premier calage.
function caler(lignes, i, t) {
  const d = t - lignes[i].t, avant = lignes.findLastIndex((l, k) => k < i && l.cale), apres = lignes.findIndex((l, k) => k > i && l.cale);
  lignes.forEach((l, k) => { if ((k >= i || avant < 0) && (apres < 0 || k < apres)) l.t += d; });
  lignes[i].cale = true;
}
// Calages faits avant le partage : ils ne vivaient que dans ce navigateur, on les envoie s'il n'y a rien de plus récent.
async function reprendre() {
  for (const ch of CHANTS) {
    let vieux;
    try { vieux = JSON.parse(localStorage.getItem(cle(ch))); } catch { continue; }
    if (vieux === null) continue;
    if (!reglages.lire(ch.id)) {
      const reperes = Object.entries(typeof vieux === "number" ? { 0: vieux } : vieux).map(([i, d]) => [+i, d]);
      try {
        const base = lireLRC(await textePour(ch)), l = base.map(deBase);
        for (const [i, d] of reperes) if (base[i]) caler(l, i, base[i].t + d);
        await reglages.garder(ch.id, enReglage(ch, base, l));
      } catch { continue; } // réessayé à la prochaine liaison
      if (ch === courant && $("editeur").hidden) composer();
    }
    localStorage.removeItem(cle(ch));
  }
}
const textePour = async (ch) => ch.paroles ?? (ch.lrclib ? await parolesEnLigne(ch.lrclib) : "");
// Gardées sur l'appareil après la première lecture, pour ne plus dépendre du site.
async function parolesEnLigne(id) {
  const copie = "chantsNoel.paroles." + id, gardees = localStorage.getItem(copie);
  if (gardees) return gardees;
  const r = await fetch("https://lrclib.net/api/get/" + id), texte = r.ok && (await r.json()).syncedLyrics;
  if (!texte) throw new Error("paroles absentes");
  try { localStorage.setItem(copie, texte); } catch { /* stockage plein ou refusé */ }
  return texte;
}
async function chargerParoles(ch) {
  brutes = []; lignes = []; active = null; $("lignes").textContent = ""; $("editeur").hidden = true;
  try {
    const texte = await textePour(ch);
    if (ch !== courant) return;
    brutes = lireLRC(texte);
  } catch { if (ch === courant) $("info").textContent = "Paroles introuvables sans connexion. La musique, elle, peut tourner."; }
  if (ch !== courant) return;
  page.toggle("video-seule", !brutes.length); page.toggle("video-visible", !!ch.voir);
  $("paroles").hidden = $("regler").hidden = !brutes.length;
  if (brutes.length) composer();
}
function suivre() {
  const t = lecteur?.getCurrentTime?.() || 0, duree = lecteur?.getDuration?.() || 0;
  // Le bras avance du bord vers le centre au fil du chant.
  if (page.contains("joue")) $("bras").style.setProperty("--bras", 29 + 18 * (duree ? t / duree : 0) + "deg");
  const i = ligneA(lignes, t + .25);
  if (i === active || !lignes.length || $("paroles").hidden) return;
  active = i;
  const ps = $("lignes").children;
  for (let k = 0; k < ps.length; k++) ps[k].classList.toggle("on", k === i);
  const p = ps[Math.max(i, 0)];
  $("lignes").style.transform = `translateY(${$("paroles").clientHeight * .42 - p.offsetTop - p.offsetHeight / 2}px)`;
}
addEventListener("resize", () => { active = null; suivre(); });
// ---- Réglage : ouvert exprès, pour qu'un doigt perdu ne change rien pour tout le monde ----
function regler(oui) {
  page.toggle("regle", oui); $("regler").setAttribute("aria-expanded", oui); $("regler").textContent = oui ? "Terminer le réglage" : "Régler les paroles";
  if (!oui && !$("editeur").hidden) fermerTexte();
  active = null; suivre();
}
$("regler").onclick = () => regler(!page.contains("regle"));
for (const b of document.querySelectorAll("[data-d]")) b.onclick = () => {
  for (const l of lignes) l.t += +b.dataset.d;
  garderReglage(b.textContent + ".");
};
$("reculer").onclick = () => { if (pret) lecteur.seekTo(Math.max(0, lecteur.getCurrentTime() - 10), true); };
$("zero").onclick = () => {
  if (!confirm("Remettre les paroles d'origine pour ce chant, sur tous les appareils ?")) return;
  lignes = brutes.map(deBase); garderReglage("Paroles d'origine remises.");
};
// Toucher une phrase quand elle est chantée la cale dessus (0,2 s = le temps de réagir).
$("lignes").onclick = ({ target }) => {
  const i = [...$("lignes").children].indexOf(target.closest("p"));
  if (i < 0 || !page.contains("regle")) return;
  if (!page.contains("joue")) { $("info").textContent = "Lance la musique, puis touche la phrase quand elle est chantée."; return; }
  caler(lignes, i, lecteur.getCurrentTime() - .2);
  garderReglage("Calé sur « " + (lignes[i].mots || "♪") + " ».");
};

// Nouveau texte, une phrase par ligne. Même nombre de lignes : chacune garde son temps.
// Sinon, les phrases inchangées gardent le leur et les autres se glissent entre elles.
function refaire(anciennes, mots) {
  if (mots.length === anciennes.length) return anciennes.map((l, i) => ({ ...l, mots: mots[i] }));
  const A = anciennes.length, B = mots.length, long = Array.from({ length: A + 1 }, () => new Uint16Array(B + 1));
  for (let i = A - 1; i >= 0; i--) for (let j = B - 1; j >= 0; j--) long[i][j] = anciennes[i].mots === mots[j] ? long[i + 1][j + 1] + 1 : Math.max(long[i + 1][j], long[i][j + 1]);
  const neuves = []; let i = 0, j = 0, restes = [], ajouts = [];
  const vider = () => { ajouts.forEach((m, k) => neuves.push(restes[k] ? { ...restes[k], mots: m } : { b: -1, t: null, cale: false, mots: m })); restes = []; ajouts = []; };
  while (i < A || j < B) {
    if (i < A && j < B && anciennes[i].mots === mots[j]) { vider(); neuves.push({ ...anciennes[i++] }); j++; }
    else if (j < B && (i >= A || long[i][j + 1] >= long[i + 1][j])) ajouts.push(mots[j++]);
    else restes.push(anciennes[i++]);
  }
  vider();
  for (let k = 0; k < neuves.length; k++) if (neuves[k].t === null) {
    let fin = k; while (fin < neuves.length && neuves[fin].t === null) fin++;
    const avant = neuves[k - 1]?.t, apres = neuves[fin]?.t, pas = avant === undefined ? 4 : apres === undefined ? 4 : (apres - avant) / (fin - k + 1);
    const depart = avant ?? Math.max(0, (apres ?? 4) - 4 * (fin - k + 1));
    for (let q = k; q < fin; q++) neuves[q].t = depart + pas * (q - k + 1);
  }
  return neuves;
}
function fermerTexte() { $("editeur").hidden = true; $("paroles").hidden = false; composer(); }
$("modifier").onclick = () => {
  $("texte").value = lignes.map((l) => l.mots || "♪").join("\n");
  $("editeur").hidden = false; $("paroles").hidden = true; $("texte").focus();
};
$("annuler").onclick = fermerTexte;
$("garder").onclick = () => {
  const mots = $("texte").value.split("\n").map((m) => m.trim().slice(0, 200)).filter(Boolean).map((m) => m === "♪" ? "" : m).slice(0, 300);
  if (!mots.length) { $("info").textContent = "Il faut au moins une phrase."; return; }
  lignes = refaire(lignes, mots); $("editeur").hidden = true; $("paroles").hidden = false;
  garderReglage("Texte corrigé.");
};

// ---- Tourne-disque ----
let lecteur = null, pret = false, attente = 0;
const surveiller = () => { clearTimeout(attente); page.remove("coince"); attente = setTimeout(() => page.add("coince"), 8000); };
window.onYouTubeIframeAPIReady = () => {
  lecteur = new YT.Player("yt", { playerVars: { playsinline: 1, rel: 0 }, events: {
    onReady: () => { pret = true; if (courant) { lecteur.loadVideoById(courant.video); surveiller(); } },
    onStateChange: ({ data }) => {
      if (data === 3 || data === -1 || data === 5) return; // pas encore parti : la surveillance continue
      clearTimeout(attente); page.remove("coince");
      page.toggle("joue", data === 1);
      $("lecture").setAttribute("aria-label", data === 1 ? "Pause" : "Lecture");
      if (data === 0) $("bras").style.setProperty("--bras", "0deg");
    },
    onError: () => {
      clearTimeout(attente); page.remove("coince");
      page.remove("joue"); $("bras").style.setProperty("--bras", "0deg");
      $("info").innerHTML = `Ce disque est rayé ici. <a href="https://www.youtube.com/watch?v=${courant.video}" target="_blank" rel="noopener">L'écouter sur YouTube</a>`;
    },
  } });
};
document.head.append(Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api" }));
setInterval(suivre, 150);

function poser(ch, bouton) {
  courant = ch;
  for (const b of document.querySelectorAll(".pochette")) b.setAttribute("aria-pressed", b === bouton);
  page.remove("joue", "pose"); void $("platine").offsetWidth; page.add("charge", "pose");
  $("bras").style.setProperty("--bras", "0deg");
  $("rond").setAttribute("fill", ch.fond);
  $("macaron").innerHTML = MOTIFS[ch.motif].flatMap((r, y) => [...r].map((c, x) => c === "#" ? `<rect x="${136 + x * 5}" y="${124 + y * 5}" width="5.2" height="5.2" fill="${ch.fil}"/>` : "")).join("");
  const d = DECORS[ch.id];
  if (d) {
    neige = d.neige; document.querySelector(".village").innerHTML = d.svg();
    [...d.ciel, d.sol].forEach((c, i) => document.body.style.setProperty(i < 4 ? "--c" + (i + 1) : "--sol", c));
  }
  $("titre").textContent = ch.titre; $("info").textContent = ""; $("lecture").disabled = false;
  chargerParoles(ch);
  if (pret) { lecteur.loadVideoById(ch.video); surveiller(); }
  if (teleVoulue) tele(true); else { dispatchEvent(new Event("resize")); scrollTo({ top: 0, behavior: "smooth" }); }
}
$("lecture").onclick = () => { if (pret) page.contains("joue") ? lecteur.pauseVideo() : lecteur.playVideo(); };

// ---- Mode télé : reste actif d'un disque à l'autre, jusqu'à la sortie du plein écran ----
let teleVoulue = false;
function tele(oui) { if (oui) regler(false); page.toggle("tele", oui); dispatchEvent(new Event("resize")); }
$("tele").onclick = async () => {
  teleVoulue = true; tele(true);
  if (page.contains("joue")) $("info").textContent = ""; // message de calage
  try { await document.documentElement.requestFullscreen(); await screen.orientation.lock("landscape"); } catch { /* refusé ou absent : la page remplit quand même la fenêtre */ }
};
$("disques").onclick = () => {
  if (!document.fullscreenElement) teleVoulue = false;
  tele(false); $("bac").scrollIntoView({ block: "center" });
};
addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) { teleVoulue = false; tele(false); } else { active = null; suivre(); } });
