import type { CardDef, Effect, Keywords, Personality } from "../core/types";

/**
 * Samurai archetype (docs/design/gameplay/18-archetype-samourais.md): Bushido and brute force.
 * Names and traits come from Romain; stats and the effects of the officers are Claude's proposals, to be tuned by simulation.
 */

const SA = ["samurai"];

function sam(id: string, name: string, cost: number, attack: number, hp: number, personality: Personality, extra: Partial<CardDef> & { kw?: Keywords } = {}): CardDef {
  const { kw, ...rest } = extra;
  return { id, name, cost, attack, hp, personality, race: "human", types: SA, ...(kw ? { keywords: kw } : {}), ...rest };
}

const spell = (id: string, name: string, cost: number, spec: CardDef["spell"]): CardDef => ({
  id, name, cost, attack: 0, hp: 0, personality: "none", kind: "spell", types: SA, spell: spec,
});
const building = (id: string, name: string, cost: number, hp: number, effects: Effect[]): CardDef => ({
  id, name, cost, attack: 0, hp, personality: "none", kind: "building", types: SA, effects,
});

// ------------------------------------------------------------------ generals
export const NOBUNAGA = sam("gen-nobunaga", "Oda Nobunaga, le shogun", 6, 40, 90, "brave", {
  rank: "general",
  deckRule: { types: SA },
  effects: [{ on: "passive", do: [{ kind: "grantKeyword", to: "allies", where: { type: "samurai" }, keyword: "haste", ifHas: "bushido" }] }],
});
export const TOMOE = sam("gen-tomoe", "Tomoe Gozen, la juste", 5, 30, 70, "brave", {
  rank: "general",
  effects: [{ on: "allyKill", subject: { type: "samurai" }, do: [{ kind: "heal", to: "killer", amount: 10 }] }],
});
export const HIDEYOSHI = sam("gen-hideyoshi", "Toyotomi Hideyoshi, le charmeur", 5, 20, 60, "none", {
  rank: "general",
  effects: [{ on: "allyPlay", subject: { type: "samurai" }, do: [{ kind: "draw", count: 1 }] }],
});

// ------------------------------------------------------------------ colonels
export const IEYASU = sam("sa-ieyasu", "Tokugawa Ieyasu, le patient", 4, 15, 60, "defensive", {
  rank: "colonel",
  effects: [{ on: "passive", do: [{ kind: "aura", to: "allies", where: { type: "samurai" }, hp: 10 }] }],
});
export const SHINGEN = sam("sa-shingen", "Takeda Shingen, le tigre de Kai", 5, 25, 55, "strategist", {
  rank: "colonel",
  effects: [{ on: "passive", if: [{ of: { of: "allyUnits", filter: { type: "samurai" } }, op: ">=", value: 3 }], do: [{ kind: "aura", to: "allies", where: { type: "samurai" }, attack: 10 }] }],
});
export const KENSHIN = sam("sa-kenshin", "Uesugi Kenshin, le dragon d'Echigo", 5, 40, 40, "brave", {
  rank: "colonel",
  kw: { bushido: true },
  effects: [{ on: "kill", do: [{ kind: "heal", to: "ownKing", amount: 20 }] }],
});
export const MASAKO = sam("sa-masako", "Hojo Masako", 4, 15, 45, "strategist", {
  rank: "colonel",
  effects: [{ on: "passive", do: [{ kind: "grantKeyword", to: "adjacent", where: { type: "samurai" }, keyword: "bushido" }] }],
});

// ------------------------------------------------------------------ lieutenants
export const GINCHIYO = sam("sa-ginchiyo", "Tachibana Ginchiyo", 3, 35, 25, "none", {
  rank: "lieutenant",
  effects: [{ on: "passive", if: [{ of: { of: "adjacentUnits" }, op: "==", value: 0 }], do: [{ kind: "aura", to: "self", attack: 20 }] }],
});
export const MASAMUNE = sam("sa-masamune", "Date Masamune", 3, 40, 15, "berserk", { rank: "lieutenant", kw: { haste: true } });
export const TAKEKO = sam("sa-takeko", "Nakano Takeko", 3, 25, 30, "faithful", {
  rank: "lieutenant",
  kw: { bushido: true },
  effects: [{ on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 5, hp: 5 }] }],
});
export const KOMATSUHIME = sam("sa-komatsuhime", "Komatsuhime", 3, 20, 30, "brave", { rank: "lieutenant", kw: { bushido: true, revive: 1 } });

