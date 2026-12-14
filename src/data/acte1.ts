import type { Dir, Warp, WorldMap } from "../core/world";
import { border, grid, house, npc, put, rect, rows, street } from "./mapkit";

/**
 * Act 1: the five cities of the department champions and the roads between them
 * (docs/design/storytelling/29-acte-1-experience-de-jeu.md, 30-acte-1-plan-de-la-carte.md). Layouts, names and dialogues are PROVISIONAL
 * (drawn with the tiles that exist today): the real art and writing come later. Each city has its own feeling
 * (office district, spa, casino, seaside, countryside), tied to the archetype of its champion.
 *
 * Map ids: downtown (Full Crate's city, with the avenue and the neighbourhood of data/world.ts) · road_thermal · thermal · spa ·
 * road_casino · casino_city · casino · mont_obs · coast_road · sea_city · dart_hall · farm_road · countryside · barn · fc_tower.
 */

/** A vertical run of warps on the west / east edge of an outdoor map (rows y0..y1), landing on the neighbour's matching edge. */
const edge = (side: "west" | "east", w: number, y0: number, y1: number, to: string, ty0: number, tx: number, extra: Partial<Warp> = {}): Warp[] => {
  const out: Warp[] = [];
  for (let y = y0; y <= y1; y++) out.push({ x: side === "west" ? 0 : w - 1, y, to, tx, ty: ty0 + (y - y0), dir: (side === "west" ? "left" : "right") as Dir, ...extra });
  return out;
};

/** An outdoor road: grass with a street across (rows 4 to 7), some scenery. */
function roadBase(w: number, h: number): string[][] {
  const g = grid(w, h, ".");
  border(g, "T");
  street(g, 4);
  return g;
}
const scatter = (g: string[][], ch: string, pts: [number, number][]) => pts.forEach(([x, y]) => put(g, x, y, ch));

// ------------------------------------------------------------------ Full Crate's city (the centre)
function downtown(): WorldMap {
  const g = grid(30, 14, ".");
  border(g, "T");
  house(g, 10, 2, 8, 13, "X", "J"); // the office tower (door at 13,4)
  house(g, 3, 2, 5, null); // the tram station building
  house(g, 21, 2, 6, null, "X", "J"); // a cafe
  street(g, 5);
  rect(g, 2, 10, 26, 1, ","); // a path in front of the offices
  scatter(g, "T", [[3, 12], [8, 12], [20, 12], [26, 12], [6, 9], [24, 9]]);
  scatter(g, "B", [[5, 12], [22, 12], [11, 9], [18, 9]]);
  scatter(g, "F", [[4, 11], [9, 11], [21, 11]]);
  scatter(g, "U", [[9, 8], [19, 8], [25, 8]]);
  put(g, 14, 13, ","); // the south way
  put(g, 15, 13, ",");
  rect(g, 14, 9, 2, 4, ","); // a path down to it
  return {
    id: "downtown",
    name: "Centre-ville",
    rows: rows(g),
    warps: [
      ...edge("west", 30, 5, 8, "route1", 5, 26),
      ...edge("east", 30, 5, 8, "road_thermal", 4, 1),
      { x: 14, y: 13, to: "road_casino", tx: 1, ty: 5, dir: "right" },
      { x: 15, y: 13, to: "road_casino", tx: 1, ty: 6, dir: "right" },
      { x: 13, y: 4, to: "fc_tower", tx: 6, ty: 7, dir: "up" },
    ],
    npcs: [
      npc("st-start", "Station", 7, 5, "down", "sign", "sign", ["Station de tram : Centre-ville."]),
      npc("sign-tower", "Panneau", 12, 5, "down", "sign", "sign", ["Tour Crate & Associés. Visites : sur rendez-vous (ou presque)."]),
      npc("tourn-start", "Organisateur de tournoi", 24, 5, "down", "script", "shopkeeper", [], { script: "tourn_start" }),
      npc("downtown-talk", "Employé", 22, 6, "left", "talk", "villager", ["Le patron du dernier étage ? Full Crate. Il reçoit peu de monde. Il paraît qu'il pose des questions auxquelles personne ne sait répondre."]),
      npc("t-suit", "Cadre pressé", 17, 5, "left", "trainer", "guard", ["Pas le temps ! Une partie rapide, ça ira ?"], { sight: 4, reward: 90, defeatedLines: ["Bien joué. Je suis en retard à ma réunion."] }),
    ],
  };
}

