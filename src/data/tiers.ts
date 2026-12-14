import type { Tier } from "../core/types";

/**
 * Tiers of the cards that are not common (docs/design/economie/15-tiers-sets-acquisition.md; the tier belongs to the card).
 * A card absent from this table has the lowest tier its rank allows: common for ordinary cards, uncommon for colonels
 * and lieutenants, rare for Generals (the five starter Generals are rare).
 * Romain's rule: every starter-deck card is common, so none of them is listed here.
 * 🟡 Proposals by Claude from the design docs, to be corrected by Romain card by card.
 */
export const TIER_OVERRIDES: Record<string, Tier> = {
  // Predators, lot C.
  "pr-hungry-wolf": "C", "pr-fox": "C", "pr-vulture": "C", "pr-lynx": "C", "pr-wolf-trap": "C", "pr-feast": "C",
  // Predators, lot B.
  "pr-goat": "B", "pr-carcass": "B", "pr-piranhas": "B", "pr-lion": "B", "pr-orca": "B", "pr-food-chain": "B", "pr-crocodile": "B", "pr-eagle": "B", "pr-chameleon": "A", "pr-mamba": "B",
  // Predators, lot A.
  "pr-sabertooth": "A", "pr-great-white": "A", "gen-fenrir": "A", "pr-anaconda": "A", "pr-waterhole": "A", "pr-hunt": "A",
  // Small animals: tier C cards (the rest of the D cards and the officers use their default tier) and the General.
  "sm-apple-tree": "C", "sm-thorn-bush": "C", "sm-caterpillar": "C", "sm-vole-triplets": "C", "sm-panda": "C", "sm-mantis": "C", "sm-chef-rat": "C", "sm-squirrel": "C", "sm-hedgehog": "C",
  "gen-sage-tortoise": "A",
  // Small animals, lot A (+ the S spell).
  "gen-mother-ant": "A", "sm-giant-web": "A", "sm-weaver": "A", "sm-crane-master": "A", "sm-chosen-panda": "A", "sm-hummingbird": "A", "sm-migration": "S", "gen-pied-piper": "S", "sm-sand-worm": "S", "sm-world-tree": "S",
  // Small animals, lot B (generals, lieutenants and colonels of B need an override: their default is C).
  "sm-hollow-oak": "B", "sm-termite-mound": "B", "sm-opossum": "B", "sm-oxpecker": "B", "sm-rescuers": "B", "sm-earthworm": "B", "sm-master-panda": "B", "sm-rat-king": "B", "sm-hive-call": "B", "gen-grove-keeper": "B",
  // Herbivores, lot C (lieutenant and colonels need an override: their default is C, so only the ones above C are listed here).
  "he-herd": "C", "he-pasture": "C", "he-cow": "C", "he-camel": "C", "he-scapegoat": "C", "he-rhino": "C", "he-giraffe": "C", "he-hippo": "C", "he-baby-elephant": "C", "he-mammoth": "C", "he-alpha-stag": "C",
  // Herbivores, lot B (the white fawn is A; the general and the colonel need an override).
  "he-white-fawn": "A", "he-gnu-leader": "B", "he-kangaroo": "B", "he-yak": "B", "he-bull": "B", "he-elephant": "B", "he-gorilla": "B", "he-oasis": "B", "he-transhumance": "B", "he-musk-ox": "B", "gen-matriarch": "B",
  // Herbivores, lot A (+ the S spell, + the Alpaca).
  "he-alpaca": "C", "gen-savanna-king": "A", "he-steppe-mammoth": "A", "he-war-elephant": "A", "he-cape-buffalo": "A", "he-sacred-cow": "A", "he-baobab": "A", "he-eternal-pasture": "S",
  // Herbivores, lot S.
  "gen-white-stag": "S", "he-tortoise-rite": "S", "he-primordial-mastodon": "S",
  // Predators, lot S.
  "gen-lion-king": "S", "pr-leviathan": "S", "pr-hunger": "S", "pr-winter-bear": "S",
  // Skeletons: cards kept out of the starter deck (a common, weaker version stands in the deck).
  "sk-bolt": "B",
  "sk-ritual": "C",
  "sk-reap": "B",
  "sk-shroud": "B",
  // Demons
  "dm-offering": "C",
  "dm-devourer": "B",
  "dm-collector": "B",
  "dm-furnace": "B",
  "dm-resonance": "B",
  "dm-market": "B",
  "dm-apocalypse": "A",
  "gen-lucifer": "S",
  "gen-satan": "S",
  "gen-belzebuth": "S",
  "gen-kikth": "S",
  "gen-mammon": "A",
  "gen-leviathan": "A",
  "gen-belial": "A",
  "dm-pickpocket": "A",
  "dm-sylfur-ascendant": "A",
  "dm-oblivion-altar": "A",
  "dm-empty-hand": "B",
  "dm-pyre": "B",
  "dm-blood-ritual": "A",
  "dm-echo-damned": "B",
  "dm-ash-lord": "B",
  "dm-marbas": "B",
  "dm-ronove": "B",
  "dm-zepar": "B",
  "dm-moloch": "A",
  "dm-dantalion": "A",
  "dm-sabbat": "A",
  "dm-hellgate": "S",
  "dm-bankruptcy": "S",
  "dm-hourglass": "C",
  "dm-forgetting-merchant": "C",
  "dm-bell-regret": "C",
  "dm-nightmare-merchant": "B",
  "dm-mephisto": "S",
  "dm-behemoth": "S",
  "dm-prince-pact": "S",
  "dm-dream-thief": "C",
  "dm-cerberus": "C",
  "dm-nightmare": "C",
  "dm-possessed": "C",
  "dm-gargoyle": "C",
  "dm-ash-pact": "C",
  "dm-brazier": "C",
  "dm-soul-merchant": "C",
  "dm-hellhound": "C",
  "dm-hunger": "C",
  // Samurai (Olga's cards and the ones outside the starter deck)
  "gen-nobunaga": "A",
  "sa-ronin": "C",
  "sa-banner": "B",
  "sa-castle": "B",
  "sa-arrows": "B",
  "sa-shogun-guard": "A",
  "sa-sekigahara": "A",
  "sa-hachiman": "S",
  "sa-shogun-ashigaru": "B",
  "sa-shogun-errant": "B",
  "sa-cuirassier": "B",
  "sa-shogun-rider": "B",
  "sa-shogun-master": "B",
  // Starter-deck cards a little above 20 points per energy: peu commune (at most two per starter deck, Romain 2026-12-04).
  "sa-master": "C", // Maître d'armes, 21.5
  "sa-arquebus": "C", // Arquebusier, 22.3
  // League champions (docs/design/28): the tier follows the stat points per energy (docs/design/15), the stats stay as tuned.
  "sa-novice": "B", // 28 pts/energy
  "sa-herbalist": "B", // 28
  "sa-old-master": "C", // 25
  "sa-field-nurse": "C", // 21.3
  "ro-xianthon": "B", // colonel, 25.5 and a strong passive
  "ro-sophist": "C", // 20.7
  "ro-questioner": "C", // 24
  "gen-gronus": "A", // 32.8 pts/energy: the chart says A (to be validated by Romain)
  "be-wolf-shadow": "C", // 24 pts/energy
  // Samurai batch 1 (docs/design/32)
  "sa-spearman": "C",
  "sa-messenger": "C",
  "sa-sanctuary": "C",
  "sa-horse-archer": "C",
  "sa-frenzied": "C",
  "sa-swordsmith": "C",
  "sa-drill": "C",
  "sa-lesson": "C",
  "sa-watchtower": "C",
  // Samurai batch 2: tier B officers
  "sa-saito": "B",
  "sa-hijikata": "B",
  "sa-honda": "B",
  "sa-sanada": "B",
  "sa-yoshitsune": "B",
  // Samurai batch 3: tiers A and S
  "sa-herald": "A",
  "sa-jubei": "A",
  "sa-oishi": "A",
  "sa-saigo": "A",
  "gen-yoritomo": "A",
  "sa-great-tea": "A",
  "sa-kawanakajima": "A",
  "sa-veteran": "S",
  "sa-tokimune": "S",
  "gen-kiyomori": "S",
  "sa-divine-slaughter": "S",
  // Ronin batch 1 (docs/design/33): tier C
  "ro-pilgrim": "C",
  "ro-bounty": "C",
  "ro-lone-archer": "C",
  "ro-bridge-guard": "C",
  "ro-blind": "C",
  "ro-scarred": "C",
  "ro-wrist": "C",
  "ro-inn": "C",
  "ro-ryoma": "C",
  "ro-okada": "C",
  // Ronin batch 2 (docs/design/33): B and A; Musashi and Kojiro, the two great names, move up to A (Romain)
  "gen-musashi": "S", // 20/100, Romain 2026-12-06: the two great ronin names are mythic
  "gen-kojiro": "S", // 40/90
  "ro-masterless-apprentice": "A",
  "ro-seppuku": "A",
  "ro-last-battle": "A",
  // Ronin batch 3
  "gen-kiyokawa": "A",
  "ro-diogenes": "A",
  "ro-hanpeita": "A",
  "ro-inshun": "A",
  "ro-kyoto-ghost": "A",
  "ro-twins": "A",
  // Ninja batch 1 (docs/design/34): the D cards are default, these nine are C
  "ni-coded-message": "C",
  "ni-smoke-cloud": "C",
  "ni-depot": "C",
  "ni-pit": "C",
  "ni-pupil": "C",
  "ni-ricochet": "C",
  "ni-palace-spy": "C",
  "ni-fuma": "C",
  "ni-chiyome": "C",
  // Ninja batch 2: B, and the garrote in A
  "ni-dawn-blade": "B",
  "ni-secret-stock": "B",
  "ni-dancer": "B",
  "ni-trapper": "B",
  "ni-armory": "B",
  "ni-grapple": "B",
  "ni-goemon": "B",
  "ni-sandayu": "B",
  "gen-hanzo": "B",
  "ni-garrote": "A",
  // skeletons (docs/design/35): non-ranked C, and Ulm Kar in B
  "sk-acolyte": "C",
  "sk-battle-mage": "C",
  "sk-tenacious": "C",
  "sk-charnel-guard": "C",
  "sk-martyr": "C",
  "sk-bone-call": "C",
  "sk-bone-pact": "C",
  "sk-bone-storm": "C",
  "sk-ossuary": "C",
  "sk-mage-chapel": "C",
  "sk-ulm-kar": "B",
  "sk-recall": "B",
  "sk-banquet": "B",
  "sk-whirlwind": "B",
  "sk-altar": "B",
  "sk-bone-knight": "B",
  "sk-grave-rider": "B",
  "sk-novice-necromancer": "B",
  "gen-rok-zul": "B",
  "sk-sil-nor": "B",
  "sk-mor-kai": "B",
  "sk-hek-dor": "B",
  "sk-ixa-mor": "B",
  "sk-dak-mol": "B",
  "sk-vel-tur": "B",
  "sk-grimoire": "A",
  "sk-tide": "A",
  "sk-mass-necromancy": "A",
  "sk-gashadokuro": "A",
  "sk-copyist": "A",
  "gen-izanami": "A",
  "sk-ono-kur": "A",
  "gen-zhen-kor": "A",
  "sk-mara-ul": "S",
  "gen-enma": "S",
  "sk-enma-call": "S",
  "sk-restless": "S",
  "sk-cathedral": "S",
  "sk-gui-rok": "A",
  "sk-hol-zan": "A",
  "gen-jiraiya": "S", // toad sage: gadgets every turn, a toad per Shuriken, a big toad per Kunai
  "ni-sasuke": "S", // 35/30 at 2 energy with haste and a dodge
  "ni-black-widow": "A",
  "ni-alchemist": "A",
  "ni-shuriken-storm": "A",
  "gen-kagemaru": "S",
  "ni-yoru": "S",
  "ni-long-knives": "S",
  "ro-nameless": "S",
  "ro-only-one": "S",
  "ro-yamada": "S", // destroys the card in front (and its building) for 3 energy
  "ro-storyteller": "B",
  "ro-two-blades": "B",
  "ro-honor-duel": "B",
  "ro-flash-blade": "B",
  "ro-dusk": "B",
  "ro-takasugi": "B",
  "ro-hermit": "B",
  "ro-executioner": "B",
  "ro-chiba": "B",
  "ro-katsu": "B",
  "ro-tesshu": "C",
  "ro-gensai": "C",
  "ro-nakaoka": "C",
};
