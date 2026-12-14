import type { Action, Amount, CardDef, CardFilter, Condition, Counter, Effect, Keywords, Measure, Personality, Race, Rank, Selector, Trigger } from "../core/types";

const TRIGGER: Record<Trigger, string> = {
  play: "À la pose",
  turnStart: "Début de tour",
  turnEnd: "Fin de tour",
  allyHealed: "Quand un allié est soigné",
  hit: "Quand elle blesse une carte",
  attack: "Quand elle attaque",
  damaged: "Quand elle est touchée",
  death: "À sa mort",
  kill: "Quand elle tue une carte au combat",
  allyKill: "Quand un allié tue une carte",
  allyPlay: "Quand un allié est posé",
  attacked: "Quand elle est attaquée",
  enemyPlayFacing: "Quand un ennemi est posé en face (même pendant son tour)",
  allyDeath: "Quand un allié meurt",
  enemyDeath: "Quand un ennemi meurt",
  kingHit: "Quand ton Roi est touché",
  draw: "Quand tu pioches",
  sacrifice: "Quand tu sacrifies une carte",
  spell: "Quand tu lances un sort",
  anySpell: "Quand un sort est lancé",
  slotAttacked: "Quand cette case est attaquée",
  passive: "Passif",
  drawFailed: "Quand ta pioche est vide",
  allyDamaged: "Quand une de tes cartes est touchée",
  enemyDiscard: "Quand l'adversaire défausse une carte",
};

const SELECTOR: Record<Selector, string> = {
  self: "elle-même",
  facing: "l'ennemi en face",
  facingBuilding: "le bâtiment ennemi en face",
  enemies: "tous les ennemis",
  allies: "tous les alliés",
  adjacent: "les alliés adjacents",
  randomEnemy: "un ennemi au hasard",
  strongestEnemy: "l'ennemi le plus fort",
  enemyKing: "le Roi adverse",
  ownKing: "ton Roi",
  source: "l'attaquant",
  chosen: "la cible",
  slotUnit: "la carte sur cette case",
  ownBuildings: "tes bâtiments",
  randomEnemyAny: "un ennemi au hasard (Roi inclus)",
  randomAlly: "un allié au hasard",
  adjacentOne: "l'allié adjacent le plus faible",
  killer: "celui qui a tué",
  chosen2: "la seconde cible",
  weakestAlly: "l'allié le plus faible",
  mostWoundedAlly: "l'allié le plus blessé",
  fullHpAlly: "un allié à PV pleins",
  ownGeneral: "ton Général",
  healed: "la carte soignée",
  damaged: "la carte blessée",
};

const COUNTER: Record<Counter, string> = {
  allyUnits: "carte alliée",
  enemyUnits: "carte ennemie",
  allyBuildings: "bâtiment allié",
  enemyBuildings: "bâtiment ennemi",
  ownGraveyard: "carte dans ton cimetière",
  enemyGraveyard: "carte dans le cimetière adverse",
  ownHand: "carte dans ta main",
  ownSacrifices: "carte sacrifiée depuis le début du duel",
  enemyHand: "carte dans la main adverse",
  ownDeck: "carte dans ta pioche",
  ownKingHp: "PV de ton Roi",
  enemyKingHp: "PV du Roi adverse",
  ownKingPct: "% de PV de ton Roi",
  enemyKingPct: "% de PV du Roi adverse",
  selfEquipment: "équipement porté",
  adjacentUnits: "carte alliée adjacente",
  facingUnit: "carte ennemie en face",
  slotUnit: "carte sur cette case",
  slotFree: "case libre",
  ownFreeSlots: "case libre sur ton terrain",
  chosenIsolated: "isolement de ta carte choisie",
};

function filterText(f: CardFilter | undefined): string {
  if (!f) return "";
  const parts = [f.type ? `[${f.type}]` : "", f.types ? f.types.map((t) => `[${t}]`).join(" ou ") : "", f.race ? RACE[f.race] : "", f.rank ? RANK[f.rank] : "", f.maxCost !== undefined ? `coût ≤ ${f.maxCost}` : "", f.minCost !== undefined ? `coût ≥ ${f.minCost}` : "", f.fullHp ? "à PV pleins" : "", f.personality ? PERSONALITY[f.personality].label : ""];
  return parts.filter(Boolean).join(" ");
}

function measureText(m: Measure): string {
  const f = filterText(m.filter);
  return `${COUNTER[m.of]}${f ? ` ${f}` : ""}${m.others ? " (autres)" : ""}`;
}

const KW_NAME = { haste: "Célérité", bushido: "Bushido", piercing: "Percée" } as const;