// ------------------------------------------------------------------ units
export const ASHIGARU = sam("sa-ashigaru", "Ashigaru", 1, 9, 7, "none", { kw: { bushido: true } });
export const ASHIGARU_ARCHER = sam("sa-archer", "Archer ashigaru", 2, 22, 11, "coward");
export const RONIN_ERRANT = sam("sa-errant", "Samouraï errant", 2, 20, 14, "brave", { kw: { bushido: true } });
export const CLAN_GUARD = sam("sa-guard", "Garde de clan", 2, 11, 23, "guardian");
export const HORSEMAN = sam("sa-horseman", "Cavalier", 3, 31, 22, "brave", { kw: { bushido: true } });
export const SOHEI = sam("sa-sohei", "Moine guerrier", 3, 16, 36, "guardian");
export const STANDARD_BEARER = sam("sa-standard", "Porte-étendard", 2, 13, 13, "none", {
  effects: [{ on: "passive", do: [{ kind: "aura", to: "adjacent", attack: 5 }] }],
});
export const ELITE_HORSEMAN = sam("sa-elite", "Cavalier d'élite", 3, 32, 27, "brave", { kw: { bushido: true, haste: true } });
export const VENGEFUL_RONIN = sam("sa-ronin", "Ronin vengeur", 3, 27, 29, "vengeful", { kw: { bushido: true } });
export const ARMS_MASTER = sam("sa-master", "Maître d'armes", 4, 36, 50, "brave", { kw: { bushido: true } });
export const ARQUEBUSIER = sam("sa-arquebus", "Arquebusier", 3, 40, 27, "coward");
export const BANNER_GUARD = sam("sa-banner", "Garde de bannière", 4, 45, 50, "brave", { kw: { bushido: true } });
export const SHOGUN_GUARD = sam("sa-shogun-guard", "Garde du shogun", 4, 60, 60, "brave", { kw: { bushido: true } });
export const SEKIGAHARA = sam("sa-sekigahara", "Champion de Sekigahara", 5, 80, 75, "brave", { kw: { bushido: true, haste: true } });
// Rare "clones" for Olga: same idea as a common card, much more raw stats (tier B/A).
export const SHOGUN_ASHIGARU = sam("sa-shogun-ashigaru", "Ashigaru du shogun", 1, 15, 11, "none", { kw: { bushido: true } });
export const SHOGUN_ERRANT = sam("sa-shogun-errant", "Samouraï du shogun", 2, 29, 22, "brave", { kw: { bushido: true } });
export const CUIRASSIER = sam("sa-cuirassier", "Cavalier cuirassé", 3, 43, 36, "brave", { kw: { bushido: true } });
export const SHOGUN_RIDER = sam("sa-shogun-rider", "Cavalier du shogun", 3, 44, 36, "brave", { kw: { bushido: true, haste: true } });
export const SHOGUN_MASTER = sam("sa-shogun-master", "Maître d'armes du shogun", 4, 54, 49, "brave", { kw: { bushido: true } });
export const HACHIMAN = sam("sa-hachiman", "Hachiman, dieu de la guerre", 6, 120, 100, "brave", { kw: { bushido: true } });

// ------------------------------------------------------------------ buildings and spells
export const DOJO = building("sa-dojo", "Dojo", 2, 15, [{ on: "turnStart", do: [{ kind: "buff", to: "slotUnit", attack: 5 }] }]);
export const CASTLE = building("sa-castle", "Château", 4, 40, [{ on: "turnStart", do: [{ kind: "heal", to: "slotUnit", amount: 15 }] }]);
export const WAR_CRY = spell("sa-war-cry", "Cri de guerre", 3, { do: [{ kind: "buff", to: "allies", where: { type: "samurai" }, attack: 5 }] });
export const ARROW_RAIN = spell("sa-arrows", "Pluie de flèches", 4, { do: [{ kind: "damage", to: "enemies", amount: 10 }] });
export const RALLY = spell("sa-rally", "Rassemblement", 3, { do: [{ kind: "draw", count: 2 }, { kind: "heal", to: "ownKing", amount: 20 }] });

