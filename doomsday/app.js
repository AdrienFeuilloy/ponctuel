// Les questions publiées sont dans questions.json (même dossier) : sur chaque ligne, la question, puis la BONNE réponse,
// puis 3 fausses. Le quiz mélange l'ordre des réponses tout seul. La page #create les modifie et les enregistre sur GitHub.
const melange = t => { for (let i = t.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [t[i], t[k]] = [t[k], t[i]]; } return t; };
// Format : [{ nom, questions: [[question, bonne, fausse, fausse, fausse, image facultative, explication facultative], …] }, …]
const CLE_QUESTIONS = "dd-questions"; // modifs gardées sur cet appareil, pas encore enregistrées sur GitHub
const CLE_PUBLIE = "dd-publie"; // dernière version enregistrée, le temps que le site en ligne se mette à jour
const CLE_BASE = "dd-base"; // version en ligne sur laquelle les modifs locales ont été faites
const CLE_GITHUB = "dd-cle-github"; // clé GitHub, gardée sur cet appareil seulement
const FICHIER_GITHUB = "https://api.github.com/repos/AdrienFeuilloy/ponctuel/contents/doomsday/questions.json";
let PUBLIEES = [];
const copie = p => p.map(({ nom, questions }) => ({ nom, questions: questions.map(q => [...q]) }));
const valide = p => Array.isArray(p) && p.every(x => x && typeof x.nom === "string" && Array.isArray(x.questions)
  && x.questions.every(q => Array.isArray(q) && q.length >= 5 && q.length <= 7 && q.every(t => typeof t === "string")));
// Jouable = tout est rempli et les 4 réponses sont différentes.
const jouable = q => q.slice(0, 5).every(t => t.trim()) && new Set(q.slice(1, 5).map(t => t.trim().toLowerCase())).size === 4;
const lireJson = cle => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };
const brouillon = () => { const p = lireJson(CLE_QUESTIONS); return valide(p) ? p : null; };
// Lien d'image : seulement une adresse https (sinon pas d'image).
const lienImage = t => /^https:\/\/\S+$/.test((t || "").trim()) ? t.trim() : "";
// Pas de champs vides en fin de question (image, explication), pour garder questions.json propre.
const raccourcir = q => { while (q.length > 5 && !q[q.length - 1]) q.pop(); };
function explication(el, t) { el.textContent = t || ""; el.hidden = !t; }
function montrerImage(el, url) { const u = lienImage(url); el.hidden = !u; if (u) { if (el.src !== u) el.src = u; } else el.removeAttribute("src"); }
// Modifs locales faites sur une version en ligne qui a changé depuis : on ne les joue pas, et on prévient avant de les enregistrer.
const perime = () => { try { return !!brouillon() && localStorage.getItem(CLE_BASE) !== enJson(PUBLIEES); } catch { return false; } };
const oublierBrouillon = () => { try { localStorage.removeItem(CLE_QUESTIONS); localStorage.removeItem(CLE_BASE); } catch {} };
const chargerParties = (editeur = false) => (!editeur && perime() ? null : brouillon()) || copie(PUBLIEES);
// Une question par ligne, pour que le fichier reste lisible sur GitHub.
const enJson = p => "[\n" + p.map(x => '  {\n    "nom": ' + JSON.stringify(x.nom) + ',\n    "questions": [\n'
  + x.questions.map(q => "      [" + q.map(t => JSON.stringify(t)).join(", ") + "]").join(",\n") + "\n    ]\n  }").join(",\n") + "\n]\n";
console.assert(JSON.parse(enJson([{ nom: 'a"b', questions: [["1", "2", "3", "4", "5\n"]] }]))[0].questions[0][4] === "5\n", "enJson");
const chargement = fetch("questions.json", { cache: "no-cache" })
  .then(r => r.ok ? r.json() : null).catch(() => null)
  .then(p => {
    const publie = lireJson(CLE_PUBLIE);
    if (publie && Date.now() - publie.t < 10 * 60e3 && valide(publie.parties)) p = publie.parties;
    PUBLIEES = valide(p) ? p : [];
    PARTIES = chargerParties(); construire();
  });
let PARTIES = chargerParties();
let QUESTIONS = [];
function construire() {
  QUESTIONS = PARTIES.flatMap(({ nom, questions }) => questions.filter(jouable).map(([q, ...reponses]) => {
    const ordre = melange([0, 1, 2, 3]);
    return { partie: nom.trim() || "Quiz", q: q.trim(), img: lienImage(reponses[4]), expl: (reponses[5] || "").trim(), choix: ordre.map(i => reponses[i].trim()), bonne: ordre.indexOf(0) };
  }));
}
construire();