function amountText(a: Amount): string {
  if (typeof a === "number") return String(a);
  if ("pct" in a) return a.of === "chosenAttack" ? `${a.pct} % de l'attaque de ta carte choisie` : a.of === "targetMaxHp" ? `${a.pct} % de ses PV max` : `${a.pct} % des dégâts reçus`;
  return `${a.base ? `${a.base} + ` : ""}${a.per} par ${measureText(a.of)}`;
}

function conditionText(c: Condition): string {
  return `${measureText(c.of)} ${c.op === "<=" ? "≤" : c.op === ">=" ? "≥" : c.op === "==" ? "=" : c.op} ${c.value}`;
}

function actionText(a: Action): string {
  switch (a.kind) {
    case "damage":
      return `${amountText(a.amount)} dégâts à ${SELECTOR[a.to]}`;
    case "heal":
      return `soigne ${SELECTOR[a.to]} de ${amountText(a.amount)}`;
    case "buff":
    case "aura": {
      const sign = (v: Amount | undefined, icon: string) => (v === undefined ? "" : typeof v === "number" ? `${v > 0 ? "+" : ""}${v}${icon}` : `+${amountText(v)} ${icon}`);
      const parts = [sign(a.attack, "⚔"), sign(a.hp, "♥")].filter(Boolean);
      const where = a.where ? ` ${filterText(a.where)}` : "";
      return `${SELECTOR[a.to]}${where} : ${parts.join(" ")}`;
    }
    case "grantType":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} comptent comme [${a.type}]`;
    case "destroy":
      return `détruit ${SELECTOR[a.to]}`;
    case "summon":
      return `invoque ${a.count !== undefined && a.count !== 1 ? `${amountText(a.count)} ` : ""}${a.card.name}`;
    case "draw":
      return `pioche ${amountText(a.count)}`;
    case "fetch":
      return `prend une carte ${filterText(a.filter)} de ton deck dans ta main`;
    case "energy":
      return `+${amountText(a.amount)}⚡ ce tour`;
    case "win":
      return "tu gagnes la partie";
    case "grantKeyword":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} gagnent ${KW_NAME[a.keyword]}${a.ifHas ? ` (s'ils ont ${KW_NAME[a.ifHas]})` : ""}`;
    case "grantMultihit":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} frappent ${amountText(a.strikes)} fois de plus`;
    case "grantOrders":
      return `tu choisis la cible de ${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""}`;
    case "grantFinisher":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} achèvent toute cible qu'ils peuvent tuer ; sinon ils visent comme d'habitude`;
    case "duel":
      return `duel à mort : ${SELECTOR[a.fighter]} frappe en premier contre ${SELECTOR[a.foe]}, jusqu'à la mort de l'un des deux`;
    case "evade":
      return "esquive le coup";
    case "extraAttack":
      if (a.to) return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} : attaque une seconde fois`;
      return a.at === "facing" ? "attaque l'ennemi en face" : "attaque une seconde fois";
    case "scaleAttack":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} : ${a.pct < 0 ? "perd" : "gagne"} ${Math.abs(a.pct)} % de son attaque`;
    case "duelChain":
      return `${SELECTOR[a.fighter]} défie tous les ennemis un à un, frappe en premier et récupère ${a.heal} PV après chaque victoire`;
    case "duelLine":
      return "tes cartes et les ennemies s'affrontent de gauche à droite en duels à mort : le survivant défie la carte suivante, jusqu'à ce qu'un camp n'ait plus de cartes";
    case "reviveFromGraveyard":
      return `ramène ${a.count === undefined ? "une carte" : `${amountText(a.count)} cartes`} du cimetière (${filterText(a.filter) || "toutes"}${a.notSelf ? ", elle-même exclue" : ""}) sur le plateau`;
    case "discard":
      return `${a.of === "own" ? "tu défausses" : "l'adversaire défausse"} ${a.count === "all" ? "toute sa main" : `${amountText(a.count)} carte(s) au hasard`}${a.redraw ? ", puis repioche autant de cartes" : ""}`;
    case "noKingHeal":
      return "ton Roi ne peut plus être soigné";
    case "silence":
      return "les créatures adverses sur le terrain perdent tout leur texte (effets et mots-clés) : ce sont des créatures normales";
    case "grantLifestealTurn":
      return `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} : vol de vie jusqu'à la fin du tour`;
    case "preventDeaths":
      return "aucune carte alliée (roi compris) ne peut mourir jusqu'à la fin du tour";
    case "duplicate":
      return "se duplique";
    case "triggerDeath":
      return `déclenche l'effet de mort de ${SELECTOR[a.to]}`;
    case "devour":
      return a.of ? `dévore ${SELECTOR[a.of]} (gagne toutes ses stats)` : "dévore ses voisins alliés (ajoute leurs stats aux siennes)";
    case "devourPlaced":
      return `quand un prédateur est posé : si son attaque vaut au moins ${a.ratio} fois les PV d'un ennemi de coût ${a.maxCost} ou moins, il le dévore (absorbe ses stats)`;
    case "summonCopies":
      return `invoque ${amountText(a.count)} copies d'elle-même (leurs effets de pose se déclenchent)`;
    case "shelter":
      return `cache ${a.all ? "tous tes Petits" : `le Petit de sa case${a.adjacent ? " et ceux des cases voisines" : ""}`} : chaque coup reçu par lui retire ${a.damage} PV à ce bâtiment à la place`;
    case "evolve":
      return a.all ? `chacune de tes cartes${a.filter ? ` ${filterText(a.filter)}` : ""} devient une carte de coût +1 et de même tier` : `si 3 de tes cartes (autres qu'elle) ont le même coût, l'une d'elles, au hasard, devient une carte${a.filter ? ` ${filterText(a.filter)}` : ""} de coût +1 et de même tier`;
    case "poison":
      return `empoisonne ${SELECTOR[a.to]} (${amountText(a.amount)} dégâts par tour pendant ${a.turns ?? 3} tours)`;
    case "mimic":
      return `copie l'attaque et les PV de ${SELECTOR[a.of]}`;
    case "eat":
      return `${a.to ? `${SELECTOR[a.to]}${a.where ? ` ${filterText(a.where)}` : ""} : chacun ` : ""}mange ${a.from === "enemy" ? `l'ennemi le plus fort qui coûte moins cher${a.hpBelowAttack ? " et a moins de PV que son attaque" : ""}` : a.from === "any" ? "un ennemi (sinon un allié) qui coûte moins cher" : "l'allié le plus faible qui coûte moins cher"} : ${a.gain.map((g) => ({ stats: "gagne toutes ses stats", haste: "gagne Célérité", multihit: "gagne Multihit (1 + son coût)" })[g]).join(", ")}`;
    case "echo":
      return `les effets${a.on ? ` « ${TRIGGER[a.on]} »` : ""} des cartes ${filterText(a.where) || "alliées"} s'activent 2 fois`;
    case "grantEffect":
      return `les cartes ${filterText(a.where)} gagnent : ${TRIGGER[a.effect.on]} : ${a.effect.do.map(actionText).join(", ")}`;
    case "placeFromHand":
      return `pose gratuitement les créatures de coût ${a.maxCost} ou moins de ta main`;
    case "createInHand":
      return `ajoute ${a.card.name} à ta main`;
    case "transform":
      return `après ${a.afterTurns} tours, devient ${a.card.name} (${a.hpPct} % PV)`;
    case "freePlay":
      return (a.from ?? "deck") === "deck"
        ? `pose gratuitement au hasard une carte de ta pioche (${filterText(a.filter) || "toutes"})`
        : a.random
          ? `pose gratuitement au hasard une carte de ta main (${filterText(a.filter) || "toutes"})`
          : `pose gratuitement une carte de ta main de ton choix (${filterText(a.filter) || "toutes"})`;
  }
}

