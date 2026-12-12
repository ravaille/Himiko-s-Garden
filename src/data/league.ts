import type { CardDef } from "../core/types";
import type { Dir, Flags } from "../core/world";
import type { SetName } from "./boosters";
import { tierIndex, tierOf } from "../core/tiers";
import { ALEX_DECK, ALPHA_DECK, CONFU_DECK, CRATE_DECK, GALL_DECK, HENRI_DECK, HIPPO_DECK, LEVIA_DECK, LILI_DECK, LYN_DECK, MIKE_DECK, PLUTO_DECK, THEO_DECK, XELA_DECK, XENO_DECK } from "./champions";

/**
 * The department league of Act 1 (docs/design/26, 29, 30): five champions, their cities, the tram stations and the messages
 * of the phone. Pure data and rules on story flags; the screens are in ui/. Texts are provisional (Romain rewrites them),
 * except the champions' lines he approved (docs/design/29).
 */

// ------------------------------------------------------------------ cities and tram stations
export type CityId = "start" | "thermal" | "casino" | "sea" | "country";

export interface City {
  id: CityId;
  name: string;
  /** Short name for the tram map. */
  short: string;
  /** Maps that belong to the city (reaching one discovers its station). */
  maps: string[];
  /** Where the tram drops the player. */
  station: { map: string; x: number; y: number; dir: Dir };
}

export const CITIES: City[] = [
  { id: "start", name: "Centre-ville (Full Crate)", short: "Centre-ville", maps: ["hamlet", "home", "shop", "olga", "route1", "downtown", "fc_tower"], station: { map: "downtown", x: 7, y: 6, dir: "down" } },
  { id: "thermal", name: "Ville thermale (Lucius Confu)", short: "Ville thermale", maps: ["thermal", "spa"], station: { map: "thermal", x: 4, y: 6, dir: "down" } },
  { id: "casino", name: "Ville des néons (Gall Ill laid)", short: "Ville des néons", maps: ["casino_city", "casino"], station: { map: "casino_city", x: 4, y: 6, dir: "down" } },
  { id: "sea", name: "Port-aux-Fléchettes (Henri tôtes)", short: "Port-aux-Fléchettes", maps: ["sea_city", "dart_hall"], station: { map: "sea_city", x: 4, y: 6, dir: "down" } },
  { id: "country", name: "Campagne (Pluto)", short: "Campagne", maps: ["countryside", "barn"], station: { map: "countryside", x: 4, y: 6, dir: "down" } },
];

export const cityOfMap = (map: string): City | undefined => CITIES.find((c) => c.maps.includes(map));

/** A tournament can be entered again after one real hour (docs/design/29). */
export const TOURNAMENT_COOLDOWN_MS = 60 * 60 * 1000;

/** Price of a tram ticket to a station whose line is not free yet. */
export const TICKET_PRICE = 40;

// ------------------------------------------------------------------ the champions
export type LeagueStatus = "defeated" | "available" | "quest" | "rest" | "recognised";

export interface Champion {
  id: "confu" | "gall" | "henri" | "pluto" | "fullcrate";
  name: string;
  archetype: string;
  city: CityId;
  deck: CardDef[];
  /** H-euros for the first victory (provisional). */
  reward: number;
  /** The set their city's shop sells (the champion's archetype set). */
  set: SetName;
}

export const CHAMPIONS: Champion[] = [
  { id: "fullcrate", name: "Full Crate", archetype: "Ronins", city: "start", deck: CRATE_DECK, reward: 500, set: "Himiko's protector" },
  { id: "confu", name: "Lucius Confu", archetype: "Samouraïs (soins)", city: "thermal", deck: CONFU_DECK, reward: 350, set: "Himiko's protector" },
  { id: "gall", name: "Gall Ill laid", archetype: "Démons (alchimiste)", city: "casino", deck: GALL_DECK, reward: 350, set: "Earth invader" },
  { id: "henri", name: "Henri tôtes", archetype: "Ninjas (lancer)", city: "sea", deck: HENRI_DECK, reward: 350, set: "Himiko's protector" },
  { id: "pluto", name: "Pluto", archetype: "Bêtes (meute de loups)", city: "country", deck: PLUTO_DECK, reward: 450, set: "Beast and creature" },
];