// ------------------------------------------------------------------ batch 1 (docs/design/32): tier C, not in any deck yet
export const SPEARMAN = sam("sa-spearman", "Lancier ashigaru", 2, 25, 22, "assassin", { kw: { piercing: true } });
export const MESSENGER = sam("sa-messenger", "Messager du clan", 1, 10, 10, "passive", { effects: [{ on: "play", do: [{ kind: "draw", count: 1 }] }] });
export const SANCTUARY_KEEPER = sam("sa-sanctuary", "Gardienne du sanctuaire", 3, 24, 46, "defensive", {
  effects: [{ on: "turnEnd", do: [{ kind: "heal", to: "mostWoundedAlly", amount: 8 }] }],
});
export const HORSE_ARCHER = sam("sa-horse-archer", "Archer à cheval", 3, 36, 34, "coward", { kw: { haste: true } });
export const FRENZIED = sam("sa-frenzied", "Samouraï enragé", 2, 30, 20, "berserk", { effects: [{ on: "damaged", do: [{ kind: "buff", to: "self", attack: 5 }] }] });
export const SWORDSMITH = sam("sa-swordsmith", "Forgeron de sabres", 3, 25, 35, "faithful", {
  effects: [{ on: "turnStart", do: [{ kind: "buff", to: "randomAlly", attack: 10, hp: 5 }] }],
});
export const MORNING_DRILL = spell("sa-drill", "Entraînement matinal", 1, { target: "allyUnit", do: [{ kind: "buff", to: "chosen", attack: 12, hp: 10 }] });
export const SENSEI_LESSON = spell("sa-lesson", "Leçon du sensei", 3, { target: "enemyUnit", do: [{ kind: "damage", to: "chosen", amount: 28 }, { kind: "heal", to: "ownKing", amount: 12 }] });
export const WATCHTOWER = building("sa-watchtower", "Tour de guet", 2, 25, [{ on: "slotAttacked", do: [{ kind: "damage", to: "source", amount: 10 }] }]);

// ------------------------------------------------------------------ batch 2 (docs/design/32): tier B officers, not in any deck yet
export const SAITO = sam("sa-saito", "Saitō Hajime, le loup de Mibu", 1, 20, 10, "assassin", { rank: "lieutenant", kw: { haste: true } });
export const HIJIKATA = sam("sa-hijikata", "Hijikata Toshizō, le vice-commandant démon", 2, 22, 24, "finisher", {
  rank: "lieutenant",
  effects: [{ on: "kill", do: [{ kind: "extraAttack" }] }],
});
export const HONDA = sam("sa-honda", "Honda Tadakatsu, la lance jamais blessée", 3, 26, 52, "guardian", {
  rank: "lieutenant",
  effects: [{ on: "turnStart", do: [{ kind: "heal", to: "self", amount: 12 }, { kind: "heal", to: "allies", amount: 12 }] }],
});
export const SANADA = sam("sa-sanada", "Sanada Yukimura, le dernier héros", 4, 25, 50, "strategist", {
  rank: "colonel",
  effects: [{ on: "allyPlay", subject: { type: "samurai" }, do: [{ kind: "damage", to: "enemyKing", amount: 10 }] }],
});
export const YOSHITSUNE = sam("sa-yoshitsune", "Minamoto no Yoshitsune, le prodige", 5, 48, 95, "brave", { rank: "colonel", kw: { haste: true } });

