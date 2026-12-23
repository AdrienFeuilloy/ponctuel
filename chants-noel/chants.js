// Un chant = un disque : couleurs et motif du tricot de la pochette, vidéo YouTube, paroles horodatées.
// Les paroles doivent correspondre à la version de la vidéo. `lrclib` : paroles chargées à la lecture depuis lrclib.net. Ni l'un ni l'autre : la vidéo montre déjà les paroles.
const CHANTS = [
  { id: "douce-nuit", titre: "Douce nuit", fond: "#2b5fa8", fil: "#fff4d6", motif: "etoile", video: "LfPGrkr3ipw", paroles: `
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
  { id: "divin-enfant", titre: "Il est né le divin enfant", fond: "#c8283c", fil: "#fff6ea", motif: "cloche", video: "7NUah-g-eKU", paroles: `
[00:05.73] Il est né le divin Enfant
[00:10.62] Jouez hautbois, résonnez musettes
[00:15.51] Il est né le divin Enfant
[00:20.49] Chantons tous son avènement
[00:25.31] Depuis plus de quatre mille ans
[00:30.23] Nous le proclamaient les prophètes
[00:35.17] Depuis plus de quatre mille ans
[00:40.05] Nous attendions cet heureux temps
[00:44.92] Il est né le divin Enfant
[00:49.72] Jouez hautbois, résonnez musettes
[00:54.78] Il est né le divin Enfant
[00:59.59] Chantons tous son avènement
[01:04.71] Ah, qu'il est beau, qu'il est charmant
[01:09.43] Ah, que ses grâces sont parfaites
[01:14.26] Ah, qu'il est beau, qu'il est charmant
[01:19.26] Qu'il est doux, ce divin Enfant
[01:24.19] Il est né le divin Enfant
[01:29.02] Jouez hautbois, résonnez musettes
[01:33.98] Il est né le divin Enfant
[01:38.78] Chantons tous son avènement
[01:43.76] Partez, ô rois de l'Orient
[01:48.53] Venez adorer cet Enfant
[01:53.53] Partez, ô rois de l'Orient
[01:58.44] Venez vous unir à nos fêtes
[02:03.37] Il est né le divin Enfant
[02:08.25] Jouez hautbois, résonnez musettes
[02:13.20] Il est né le divin Enfant
[02:17.98] Chantons tous son avènement
[02:22.93] Partez, ô rois de l'Orient
[02:27.86] Venez vous unir à nos fêtes
[02:32.70] Partez, ô rois de l'Orient
[02:37.67] Venez adorer cet Enfant
[02:42.58] Il est né le divin Enfant
[02:47.31] Jouez hautbois, résonnez musettes
[02:52.37] Il est né le divin Enfant
[02:57.10] Chantons tous son avènement
[03:01.75]` },
  { id: "vive-le-vent", titre: "Vive le vent", fond: "#1c93a8", fil: "#ffffff", motif: "flocon", video: "go_s45BXank", lrclib: 3057727 },
  { id: "sapin", titre: "Mon beau sapin", fond: "#1f7a45", fil: "#ffe08a", motif: "sapin", video: "M6fTx1AIzTE", paroles: `
[00:14.03] Mon beau sapin, roi des forêts
[00:20.63] Que j'aime ta verdure
[00:24.88] Mon beau sapin, roi des forêts
[00:31.26] Que j'aime ta verdure
[00:35.86] Quand par l'hiver, bois et guérets
[00:41.47] Sont dépouillés de leurs attraits
[00:46.32] Mon beau sapin, roi des forêts
[00:52.71] Tu gardes ta parure
[00:59.51] Toi que Noël planta chez nous
[01:05.94] Au saint anniversaire
[01:10.37] Toi que Noël planta chez nous
[01:16.73] Au saint anniversaire
[01:21.23] Mon beau sapin, comme il est doux
[01:26.63] De te voir briller parmi nous
[01:31.52] Toi que Noël planta chez nous
[01:37.88] Scintillant de lumière
[02:09.12] Quand par l'hiver, bois et guérets
[02:14.73] Sont dépouillés de leurs attraits
[02:19.54] Mon beau sapin, roi des forêts
[02:26.18] Tu gardes ta parure
[02:32.95] Mon beau sapin, tes verts sommets
[02:39.20] Et leur fidèle ombrage
[02:43.44] Mon beau sapin, tes verts sommets
[02:49.80] Et leur fidèle ombrage
[02:58.68] De la foi qui ment jamais
[03:03.68] De la constance et de la paix
[03:07.98] Mon beau sapin, tes verts sommets
[03:14.41] M'offrent la douce image
[03:20.34]` },
  { id: "petit-papa", titre: "Petit Papa Noël", fond: "#e2483a", fil: "#fff6ea", motif: "cadeau", video: "3vbxyNSVBcc", lrclib: 9443912 },
  { id: "anges", titre: "Les anges dans nos campagnes", fond: "#f0a52b", fil: "#a3202f", motif: "coeur", video: "hyNcjfx5chs", paroles: `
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
  { id: "minuit", titre: "Minuit, chrétiens", fond: "#6c3a86", fil: "#ffd76b", motif: "etoile", video: "V3iwnmzroE0", paroles: `
[00:07.98] Minuit, chrétiens
[00:11.77] C'est l'heure solennelle
[00:16.75] Où l'homme Dieu descendit jusqu'à nous
[00:26.09] Pour effacer la tache originelle
[00:34.43] Et de son père arrêter le courroux
[00:43.57] Le monde entier tressaille d'espérance
[00:51.26] En cette nuit qui lui donne un Sauveur
[00:59.05] Peuple à genoux,
[01:06.33] Attends ta délivrance
[01:14.45] Noël ! Noël !
[01:22.74] Voici le Rédempteur !
[01:30.40] Noël ! Noël !
[01:37.86] Voici le Rédempteur
[02:18.17] Le Rédempteur a brisé toute entrave
[02:26.62] La terre est libre et le ciel est ouvert
[02:35.88] Il voit un frère où n'était qu'un esclave
[02:44.55] L'amour unit ceux qu'enchaînait le fer
[02:53.21] Qui lui dira notre reconnaissance ?
[03:01.13] C'est pour nous tous
[03:04.71] Qu'il naît, qu'il souffre et meurt
[03:09.27] Peuple debout,
[03:16.49] Chante ta délivrance !
[03:24.69] Noël ! Noël !
[03:32.49] Chantons le Rédempteur
[03:40.32] Noël ! Noël !
[03:47.53] Chantons le Rédempteur !
[04:52.48]` },
  { id: "bonhomme-hiver", titre: "Au royaume du bonhomme hiver", fond: "#3f86d8", fil: "#ffffff", motif: "flocon", video: "I2TwQ_rmafA", lrclib: 12817778 },
  { id: "tambour", titre: "L'enfant au tambour", fond: "#a8263a", fil: "#ffd23f", motif: "coeur", video: "QUTGneF83E8", lrclib: 3066505 },
  { id: "petit-garcon", titre: "Petit garçon", fond: "#d9612f", fil: "#fff4d6", motif: "cadeau", video: "j1jy4RZk2fY", lrclib: 31886778 },
  { id: "boeuf", titre: "Entre le bœuf et l'âne gris", fond: "#8a5530", fil: "#ffe08a", motif: "etoile", video: "tpm67-NmkNg", voir: true, paroles: `
[00:08.00] Entre le bœuf et l'âne gris
[00:14.60] Dort, dort, dort le petit fils
[00:21.20] Mille anges divins, mille séraphins
[00:27.80] Volent à l'entour de ce grand Dieu d'amour
[00:34.40] Entre les deux bras de Marie
[00:41.00] Dort, dort, dort le petit fils
[00:47.60] Mille anges divins, mille séraphins
[00:54.20] Volent à l'entour de ce grand Dieu d'amour
[01:00.80] Entre les roses et les lys
[01:07.40] Dort, dort, dort le petit fils
[01:14.00] Mille anges divins, mille séraphins
[01:20.60] Volent à l'entour de ce grand Dieu d'amour
[01:27.20] Entre les pastoureaux jolis
[01:33.80] Dort, dort, dort le petit fils
[01:40.40] Mille anges divins, mille séraphins
[01:47.00] Volent à l'entour de ce grand Dieu d'amour
[01:53.60]` }, // temps répartis régulièrement, à caler à la main ; `voir` : vidéo visible hors mode télé, ses paroles y sont écrites
  { id: "liberee", titre: "Libérée, délivrée", fond: "#2a62c0", fil: "#d9f6ff", motif: "flocon", video: "vzgInDxzyGU", lrclib: 37936786 },
];