/** Names of the spells an effect can single out with `spellId`. */
const SPELL_NAMES: Record<string, string> = { "ni-shuriken": "Shuriken", "ni-kunai": "Kunai" };

/** Rules text generated from the effect data, so the card text can never disagree with what it does. */
export function effectLines(def: CardDef): string[] {
  const lines: string[] = [];
  if (def.kind === "spell" && def.spell) {
    const who = {
      enemyUnit: "Cible : un ennemi.",
      allyUnit: "Cible : un allié.",
      enemyBuilding: "Cible : un bâtiment ennemi.",
      enemyAny: "Cible : un ennemi, un bâtiment ou le Roi adverse.",
      anyUnit: "Cible : n'importe quelle carte.",
      duel: "Cibles : un allié, puis un ennemi.",
    };
    const first = def.spell.target ? who[def.spell.target] : "Se joue n'importe où.";
    if (def.spell.do.length) lines.push(`${first} ${def.spell.do.map(actionText).join(", ")}.`);
    else lines.push(first);
    if (def.enchantment) lines.push("Enchantement : reste actif jusqu'à la fin du duel.");
  }
  return lines.concat((def.effects ?? []).map((e: Effect) => `${e.zone === "deck" ? "Depuis le deck · " : ""}${TRIGGER[e.on]}${e.subject ? ` (cartes ${filterText(e.subject)})` : ""}${e.replaces === "fatigue" ? " (au lieu de perdre 10 PV)" : ""}${e.every ? ` (tous les ${e.every} tours)` : ""}${e.oncePerTurn ? " (une fois par tour)" : ""}${e.spellId ? ` (seulement : ${SPELL_NAMES[e.spellId] ?? e.spellId})` : ""}${e.if?.length ? ` (si ${e.if.map(conditionText).join(" et ")})` : ""} : ${e.do.map(actionText).join(", ")}.`));
}

