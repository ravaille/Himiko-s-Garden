export type Personality =
  | "none"
  | "brave"
  | "coward"
  | "guardian"
  | "assassin"
  | "vengeful"
  | "berserk"
  | "faithful"
  | "strategist"
  | "defensive"
  | "passive"
  | "demolisher"
  /** Strikes a card it can kill outright first, otherwise acts like a Brave. */
  | "finisher"
  /** Strikes a card it can kill outright first, otherwise goes for the enemy king. */
  | "finisherKing";

export type Rank = "general" | "colonel" | "lieutenant";

/** Rarity tier (docs/design/15): D common, C uncommon, B rare, A legendary, S mythic. */
export type Tier = "D" | "C" | "B" | "A" | "S";

/** Races (docs/design/gameplay/02-cards.md). Types are free-form strings (open list, docs/design/gameplay/09-archetypes.md). */
export type Race = "human" | "henge" | "yurei" | "tsukumogami" | "oni" | "beast" | "demon" | "robot";

/** Recurring behaviours (docs/design/gameplay/07-keywords-and-effects.md). Values are parameters where noted. */
export interface Keywords {
  /** Acts the turn it is placed (ignores the deployment delay). */
  haste?: boolean;
  /** Only strikes the facing card (else the king). A clean kill heals it fully. */
  bushido?: boolean;
  /** Only targetable by other ghostly cards (and by spells). */
  ghostly?: boolean;
  /** Strikes per attack (2 to 5): multihit 3 = three blows, the next ones going to the next targets if the first dies. */
  multihit?: number;
  /** Excess damage carries over to the next target, then the king. */
  piercing?: boolean;
  /** Heals itself for half the damage it deals. */
  lifesteal?: boolean;
  /** Poison N: a card it wounds (and does not kill) loses N HP at the start of each of its owner's next 3 turns. */
  poison?: number;
  /** Heals N HP at the start of its owner's turn. */
  regen?: number;
  /** Comes back with full HP this many times when it dies in combat or through its own side's effects (not through enemy effects). */
  revive?: number;
}

/** When an effect fires (docs/design/gameplay/07-keywords-and-effects.md, "Déclencheurs"). */
export type Trigger =
  | "play" // when placed
  | "turnStart" // start of its owner's turn
  | "turnEnd" // end of its owner's turn (after the attacks)
  | "attack" // when it attacks
  | "damaged" // when it is hit
  | "hit" // when it damages a card (each strike of a multihit counts)
  | "death" // when it dies
  | "kill" // when it kills a card (alive at that moment)
  | "allyKill" // when another card of its side kills a card in combat; `subject` narrows the killer
  | "allyPlay" // when another card of its side is placed; `subject` narrows the placed card
  | "enemyPlayFacing" // when an enemy card is placed on the slot in front of it (even during the enemy's turn)
  | "attacked" // when an enemy attacks this card (before the blow lands; the attacker is the "source")
  | "allyDeath" // when another card of its side dies
  | "enemyDeath" // when a card of the other side dies
  | "kingHit" // when its owner's king is hit
  | "draw" // when its owner draws a card
  | "sacrifice" // when its owner sacrifices a card
  | "spell" // when its owner casts a spell
  | "anySpell" // when anyone casts a spell
  | "slotAttacked" // when an enemy attacks this slot (buildings)
  | "allyDamaged" // when one of its owner's cards (itself included) is hit; narrow it with `subject`
  | "allyHealed" // when one of its owner's cards (itself included) is healed; narrow it with `subject`
  | "drawFailed" // when its owner has to draw from an empty deck
  | "enemyDiscard" // when the opponent discards a card
  | "passive"; // always on: recomputed continuously (auras), never "fires"

/** Who an action applies to, relative to the card carrying the effect. */
export type Selector =
  | "self"
  | "facing" // the enemy card in front
  | "facingBuilding" // the enemy building on the slot in front
  | "enemies" // all enemy cards
  | "allies" // all other friendly cards
  | "adjacent" // friendly cards next to it
  | "randomEnemy"
  | "strongestEnemy"
  | "enemyKing"
  | "ownKing"
  | "source" // the card that just damaged it
  | "chosen" // the target picked by the player when casting a spell
  | "slotUnit" // the friendly card on the same slot as this building
  | "ownBuildings" // all the friendly buildings
  | "randomEnemyAny" // a random enemy card or the enemy king
  | "randomAlly" // a random other friendly card
  | "adjacentOne" // the weakest friendly card next to it
  | "killer" // the card that just killed (allyKill)
  | "weakestAlly" // the friendly card (not itself) with the fewest attack + HP
  | "fullHpAlly" // the weakest friendly card (not itself) at full HP, among those matching the action's `where`
  | "mostWoundedAlly" // the friendly card (not itself) missing the most HP; nobody if none is wounded
  | "healed" // the card that was just healed (allyHealed)
  | "damaged" // the card that was just damaged (hit, allyDamaged)
  | "ownGeneral" // the friendly General on the board, if any
  | "chosen2"; // the second target picked by the player (duel spells: the enemy card)