function tower(): WorldMap {
  return {
    id: "fc_tower",
    name: "Tour Crate & Associés",
    rows: [
      "##w###w###w##",
      "#ffffffffffp#",
      "#ftttffftttf#",
      "#fffffffffff#",
      "#ftttffftttf#",
      "#fffffffffff#",
      "#ftttffftttf#",
      "#fxxxfffxxxf#",
      "######d######",
    ],
    warps: [{ x: 6, y: 8, to: "downtown", tx: 13, ty: 5, dir: "down" }],
    npcs: [
      npc("fullcrate", "Full Crate", 6, 1, "down", "script", "fullcrate", [], { script: "champ_fullcrate" }),
      npc("alpha", "Alpha Bee", 3, 3, "down", "script", "alpha", [], { script: "disc_alpha" }),
      npc("xeno", "Xéno Alphonse", 9, 3, "down", "script", "xeno", [], { script: "disc_xeno" }),
      npc("tower-guide", "Réceptionniste", 1, 5, "right", "talk", "shopkeeper", ["Bienvenue ! Le bureau de M. Full Crate est tout en haut. Prenez les couloirs, puis encore des couloirs."]),
      npc("tower-clerk", "Comptable", 10, 3, "down", "talk", "villager", ["Je compte les couloirs depuis ce matin. Il y en a trop."]),
    ],
  };
}

// ------------------------------------------------------------------ the spa town (Lucius Confu)
function roadThermal(): WorldMap {
  const g = roadBase(24, 12);
  scatter(g, "T", [[3, 2], [8, 1], [14, 2], [20, 1], [5, 9], [12, 10], [18, 9], [22, 10]]);
  scatter(g, "B", [[6, 2], [16, 9]]);
  scatter(g, "F", [[10, 9], [11, 9], [4, 10]]);
  rect(g, 8, 9, 3, 1, "~");
  return {
    id: "road_thermal",
    name: "Route des sources",
    rows: rows(g),
    warps: [...edge("west", 24, 4, 7, "downtown", 5, 28), ...edge("east", 24, 4, 7, "thermal", 5, 1)],
    npcs: [
      npc("sign-thermal", "Panneau", 3, 3, "down", "sign", "sign", ["Route des sources.", "← Centre-ville · Ville thermale →"]),
      npc("t-walker", "Promeneur", 11, 5, "left", "trainer", "hiker", ["Une partie en marchant ? Tu es prêt ?"], { sight: 4, reward: 85, defeatedLines: ["La marche me réussit mieux que les cartes…"] }),
      npc("t-runner", "Coureuse", 17, 6, "left", "trainer", "student", ["Tu cours aussi vite que tu joues ?"], { sight: 5, reward: 100, defeatedLines: ["Aïe ! Je vais courir plus vite la prochaine fois."] }),
    ],
  };
}

function thermal(): WorldMap {
  const g = grid(28, 14, ".");
  border(g, "T");
  house(g, 3, 2, 6, null, "Y", "H"); // the tea house
  house(g, 11, 2, 7, 14, "X", "J"); // the baths (door at 14,4)
  house(g, 21, 2, 4, null);
  street(g, 5);
  rect(g, 2, 10, 24, 1, ",");
  rect(g, 12, 11, 5, 2, "~"); // hot spring
  scatter(g, "T", [[2, 9], [26, 9], [7, 12], [22, 12], [20, 9]]);
  scatter(g, "B", [[9, 12], [18, 12], [5, 9]]);
  scatter(g, "F", [[10, 11], [18, 11], [24, 11], [3, 12]]);
  scatter(g, "U", [[10, 8], [20, 8]]);
  return {
    id: "thermal",
    name: "Ville thermale",
    rows: rows(g),
    warps: [
      ...edge("west", 28, 5, 8, "road_thermal", 4, 22),
      ...edge("east", 28, 5, 8, "coast_road", 4, 1),
      { x: 14, y: 4, to: "spa", tx: 5, ty: 5, dir: "up" },
    ],
    npcs: [
      npc("st-thermal", "Station", 4, 5, "down", "sign", "sign", ["Station de tram : Ville thermale."]),
      npc("sign-spa", "Panneau", 13, 5, "down", "sign", "sign", ["Bains de Lucius Confu. Silence et sérénité, s'il vous plaît."]),
      npc("tourn-thermal", "Organisateur de tournoi", 22, 5, "down", "script", "shopkeeper", [], { script: "tourn_thermal" }),
      npc("shop-thermal", "Vendeuse de cartes", 18, 5, "down", "shop", "shopkeeper", ["Des cartes douces comme un bain chaud, ça vous dit ?"]),
      npc("thermal-talk", "Curiste", 8, 6, "right", "talk", "villager", ["Un bain chaud, une tasse de thé… et on ressort prêt à tout. Même à perdre."]),
      npc("dog", "Carton", 24, 12, "down", "script", "box", [], { script: "findDog", unless: "dogFound" }),
      npc("t-steam", "Baigneuse", 20, 6, "left", "trainer", "student", ["Tu viens te détendre ? Détends-toi donc contre moi !"], { sight: 5, reward: 80, defeatedLines: ["Quel bon duel ! Ça fait du bien."] }),
    ],
  };
}

