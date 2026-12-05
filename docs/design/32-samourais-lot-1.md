# Samouraïs : lot 1, 9 cartes de tier C non gradées

> 🟡 Proposition de Claude (2026-12-05), à valider ou corriger par Romain. Objectif : combler les 9 C non gradés manquants ([31](31-sets-et-objectifs-de-cartes.md)).
> Principe : des cartes qui renforcent les decks existants avec ce qui leur manque, des personnalités variées, quelques sorts et un bâtiment. Doublons supprimés (Ashigaru 20/20 et Samouraï errant 22/18, cartes de test).

| # | Carte | Coût | ATQ/PV | Pts/éner. | Personnalité | Effet | Deck qui en profite |
|---|---|---|---|---|---|---|---|
| 1 | **Lancier ashigaru** | 2 | 25/22 | 23,5 | Assassin | Perforant | Lyn, Tomoe |
| 2 | **Messager du clan** | 1 | 10/10 | 20 | Passif | À la pose : pioche 1 | Hippo, Confu, Tomoe |
| 3 | **Gardienne du sanctuaire** | 3 | 24/46 | 23,3 | Défensif | Fin de tour : soigne l'allié le plus blessé de 8 | Lyn, Tomoe |
| 4 | **Archer à cheval** | 3 | 36/34 | 23,3 | Lâche | Célérité | Lyn, Olga |
| 5 | **Samouraï enragé** | 2 | 30/20 | 25 | Berserk | Quand il est touché : +5 ATQ | Lyn, Tomoe |
| 6 | **Forgeron de sabres** | 3 | 25/35 | 20 | Fidèle | **Chaque tour** : un allié au hasard gagne +10 ATQ et +5 PV | Confu, Hippo |
| 7 | **Entraînement matinal** (sort) | 1 | - | - | - | Un allié : +12 ATQ, +10 PV | Tomoe, Lyn |
| 8 | **Leçon du sensei** (sort) | 3 | - | - | - | Un ennemi : 28 dégâts, soigne ton roi de 12 | Confu, Hippo |
| 9 | **Tour de guet** (bâtiment) | 2 | 0/25 | - | - | Quand l'emplacement est attaqué : 10 dégâts à l'attaquant | Hippo, Confu |

✅ Validé et implémenté le 2026-12-05 (`src/data/samurai.ts`), tier C. Corrections de Romain : Messager 10/10, Forgeron 25/35 avec effet à chaque tour. Les cartes sont dans la collection, pas encore dans les decks de champions (leur équilibrage reste à l'identique).
Zones de tier : D 15 à 20, C 20 à 25 (ou 20 + passif), B 25 à 30, A ~30, S 35+.
