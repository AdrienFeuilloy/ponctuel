const $ = (id) => document.getElementById(id);
const STOCK = "chantsNoel.";
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(STOCK + k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => localStorage.setItem(STOCK + k, JSON.stringify(v));

// ---- Neige ----
(() => {
  const c = $("neige"), g = c.getContext("2d");
  let fl = [];
  const taille = () => { c.width = innerWidth; c.height = innerHeight; };
  taille(); addEventListener("resize", taille);
  fl = Array.from({ length: 70 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 2.5, v: .3 + Math.random() * .8, d: Math.random() * 6 }));
  (function bouge() {
    g.clearRect(0, 0, c.width, c.height); g.fillStyle = "rgba(255,255,255,.75)";
    for (const f of fl) {
      f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .4;
      if (f.y > c.height) { f.y = -5; f.x = Math.random() * c.width; }
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    requestAnimationFrame(bouge);
  })();
})();

// ---- Accueil ----
for (const ch of CHANTS) {
  const li = document.createElement("li");
  li.innerHTML = '<button class="disque" type="button"><span class="pochette"><b></b></span><small></small></button>';
  li.querySelector("b").textContent = ch.titre;
  li.querySelector("small").textContent = ch.sous;
  li.querySelector(".pochette").style.setProperty("--c", ch.couleur);
  li.firstChild.onclick = () => ouvrir(ch);
  $("disques").append(li);
}

// ---- Lecteur YouTube ----
let yt = null, ytPret = null, courant = null, lignes = [], idx = -1, minuteur = null, calage = false, marques = [];
const chargeYT = () => ytPret ??= new Promise((ok) => {
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.append(s);
  window.onYouTubeIframeAPIReady = ok;
});
const idDeLien = (u) => (u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/) || [])[1];
const videoDe = (ch) => lire("video." + ch.id, ch.video);
const parolesDe = (ch) => ch.paroles ? ch.paroles.map((texte, i) => ({ texte, t: (lire("calage." + ch.id, null) || [])[i] })) : null;

async function ouvrir(ch) {
  courant = ch; idx = -1; calage = false; maj();
  $("accueil").hidden = true; $("scene").hidden = false; $("erreur").hidden = true;
  $("titre").textContent = ch.titre; $("sous").textContent = ch.sous;
  $("vinyle").style.setProperty("--c", ch.couleur);
  lignes = parolesDe(ch);
  const zone = $("paroles"); zone.textContent = "";
  if (lignes) {
    lignes.forEach((l, i) => { const p = document.createElement("p"); p.textContent = l.texte; if (!l.texte) p.className = "vide"; p.id = "l" + i; zone.append(p); });
  } else {
    zone.innerHTML = '<p class="note">Les paroles sont dans la vidéo.</p>';
  }
  $("caler").hidden = !lignes;
  window.scrollTo(0, 0);
  await chargeYT();
  const id = videoDe(ch);
  if (yt) { yt.loadVideoById(id); return; }
  yt = new YT.Player("yt", { videoId: id, width: "100%", height: "100%", playerVars: { autoplay: 1, playsinline: 1, rel: 0 }, events: {
    onReady: (e) => e.target.playVideo(),
    onStateChange: (e) => { $("vinyle").classList.toggle("tourne", e.data === 1); e.data === 1 ? boucle() : clearInterval(minuteur); },
    onError: () => { $("erreur").hidden = false; $("lien").href = "https://www.youtube.com/watch?v=" + videoDe(courant); },
  } });
}

function boucle() { clearInterval(minuteur); minuteur = setInterval(suivre, 200); }
function suivre() {
  if (!lignes || calage || !yt?.getCurrentTime) return;
  const t = yt.getCurrentTime();
  let n = -1;
  lignes.forEach((l, i) => { if (l.t != null && l.t <= t) n = i; });
  allume(n);
}
function allume(n) {
  if (n === idx) return;
  idx = n;
  document.querySelectorAll("#paroles p.on").forEach((p) => p.classList.remove("on"));
  const p = $("l" + n);
  if (p) { p.classList.add("on"); p.scrollIntoView({ block: "center", behavior: "smooth" }); }
}

// ---- Calage : un tap par début de ligne, enregistré sur cet appareil ----
function maj() {
  $("top").hidden = $("copier").hidden = $("effacer").hidden = !calage && !(courant && lire("calage." + courant.id, null));
  $("top").hidden = !calage;
  $("caler").textContent = calage ? "Terminer le calage" : "Caler les paroles";
}
$("caler").onclick = () => {
  calage = !calage;
  if (calage) { marques = []; allume(-1); yt?.seekTo(0); yt?.playVideo(); }
  else if (marques.length) { ecrire("calage." + courant.id, marques); lignes = parolesDe(courant); }
  maj();
};
$("top").onclick = () => {
  const i = marques.length; if (i >= lignes.length) return;
  while (lignes[i] && !lignes[i].texte) { marques.push(null); return $("top").onclick(); }
  marques.push(Math.round(yt.getCurrentTime() * 10) / 10); allume(i);
};
$("copier").onclick = () => navigator.clipboard?.writeText(JSON.stringify({ [courant.id]: lire("calage." + courant.id, []) }));
$("effacer").onclick = () => { localStorage.removeItem(STOCK + "calage." + courant.id); lignes = parolesDe(courant); allume(-1); maj(); };
$("formvideo").onsubmit = (e) => {
  e.preventDefault();
  const id = idDeLien($("urlvideo").value);
  if (!id) return;
  ecrire("video." + courant.id, id); $("erreur").hidden = true; yt.loadVideoById(id);
};
$("retour").onclick = () => { yt?.pauseVideo(); clearInterval(minuteur); $("scene").hidden = true; $("accueil").hidden = false; };