function spa(): WorldMap {
  return {
    id: "spa",
    name: "Bains de Lucius Confu",
    rows: [
      "##w#####w##",
      "#pkkkkkkkp#",
      "#k~~kkk~~k#",
      "#kkkkkkkkk#",
      "#kuuuuuuuk#",
      "#kkkkkkkkk#",
      "#####d#####",
    ],
    warps: [{ x: 5, y: 6, to: "thermal", tx: 14, ty: 5, dir: "down" }],
    npcs: [
      npc("confu", "Lucius Confu", 5, 3, "down", "script", "confu", [], { script: "champ_confu" }),
      npc("lyn", "Lyn Cena", 3, 3, "down", "script", "lyn", [], { script: "disc_lyn" }),
      npc("hippo", "Hippo gras", 7, 3, "down", "script", "hippo", [], { script: "disc_hippo" }),
      npc("spa-guest", "Baigneur", 2, 5, "right", "talk", "villager", ["Lucius dit que celui qui perd apprend deux fois."]),
    ],
  };
}

// ------------------------------------------------------------------ the casino town (Gall Ill laid)
function roadCasino(): WorldMap {
  const g = roadBase(24, 12);
  scatter(g, "T", [[3, 2], [9, 1], [15, 2], [21, 1], [4, 9], [13, 10], [19, 9]]);
  scatter(g, "B", [[7, 9], [17, 10]]);
  scatter(g, "U", [[6, 3], [14, 3], [20, 3]]);
  return {
    id: "road_casino",
    name: "Route des néons",
    rows: rows(g),
    warps: [
      { x: 0, y: 4, to: "downtown", tx: 14, ty: 12, dir: "up" },
      { x: 0, y: 5, to: "downtown", tx: 15, ty: 12, dir: "up" },
      { x: 0, y: 6, to: "downtown", tx: 14, ty: 12, dir: "up" },
      { x: 0, y: 7, to: "downtown", tx: 15, ty: 12, dir: "up" },
      ...edge("east", 24, 4, 7, "casino_city", 5, 1),
    ],
    npcs: [
      npc("sign-casino", "Panneau", 3, 3, "down", "sign", "sign", ["Route des néons.", "↑ Centre-ville · Casino →"]),
      npc("t-driver", "Chauffeur", 9, 5, "left", "trainer", "guard", ["Une manche pendant ma pause ?"], { sight: 4, reward: 95, defeatedLines: ["Je reprends le volant, un peu moins fier."] }),
      npc("t-gambler", "Parieur", 16, 6, "left", "trainer", "villager", ["Je parie que tu perds."], { sight: 5, reward: 110, defeatedLines: ["J'ai perdu mon pari. C'est ma spécialité."] }),
    ],
  };
}