export const championById = (id: string): Champion | undefined => CHAMPIONS.find((c) => c.id === id);

/** A champion's right hand and student: fought before the champion (docs/design/26: "à vaincre avant le test ultime"). */
export interface Disciple {
  id: string;
  name: string;
  champion: Champion["id"];
  role: "right" | "pupil";
  deck: CardDef[];
  reward: number;
}

export const DISCIPLES: Disciple[] = [
  { id: "hippo", name: "Hippo gras", champion: "confu", role: "right", deck: HIPPO_DECK, reward: 200 },
  { id: "lyn", name: "Lyn Cena", champion: "confu", role: "pupil", deck: LYN_DECK, reward: 150 },
  { id: "xeno", name: "Xéno Alphonse", champion: "fullcrate", role: "right", deck: XENO_DECK, reward: 200 },
  { id: "alpha", name: "Alpha Bee", champion: "fullcrate", role: "pupil", deck: ALPHA_DECK, reward: 150 },
  { id: "mike", name: "Mike", champion: "pluto", role: "right", deck: MIKE_DECK, reward: 200 },
  { id: "xela", name: "Xela", champion: "pluto", role: "pupil", deck: XELA_DECK, reward: 150 },
  { id: "levia", name: "Levia", champion: "gall", role: "right", deck: LEVIA_DECK, reward: 200 },
  { id: "lili", name: "Lili", champion: "gall", role: "pupil", deck: LILI_DECK, reward: 150 },
  { id: "theo", name: "Théo raste", champion: "henri", role: "right", deck: THEO_DECK, reward: 200 },
  { id: "alex", name: "Alex mandre", champion: "henri", role: "pupil", deck: ALEX_DECK, reward: 150 },
];

/** How many "important trainers" the player has beaten: the five right hands and the five champions (it raises the pack odds). */
export const importantBeaten = (f: Flags): number =>
  CHAMPIONS.filter((c) => !!f[`beat_${c.id}`]).length + DISCIPLES.filter((d) => d.role === "right" && !!f[`beat_${d.id}`]).length;

/** The set the shop of a map sells: the set of its city's champion. */
export const shopSetOf = (map: string): SetName => {
  const city = cityOfMap(map);
  return CHAMPIONS.find((c) => c.city === city?.id)?.set ?? "Himiko's protector";
};

/** A champion's master cards (docs/design/40): the cards of his deck of tier A or S, else his three best. He sells them at the normal shop price. */
export function masterCards(champion: Champion): CardDef[] {
  const distinct = champion.deck.filter((c, i, a) => a.findIndex((x) => x.id === c.id) === i && !c.token);
  const top = distinct.filter((c) => tierIndex(tierOf(c)) >= tierIndex("A"));
  if (top.length) return top.sort((a, b) => tierIndex(tierOf(b)) - tierIndex(tierOf(a)) || a.name.localeCompare(b.name));
  return distinct.sort((a, b) => tierIndex(tierOf(b)) - tierIndex(tierOf(a)) || b.cost - a.cost).slice(0, 3);
}

export const disciplesOf = (champion: Champion["id"]): Disciple[] => DISCIPLES.filter((d) => d.champion === champion);

/** The decks a script can ask for by name: champions and their disciples. */
export const CHAMPION_DECKS: Record<string, CardDef[]> = {
  ...Object.fromEntries(CHAMPIONS.map((c) => [c.id, c.deck])),
  ...Object.fromEntries(DISCIPLES.map((d) => [d.id, d.deck])),
};

/** Name of a duelist of the league (champion or disciple) from its deck id. */
export const duelistName = (id: string): string | undefined => CHAMPIONS.find((c) => c.id === id)?.name ?? DISCIPLES.find((d) => d.id === id)?.name;

const FREE_THREE = ["confu", "gall", "henri"] as const;

export const threeBeaten = (f: Flags): boolean => FREE_THREE.every((id) => !!f[`beat_${id}`]);