/** Display text of the keywords a card has. */
export function keywordLabels(k: Keywords | undefined): string[] {
  if (!k) return [];
  const out: string[] = [];
  if (k.haste) out.push("Célérité");
  if (k.bushido) out.push("Bushido");
  if (k.ghostly) out.push("Spectral");
  if (k.multihit) out.push(`Multihit (${k.multihit})`);
  if (k.piercing) out.push("Perforant");
  if (k.lifesteal) out.push("Vol de vie");
  if (k.poison) out.push(`Poison (${k.poison})`);
  if (k.regen) out.push(`Régén. (${k.regen})`);
  if (k.revive) out.push(`Résurrection (${k.revive})`);
  return out;
}

/** One-line explanations, shown as tooltips in the deck-builder. */
export const KEYWORD_HELP: Record<string, string> = {
  "Célérité": "Agit dès le tour où elle est posée.",
  Bushido: "Ne frappe que la carte en face (sinon le Roi). Tuer une cible que personne d'autre n'a touchée la soigne entièrement.",
  Spectral: "Ne peut être ciblée que par des cartes spectrales (et par des sorts).",
  Multihit: "Frappe plusieurs fois (le nombre est indiqué). Si la cible meurt, les coups suivants vont à la cible suivante.",
  Perforant: "Les dégâts en trop passent à la carte suivante, puis au Roi.",
  "Vol de vie": "Se soigne de la moitié des dégâts infligés.",
  "Régén.": "Se soigne de ce nombre de PV au début de ton tour.",
  Poison: "Une carte blessée (et pas tuée) perd ce nombre de PV au début de chacun de ses 3 prochains tours.",
  "Résurrection": "Revient avec tous ses PV quand elle meurt au combat ou par ses propres effets (un effet ennemi la tue pour de bon).",
};

export const RACE: Record<Race, string> = {
  human: "Humain",
  henge: "Henge",
  yurei: "Yurei",
  tsukumogami: "Tsukumogami",
  oni: "Oni",
  beast: "Bête",
  demon: "Démon",
  robot: "Robot",
};

export const RANK: Record<Rank, string> = { general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" };

export const PERSONALITY: Record<Personality, { icon: string; label: string; help: string }> = {
  none: { icon: "▫️", label: "Neutre", help: "Frappe en face, sinon au centre, sinon le Roi." },
  brave: { icon: "⚔️", label: "Brave", help: "Attaque la cible à portée la plus costaude." },
  coward: { icon: "🐇", label: "Lâche", help: "Dernier survivant de son équipe : ciblé en dernier." },
  guardian: { icon: "🛡️", label: "Gardien", help: "Prioritaire sur les alliés des cases adjacentes." },
  assassin: { icon: "🗡️", label: "Assassin", help: "Vise directement le Roi adverse." },
  vengeful: { icon: "😠", label: "Rancunier", help: "Frappe celui qui l'a touché en dernier." },
  berserk: { icon: "💢", label: "Berzerk", help: "Frappe un ennemi au hasard." },
  faithful: { icon: "🤝", label: "Fidèle", help: "Attaque la même cible qu'un allié." },
  strategist: { icon: "🧠", label: "Stratège", help: "Clique dessus pendant ton tour pour lui désigner une cible (carte, bâtiment ou Roi). Sans ordre, il agit comme un Brave." },
  defensive: { icon: "🏯", label: "Défensif", help: "N'attaque que s'il est sûr de tuer sa cible." },
  passive: { icon: "🍃", label: "Passif", help: "N'attaque pas." },
  finisher: { icon: "🎯", label: "Achèveur", help: "Vise en priorité l'ennemi qu'il peut tuer d'un coup, sinon agit comme un Brave." },
  finisherKing: { icon: "🏹", label: "Achèveur-assassin", help: "Vise en priorité l'ennemi qu'il peut tuer d'un coup, sinon le Roi adverse." },
  demolisher: { icon: "🔨", label: "Démolisseur", help: "Détruit les bâtiments ennemis (sur case vide, sinon la carte dessus). Sans bâtiment : riposte seulement." },
};