/** Things that can be counted (docs/design/gameplay/08-effects-format.md: conditions and scaling). */
export type Counter =
  | "allyUnits"
  | "enemyUnits"
  | "allyBuildings"
  | "enemyBuildings"
  | "ownGraveyard"
  | "enemyGraveyard"
  | "ownHand"
  | "ownSacrifices"
  | "enemyHand"
  | "ownDeck"
  | "ownKingHp"
  | "enemyKingHp"
  /** % of the starting king HP (can exceed 100 after healing). */
  | "ownKingPct"
  | "enemyKingPct"
  /** Equipment worn by the card carrying the effect. */
  | "selfEquipment"
  /** Friendly cards next to the card carrying the effect. */
  | "adjacentUnits"
  /** 1 if an enemy card stands in front of the card carrying the effect, else 0. */
  | "facingUnit"
  /** 1 if the friendly card on the same slot (buildings) matches the filter, else 0. */
  | "slotUnit"
  /** 1 if no friendly card stands on the same slot (buildings), else 0. */
  | "slotFree"
  /** Empty slots on the owner's board. */
  | "ownFreeSlots"
  /** Spells: 1 if the friendly card picked first has no friendly card next to it, else 0. */
  | "chosenIsolated";

/** Restricts which cards are counted or affected. */
export interface CardFilter {
  race?: Race;
  /** Counts cards that have this type, including types granted by auras. */
  type?: string;
  /** Counts cards that have at least one of these types. */
  types?: string[];
  rank?: Rank;
  /** Only cards of this personality (e.g. the assassins). */
  personality?: Personality;
  minCost?: number;
  maxCost?: number;
  /** Units only: the card is at full HP. */
  fullHp?: boolean;
}

/** "How many ...": a counter, optionally filtered; `others` leaves the card carrying the effect out. */
export interface Measure {
  of: Counter;
  filter?: CardFilter;
  others?: boolean;
}

/** A number, or one that depends on the game: base + per x (count), or a % of the damage that triggered the effect. */
export type Amount = number | { base?: number; per: number; of: Measure } | { pct: number; of: "eventDamage" | "chosenAttack" | "targetMaxHp" };

export type Comparison = "<" | "<=" | ">" | ">=" | "==";

/** A condition on the game state; an effect with several conditions needs all of them. */
export interface Condition {
  of: Measure;
  op: Comparison;
  value: number;
}

