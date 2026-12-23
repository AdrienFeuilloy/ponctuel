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

// Calage : { numéro de ligne: secondes }. Chaque valeur vaut de sa ligne jusqu'au calage suivant, la première vaut aussi pour le début.
let courant = null, lignes = [], active = null, calage = {};
function appliquer() {
  const reperes = Object.keys(calage).map(Number);
  lignes.forEach((l, i) => { l.t = l.base + (calage[reperes.findLast((r) => r <= i) ?? reperes[0]] ?? 0); });
  active = null; suivre();
}
function lireCalage(ch) {
  try { const v = JSON.parse(localStorage.getItem(cle(ch))); return typeof v === "number" ? { 0: v } : v ?? {}; } catch { return {}; }
}
function garderCalage(texte) {
  try { localStorage.setItem(cle(courant), JSON.stringify(calage)); } catch { /* stockage refusé : le calage vit le temps de la page */ }
  appliquer(); $("info").textContent = texte;
}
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
  lignes = []; active = null; calage = lireCalage(ch); $("lignes").textContent = "";
  try {
    const texte = ch.paroles ?? (ch.lrclib ? await parolesEnLigne(ch.lrclib) : "");
    if (ch !== courant) return;
    lignes = lireLRC(texte).map((l) => ({ ...l, base: l.t }));
  } catch { if (ch === courant) $("info").textContent = "Paroles introuvables sans connexion. La musique, elle, peut tourner."; }
  for (const l of lignes) { const p = document.createElement("p"); p.textContent = l.mots || "♪"; $("lignes").append(p); }
  page.toggle("video-seule", !lignes.length); page.toggle("video-visible", !!ch.voir);
  $("paroles").hidden = $("reglage").hidden = !lignes.length;
  if (lignes.length) appliquer();
}
function suivre() {
  const t = lecteur?.getCurrentTime?.() || 0, duree = lecteur?.getDuration?.() || 0;
  // Le bras avance du bord vers le centre au fil du chant.
  if (page.contains("joue")) $("bras").style.setProperty("--bras", 29 + 18 * (duree ? t / duree : 0) + "deg");
  const i = ligneA(lignes, t + .25);
  if (i === active || !lignes.length) return;
  active = i;
  const ps = $("lignes").children;
  for (let k = 0; k < ps.length; k++) ps[k].classList.toggle("on", k === i);
  const p = ps[Math.max(i, 0)];
  $("lignes").style.transform = `translateY(${$("paroles").clientHeight * .42 - p.offsetTop - p.offsetHeight / 2}px)`;
}
addEventListener("resize", () => { active = null; suivre(); });
for (const b of document.querySelectorAll("#reglage button")) b.onclick = () => {
  const d = +b.dataset.d;
  if (!d) { calage = {}; return garderCalage("Calage effacé."); }
  if (!Object.keys(calage).length) calage = { 0: 0 };
  for (const i in calage) calage[i] += d;
  garderCalage("");
};
// Toucher une phrase quand elle est chantée : elle et la suite se calent dessus (0,2 s = le temps de réagir).
$("lignes").onclick = ({ target }) => {
  const i = [...$("lignes").children].indexOf(target.closest("p"));
  if (i < 0 || page.contains("tele")) return;
  if (!page.contains("joue")) { $("info").textContent = "Lance la musique, puis touche la phrase quand elle est chantée."; return; }
  calage[i] = lecteur.getCurrentTime() - .2 - lignes[i].base;
  garderCalage("Calé sur « " + lignes[i].mots + " »");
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
function tele(oui) { page.toggle("tele", oui); dispatchEvent(new Event("resize")); }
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