function casinoCity(): WorldMap {
  const g = grid(28, 14, ".");
  border(g, "T");
  house(g, 3, 2, 5, null, "Y", "H"); // a hotel
  house(g, 11, 2, 8, 14, "X", "J"); // the casino (door at 14,4)
  house(g, 21, 2, 4, null, "Y", "H");
  street(g, 5);
  rect(g, 2, 10, 24, 1, ","); // the back alley
  rect(g, 1, 11, 26, 2, "."); // dark grounds
  scatter(g, "T", [[2, 9], [25, 9], [6, 12], [12, 12], [20, 12]]);
  scatter(g, "B", [[4, 12], [9, 12], [16, 12], [23, 12]]);
  scatter(g, "U", [[6, 8], [11, 8], [18, 8], [24, 8]]);
  scatter(g, "C", [[8, 7], [22, 7]]);
  scatter(g, "O", [[9, 7], [23, 7]]);
  for (const y of [9, 10, 11, 12]) put(g, 27, y, "."); // the way up the mountain
  return {
    id: "casino_city",
    name: "Ville des néons",
    rows: rows(g),
    warps: [
      ...edge("west", 28, 5, 8, "road_casino", 4, 22),
      { x: 14, y: 4, to: "casino", tx: 6, ty: 7, dir: "up" },
      ...[9, 10, 11, 12].map((y) => ({ x: 27, y, to: "mont_obs", tx: 1, ty: y - 5, dir: "right" as Dir })),
    ],
    npcs: [
      npc("st-casino", "Station", 4, 5, "down", "sign", "sign", ["Station de tram : Ville des néons."]),
      npc("sign-casino2", "Panneau", 13, 5, "down", "sign", "sign", ["Casino de l'Étoile. Ouvert jour et nuit. Sortie de service : ruelle du fond."]),
      npc("tourn-casino", "Organisateur de tournoi", 8, 5, "down", "script", "shopkeeper", [], { script: "tourn_casino" }),
      npc("shop-casino", "Vendeur de cartes", 11, 5, "down", "shop", "shopkeeper", ["Psst… Des cartes qui ne se trouvent pas à la table de jeu."]),
      npc("casino-talk", "Portier", 15, 5, "left", "talk", "guard", ["Le patron du casino ? Il a perdu ses lentilles de télescope, il est de mauvaise humeur. Cherche-les en haut du mont, à l'est, si tu veux qu'il te reçoive."]),
      npc("alley-talk", "Silhouette", 5, 11, "right", "talk", "hiker", ["Chut. Ici, il se passe des choses qu'on ne raconte pas aux touristes."]),
      npc("t-croupier", "Croupier", 20, 6, "left", "trainer", "guard", ["Faites vos jeux !"], { sight: 5, reward: 115, defeatedLines: ["Rien ne va plus… pour moi."] }),
    ],
  };
}

function casino(): WorldMap {
  return {
    id: "casino",
    name: "Casino de l'Étoile",
    rows: [
      "##w###w###w##",
      "#iiiiffiiiii#",
      "#fffffffffff#",
      "#uuuufffuuuu#",
      "#uuuuftfuuuu#",
      "#fffffffffff#",
      "#xxxxfffxxxx#",
      "#fffffffffff#",
      "######d######",
    ],
    warps: [{ x: 6, y: 8, to: "casino_city", tx: 14, ty: 5, dir: "down" }],
    npcs: [
      npc("gall", "Gall Ill laid", 6, 3, "down", "script", "gall", [], { script: "champ_gall" }),
      npc("lili", "Lili", 3, 3, "down", "script", "lili", [], { script: "disc_lili" }),
      npc("levia", "Levia", 9, 3, "down", "script", "levia", [], { script: "disc_levia" }),
      npc("casino-guest", "Joueur", 2, 5, "right", "talk", "villager", ["Il regarde les étoiles à travers ses lentilles. Sans elles, il ne voit plus que les cartes."]),
      npc("casino-guest2", "Joueuse", 10, 5, "left", "talk", "student", ["Ici, on mise des cartes, pas des sous. Enfin… presque."]),
    ],
  };
}

function montObs(): WorldMap {
  const g = grid(20, 12, ".");
  border(g, "T");
  rect(g, 0, 4, 20, 3, ","); // the path up
  scatter(g, "T", [[3, 2], [6, 1], [10, 2], [14, 1], [17, 2], [4, 9], [9, 10], [13, 9], [16, 10]]);
  scatter(g, "B", [[8, 3], [12, 8], [2, 9]]);
  scatter(g, "F", [[5, 8], [7, 8], [15, 8]]);
  rect(g, 17, 7, 2, 1, "K");
  return {
    id: "mont_obs",
    name: "Mont de l'Observatoire",
    rows: rows(g),
    warps: [4, 5, 6].map((y) => ({ x: 0, y, to: "casino_city", tx: 26, ty: 9 + (y - 4), dir: "left" as Dir })),
    npcs: [
      npc("sign-mont", "Panneau", 3, 3, "down", "sign", "sign", ["Mont de l'Observatoire.", "Vue imprenable. Ne pas jeter de cartes dans le vide."]),
      npc("lenses", "Lentilles", 18, 5, "down", "script", "box", [], { script: "findLenses", unless: "lenses" }),
      npc("t-stargazer", "Astronome amateur", 10, 5, "left", "trainer", "villager", ["Tu cherches aussi les étoiles ? Cherche-les dans mon jeu !"], { sight: 5, reward: 105, defeatedLines: ["J'étais dans la lune. Pardon."] }),
    ],
  };
}

