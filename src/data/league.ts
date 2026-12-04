import type { CardDef } from "../core/types";
import type { Dir, Flags } from "../core/world";
import { ALEX_DECK, CONFU_DECK, CRATE_DECK, GALL_DECK, HENRI_DECK, PLUTO_DECK } from "./champions";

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
  /** Maps that belong to the city (reaching one discovers its station). */
  maps: string[];
  /** Where the tram drops the player. */
  station: { map: string; x: number; y: number; dir: Dir };
}

export const CITIES: City[] = [
  { id: "start", name: "Centre-ville (Full Crate)", maps: ["hamlet", "home", "shop", "olga", "route1", "downtown", "fc_tower"], station: { map: "downtown", x: 7, y: 6, dir: "down" } },
  { id: "thermal", name: "Ville thermale (Lucius Confu)", maps: ["thermal", "spa"], station: { map: "thermal", x: 4, y: 6, dir: "down" } },
  { id: "casino", name: "Ville des néons (Gall Ill laid)", maps: ["casino_city", "casino"], station: { map: "casino_city", x: 4, y: 6, dir: "down" } },
  { id: "sea", name: "Port-aux-Fléchettes (Henri tôtes)", maps: ["sea_city", "dart_hall"], station: { map: "sea_city", x: 4, y: 6, dir: "down" } },
  { id: "country", name: "Campagne (Pluto)", maps: ["countryside", "barn"], station: { map: "countryside", x: 4, y: 6, dir: "down" } },
];

export const cityOfMap = (map: string): City | undefined => CITIES.find((c) => c.maps.includes(map));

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
}

export const CHAMPIONS: Champion[] = [
  { id: "fullcrate", name: "Full Crate", archetype: "Ronins", city: "start", deck: CRATE_DECK, reward: 500 },
  { id: "confu", name: "Lucius Confu", archetype: "Samouraïs (soins)", city: "thermal", deck: CONFU_DECK, reward: 350 },
  { id: "gall", name: "Gall Ill laid", archetype: "Démons (alchimiste)", city: "casino", deck: GALL_DECK, reward: 350 },
  { id: "henri", name: "Henri tôtes", archetype: "Ninjas (lancer)", city: "sea", deck: HENRI_DECK, reward: 350 },
  { id: "pluto", name: "Pluto", archetype: "Bêtes (meute de loups)", city: "country", deck: PLUTO_DECK, reward: 450 },
];

export const championById = (id: string): Champion | undefined => CHAMPIONS.find((c) => c.id === id);

/** The decks a script can ask for by name ("champ" ids and the apprentices still to be wired). */
export const CHAMPION_DECKS: Record<string, CardDef[]> = {
  ...Object.fromEntries(CHAMPIONS.map((c) => [c.id, c.deck])),
  xela: ALEX_DECK,
};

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
  quest: "Occupé : il a perdu quelque chose",
  rest: "En repos : il vient de prendre une élève",
  recognised: "Ne reçoit que des joueurs reconnus",
};

// ------------------------------------------------------------------ derived story flags
/**
 * Flags that follow from others (kept here so scenes, maps and the phone all agree). Call after anything changes the flags.
 *  threeBeaten: the three free champions are beaten (Pluto leaves his rest). beatAny: at least one champion is beaten.
 *  olgaGone: Olga has left: at once if he lost to the player, else when Lucius Confu is beaten.
 *  noteWon / noteLostGall / noteLostPlain: which of Olga's notes lies on his table.
 *  tram_<city>: the line is free (the champion of the city is beaten); the start city is always free.
 */
export function deriveFlags(f: Flags): void {
  f.threeBeaten = threeBeaten(f);
  f.beatAny = CHAMPIONS.some((c) => !!f[`beat_${c.id}`]);
  if (f.olgaDone && (f.olgaBeaten || f.beat_confu)) f.olgaGone = true;
  f.noteWon = !!f.olgaGone && !!f.olgaBeaten;
  f.noteLostGall = !!f.olgaGone && !f.olgaBeaten && !f.beat_gall;
  f.noteLostPlain = !!f.olgaGone && !f.olgaBeaten && !!f.beat_gall;
  f.tram_start = true;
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
    text: (f) => (f.lenses ? "Tu as retrouvé ses lentilles ! Gall devrait te recevoir maintenant." : "Gall Ill laid a perdu les lentilles de son télescope, quelque part sur le mont à l'est de sa ville. Rapporte-les-lui, il acceptera sûrement un duel."),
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
