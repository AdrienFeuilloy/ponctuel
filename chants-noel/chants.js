// Un chant = un disque. `video` : identifiant YouTube. `paroles` : lignes ; `t` (secondes) = calage, rempli via le mode calage.
// Sans `paroles`, les paroles sont lues dans la vidéo.
const CHANTS = [
  { id: "douce-nuit", titre: "Douce nuit", sous: "Sainte nuit", couleur: "#b3262e", video: "WKBDlEU5mF4", paroles: [
    "Douce nuit, sainte nuit !", "Dans les cieux, l'astre luit.", "Le mystère annoncé s'accomplit,", "Cet enfant sur la paille endormi,", "C'est l'amour infini,", "C'est l'amour infini.",
    "", "Saint enfant, doux agneau,", "Qu'il est grand, qu'il est beau !", "Entendez résonner les pipeaux", "Des bergers conduisant leurs troupeaux", "Vers son humble berceau,", "Vers son humble berceau." ] },
  { id: "divin-enfant", titre: "Il est né le divin enfant", sous: "Jouez hautbois", couleur: "#2f6b4f", video: "Co1gq2n-qKM", paroles: [
    "Il est né le divin Enfant,", "Jouez hautbois, résonnez musettes !", "Il est né le divin Enfant,", "Chantons tous son avènement !",
    "", "Depuis plus de quatre mille ans,", "Nous attendions ce jour heureux,", "Il est né le divin Enfant,", "Chantons tous son avènement !",
    "", "Ah ! qu'il est beau, qu'il est charmant !", "Ah ! que ses grâces sont parfaites !", "Il est né le divin Enfant,", "Chantons tous son avènement !",
    "", "Une étable est son logement,", "Un peu de paille est sa couchette,", "Il est né le divin Enfant,", "Chantons tous son avènement !" ] },
  { id: "anges", titre: "Les anges dans nos campagnes", sous: "Gloria", couleur: "#c8912f", video: "ZAVtXkzJ5nA", paroles: [
    "Les anges dans nos campagnes", "Ont entonné l'hymne des cieux,", "Et l'écho de nos montagnes", "Redit ce chant mélodieux :",
    "Gloria in excelsis Deo,", "Gloria in excelsis Deo !",
    "", "Bergers, pour qui cette fête ?", "Quel est l'objet de tous ces chants ?", "Quel vainqueur, quelle conquête", "Mérite ces cris triomphants ?",
    "Gloria in excelsis Deo,", "Gloria in excelsis Deo !" ] },
  { id: "sapin", titre: "Mon beau sapin", sous: "Roi des forêts", couleur: "#1f5a3a", video: "N5jDlspik18", paroles: [
    "Mon beau sapin, roi des forêts,", "Que j'aime ta verdure.", "Quand par l'hiver, bois et guérets", "Sont dépouillés de leur parure,",
    "Tu gardes ta splendeur,", "Ta forme et ta verdeur.", "Mon beau sapin, roi des forêts,", "Que j'aime ta verdure." ] },
  { id: "minuit", titre: "Minuit, chrétiens", sous: "C'est l'heure solennelle", couleur: "#3a4a8c", video: "aLk5grcLBKc", paroles: [
    "Minuit, chrétiens, c'est l'heure solennelle", "Où l'Homme-Dieu descendit jusqu'à nous", "Pour effacer la tache originelle", "Et de son Père arrêter le courroux.",
    "Le monde entier tressaille d'espérance", "En cette nuit qui lui donne un Sauveur.", "Peuple, debout ! Attends ta délivrance,", "Noël, Noël, voici le Rédempteur !", "Noël, Noël, voici le Rédempteur !" ] },
  { id: "vive-le-vent", titre: "Vive le vent", sous: "Vive le vent d'hiver", couleur: "#7a2c6b", video: "V-PD5iz7qdE" },
  { id: "petit-papa", titre: "Petit Papa Noël", sous: "Karaoké", couleur: "#d4452f", video: "HLzJ7KHgx48" },
];