// ------------------------------------------------------------------ the seaside (Henri tôtes)
function coastRoad(): WorldMap {
  const g = roadBase(24, 12);
  rect(g, 1, 9, 22, 2, "~"); // the sea, south
  scatter(g, "T", [[3, 2], [9, 1], [15, 2], [21, 1], [6, 3]]);
  scatter(g, "B", [[12, 2], [18, 3]]);
  scatter(g, "F", [[4, 8], [8, 8], [16, 8]]);
  return {
    id: "coast_road",
    name: "Route côtière",
    rows: rows(g),
    warps: [...edge("west", 24, 4, 7, "thermal", 5, 26), ...edge("east", 24, 4, 7, "sea_city", 5, 1)],
    npcs: [
      npc("sign-coast", "Panneau", 3, 3, "down", "sign", "sign", ["Route côtière.", "← Ville thermale · Port →"]),
      npc("t-sailor", "Marin", 10, 5, "left", "trainer", "hiker", ["Ohé ! Une partie avant la marée ?"], { sight: 4, reward: 100, defeatedLines: ["Bon vent à toi, moussaillon."] }),
      npc("t-surfer", "Surfeuse", 17, 6, "left", "trainer", "student", ["Prête à prendre la vague ?"], { sight: 5, reward: 90, defeatedLines: ["Tu m'as mise à l'eau !"] }),
    ],
  };
}

function seaCity(): WorldMap {
  const g = grid(28, 14, ".");
  border(g, "T");
  house(g, 3, 2, 5, null, "Y", "H"); // a fish market
  house(g, 11, 2, 7, 14, "X", "J"); // the dart hall (door at 14,4)
  house(g, 21, 2, 4, null);
  street(g, 5);
  rect(g, 1, 10, 26, 3, "~"); // the harbour
  rect(g, 2, 10, 24, 1, ",");
  scatter(g, "U", [[6, 8], [14, 8], [22, 8]]);
  scatter(g, "F", [[5, 9], [18, 9]]);
  scatter(g, "B", [[10, 9], [24, 9]]);
  return {
    id: "sea_city",
    name: "Port-aux-Fléchettes",
    rows: rows(g),
    warps: [
      ...edge("west", 28, 5, 8, "coast_road", 4, 22),
      { x: 14, y: 4, to: "dart_hall", tx: 5, ty: 5, dir: "up" },
      ...edge("east", 28, 5, 8, "farm_road", 4, 1, { needs: "farmOpen", blocked: ["Le portail de la ferme est fermé. Un fermier garde la barrière…"] }),
    ],
    npcs: [
      npc("st-sea", "Station", 4, 5, "down", "sign", "sign", ["Station de tram : Port-aux-Fléchettes."]),
      npc("sign-darts", "Panneau", 13, 5, "down", "sign", "sign", ["Salle de fléchettes d'Henri tôtes. Ici, tout ce qu'on lance a un but."]),
      npc("tourn-sea", "Organisateur de tournoi", 22, 5, "down", "script", "shopkeeper", [], { script: "tourn_sea" }),
      npc("shop-sea", "Marchand de cartes", 9, 5, "down", "shop", "shopkeeper", ["Fraîches du jour, comme le poisson. Jetez un œil !"]),
      npc("sea-talk", "Pêcheur", 8, 9, "down", "talk", "hiker", ["On dit qu'Henri pêche mieux qu'il ne joue. Je n'en crois pas un mot."]),
      npc("farmer", "Fermier", 24, 6, "left", "script", "villager", [], { script: "farmer" }),
      npc("t-fair", "Forain", 19, 5, "left", "trainer", "guard", ["Un duel contre un lancer de fléchette ? Pourquoi pas les deux !"], { sight: 5, reward: 105, defeatedLines: ["Dans le mille… pour toi."] }),
    ],
  };
}

function dartHall(): WorldMap {
  return {
    id: "dart_hall",
    name: "Salle de fléchettes",
    rows: [
      "##w#####w##",
      "#iiiffffii#",
      "#ffffffffp#",
      "#fuuuuuuuf#",
      "#ffffffffp#",
      "#fffffffff#",
      "#####d#####",
    ],
    warps: [{ x: 5, y: 6, to: "sea_city", tx: 14, ty: 5, dir: "down" }],
    npcs: [
      npc("henri", "Henri tôtes", 5, 2, "down", "script", "henri", [], { script: "champ_henri" }),
      npc("alex", "Alex mandre", 3, 3, "down", "script", "alex", [], { script: "disc_alex" }),
      npc("theo", "Théo raste", 7, 3, "down", "script", "theo", [], { script: "disc_theo" }),
      npc("dart-guest", "Lanceur", 2, 4, "right", "talk", "hiker", ["Le tout est plus que la somme de ses parties… mais mes fléchettes, elles, vont toujours à côté."]),
    ],
  };
}