export type Action =
  | { kind: "damage"; to: Selector; amount: Amount }
  | { kind: "heal"; to: Selector; where?: CardFilter; amount: Amount }
  /** Permanent stat change (docs: stat changes are permanent by default). */
  | { kind: "buff"; to: Selector; where?: CardFilter; attack?: Amount; hp?: Amount }
  /** Passive effects only: a stat bonus that lives as long as the effect's conditions hold (recomputed continuously). */
  | { kind: "aura"; to: Selector; where?: CardFilter; attack?: Amount; hp?: Amount }
  /** Passive effects only: the affected cards count as having this type (for synergies and counting). */
  | { kind: "grantType"; to: Selector; where?: CardFilter; type: string }
  /** Kills cards outright (not kings). */
  | { kind: "destroy"; to: Selector }
  /** Puts copies of a card (a token) on free slots of the owner's side; fails silently when the side is full. */
  | {
      kind: "summon";
      card: CardDef;
      count?: Amount;
      /** Alternates between these cards each time the carrying card summons (first, second, first...). */
      cycle?: CardDef[];
      /** Summons on the slot of the carrying building instead of the first free slot. */
      onSlot?: boolean;
    }
  | { kind: "draw"; count: Amount }
  /** Takes a random card matching `filter` from the owner's deck into the hand (nothing if there is none). */
  | { kind: "fetch"; filter: CardFilter; count?: Amount }
  /** Temporary energy for this turn. */
  | { kind: "energy"; amount: Amount }
  /** The effect's owner wins the duel on the spot. */
  | { kind: "win" }
  /**
   * Puts a card matching `filter` on the board for free. `from: "deck"` (the default) takes a random matching creature
   * from the owner's deck at once (the deck shrinks). `from: "hand"` lets the player pick one in hand during the
   * placement phase (unused picks expire at the end of the turn), or a random one with `random`.
   */
  /** Puts every creature in the owner's hand whose cost is `maxCost` or less on free slots, for free (their play effects fire). */
  | { kind: "placeFromHand"; maxCost: number }
  /** Passive: the affected cards have this keyword (only those already having `ifHas`, if given). */
  | { kind: "grantKeyword"; to: Selector; where?: CardFilter; keyword: "haste" | "bushido" | "piercing"; ifHas?: "haste" | "bushido" | "piercing" }
  /** Passive: the affected cards strike `strikes` more times per attack (added to their own Multihit). */
  | { kind: "grantMultihit"; to: Selector; where?: CardFilter; strikes: Amount }
  /** Passive: the player may give the affected cards attack orders, like a Strategist's. */
  | { kind: "grantOrders"; to: Selector; where?: CardFilter }
  /** Passive only: the affected cards finish off any reachable card their attack can kill; otherwise they target as usual. */
  | { kind: "grantFinisher"; to: Selector; where?: CardFilter }
  /** The two cards fight to the death: `fighter` strikes first, then they trade blows until one dies. */
  | { kind: "duel"; fighter: Selector; foe: Selector }
  /** The carrying card cancels the next blow aimed at it (use with "attacked"). */
  | { kind: "evade" }
  /** The carrying card attacks once more, right now; with `to` (and `where`), every card selected attacks once more instead. */
  | { kind: "extraAttack"; at?: "facing"; to?: Selector; where?: CardFilter }
  /** Puts a copy of the carrying card on a free slot of its side. */
  /** Every selected card loses (pct < 0) or gains (pct > 0) that percentage of its current attack. */
  | { kind: "scaleAttack"; to: Selector; where?: CardFilter; pct: number }
  /** The selected fighter duels every enemy card one after the other (striking first each time), healing `heal` after each win; stops when it dies. */
  | { kind: "duelChain"; fighter: Selector; heal: number }
  /**
   * "Only one can remain": the friendly cards matching `where` (left to right) and the enemy cards (left to right) fight in a line.
   * The first of each duels to the death (the friendly one strikes first); the survivor challenges the next card of the other side
   * and strikes first, until one side has no card left.
   */
  | { kind: "duelLine"; where?: CardFilter }
  /** Until the end of this turn, no card of the carrying side (nor its king) can die: damage stops at 1 HP. */
  | { kind: "preventDeaths" }
  | { kind: "duplicate"; mirror?: boolean }
  /** Brings `count` (default 1) random creatures matching `filter` back from the owner's graveyard onto free slots, at full HP (nothing if there is no room or no match). */
  | { kind: "reviveFromGraveyard"; filter?: CardFilter; count?: Amount; /** Never brings back the card carrying the effect itself (a dying card would otherwise raise itself forever). */ notSelf?: boolean }
  /** The selected cards have Lifesteal until the end of this turn. */
  | { kind: "grantLifestealTurn"; to: Selector; where?: CardFilter }
  /** The opponent (default) or the owner discards `count` random cards from the hand, which go to their graveyard. */
  | { kind: "discard"; count: Amount | "all"; of?: "enemy" | "own"; /** The discarding player then draws as many cards as they discarded. */ redraw?: boolean }
  /** Passive only: the owner's king cannot be healed. */
  | { kind: "noKingHeal" }
  /** Passive only, on the board: the opponent's creatures on the board lose all their text (effects and keywords): they are plain creatures (Sylfur ascendant). If both sides have one, they cancel out. */
  | { kind: "silence" }
  /** Fires the "death" effects of the targets as if they had just died (they stay on the board). */
  | { kind: "triggerDeath"; to: Selector }
  /** The carrying card absorbs the stats of its adjacent friendly cards and destroys them. */
  | { kind: "devour"; of?: Selector }
  /**
   * Predators: the carrying card eats the weakest friendly creature that costs strictly less than itself (nothing if none),
   * and gains what is listed: "stats" (all its stats), "haste", "multihit" (Multihit 1 + the eaten card's cost).
   */
  | { kind: "eat"; gain: ("stats" | "haste" | "multihit")[]; /** Where the prey comes from (default "ally": the weakest). "enemy" / "any" (S rank) take the strongest eligible enemy first. */ from?: "ally" | "enemy" | "any"; /** Enemy prey must have less HP than the eater's attack. */ hpBelowAttack?: boolean; /** Several predators eat at once (spells): every selected card (matching `where`) eats. */ to?: Selector; where?: CardFilter }
  /** "allyPlay" only: the card just placed devours the strongest enemy creature costing at most `maxCost` whose HP times `ratio` is at most the placed card's attack (it absorbs its stats). */
  | { kind: "devourPlaced"; maxCost: number; ratio: number }
  /** The carrying card puts `count` copies of itself on free slots (tokens; the copies do not swarm again, but their play effects fire). */
  | { kind: "summonCopies"; count: Amount }
  /** Passive (buildings): a "small" creature on this building's slot cannot be hurt; the building loses `damage` HP per blow instead (the owner's own effects are not absorbed). */
  | { kind: "shelter"; damage: number; /** Also shelters the small creatures on the two neighbouring slots. */ adjacent?: boolean; /** Shelters the small creatures of every slot. */ all?: boolean; /** Damage dealt back to the attacker each time a blow is absorbed (thorns). */ thorns?: number }
  /** If 3 or more of the owner's creatures (this one excepted) share the same cost, one of them, at random, becomes a random creature matching `filter` that costs 1 more and has the same tier. */
  | { kind: "evolve"; filter?: CardFilter; /** Every matching creature of the owner evolves at once (no trio needed). */ all?: boolean }
  /** The selected cards are poisoned: they lose `amount` HP at the start of each of their owner's next `turns` (default 3) turns. */
  | { kind: "poison"; to: Selector; amount: Amount; turns?: number }
  /** The carrying card takes the attack and HP of the selected card (e.g. the enemy in front) and keeps them. */
  | { kind: "mimic"; of: Selector }
  /** Passive: effects of friendly cards matching `where` (and firing on `on`) happen twice. */
  | { kind: "echo"; on?: Trigger; where?: CardFilter }
  /** Passive from the deck: friendly cards matching `where` get this effect. */
  | { kind: "grantEffect"; where: CardFilter; effect: Effect }
  /** Puts a copy of a (generated) card into the owner's hand. */
  | { kind: "createInHand"; card: CardDef }
  /** Once the carrying card has been on the board `afterTurns` of its owner's turns, it is replaced by `card` with `hpPct` % HP. */
  | { kind: "transform"; card: CardDef; afterTurns: number; hpPct: number }
  | { kind: "freePlay"; filter: CardFilter; random?: boolean; from?: "hand" | "deck" };