/** Where each champion stands for the player (docs/design/29: free, quest, rest, "only recognised players"). */
export function championStatus(id: Champion["id"], f: Flags): LeagueStatus {
  if (f[`beat_${id}`]) return "defeated";
  switch (id) {
    case "confu":
    case "henri":
      return "available";
    case "gall":
      return f.lenses ? "available" : "quest";
    case "pluto":
      return threeBeaten(f) ? "available" : "rest";
    case "fullcrate":
      return f.beat_pluto ? "available" : "recognised";
  }
}

export const STATUS_TEXT: Record<LeagueStatus, string> = {
  defeated: "Battu ✅",
  available: "Disponible",
  quest: "Occupé : la quête du Gall (il a perdu quelque chose)",
  rest: "En repos : il vient de prendre une élève",
  recognised: "Ne reçoit que des joueurs reconnus",
};

// ------------------------------------------------------------------ derived story flags
/**
 * Flags that follow from others (kept here so scenes, maps and the phone all agree). Call after anything changes the flags.
 *  threeBeaten: the three free champions are beaten (Pluto leaves his rest). beatAny: at least one champion is beaten.
 *  olgaGone: Olga has left: at once if he lost to the player, else when Lucius Confu is beaten.
 *  noteWon / noteLostGall / noteLostPlain: which of Olga's notes lies on his table.
 *  disciples_<champion>: both disciples beaten (the champion receives the player then). tournReady_<city>: the tournament may be entered.
 *  tram_<city>: the line is free (the champion of the city is beaten); the start city is always free.
 */
export function deriveFlags(f: Flags, now: number = Date.now()): void {
  f.threeBeaten = threeBeaten(f);
  f.beatAny = CHAMPIONS.some((c) => !!f[`beat_${c.id}`]);
  if (f.olgaDone && (f.olgaBeaten || f.beat_confu)) f.olgaGone = true;
  f.noteWon = !!f.olgaGone && !!f.olgaBeaten;
  f.noteLostGall = !!f.olgaGone && !f.olgaBeaten && !f.beat_gall;
  f.noteLostPlain = !!f.olgaGone && !f.olgaBeaten && !!f.beat_gall;
  f.tram_start = true;
  for (const c of CHAMPIONS) f[`disciples_${c.id}`] = disciplesOf(c.id).every((d) => !!f[`beat_${d.id}`]);
  for (const city of CITIES) f[`tournReady_${city.id}`] = !f[`tourn_${city.id}`] || now - (f[`tourn_${city.id}`] as number) >= TOURNAMENT_COOLDOWN_MS;
  for (const c of CHAMPIONS) if (c.city !== "start") f[`tram_${c.city}`] = !!f[`beat_${c.id}`];
}

/** The player reaches a map: its city's station is discovered. */
export function discover(f: Flags, map: string): void {
  const city = cityOfMap(map);
  if (city) f[`st_${city.id}`] = true;
}

export interface Station {
  city: City;
  free: boolean;
}

/** Stations the player may travel to (discovered, and not the city they are in). */
export function stations(f: Flags, currentMap: string): Station[] {
  const here = cityOfMap(currentMap)?.id;
  return CITIES.filter((c) => c.id !== here && !!f[`st_${c.id}`]).map((city) => ({ city, free: !!f[`tram_${city.id}`] }));
}

// ------------------------------------------------------------------ messages of the phone
export interface PhoneMessage {
  id: string;
  from: string;
  /** Shown once its condition holds; stays in the inbox. */
  when: (f: Flags) => boolean;
  text: (f: Flags) => string;
}

const beatCount = (f: Flags): number => CHAMPIONS.filter((c) => f[`beat_${c.id}`]).length;