// ------------------------------------------------------------------ the countryside (Pluto)
function farmRoad(): WorldMap {
  const g = roadBase(24, 12);
  scatter(g, "T", [[3, 2], [8, 1], [14, 2], [20, 1], [5, 9], [11, 10], [17, 9], [21, 10]]);
  scatter(g, "B", [[6, 2], [16, 9]]);
  scatter(g, "F", [[9, 9], [10, 9], [19, 2]]);
  return {
    id: "farm_road",
    name: "Route de la ferme",
    rows: rows(g),
    warps: [...edge("west", 24, 4, 7, "sea_city", 5, 26), ...edge("east", 24, 4, 7, "countryside", 5, 1)],
    npcs: [
      npc("sign-farm", "Panneau", 3, 3, "down", "sign", "sign", ["Route de la ferme.", "Prière de fermer le portail derrière soi."]),
      npc("t-farmhand", "Ouvrier agricole", 12, 5, "left", "trainer", "hiker", ["On se bat dans le foin ?"], { sight: 4, reward: 110, defeatedLines: ["Tu es plus coriace qu'une vache têtue."] }),
    ],
  };
}

function countryside(): WorldMap {
  const g = grid(28, 14, ".");
  border(g, "T");
  house(g, 11, 2, 6, 13, "Y", "H"); // the barn (door at 13,4)
  street(g, 5);
  for (let x = 2; x < 26; x++) if (x % 3) put(g, x, 11, "P"); // fences
  scatter(g, "T", [[3, 2], [24, 2], [4, 9], [22, 9], [8, 12], [20, 12]]);
  scatter(g, "B", [[6, 2], [20, 2], [12, 9]]);
  scatter(g, "F", [[2, 10], [8, 10], [16, 10], [25, 10]]);
  return {
    id: "countryside",
    name: "Campagne de Pluto",
    rows: rows(g),
    warps: [...edge("west", 28, 5, 8, "farm_road", 4, 22), { x: 13, y: 4, to: "barn", tx: 5, ty: 5, dir: "up" }],
    npcs: [
      npc("st-country", "Station", 4, 5, "down", "sign", "sign", ["Station de tram : Campagne."]),
      npc("sign-barn", "Panneau", 12, 5, "down", "sign", "sign", ["Ferme de Pluto. Les loups sont en repos. Le patron aussi."]),
      npc("shop-country", "Vendeur de cartes", 16, 5, "down", "shop", "shopkeeper", ["Des cartes de la ferme, bonnes et robustes."]),
      npc("country-talk", "Fermière", 8, 6, "right", "talk", "shopkeeper", ["Pluto a pris une élève, ces temps-ci. Elle parle fort et elle perd gentiment."]),
    ],
  };
}

function barn(): WorldMap {
  return {
    id: "barn",
    name: "La grange de Pluto",
    rows: [
      "##w#####w##",
      "#bbffffbbp#",
      "#ffffffffp#",
      "#fuuuuuuuf#",
      "#ffffffffp#",
      "#fffffffff#",
      "#####d#####",
    ],
    warps: [{ x: 5, y: 6, to: "countryside", tx: 13, ty: 5, dir: "down" }],
    npcs: [
      npc("pluto", "Pluto", 5, 2, "down", "script", "pluto", [], { script: "champ_pluto" }),
      npc("xela", "Xela", 3, 3, "down", "script", "xela", [], { script: "disc_xela" }),
      npc("mike", "Mike", 7, 3, "down", "script", "mike", [], { script: "disc_mike" }),
      npc("barn-guest", "Éleveur", 2, 4, "right", "talk", "villager", ["Ses loups aiment qu'on les laisse tranquilles. Moi aussi."]),
    ],
  };
}

export const ACTE1_MAPS: WorldMap[] = [
  downtown(), tower(), roadThermal(), thermal(), spa(), roadCasino(), casinoCity(), casino(), montObs(),
  coastRoad(), seaCity(), dartHall(), farmRoad(), countryside(), barn(),
];