/** What a spell asks the player to pick when it is cast (none = it can be dropped on any slot). */
/** enemyAny = an enemy card, an enemy building or the enemy king (spells may hit buildings unless a card says otherwise). */
/** duel = two picks: a friendly card (matching `filter`), then an enemy card. */
export type SpellTarget = "enemyUnit" | "allyUnit" | "enemyBuilding" | "enemyAny" | "anyUnit" | "duel";

export interface Spell {
  target?: SpellTarget;
  /** Unit targets must match (types granted by auras count). */
  filter?: CardFilter;
  do: Action[];
}

/** A target picked by the player. */
export type Choice =
  | { kind: "unit"; side: 0 | 1; slot: number }
  | { kind: "building"; side: 0 | 1; slot: number }
  | { kind: "king"; side: 0 | 1 };

export interface Effect {
  on: Trigger;
  /** The effect only happens (or, for passives, only applies) while all of these hold. */
  if?: Condition[];
  /**
   * Where the card must be for the effect to work: "board" (default) or "deck": active as soon as the card is part of
   * the player's deck, wherever it currently is (docs/design/07: Demon General).
   */
  zone?: "board" | "deck";
  /** For effects about another card (allyDamaged...): only when that card matches. */
  subject?: CardFilter;
  /** The effect replaces a default rule: "fatigue" = the king no longer loses 10 HP when drawing from an empty deck. */
  replaces?: "fatigue";
  /** Only every N own turns spent on the board (N = 2: its 2nd, 4th... turn). */
  every?: number;
  /** Fires at most once per turn (turn = state.turn). */
  oncePerTurn?: boolean;
  /** "spell" / "anySpell" only: fires only when the spell cast has this card id (e.g. only a Shuriken). */
  spellId?: string;
  do: Action[];
}


