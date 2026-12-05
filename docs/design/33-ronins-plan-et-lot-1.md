# Ronins : plan de complétion et lot 1 (tier C)

> Méthode identique aux Samouraïs ([32](32-samourais-lot-1.md)) : un lot par tier, Claude propose, Romain ajuste, puis implémentation et tests. Objectifs : [31](31-sets-et-objectifs-de-cartes.md). Identité de l'archétype : [19](19-archetype-ronins.md) (isolés, duels, érosion de l'ennemi chez Full Crate).

## État de départ (2026-12-06)
Ronins = 38 cartes, D/C/B/A/S = 25/7/6/0/0 ; non gradés 25/2/0/0/0 ; gradés 0/5/6/0/0.

## Plan (calqué sur les Samouraïs)
| Lot | Contenu | Cartes |
|---|---|---|
| 1 | C : 8 non gradés + 5 gradés (pour atteindre 10 C non gradés et 10 C gradés) | 13 |
| 2 | B : 6 non gradés (pour atteindre 6 non gradés et 6 gradés) | 6 |
| 3 | A (5 gradés, 5 non gradés dont 1 à 2 sorts) et S (2 à 3 gradés, 2 à 3 non gradés dont 1 sort) | 15 |
Total visé : 72 cartes. À valider : l'objectif A/S est-il le même que les Samouraïs (10 A et 5 S) ?

## Lot 1 : 13 cartes C (✅ validées et implémentées le 2026-12-06)

| # | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| 1 | **Pèlerin du Tōkaidō** | - | 1 | 12/12 | Passif | Isolé : +10 ATQ |
| 2 | **Chasseur de primes** | - | 2 | 24/22 | Finisseur | Quand il tue une carte : pioche 1 |
| 3 | **Archer solitaire** | - | 2 | 28/20 | Lâche | Isolé : +12 ATQ |
| 4 | **Garde du pont** | - | 3 | 24/46 | Gardien | Quand il est attaqué : **10** dégâts à l'attaquant |
| 5 | **Épéiste aveugle** | - | 3 | 28/26 | **Berserk** | Multihit 2. Isolé : +10 ATQ |
| 6 | **Ronin aux mille cicatrices** | - | 4 | 30/60 | Défensif | Régénère **10** PV par tour. Isolé : +12 ATQ |
| 7 | **Coup au poignet** (sort) | - | 1 | - | - | Un ennemi perd 15 ATQ pour de bon |
| 8 | **Auberge du bord de route** (bâtiment) | - | 2 | 0/15 | - | Début de tour : soigne ton roi de **10** |
| 9 | **Sakamoto Ryōma, le ronin du Tosa** | Lieutenant | **1** | **10/20** | Fidèle | À la pose : pioche 1 (écart de stats voulu à cause du Fidèle) |
| 10 | **Okada Izō, le tueur** | Lieutenant | 3 | 36/26 | Assassin | Quand il attaque : 20 dégâts à la carte en face ; **s'il n'y en a pas, pioche 1** (choix de Romain : B puis C, un assassin vise toujours le roi) |
| 11 | **Yamaoka Tesshū, le maître sans épée** | Lieutenant | 3 | 24/**48** | Fidèle | Début de tour : +4 ATQ pour de bon |
| 12 | **Kawakami Gensai, le tueur sans pitié** | Colonel | 4 | 30/46 | Assassin | **Début de tour** : les autres ronins alliés gagnent +5 ATQ pour de bon |
| 13 | **Nakaoka Shintarō, l'organisateur** | Colonel | 5 | 36/60 | Stratège | Quand un ronin allié tue une carte : pioche 1 |

Tier C pour toutes. Code : `src/data/ronins.ts`, tests : `src/core/ronin-batch.test.ts`.