// Les téléphones passent par un relais MQTT public et gratuit (sans compte ni clé), en connexion sécurisée :
// ça marche quel que soit le réseau (wifi, 4G), contrairement à une liaison directe entre téléphones.
const RELAIS = "wss://broker.hivemq.com:8884/mqtt";
const PREFIXE = "ponctuel-doomsday/";
const relier = () => mqtt.connect(RELAIS, { reconnectPeriod: 2000, connectTimeout: 10000, timerVariant: "native" });
const envoyer = (client, sujet, m) => client.publish(sujet, JSON.stringify(m), { qos: 1 });
const lireMsg = buf => { try { return JSON.parse(buf.toString()); } catch { return null; } };
const LETTRES = "ABCD";
const $ = id => document.getElementById(id);
const points = n => n + (n > 1 ? " points" : " point");

function lire(cle) { try { return localStorage.getItem(cle) || ""; } catch { return ""; } }
function ecrire(cle, v) { try { localStorage.setItem(cle, v); } catch {} }

function boutonsReponses(conteneur, choix, onClic) {
  conteneur.textContent = "";
  choix.forEach((texte, i) => {
    const b = document.createElement(onClic ? "button" : "div");
    b.className = "rep";
    const l = document.createElement("span"); l.className = "lettre"; l.textContent = LETTRES[i]; l.setAttribute("aria-hidden", "true");
    const t = document.createElement("span"); t.textContent = texte;
    b.append(l, t);
    if (onClic) { b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", LETTRES[i] + " : " + texte); b.onclick = () => onClic(i, b); }
    conteneur.append(b);
  });
}

// ---------- Joueur ----------
const joueur = { id: lire("dd-id") || Math.random().toString(36).slice(2), pseudo: "", n: 0, choix: -1 };
ecrire("dd-id", joueur.id);
$("pseudo").value = lire("dd-pseudo");
$("code").value = new URLSearchParams(location.search).get("code") || "";

$("form-login").addEventListener("submit", e => {
  e.preventDefault();
  const p = $("pseudo").value.trim();
  if (!p) { $("err-pseudo").textContent = "Écris un pseudo pour rejoindre."; $("pseudo").focus(); return; }
  $("err-pseudo").textContent = "";
  const code = $("code").value.trim();
  if (!/^\d{4}$/.test(code)) { $("err-code").textContent = "Le code a 4 chiffres : demande-le au maître du jeu."; $("code").focus(); return; }
  $("err-code").textContent = "";
  joueur.pseudo = p; ecrire("dd-pseudo", p);
  $("moi").textContent = p;
  connecter(code);
});

function connecter(code) {
  const bouton = $("form-login").querySelector("button");
  bouton.disabled = true; bouton.textContent = "Connexion…";
  const echec = msg => {
    bouton.disabled = false; bouton.textContent = "Rejoindre";
    joueur.pseudo = ""; montrer("login");
    $("err-code").textContent = msg;
  };
  if (joueur.client) joueur.client.end(true);
  const client = joueur.client = relier();
  const moi = PREFIXE + code + "/j/" + joueur.id;
  joueur.versMaitre = PREFIXE + code + "/maitre";
  let accueilli = false;
  // Pas de réponse du maître du jeu : mauvais code, ou sa page est fermée.
  const attente = setTimeout(() => {
    if (accueilli) return;
    const enLigne = client.connected;
    client.end(true);
    echec(enLigne ? "Partie introuvable : vérifie le code (la page du maître du jeu doit rester ouverte)." : "Connexion impossible. Vérifie internet puis réessaie.");
  }, 12000);
  client.on("message", (sujet, buf) => {
    const m = lireMsg(buf);
    if (!m) return;
    if (!accueilli) {
      accueilli = true; clearTimeout(attente);
      bouton.disabled = false; bouton.textContent = "Rejoindre";
      montrer("jeu");
    }
    recevoir(m);
  });
  // À chaque (re)connexion, par exemple après une mise en veille, on se réannonce : le maître du jeu renvoie l'état.
  client.on("connect", () => client.subscribe(moi, { qos: 1 }, () => envoyer(client, joueur.versMaitre, { t: "join", id: joueur.id, pseudo: joueur.pseudo })));
}

function etat(texte, classe = "") { $("j-etat").textContent = texte; $("j-etat").className = "etat " + classe; }

function recevoir(m) {
  if ("score" in m) $("j-score").textContent = points(m.score);
  if (m.t === "question") {
    if (m.n !== joueur.n) { joueur.choix = m.choix ?? -1; passage($("j-question").closest(".carte")); }
    joueur.n = m.n;
    $("j-num").textContent = m.partie + ", question " + m.n + " sur " + m.total;
    $("j-prog").hidden = false; $("j-prog").max = m.total; $("j-prog").value = m.n;
    $("j-question").textContent = m.q;
    montrerImage($("j-img"), m.img);
    explication($("j-expl"), "");
    $("j-reponses").hidden = false;
    boutonsReponses($("j-reponses"), m.reponses, repondre);
    if (joueur.choix >= 0) marquerChoix();
    else etat("Choisis ta réponse.");
  }
  if (m.t === "reveal" && m.n === joueur.n) {
    const btns = $("j-reponses").children;
    for (const b of btns) b.disabled = true;
    btns[m.bonne].classList.add("bonne");
    if (joueur.choix === m.bonne) { etat("✓ Bonne réponse !", "ok"); etincelles(btns[m.bonne], 40, true); }
    else {
      if (joueur.choix >= 0) btns[joueur.choix].classList.add("fausse");
      etat((joueur.choix < 0 ? "Pas de réponse. " : "✗ Raté. ") + "C'était " + LETTRES[m.bonne] + ".", "ko");
    }
    explication($("j-expl"), m.expl);
  }
  if (m.t === "fin") {
    $("j-num").textContent = "Fin du quiz"; $("j-prog").hidden = true;
    $("j-img").hidden = true; explication($("j-expl"), "");
    $("j-question").textContent = m.rang === 1 ? (m.exaequo ? "Ex æquo à la 1re place !" : "Tu as gagné !")
      : "Tu finis " + m.rang + "e" + (m.exaequo ? " ex æquo" : "") + " sur " + m.nb + ".";
    $("j-reponses").hidden = true;
    document.body.classList.add("fin"); passage($("j-question").closest(".carte"));
    etat("Score final : " + points(m.score) + " sur " + m.total + ".");
    $("j-loki").hidden = false;
  }
}

function repondre(i) {
  joueur.choix = i;
  marquerChoix();
  envoyer(joueur.client, joueur.versMaitre, { t: "answer", id: joueur.id, n: joueur.n, choix: i });
}

function marquerChoix() {
  for (const [i, b] of [...$("j-reponses").children].entries()) {
    b.disabled = true; b.setAttribute("aria-pressed", String(i === joueur.choix));
  }
  etat("Réponse " + LETTRES[joueur.choix] + " envoyée. Attends la correction.");
}

// ---------- Maître du jeu ----------
// phase : "attente" (avant le début), "question", "reveal", "fin"
const partie = { phase: "attente", i: -1, joueurs: new Map(), code: "", client: null };

$("action").onclick = () => {
  if (partie.phase === "question") return reveler();
  if (partie.phase === "fin") return;
  if (partie.phase === "attente") { construire(); if (!QUESTIONS.length) return; } // prend les dernières modifications
  if (partie.i + 1 >= QUESTIONS.length) return terminer();
  partie.i++; partie.phase = "question";
  for (const j of partie.joueurs.values()) j.choix = -1;
  for (const id of partie.joueurs.keys()) envoyerEtat(id);
  afficher();
  passage($("m-carte"));
};

function reveler() {
  partie.phase = "reveal";
  const bonne = QUESTIONS[partie.i].bonne;
  for (const j of partie.joueurs.values()) if (j.choix === bonne) j.score++;
  for (const id of partie.joueurs.keys()) envoyerEtat(id);
  afficher();
  etincelles($("m-reponses").children[bonne], 40, true);
}

function classement() {
  return [...partie.joueurs.entries()].sort((a, b) => b[1].score - a[1].score);
}

function terminer() {
  partie.phase = "fin";
  for (const id of partie.joueurs.keys()) envoyerEtat(id);
  afficher();
  document.body.classList.add("fin"); etincelles($("m-titre"), 60, false);
}

// Envoie à un joueur tout ce qu'il doit voir maintenant (sert aussi s'il revient après une coupure).
function envoyerEtat(id) {
  const j = partie.joueurs.get(id);
  if (!j) return;
  const conn = { send: m => envoyer(partie.client, PREFIXE + partie.code + "/j/" + id, m) };
  const Q = QUESTIONS[partie.i];
  if (partie.phase === "question" || partie.phase === "reveal")
    conn.send({ t: "question", n: partie.i + 1, total: QUESTIONS.length, partie: Q.partie, q: Q.q, img: Q.img, reponses: Q.choix, choix: j.choix, score: j.score });
  if (partie.phase === "reveal") conn.send({ t: "reveal", n: partie.i + 1, bonne: Q.bonne, expl: Q.expl, score: j.score });
  if (partie.phase === "fin") {
    // ex æquo = même rang
    const rang = 1 + classement().filter(([, x]) => x.score > j.score).length;
    const exaequo = classement().filter(([, x]) => x.score === j.score).length > 1;
    conn.send({ t: "fin", rang, exaequo, nb: partie.joueurs.size, score: j.score, total: QUESTIONS.length });
  }
}

function afficher() {
  const Q = QUESTIONS[partie.i];
  const enJeu = partie.phase === "question" || partie.phase === "reveal";
  $("m-carte").hidden = !enJeu;
  if (enJeu) {
    $("m-num").textContent = Q.partie + ", question " + (partie.i + 1) + " sur " + QUESTIONS.length;
    $("m-prog").max = QUESTIONS.length; $("m-prog").value = partie.i + 1;
    $("m-question").textContent = Q.q;
    montrerImage($("m-img"), Q.img);
    explication($("m-expl"), partie.phase === "reveal" && Q.expl);
    boutonsReponses($("m-reponses"), Q.choix);
    const reps = $("m-reponses").children;
    reps[Q.bonne].classList.add("bonne"); // le maître du jeu voit toujours la bonne réponse
    for (let i = 0; i < 4; i++) {
      const c = document.createElement("span"); c.className = "compte";
      const n = [...partie.joueurs.values()].filter(j => j.choix === i).length;
      c.textContent = n ? n + " joueur" + (n > 1 ? "s" : "") : "";
      reps[i].append(c);
    }
  }
  const derniere = partie.i + 1 >= QUESTIONS.length;
  $("action").textContent = { attente: "Commencer le quiz", question: "Montrer la réponse", reveal: derniere ? "Voir le classement" : "Question suivante", fin: "Quiz terminé" }[partie.phase];
  $("maitre").classList.toggle("en-jeu", partie.phase !== "attente");
  $("action").hidden = partie.phase === "fin";
  $("m-loki").hidden = partie.phase !== "fin";
  $("action").disabled = partie.phase === "fin" || (partie.phase === "attente" && !QUESTIONS.length);
  if (partie.phase === "attente") $("action").title = QUESTIONS.length ? QUESTIONS.length + " questions" : "Aucune question complète : ajoute-en sur la page Modifier les questions.";

  const liste = partie.phase === "fin" || partie.phase === "reveal" ? classement() : [...partie.joueurs.entries()];
  const nbRep = [...partie.joueurs.values()].filter(j => j.choix >= 0).length;
  $("m-titre").textContent = partie.phase === "fin" ? "Classement final"
    : partie.phase === "question" ? "Réponses (" + nbRep + " / " + partie.joueurs.size + ")"
    : "Joueurs (" + partie.joueurs.size + ")";
  $("m-vide").hidden = partie.joueurs.size > 0;
  const ol = $("joueurs"); ol.textContent = "";
  liste.forEach(([, j], k) => {
    const li = document.createElement("li");
    if (partie.phase === "fin" || partie.phase === "reveal") {
      const r = document.createElement("span"); r.className = "rang";
      r.textContent = 1 + liste.filter(([, x]) => x.score > j.score).length; li.append(r);
    }
    const nom = document.createElement("span"); nom.className = "pseudo"; nom.textContent = j.pseudo; li.append(nom);
    const info = document.createElement("span");
    if (partie.phase === "question") {
      info.className = j.choix >= 0 ? "ok" : "info";
      info.textContent = j.choix >= 0 ? "A répondu : " + LETTRES[j.choix] : "Réfléchit…";
    } else if (partie.phase === "reveal") {
      const juste = j.choix === Q.bonne;
      info.className = juste ? "ok" : "ko";
      info.textContent = j.choix < 0 ? "✗ Pas de réponse" : (juste ? "✓ " : "✗ ") + LETTRES[j.choix];
    } else if (partie.phase === "attente") { info.className = "info"; info.textContent = "Prêt"; }
    li.append(info);
    if (partie.phase !== "attente") {
      const p = document.createElement("span"); p.className = "pts"; p.textContent = points(j.score); li.append(p);
    }
    ol.append(li);
  });
}

// shortcut: recharger la page du maître du jeu crée une nouvelle partie (nouveau code), à garder si ça gêne.
// shortcut: deux parties lancées au même moment avec le même code se mélangeraient (1 chance sur 9 000).
function ouvrirPartie() {
  if (partie.client) return;
  const code = partie.code = String(Math.floor(1000 + Math.random() * 9000));
  const client = partie.client = relier();
  const erreur = setTimeout(() => { if (!client.connected) $("m-lien").textContent = "Connexion impossible. Vérifie internet puis recharge la page."; }, 12000);
  client.on("connect", () => client.subscribe(PREFIXE + code + "/maitre", { qos: 1 }, () => {
    clearTimeout(erreur);
    $("m-code").textContent = code;
    partie.lien = location.href.split(/[?#]/)[0] + "?code=" + code + "#joueur";
    $("m-lien").textContent = "Les joueurs choisissent « Je joue » et tapent ce code, ou ouvrent le lien.";
    $("m-copier").hidden = false;
  }));
  client.on("message", (sujet, buf) => {
    const m = lireMsg(buf);
    if (!m || !/^[a-z0-9]{1,20}$/.test(m.id)) return; // l id sert dans un nom de canal : rien d exotique
    if (m.t === "join" && typeof m.pseudo === "string") {
      const j = partie.joueurs.get(m.id);
      if (j) j.pseudo = m.pseudo.slice(0, 20); // retour après une coupure : on garde son score
      else partie.joueurs.set(m.id, { pseudo: m.pseudo.slice(0, 20), score: 0, choix: -1 });
      envoyer(client, PREFIXE + code + "/j/" + m.id, { t: "bienvenue" });
      envoyerEtat(m.id); afficher();
    }
    if (m.t === "answer" && partie.phase === "question" && m.n === partie.i + 1 && [0, 1, 2, 3].includes(m.choix)) {
      const j = partie.joueurs.get(m.id);
      if (!j || j.choix >= 0) return; // une seule réponse par question
      j.choix = m.choix; afficher();
    }
  });
}

// ---------- Effets : runes, portail, étincelles ----------
// Runes dessinées à la main (trait dans une case de 8 × 16) : aucune police runique n'est sûre d'exister sur les téléphones.
const RUNES = ["M2 0V16M2 3L8 0M2 8L8 5", "M1 16V0L7 4V16", "M2 0V16M2 4L7 8L2 12", "M2 0V16M2 2L8 6M2 7L8 11",
  "M2 16V0L7 4L2 8L7 16", "M7 0L2 8L7 16", "M1 1L7 15M7 1L1 15", "M1 0V16M7 0V16M1 5L7 11", "M4 0V16M4 0L8 3M4 16L0 13",
  "M4 16V0M4 6L0 0M4 6L8 0", "M4 16V0M0 5L4 0L8 5", "M2 0V16L7 12L2 8L7 4Z", "M1 16V0L7 7M7 16V0L1 7"];
for (const g of document.querySelectorAll("[data-runes]")) {
  const [r, n, s] = g.dataset.runes.split(" ").map(Number);
  for (let k = 0; k < n; k++) {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", RUNES[(k * 5) % RUNES.length]);
    p.setAttribute("transform", `rotate(${360 * k / n}) translate(${-4 * s} ${-r - 8 * s}) scale(${s})`);
    g.append(p);
  }
}

const calme = matchMedia("(prefers-reduced-motion: reduce)");
const petit = innerWidth < 600;
const ciel = $("ciel"), ctx = ciel.getContext("2d");
const traits = RUNES.map(d => new Path2D(d));
const runeAuHasard = y => ({ x: Math.random() * innerWidth, y, v: 6 + Math.random() * 10, a: Math.random() * 6.3,
  va: (Math.random() - .5) * .4, t: traits[Math.floor(Math.random() * traits.length)], ph: Math.random() * 6.3, s: 1.4 + Math.random() });
const runes = Array.from({ length: petit ? 7 : 14 }, () => runeAuHasard(Math.random() * innerHeight));
let parts = [], anim = 0, avant = 0;

function taille() {
  const d = Math.min(devicePixelRatio || 1, 2);
  ciel.width = innerWidth * d; ciel.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  colonne = document.querySelector("main").getBoundingClientRect();
}
let colonne;
function boucle(t) {
  anim = 0;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (document.hidden || calme.matches) return;
  const dt = Math.min(.05, (t - avant) / 1000); avant = t;
  ctx.globalCompositeOperation = "lighter"; ctx.lineCap = ctx.lineJoin = "round";
  runes.forEach((r, i) => {
    r.y -= r.v * dt; r.a += r.va * dt;
    if (r.y < -40) runes[i] = runeAuHasard(innerHeight + 40);
    // Le ciel passe devant les cartes (pour les étincelles) : une rune sur la colonne de texte reste à peine visible.
    const lueur = (.5 + .5 * Math.sin(t / 1400 + r.ph)) * (r.x > colonne.left && r.x < colonne.right ? .3 : 1);
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); ctx.scale(r.s, r.s); ctx.translate(-4, -8);
    ctx.strokeStyle = `rgba(57, 242, 154, ${.05 + .12 * lueur})`; ctx.lineWidth = 4 / r.s; ctx.stroke(r.t);
    ctx.strokeStyle = `rgba(170, 255, 214, ${.1 + .4 * lueur})`; ctx.lineWidth = 1.2 / r.s; ctx.stroke(r.t);
    ctx.restore();
  });
  parts = parts.filter(p => (p.vie -= dt * 1.1) > 0);
  for (const p of parts) {
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.fillStyle = p.or ? `rgba(240, 205, 130, ${p.vie})` : `rgba(90, 250, 170, ${p.vie})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 + 2.5 * p.vie, 0, 6.3); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  anim = requestAnimationFrame(boucle);
}
function lancer() { if (!anim && !document.hidden && !calme.matches) { avant = performance.now(); anim = requestAnimationFrame(boucle); } }

// Gerbe (pluie qui retombe) ou anneau (cercle qui s'ouvre) d'étincelles depuis le centre d'un élément.
function etincelles(el, n, gerbe) {
  if (calme.matches || !el) return;
  const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  for (let k = 0; k < (petit ? n / 2 : n); k++) {
    const a = gerbe ? Math.random() * 6.3 : 6.3 * k / n, v = gerbe ? 60 + Math.random() * 200 : 240 + Math.random() * 80;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (gerbe ? 160 : 0), g: gerbe ? 420 : 0, vie: 1, or: Math.random() < .25 });
  }
  lancer();
}
const rejouer = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
// Passage d'une question à l'autre : la carte s'ouvre comme un portail. Rien n'est bloqué pendant l'effet.
function passage(carte) { rejouer(carte, "passe"); rejouer($("portail"), "ouvre"); etincelles(carte, 36, false); }

taille();
addEventListener("resize", taille);
document.addEventListener("visibilitychange", lancer);
calme.addEventListener("change", lancer);
lancer();

// Partager le lien de la partie : menu de partage du téléphone, sinon copie.
$("m-copier").onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: "Quiz Avengers Doomsday", url: partie.lien });
    else { await navigator.clipboard.writeText(partie.lien); $("m-copier").textContent = "Lien copié"; setTimeout(() => { $("m-copier").textContent = "Partager le lien"; }, 2000); }
  } catch {} // partage annulé : rien à faire
};

// ---------- Page « Modifier les questions » (#create) ----------
// Les modifs sont gardées sur cet appareil jusqu'à « Enregistrer sur GitHub », qui les met en ligne pour tout le monde.
function enregistrer(message = "Enregistré sur cet appareil.") {
  try {
    if (!brouillon()) localStorage.setItem(CLE_BASE, enJson(PUBLIEES));
    localStorage.setItem(CLE_QUESTIONS, JSON.stringify(PARTIES)); edEtat(message, "ok");
  }
  catch { edEtat("Impossible d'enregistrer ici (navigation privée ?). Exporte le fichier pour ne rien perdre.", "ko"); }
  edResume();
}
function edEtat(texte, classe) { $("ed-etat").textContent = texte; $("ed-etat").className = "etat " + classe; }
function edResume() {
  const total = PARTIES.reduce((n, p) => n + p.questions.length, 0);
  const ok = PARTIES.reduce((n, p) => n + p.questions.filter(jouable).length, 0);
  $("ed-resume").textContent = ok + " question" + (ok > 1 ? "s" : "") + " prête" + (ok > 1 ? "s" : "") + " à jouer"
    + (total > ok ? " · " + (total - ok) + " incomplète" + (total - ok > 1 ? "s" : "") + " (ne sera pas posée)" : "") + ".";
  const n = p => p.reduce((k, x) => k + x.questions.length, 0);
  $("gh-info").textContent = perime() ? "Attention : tes modifs sur cet appareil partent d'une ancienne version des questions (" + n(PARTIES)
      + " questions, contre " + n(PUBLIEES) + " en ligne). Les enregistrer remplacerait la version en ligne. « Annuler mes modifs non enregistrées » te remet la version en ligne."
    : brouillon() ? "Tu as des modifs pas encore enregistrées sur GitHub : pour l'instant, elles ne servent que sur cet appareil."
    : "Tout est enregistré sur GitHub.";
  const cle = lireCle(); $("gh-cle-zone").hidden = !!cle; $("gh-oublier").hidden = !cle;
}
const lireCle = () => { try { return localStorage.getItem(CLE_GITHUB) || ""; } catch { return ""; } };
function ghEtat(texte, classe) { $("gh-etat").textContent = texte; $("gh-etat").className = "etat " + classe; }
$("gh-oublier").onclick = () => { try { localStorage.removeItem(CLE_GITHUB); } catch {} edResume(); ghEtat("Clé effacée de cet appareil.", "ok"); };
$("gh-enregistrer").onclick = async () => {
  const cle = lireCle() || $("gh-cle").value.trim();
  if (!cle) { ghEtat("Colle d'abord ta clé GitHub.", "ko"); $("gh-cle").focus(); return; }
  if (perime() && !confirm("Tes modifs partent d'une ancienne version des questions. Remplacer quand même la version en ligne par la tienne ?")) return;
  const b = $("gh-enregistrer"); b.disabled = true; ghEtat("Enregistrement…", "");
  const entetes = { Authorization: "Bearer " + cle, Accept: "application/vnd.github+json" };
  try {
    const r = await fetch(FICHIER_GITHUB, { headers: entetes, cache: "no-store" });
    if (!r.ok) throw r.status;
    const { sha } = await r.json();
    let bin = ""; for (const o of new TextEncoder().encode(enJson(PARTIES))) bin += String.fromCharCode(o);
    const w = await fetch(FICHIER_GITHUB, { method: "PUT", headers: entetes,
      body: JSON.stringify({ message: "Doomsday : questions modifiées depuis la page du quiz", content: btoa(bin), sha }) });
    if (!w.ok) throw w.status;
    try {
      localStorage.setItem(CLE_GITHUB, cle);
      localStorage.setItem(CLE_PUBLIE, JSON.stringify({ t: Date.now(), parties: PARTIES }));
    } catch {}
    oublierBrouillon();
    PUBLIEES = copie(PARTIES); $("gh-cle").value = "";
    ghEtat("Enregistré sur GitHub. Le site en ligne sera à jour d'ici une à deux minutes.", "ok");
  } catch (e) {
    ghEtat(e === 401 ? "GitHub refuse cette clé : vérifie-la, ou crée-en une nouvelle."
      : e === 403 || e === 404 ? "Cette clé n'a pas le droit d'écrire dans le dépôt ponctuel : il lui faut la permission « Contents » en lecture et écriture."
      : e === 409 ? "Le fichier a changé sur GitHub entre-temps : réessaie."
      : "GitHub ne répond pas : vérifie ta connexion et réessaie.", "ko");
  } finally { b.disabled = false; edResume(); }
};

function champ(etiquette, valeur, multi, onInput) {
  const l = document.createElement("label");
  const t = document.createElement("span"); t.className = "ed-etiquette"; t.textContent = etiquette;
  // Zone de texte qui s'agrandit selon la longueur, pour lire les longues réponses en entier sur téléphone.
  const c = document.createElement(multi === null ? "input" : "textarea");
  const hauteur = () => { if (multi !== null) { c.style.height = "auto"; c.style.height = c.scrollHeight + 2 + "px"; } };
  if (multi !== null) c.rows = multi ? 2 : 1;
  c.value = valeur; c.oninput = () => { hauteur(); onInput(c.value); };
  requestAnimationFrame(hauteur);
  l.append(t, c);
  return l;
}
function bouton(texte, action, classe = "") {
  const b = document.createElement("button"); b.type = "button"; b.textContent = texte; b.className = "ed-bouton " + classe; b.onclick = action;
  return b;
}
function dessinerEditeur(focus) {
  const zone = $("ed-parties"); zone.textContent = "";
  PARTIES.forEach((p, pi) => {
    const bloc = document.createElement("div"); bloc.className = "carte ed-partie";
    bloc.append(champ("Nom de la partie", p.nom, null, v => { p.nom = v; enregistrer(); }));
    p.questions.forEach((q, qi) => {
      const carte = document.createElement("div"); carte.className = "ed-question";
      const titre = document.createElement("div"); titre.className = "num"; titre.textContent = "Question " + (qi + 1);
      const alerte = document.createElement("p"); alerte.className = "ed-alerte";
      const verifier = () => { alerte.textContent = jouable(q) ? "" : "Incomplète : remplis tout, avec 4 réponses différentes. Elle ne sera pas posée."; };
      const maj = i => v => { q[i] = v; verifier(); enregistrer(); };
      const libelles = ["Question", "Bonne réponse", "Fausse réponse 1", "Fausse réponse 2", "Fausse réponse 3"];
      const apercu = document.createElement("img"); apercu.className = "ed-apercu"; apercu.alt = ""; montrerImage(apercu, q[5]);
      const image = champ("Image (lien https, facultatif)", q[5] || "", null, v => {
        q[5] = v.trim(); raccourcir(q);
        montrerImage(apercu, q[5]); enregistrer();
      });
      const expl = champ("Explication montrée avec la réponse (facultatif)", q[6] || "", true, v => {
        q[5] = q[5] || ""; q[6] = v.trim(); raccourcir(q); enregistrer();
      });
      carte.append(titre, ...libelles.map((l, i) => {
        const c = champ(l, q[i], i === 0, maj(i));
        if (i === 1) c.classList.add("ed-bonne");
        return c;
      }), image, apercu, expl, alerte);
      const barre = document.createElement("div"); barre.className = "ed-barre";
      const deplacer = d => () => { const k = qi + d; [p.questions[qi], p.questions[k]] = [p.questions[k], p.questions[qi]]; enregistrer(); dessinerEditeur(); };
      const monter = bouton("Monter", deplacer(-1)); monter.disabled = qi === 0;
      const descendre = bouton("Descendre", deplacer(1)); descendre.disabled = qi === p.questions.length - 1;
      barre.append(monter, descendre, bouton("Supprimer", () => {
        if (!confirm("Supprimer la question " + (qi + 1) + " ?")) return;
        p.questions.splice(qi, 1); enregistrer("Question supprimée."); dessinerEditeur();
      }, "danger"));
      carte.append(barre);
      verifier();
      bloc.append(carte);
      if (focus && focus[0] === pi && focus[1] === qi) setTimeout(() => { carte.querySelector("textarea").focus(); carte.scrollIntoView({ block: "center" }); });
    });
    const bas = document.createElement("div"); bas.className = "ed-barre";
    bas.append(bouton("Ajouter une question", () => {
      p.questions.push(["", "", "", "", ""]); enregistrer(); dessinerEditeur([pi, p.questions.length - 1]);
    }, "principal"), bouton("Supprimer la partie", () => {
      if (p.questions.length && !confirm("Supprimer la partie « " + p.nom + " » et ses " + p.questions.length + " questions ?")) return;
      PARTIES.splice(pi, 1); enregistrer("Partie supprimée."); dessinerEditeur();
    }, "danger"));
    bloc.append(bas);
    zone.append(bloc);
  });
  edResume();
}
$("ed-ajout-partie").onclick = () => { PARTIES.push({ nom: "Nouvelle partie", questions: [["", "", "", "", ""]] }); enregistrer(); dessinerEditeur([PARTIES.length - 1, 0]); };
$("ed-exporter").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(PARTIES, null, 2)], { type: "application/json" }));
  a.download = "questions-doomsday.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  edEtat("Fichier exporté.", "ok");
};
$("ed-importer").onchange = async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  try {
    const p = JSON.parse(await f.text());
    if (!valide(p)) throw 0;
    if (!confirm("Remplacer toutes les questions actuelles par celles du fichier ?")) return;
    PARTIES = p; enregistrer("Fichier importé."); dessinerEditeur();
  } catch { edEtat("Ce fichier n'est pas un fichier de questions exporté depuis cette page.", "ko"); }
};
$("ed-origine").onclick = () => {
  if (!confirm("Effacer les modifs pas encore enregistrées sur GitHub et revenir aux questions en ligne ?")) return;
  oublierBrouillon();
  PARTIES = copie(PUBLIEES);
  dessinerEditeur(); edEtat("Questions en ligne remises.", "ok");
};

// ---------- Navigation ----------
const role = () => location.hash.slice(1);
function montrer(id) { for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== id; }
function route() {
  if (role() === "maitre") { if (partie.phase === "attente") { PARTIES = chargerParties(); construire(); } montrer("maitre"); afficher(); ouvrirPartie(); }
  else if (role() === "create") { montrer("create"); PARTIES = chargerParties(true); dessinerEditeur(); }
  else if (role() === "joueur") { montrer(joueur.pseudo ? "jeu" : "login"); if (!joueur.pseudo) $("pseudo").focus(); }
  else montrer("accueil");
}
chargement.then(() => { addEventListener("hashchange", route); route(); });