/** Deck constraint carried by a card (typically a General): every other card must match. */
export interface DeckRule {
  /** Only these races are allowed in the deck. */
  races?: Race[];
  /** Only cards having at least one of these types are allowed. */
  types?: string[];
}

/** Static definition of a card (data, not code). */
export interface CardDef {
  id: string;
  name: string;
  cost: number;
  attack: number;
  hp: number;
  personality: Personality;
  /** Rarity tier, intrinsic to the card; absent = the lowest tier its rank allows (see core/tiers.ts). */
  tier?: Tier;
  /** Optional rank. Any card may have any rank for now (see docs/design/gameplay/05-hierarchy.md). */
  rank?: Rank;
  race?: Race;
  /** Archetype types, shared across races (e.g. "samurai", "mage"). */
  types?: string[];
  keywords?: Keywords;
  /** `spell` cards are cast from the hand and go to the graveyard; equipment is a spell that buffs a card. Default: creature. */
  kind?: "creature" | "spell" | "building";
  /** A spell that buffs a card and counts as equipment worn by it. */
  equipment?: boolean;
  spell?: Spell;
  /** A spell that stays active for the rest of the duel: once cast, its `effects` work like a permanent passive of the player. */
  enchantment?: boolean;
  /** Cost the card counts as for every effect and filter (energy to play it stays `cost`). E.g. a 0-cost card that counts as 1. */
  costAs?: number;
  /** Tokens are summoned by effects and never appear in the collection. */
  token?: boolean;
  /** Triggered effects (see core/effects.ts). */
  effects?: Effect[];
  /** Deck-building constraint (see docs/design/gameplay/10-deckbuilding.md). */
  deckRule?: DeckRule;
  /** Unranked cards matching this filter that would be summoned with no free slot merge into this card instead (adding their stats). */
  absorbs?: CardFilter;
  /** Energy gained when sacrificed. Defaults to 1. */
  offering?: number;
  /** Optional rules text shown on the card (effects come later). */
  text?: string;
}

/** A Strategist's standing order: who it attacks (by uid, so it follows the target around). */
export type Order = { kind: "unit" | "building"; uid: number } | { kind: "king" };

/** A building: attached to one of its owner's slots, next to (not instead of) the card standing there. */
export interface Building {
  uid: number;
  def: CardDef;
  hp: number;
  maxHp: number;
  /** Effects already fired this turn (by effect index -> state.turn). */
  fired?: Record<number, number>;
  /** Own turns spent on the board (for effects that fire every N turns). */
  age?: number;
}

/** A card on the board. */
export interface Unit {
  uid: number;
  def: CardDef;
  /** Current stats: start from the printed ones, effects change them; they vanish when the card leaves the board. */
  attack: number;
  maxHp: number;
  hp: number;
  /** Owner's turnsPlayed value when the unit was placed (deployment delay). */
  deployedOn: number;
  lastAttackerUid: number | null;
  /** Runtime keywords (effects may give/remove some); defaults to the card's own. */
  keywords?: Keywords;
  /** Bonuses currently applied by passive auras (already included in attack / maxHp). */
  auraAtk?: number;
  auraHp?: number;
  /** Types granted by passive effects. */
  auraTypes?: string[];
  /** Keywords granted by passive effects. */
  auraKw?: Keywords;
  /** True while an enemy "silence" passive is on the board: no effects, no keywords (recomputed by refreshAuras). */
  silenced?: boolean;
  /** Passive effects let the player order this card like a Strategist. */
  auraOrders?: boolean;
  /** Passive effects make this card finish off any reachable card it can kill (see "grantFinisher"). */
  auraFinisher?: boolean;
  /** Poison currently on the unit (see Keywords.poison). */
  poisoned?: { dmg: number; turns: number };
  /** The next blow aimed at it is cancelled. */
  evade?: boolean;
  /** Equipment spells resolved on this card. */
  equipped?: number;
  /** Strategist only: the target the player picked; kept until the target is gone or a new order is given. */
  order?: Order;
  /** Own turns spent on the board. */
  age?: number;
  /** Summon alternation counter. */
  cycle?: number;
  /** Revivals left. */
  revives?: number;
  /** Summoned by an effect (a token): it goes to the graveyard marked as a token and cannot be raised from it. */
  summoned?: boolean;
  /** Has Lifesteal during this state.turn (see "grantLifestealTurn"). */
  lifestealTurn?: number;
  fired?: Record<number, number>;
  /** uids of the cards that damaged this one (-1 = something else), for Bushido. */
  touchedBy?: number[];
}

