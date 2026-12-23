// Un chant = un disque : couleurs et motif du tricot de la pochette, vidéo YouTube, titre Deezer (même enregistrement), paroles horodatées.
// Les paroles doivent correspondre à la version de la vidéo. `lrclib` : paroles chargées à la lecture depuis lrclib.net.
const CHANTS = [
  { id: "douce-nuit", titre: "Douce nuit", fond: "#2b5fa8", fil: "#fff4d6", motif: "etoile", video: "LfPGrkr3ipw", deezer: 401427392, paroles: `
[00:09.52] Douce nuit, sainte nuit
[00:17.52] Dans les cieux, l'astre luit
[00:25.78] Le mystère aujourd'hui s'accomplit
[00:33.78] Sur la paille cet enfant endormi
[00:41.70] C'est l'amour infini
[00:50.00] C'est l'amour infini
[00:58.96] Paix à tous, gloire au ciel
[01:06.84] Gloire au sein maternel
[01:15.27] Qui pour nous, en ce jour de Noël
[01:23.42] Enfanta le Sauveur éternel
[01:31.65] Qu'attendait Israël
[01:39.85] Qu'attendait Israël
[01:48.18] Saint enfant, doux agneau
[01:56.67] Qu'il est grand, qu'il est beau
[02:04.96] Entendez résonner les pipeaux
[02:12.98] Des bergers conduisant leurs troupeaux
[02:21.27] Vers son humble berceau
[02:29.52] Vers son humble berceau
[02:35.61]` },
  { id: "divin-enfant", titre: "Il est né le divin enfant", fond: "#c8283c", fil: "#fff6ea", motif: "cloche", video: "Xqo2q1XKwog", deezer: 401427402, paroles: `
[00:09.58] Il est né le divin Enfant
[00:14.21] Jouez hautbois, résonnez musettes
[00:19.27] Il est né le divin Enfant
[00:23.90] Chantons tous son avènement
[00:28.76] Depuis plus de quatre mille ans
[00:33.64] Nous le promettaient les prophètes
[00:38.35] Depuis plus de quatre mille ans
[00:43.07] Nous attendions cet heureux temps
[00:47.97] Il est né le divin Enfant
[00:52.64] Jouez hautbois, résonnez musettes
[00:57.67] Il est né le divin Enfant
[01:02.37] Chantons tous son avènement
[01:07.28] Une étable est son logement
[01:11.93] Un peu de paille est sa couchette
[01:16.74] Une étable est son logement
[01:21.58] Pour un Dieu, quel abaissement
[01:26.56] Il est né le divin Enfant
[01:31.02] Jouez hautbois, résonnez musettes
[01:36.07] Il est né le divin Enfant
[01:40.62] Chantons tous son avènement
[01:45.66] Ô Jésus, ô Roi tout-puissant
[01:50.30] Tout petit enfant que vous êtes
[01:55.17] Ô Jésus, ô Roi tout-puissant
[01:59.83] Régnez sur nous entièrement
[02:04.86] Il est né le divin Enfant
[02:09.37] Jouez hautbois, résonnez musettes
[02:14.31] Il est né le divin Enfant
[02:19.19] Chantons tous son avènement
[02:24.03]` },
  { id: "vive-le-vent", titre: "Vive le vent", fond: "#1c93a8", fil: "#ffffff", motif: "flocon", video: "kBXp_F24YSM", deezer: 401427382, lrclib: 12480505 },
  { id: "sapin", titre: "Mon beau sapin", fond: "#1f7a45", fil: "#ffe08a", motif: "sapin", video: "BbVpG9vaAJk", deezer: 401427372, paroles: `
[00:14.83] Mon beau sapin, roi des forêts
[00:20.06] Que j'aime ta verdure !
[00:24.51] Quand, par l'hiver, bois et guérets
[00:29.22] Sont dépouillés de leurs attraits
[00:33.85] Mon beau sapin, roi des forêts
[00:38.81] Tu gardes ta parure
[00:43.86]
[00:52.65] Toi que Noël planta chez nous
[00:57.92] Au saint anniversaire !
[01:02.78] Joli sapin, comme ils sont doux
[01:07.61] Et tes bonbons et tes joujoux !
[01:12.23] Toi que Noël planta chez nous
[01:17.02] Tout brillant de lumière
[01:21.84]
[01:30.64] Mon beau sapin, tes verts sommets
[01:35.81] Et leur fidèle ombrage
[01:40.55] De la foi qui ne ment jamais
[01:45.29] De la constance et de la paix
[01:49.90] Mon beau sapin, tes verts sommets
[01:54.89] M'offrent la douce image
[01:59.98]` },
  { id: "petit-papa", titre: "Petit Papa Noël", fond: "#e2483a", fil: "#fff6ea", motif: "cadeau", video: "iKA-advsWVM", deezer: 401427362, lrclib: 14570266 },
  { id: "anges", titre: "Les anges dans nos campagnes", fond: "#f0a52b", fil: "#a3202f", motif: "coeur", video: "hyNcjfx5chs", deezer: 4765428, paroles: `
[00:08.18] Les anges dans nos campagnes
[00:13.50] Ont entonné l'hymne des cieux
[00:18.99] Et l'écho de nos montagnes
[00:24.19] Redit ce chant mélodieux
[00:29.32] Gloria in excelsis Deo
[00:45.43] Gloria in excelsis Deo
[01:04.18] Bergers, pour qui cette fête ?
[01:09.55] Quel est l'objet de tous ces chants ?
[01:14.75] Quel vainqueur, quelle conquête
[01:20.30] Mérite ces cris triomphants ?
[01:25.59] Gloria in excelsis Deo
[01:41.53] Gloria in excelsis Deo
[02:00.09] Cherchons tous l'heureux village
[02:05.46] Qui l'a vu naître sous ses toits
[02:10.72] Offrons-lui le tendre hommage
[02:16.12] Et de nos cœurs et de nos voix
[02:21.52] Gloria in excelsis Deo
[02:37.39] Gloria in excelsis Deo
[02:56.08]` },
  { id: "minuit", titre: "Minuit, chrétiens", fond: "#6c3a86", fil: "#ffd76b", motif: "etoile", video: "gO8aqal6Q1E", deezer: 2581899572, paroles: `
[00:05.70] Minuit, chrétiens, c'est l'heure solennelle
[00:12.70] Où l'Homme-Dieu descendit jusqu'à nous
[00:19.56] Pour effacer la tache originelle
[00:25.83] Et de son Père arrêter le courroux
[00:33.37] Le monde entier tressaille d'espérance
[00:40.13] À cette nuit qui lui donne un Sauveur
[00:47.25] Peuple, à genoux, attends ta délivrance
[00:59.45] Noël, Noël, voici le Rédempteur
[01:12.48] Noël, Noël, voici le Rédempteur
[01:26.57] Le Rédempteur a brisé toute entrave
[01:33.06] La Terre est libre et le ciel est ouvert
[01:39.77] Il voit un frère où n'était qu'un esclave
[01:45.96] L'amour unit ceux qu'enchaînait le fer
[01:53.32] Qui lui dira notre reconnaissance ?
[01:59.91] C'est pour nous tous qu'il naît, qu'il souffre et meurt
[02:07.75] Peuple, debout, chante ta délivrance
[02:20.15] Noël, Noël, chantons le Rédempteur
[02:33.78] Noël, Noël, chantons le Rédempteur
[02:52.35]` },
];
