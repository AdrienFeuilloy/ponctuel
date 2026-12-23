// Liste et réglages communs en direct : un relais MQTT public et gratuit (sans compte ni clé) garde le dernier état de chaque chant.
// Chaque téléphone garde aussi sa copie et la renvoie si le relais l'a perdue. Pour un même chant, le choix le plus récent gagne.
// Tout ce qui arrive du relais est public : `propre` ne garde que des valeurs bien formées.
const LISTE = { nom: "liste", propre(v) {
  if (typeof v.titre !== "string" || !v.titre.trim()) return null;
  return { titre: v.titre.slice(0, 120), coche: v.coche === true, chanteur: String(v.chanteur ?? "").slice(0, 120), perso: v.perso === true };
} };
// Réglages d'un chant : `n` lignes d'origine pour cette `video`, puis `l` = [ligne d'origine ou -1, secondes, 1 si calée à la main, texte s'il a changé].
const REGLAGES = { nom: "reglages", propre(v) {
  const bonne = (x) => Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= -1 && x[0] < v.n && Number.isFinite(x[1]) && Math.abs(x[1]) < 7200 && (x[3] === undefined || typeof x[3] === "string");
  if (typeof v.video !== "string" || !Number.isInteger(v.n) || !Array.isArray(v.l) || !v.l.length || v.l.length > 300 || !v.l.every(bonne)) return null;
  return { video: v.video.slice(0, 20), n: v.n, l: v.l.map(([b, t, a, texte]) => texte === undefined ? [b, t, a ? 1 : 0] : [b, t, a ? 1 : 0, texte.slice(0, 200)]) };
} };
function relais(montrer, liaison, sorte = LISTE) {
  const RELAIS = "wss://broker.hivemq.com:8884/mqtt", CANAL = `ponctuel-chants-noel-2026/${sorte.nom}/`, COPIE = "chantsNoel." + sorte.nom;
  const etat = new Map();
  let tuyau = null, enLigne = false;
  function propre(id, v) {
    if (!/^[a-z0-9-]{1,40}$/.test(id) || !v || typeof v !== "object" || !Number.isFinite(v.m) || v.m > Date.now() + 864e5) return null;
    if (v.suppr) return { suppr: true, m: v.m };
    const r = sorte.propre(v);
    return r && { ...r, m: v.m };
  }
  function recevoir(id, brut) {
    const v = propre(id, brut);
    if (!v || (etat.get(id)?.m ?? -1) >= v.m || (!etat.has(id) && etat.size >= 300)) return;
    etat.set(id, v); copier(); montrer(id, v);
  }
  const copier = () => { try { localStorage.setItem(COPIE, JSON.stringify(Object.fromEntries(etat))); } catch { /* stockage refusé : la liste vit le temps de la page */ } };
  const publier = (id) => new Promise((ok, non) => tuyau.publish(CANAL + id, JSON.stringify(etat.get(id)), { qos: 1, retain: true }, (e) => e ? non(e) : ok()));
  const charger = (o) => { for (const [id, v] of Object.entries(o || {})) recevoir(id, v); };

  queueMicrotask(() => {
    try { charger(JSON.parse(localStorage.getItem(COPIE))); } catch { /* copie illisible : on repart du relais */ }
    fetch(sorte.nom + ".json", { cache: "no-store" }).then((r) => r.json()).then(charger, () => {});
    if (!window.mqtt) return liaison(false);
    tuyau = mqtt.connect(RELAIS, { reconnectPeriod: 3000, connectTimeout: 10000, timerVariant: "native" });
    const vus = new Map();
    tuyau.on("connect", () => {
      vus.clear();
      tuyau.subscribe(CANAL + "+", { qos: 1 }, (e) => {
        if (e) return liaison(false);
        enLigne = true; liaison(true);
        // Le relais envoie d'abord ce qu'il connaît, puis on complète ce qui lui manque.
        setTimeout(() => { for (const [id, v] of etat) if (enLigne && (vus.get(id) ?? -1) < v.m) publier(id).catch(() => {}); }, 2500);
      });
    });
    tuyau.on("message", (canal, octets) => {
      const id = canal.slice(CANAL.length);
      try { const v = JSON.parse(new TextDecoder().decode(octets)); vus.set(id, v?.m); recevoir(id, v); } catch { /* message étranger ignoré */ }
    });
    tuyau.on("close", () => { enLigne = false; liaison(false); });
  });
  return {
    lire: (id) => etat.get(id),
    async garder(id, v) {
      const m = Math.max(Date.now(), (etat.get(id)?.m ?? 0) + 1);
      etat.set(id, { ...v, m }); copier();
      if (!enLigne) throw new Error("hors ligne");
      await publier(id);
    },
  };
}