export interface PlayerState {
  kingHp: number;
  deck: CardDef[];
  /** The cards the deck started with (for effects that work "from the deck"). */
  decklist: CardDef[];
  /** Free placements granted this turn (see the freePlay action); they expire at the end of the turn. */
  freePlays: CardFilter[];
  /** Enchantments played by this player: their effects stay active until the end of the duel. */
  enchantments: CardDef[];
  hand: CardDef[];
  /** Dead and sacrificed cards. */
  graveyard: CardDef[];
  /** True if the last draw failed (empty deck: -10 king HP). */
  fatigued: boolean;
  board: (Unit | null)[];
  /** One building per slot at most; it does not block a card from standing on the same slot. */
  buildings: (Building | null)[];
  maxEnergy: number;
  energy: number;
  turnsPlayed: number;
  offered: boolean;
  /** Cards sacrificed (offered) by this player so far in the duel. */
  sacrifices: number;
  /** `state.turn` during which this side's cards and king cannot die (see the preventDeaths action). */
  deathWardTurn?: number;
}

/** One attack, recorded so a UI can replay it. */
export interface AttackEvent {
  side: 0 | 1;
  from: number;
  to: number | "king";
  damage: number;
  killed: boolean;
}

/** Things that happen in a duel; effects trigger on them (see core/events.ts). */
export type GameEvent =
  | { type: "turnStart"; side: 0 | 1 }
  | { type: "turnEnd"; side: 0 | 1 }
  | { type: "draw"; side: 0 | 1; failed: boolean }
  | { type: "played"; side: 0 | 1; slot: number; uid: number }
  | { type: "sacrificed"; side: 0 | 1; card: CardDef }
  | { type: "spell"; side: 0 | 1; card: CardDef }
  | { type: "buildingPlaced"; side: 0 | 1; slot: number; uid: number }
  | { type: "buildingDestroyed"; side: 0 | 1; slot: number; uid: number; card: CardDef; building: Building }
  /** `side` attacks; `target` is a slot on the other side or the king. */
  | { type: "attack"; side: 0 | 1; slot: number; uid: number; target: number | "king"; building?: boolean }
  /** A card of `side` took damage. */
  | { type: "damaged"; side: 0 | 1; slot: number; uid: number; amount: number; sourceUid: number | null }
  | { type: "died"; side: 0 | 1; slot: number; uid: number; card: CardDef; unit: Unit; killerUid?: number | null }
  /** A card of `side` recovered HP. */
  | { type: "healed"; side: 0 | 1; slot: number; uid: number; amount: number }
  /** The king of `side` took damage. */
  | { type: "kingHit"; side: 0 | 1; amount: number }
  /** `side` discarded `card` from the hand. */
  | { type: "discarded"; side: 0 | 1; card: CardDef }
  /**
   * Visual only: an effect (not combat) sends something from a card, a building or the king (`fromSlot`) to its target.
   * Recorded in the trace right before the damage or healing; nothing reacts to it. `burst`: one of several at once.
   */
  | { type: "projectile"; side: 0 | 1; fromSlot: number | "king"; toSide: 0 | 1; toSlot: number | "king"; kind: "damage" | "heal"; burst?: boolean };

export interface GameState {
  players: [PlayerState, PlayerState];
  /** King HP at the start of the duel (for "% of HP" conditions). */
  startKingHp: number;
  current: 0 | 1;
  /** Number of player-turns already finished. */
  turn: number;
  rngState: number;
  nextUid: number;
  winner: 0 | 1 | "draw" | null;
  stats: { attacks: number };
  /** Attacks of the last action phase (reset at the start of each one), for UI replay. */
  events: AttackEvent[];
  /** Everything that happened since the start of the current turn (reset by beginTurn). */
  trace: GameEvent[];
}

export type Target =
  | { kind: "king" }
  | { kind: "unit"; slot: number; unit: Unit }
  | { kind: "building"; slot: number; building: Building };

export interface Config {
  kingHp: number;
  deckSize: number;
  handSize: number;
  /** Max rounds (one round = one turn each) before a draw. */
  maxRounds: number;
}