// ------------------------------------------------------------------ batch 3 (docs/design/32): tiers A and S, not in any deck yet
const SAMURAI_ALLIES = { type: "samurai" } as const;
export const HERALD = sam("sa-herald", "Héraut du shogun", 2, 28, 32, "faithful", {
  effects: [{ on: "damaged", do: [{ kind: "damage", to: "source", amount: 15 }] }],
});
export const JUBEI = sam("sa-jubei", "Yagyū Jūbei, l'œil unique", 2, 20, 40, "vengeful", {
  rank: "lieutenant",
  effects: [{ on: "play", do: [{ kind: "buff", to: "allies", where: SAMURAI_ALLIES, attack: 10 }] }],
});
export const OISHI = sam("sa-oishi", "Ōishi Kuranosuke, chef des quarante-sept", 3, 30, 54, "faithful", {
  rank: "colonel",
  effects: [{ on: "allyDeath", subject: SAMURAI_ALLIES, do: [{ kind: "buff", to: "allies", where: SAMURAI_ALLIES, attack: 20 }, { kind: "buff", to: "self", attack: 20 }] }],
});
export const SAIGO = sam("sa-saigo", "Saigō Takamori, le dernier samouraï", 4, 44, 64, "brave", {
  rank: "colonel",
  effects: [{ on: "death", do: [{ kind: "buff", to: "allies", where: SAMURAI_ALLIES, attack: 15, hp: 15 }] }],
});
export const YORITOMO = sam("gen-yoritomo", "Minamoto no Yoritomo, le premier shogun", 5, 40, 90, "strategist", {
  rank: "general",
  deckRule: { types: SA },
  effects: [{ on: "turnStart", do: [{ kind: "fetch", filter: { type: "samurai" } }] }],
});
export const GREAT_TEA = spell("sa-great-tea", "Grande cérémonie du thé", 3, {
  do: [{ kind: "heal", to: "allies", amount: 20 }, { kind: "buff", to: "allies", hp: 10 }, { kind: "draw", count: 1 }],
});
export const KAWANAKAJIMA = spell("sa-kawanakajima", "Charge de Kawanakajima", 5, { do: [{ kind: "extraAttack", to: "allies", where: SAMURAI_ALLIES }] });
export const VETERAN = sam("sa-veteran", "Le Vétéran des mille batailles", 3, 45, 75, "brave", { kw: { bushido: true, revive: 1 } });
export const TOKIMUNE = sam("sa-tokimune", "Hōjō Tokimune, le vainqueur des Mongols", 5, 45, 90, "defensive", {
  rank: "colonel",
  effects: [
    { on: "passive", do: [{ kind: "aura", to: "allies", where: SAMURAI_ALLIES, attack: 10, hp: 10 }] },
    { on: "allyDeath", do: [{ kind: "heal", to: "ownKing", amount: 20 }] },
  ],
});
export const KIYOMORI = sam("gen-kiyomori", "Taira no Kiyomori, le maître de la mer", 7, 50, 100, "strategist", {
  rank: "general",
  deckRule: { types: SA },
  kw: { piercing: true },
  effects: [
    { on: "allyDeath", do: [{ kind: "buff", to: "self", attack: 5, hp: 10 }] },
    { on: "enemyDeath", do: [{ kind: "buff", to: "self", attack: 5, hp: 10 }] },
  ],
});
export const DIVINE_SLAUGHTER = spell("sa-divine-slaughter", "Massacre divin", 6, { do: [{ kind: "destroy", to: "enemies" }] });

export const SAMURAI_CARDS: CardDef[] = [
  NOBUNAGA, TOMOE, HIDEYOSHI, IEYASU, SHINGEN, KENSHIN, MASAKO, GINCHIYO, MASAMUNE, TAKEKO, KOMATSUHIME,
  ASHIGARU, ASHIGARU_ARCHER, RONIN_ERRANT, CLAN_GUARD, HORSEMAN, SOHEI, STANDARD_BEARER, ELITE_HORSEMAN, VENGEFUL_RONIN,
  ARMS_MASTER, ARQUEBUSIER, BANNER_GUARD, SHOGUN_GUARD, SEKIGAHARA, SHOGUN_ASHIGARU, SHOGUN_ERRANT, CUIRASSIER, SHOGUN_RIDER, SHOGUN_MASTER, HACHIMAN, DOJO, CASTLE, WAR_CRY, ARROW_RAIN, RALLY,
  SPEARMAN, MESSENGER, SANCTUARY_KEEPER, HORSE_ARCHER, FRENZIED, SWORDSMITH, MORNING_DRILL, SENSEI_LESSON, WATCHTOWER,
  SAITO, HIJIKATA, HONDA, SANADA, YOSHITSUNE,
  HERALD, JUBEI, OISHI, SAIGO, YORITOMO, GREAT_TEA, KAWANAKAJIMA, VETERAN, TOKIMUNE, KIYOMORI, DIVINE_SLAUGHTER,
];
