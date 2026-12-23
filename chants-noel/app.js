const $ = (id) => document.getElementById(id);
const page = document.body.classList;
const cle = (ch) => "chantsNoel.decalage." + ch.id;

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
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const c = $("neige"), g = c.getContext("2d");
  const taille = () => { c.width = c.clientWidth; c.height = c.clientHeight; };
  taille(); addEventListener("resize", taille);
  const flocons = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3, d: Math.random() * 6 }));
  (function tombe() {
    g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#fff";
    for (const f of flocons) {
      f.y = (f.y + f.r * .0009) % 1; f.d += .012;
      g.beginPath(); g.arc(f.x * c.width + Math.sin(f.d) * 14, f.y * c.height, f.r, 0, 7); g.fill();
    }
    requestAnimationFrame(tombe);
  })();
}

// ---- Deezer : le son sort de l'appli Deezer, la page fait tourner sa propre horloge ----
const horloge = {
  depart: null, arret: 0,
  getCurrentTime() { return this.depart === null ? this.arret : (Date.now() - this.depart) / 1000; },
  getDuration() { return (lignes.at(-1)?.t || 0) + 6; },
  playVideo(t = this.arret) { this.depart = Date.now() - t * 1000; etat(true); },
  pauseVideo() { this.arret = this.getCurrentTime(); this.depart = null; etat(false); },
  zero() { this.depart = null; this.arret = 0; },
};
const deezer = () => page.contains("deezer");
const son = () => deezer() ? horloge : lecteur;
let veille = null;
function etat(joue) {
  page.toggle("joue", joue);
  $("lecture").setAttribute("aria-label", joue ? "Pause" : "Lecture");
  // Sans vidéo, le téléphone se mettrait en veille au milieu du chant.
  if (joue && deezer()) navigator.wakeLock?.request("screen").then((v) => { veille?.release(); veille = v; }, () => {});
  else { veille?.release(); veille = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && deezer() && page.contains("joue")) etat(true); });

// ---- Paroles ----
const lireLRC = (texte) => [...texte.matchAll(/^\[(\d+):([\d.]+)\] ?(.*)$/gm)].map(([, m, s, mots]) => ({ t: m * 60 + +s, mots: mots.trim() }));
// Dernière ligne commencée à l'instant t, -1 avant la première.
const ligneA = (lignes, t) => lignes.findLastIndex((l) => l.t <= t);

let courant = null, lignes = [], active = null, decalage = 0;
async function chargerParoles(ch) {
  lignes = []; active = null; $("lignes").textContent = "";
  try {
    const texte = ch.paroles ?? (await (await fetch("https://lrclib.net/api/get/" + ch.lrclib)).json()).syncedLyrics;
    if (ch !== courant) return;
    lignes = lireLRC(texte);
  } catch { if (ch === courant) $("info").textContent = "Paroles introuvables sans connexion. La musique, elle, peut tourner."; }
  for (const l of lignes) {
    const p = document.createElement("p"), mots = l.mots || "♪";
    if (deezer() && l.mots) {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: mots });
      b.onclick = () => { horloge.playVideo(l.t + decalage); suivre(); };
      p.append(b);
    } else p.textContent = mots;
    $("lignes").append(p);
  }
  $("paroles").hidden = $("reglage").hidden = !lignes.length;
  if (lignes.length) suivre();
}
function suivre() {
  const t = son()?.getCurrentTime?.() || 0, duree = son()?.getDuration?.() || 0;
  if (deezer() && page.contains("joue") && lignes.length && t > duree) { horloge.zero(); etat(false); $("bras").style.setProperty("--bras", "0deg"); return; }
  // Le bras avance du bord vers le centre au fil du chant.
  if (page.contains("joue")) $("bras").style.setProperty("--bras", 29 + 18 * (duree ? t / duree : 0) + "deg");
  const i = ligneA(lignes, t - decalage + .25);
  if (i === active || !lignes.length) return;
  active = i;
  const ps = $("lignes").children;
  for (let k = 0; k < ps.length; k++) ps[k].classList.toggle("on", k === i);
  const p = ps[Math.max(i, 0)];
  $("lignes").style.transform = `translateY(${$("paroles").clientHeight * .42 - p.offsetTop - p.offsetHeight / 2}px)`;
}
addEventListener("resize", () => { active = null; suivre(); });
for (const b of document.querySelectorAll("#reglage button")) b.onclick = () => {
  decalage += +b.dataset.d; localStorage.setItem(cle(courant), decalage); suivre();
};

// ---- Tourne-disque ----
let lecteur = null, pret = false;
window.onYouTubeIframeAPIReady = () => {
  lecteur = new YT.Player("yt", { playerVars: { playsinline: 1, rel: 0 }, events: {
    onReady: () => { pret = true; if (courant && !deezer()) lecteur.loadVideoById(courant.video); },
    onStateChange: ({ data }) => {
      if (data === 3 || deezer()) return;
      etat(data === 1);
      if (data === 0) $("bras").style.setProperty("--bras", "0deg");
    },
    onError: () => {
      if (deezer()) return;
      etat(false); $("bras").style.setProperty("--bras", "0deg");
      $("info").innerHTML = `Ce disque est rayé ici. <a href="https://www.youtube.com/watch?v=${courant.video}" target="_blank" rel="noopener">L'écouter sur YouTube</a>`;
    },
  } });
};
document.head.append(Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api" }));
setInterval(suivre, 150);

function poser(ch, bouton) {
  courant = ch; decalage = +localStorage.getItem(cle(ch)) || 0;
  for (const b of document.querySelectorAll(".pochette")) b.setAttribute("aria-pressed", b === bouton);
  horloge.zero(); etat(false); page.remove("pose"); void $("platine").offsetWidth; page.add("charge", "pose");
  $("bras").style.setProperty("--bras", "0deg");
  $("rond").setAttribute("fill", ch.fond);
  $("macaron").innerHTML = MOTIFS[ch.motif].flatMap((r, y) => [...r].map((c, x) => c === "#" ? `<rect x="${136 + x * 5}" y="${124 + y * 5}" width="5.2" height="5.2" fill="${ch.fil}"/>` : "")).join("");
  $("titre").textContent = ch.titre; $("info").textContent = ""; $("lecture").disabled = false;
  $("deezer").hidden = !deezer(); $("deezer").querySelector("a").href = "https://www.deezer.com/track/" + ch.deezer;
  chargerParoles(ch);
  if (deezer()) lecteur?.pauseVideo?.();
  else if (pret) lecteur.loadVideoById(ch.video);
  $("scene").scrollIntoView({ behavior: "smooth" });
}
$("lecture").onclick = () => {
  if (page.contains("joue")) return son().pauseVideo();
  // Premier appui en mode Deezer : on part de la première ligne chantée.
  if (deezer()) horloge.playVideo(horloge.arret || (lignes[0]?.t ?? 0) + decalage);
  else if (pret) lecteur.playVideo();
};
for (const r of document.querySelectorAll("#source input")) {
  if (r.value === localStorage.getItem("chantsNoel.source")) { r.checked = true; page.toggle("deezer", r.value === "deezer"); }
  r.onchange = () => {
    localStorage.setItem("chantsNoel.source", r.value);
    page.toggle("deezer", r.value === "deezer");
    if (courant) poser(courant, document.querySelector('.pochette[aria-pressed="true"]'));
  };
}