export const MESSAGES: PhoneMessage[] = [
  {
    id: "reo-hello",
    from: "Réo",
    when: (f) => !!f.reoMet,
    text: () => "Salut ! C'est Réo, ton futur manager (je ne plaisante qu'à moitié). Ton téléphone a une appli « Ligue » : les cinq champions de département y sont, avec leur disponibilité. Jette-y un œil !",
  },
  {
    id: "reo-fullcrate",
    from: "Réo",
    when: (f) => !!f.metFullCrate,
    text: () => "Aïe, Full Crate t'a bien jeté… Ne t'en fais pas : trois autres champions te recevront volontiers. Fais-toi les dents sur eux, tu reviendras plus fort.",
  },
  {
    id: "olga-note-won",
    from: "Olga",
    when: (f) => !!f.noteWon,
    text: () => "Un mot est resté sur la table d'Olga : « Quelle humiliation délicieuse ! Je pars m'entraîner : la prochaine fois, ça ne se passera pas comme ça. En attendant, un astronome du côté des néons adore les défis : Gall Ill laid. Va l'embêter de ma part. Ne dis rien à ta mère. »",
  },
  {
    id: "olga-note-gall",
    from: "Olga",
    when: (f) => !!f.noteLostGall,
    text: () => "Un mot est resté sur la table d'Olga : « Alors comme ça tu as battu Lucius ? Pas mal pour une demi-portion ! Je suis parti m'entraîner pour ne pas perdre contre toi la prochaine fois. Si tu cherches un défi, Gall Ill laid, du côté des néons, a des mystères à te montrer. »",
  },
  {
    id: "olga-note-plain",
    from: "Olga",
    when: (f) => !!f.noteLostPlain,
    text: () => "Un mot est resté sur la table d'Olga : « Parti m'entraîner pour ne pas perdre contre toi la prochaine fois. Ne te repose pas trop, demi-portion ! »",
  },
  {
    id: "reo-gall",
    from: "Réo",
    when: (f) => !!f.gallQuest,
    text: (f) => (f.lenses ? "La quête du Gall est accomplie : tu as retrouvé ses lentilles ! Gall devrait te recevoir maintenant." : "C'est la quête du Gall ! Gall Ill laid a perdu les lentilles de son télescope, quelque part sur le mont à l'est de sa ville. Rapporte-les-lui, il acceptera sûrement un duel."),
  },
  {
    id: "reo-tram",
    from: "Réo",
    when: (f) => !!f.st_thermal || !!f.st_casino || !!f.st_sea || !!f.st_country,
    text: () => "Tu as découvert une nouvelle station de tram ! Dans l'appli « Transport », tu pourras rentrer vite. Les champions d'arène n'ont pas à payer : bats celui d'une ville et la ligne est gratuite. Sinon, c'est 40 H€ le billet.",
  },
  {
    id: "reo-first",
    from: "Réo",
    when: (f) => beatCount(f) >= 1,
    text: () => "Un champion de moins ! La ligue commence à parler de toi.",
  },
  {
    id: "reo-three",
    from: "Réo",
    when: (f) => !!f.threeBeaten,
    text: () => "Trois champions battus ! Il en reste deux : Pluto, en repos dans sa campagne (la route de la ferme est fermée), et Full Crate, qui devrait enfin te reconnaître.",
  },
  {
    id: "reo-farm",
    from: "Réo",
    when: (f) => !!f.farmerAsked,
    text: (f) => (f.farmOpen ? "Le portail de la ferme est ouvert. Pluto t'attend, enfin… s'il a fini sa sieste." : "Le fermier du port cherche son chien : un carton qui remue, du côté de la ville thermale. Rends-le-lui, il ouvrira le portail de la ferme."),
  },
  {
    id: "reo-fullcrate-ready",
    from: "Réo",
    when: (f) => !!f.beat_pluto,
    text: () => "Pluto est battu. Cette fois, Full Crate n'a plus aucune raison de te refuser. Il t'attend tout en haut de sa tour.",
  },
  {
    id: "reo-final",
    from: "Réo",
    when: (f) => beatCount(f) >= 5,
    text: () => "Cinq champions ! Ça, c'est un départ. (Quant à la suite… on verra bientôt.)",
  },
];

export const inbox = (f: Flags): PhoneMessage[] => MESSAGES.filter((m) => m.when(f));
export const unreadCount = (f: Flags): number => inbox(f).filter((m) => !f[`read_${m.id}`]).length;
