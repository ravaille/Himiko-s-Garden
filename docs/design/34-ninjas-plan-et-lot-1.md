# Ninjas : plan de complétion et lot 1 (D et C)

> Même méthode que [32](32-samourais-lot-1.md) et [33](33-ronins-plan-et-lot-1.md). Objectif Ninjas (archétype mineur, [31](31-sets-et-objectifs-de-cartes.md)) : environ 60 cartes, avec D ~20, C ~15, B 10 à 12, A 5 à 8, S 2 à 3. Les cartes de personnalité Assassin des Samouraïs et des Ronins comptent aussi comme Ninjas.

## État de départ (2026-12-06)
24 cartes (assassins des autres archétypes compris) : D/C/B/A/S = 14/6/3/1/0 ; non gradés 14/1/0/0/0 ; gradés 0/5/3/1/0.

## Plan
| Lot | Contenu | Cartes |
|---|---|---|
| 1 | 6 D et 9 C (7 C non gradés, 2 C gradés) | 15 |
| 2 | B (7 à 9) avec un Général pensé pour rendre les assassins moins faibles | ~8 |
| 3 | A (4 à 7) et S (2 à 3), idem | ~8 |

Thèmes demandés par Romain : gain de sorts peu chers (shuriken, kunai), bonus quand on lance un sort, assassins, un peu de pioche, des bâtiments (logistique, pièges).

## Lot 1 (✅ validé et implémenté le 2026-12-06 : `src/data/ninjas.ts`, tests `src/core/ninja-batch.test.ts`)

### 6 cartes D (communes)
| # | Carte | Coût | ATQ/PV | Pts | Personnalité | Effet |
|---|---|---|---|---|---|---|
| 1 | **Kunoichi de ruelle** | 2 | 20/16 | 18 | Assassin | - |
| 2 | **Guetteur des toits** | 2 | 10/24 | 17 | Passif | - |
| 3 | **Ninja fou** | 2 | 24/14 | 19 | Berserk | - |
| 4 | **Archer de l'ombre** | 3 | 32/24 | 18,7 | Lâche | - |
| 5 | **Protecteur du village** | 3 | 16/40 | 18,7 | Gardien | - |
| 6 | **Poudre aveuglante** (sort) | 1 | - | - | - | Une carte ennemie perd 10 ATQ pour de bon |

### 9 cartes C (peu communes)
| # | Carte | Grade | Coût | ATQ/PV | Pts | Personnalité | Effet |
|---|---|---|---|---|---|---|---|
| 7 | **Message codé** (sort) | - | 1 | - | - | - | Pioche 1 et crée un Shuriken en main |
| 8 | **Nuage de fumée** (sort) | - | 2 | - | - | - | Toutes les cartes ennemies perdent 30 % de leur attaque |
| 9 | **Dépôt de shurikens** (bâtiment) | - | 2 | 0/15 | - | - | Début de tour : crée un Shuriken en main |
| 10 | **Fosse aux pieux** (bâtiment) | - | 2 | 0/10 | - | - | Quand l'emplacement est attaqué : 20 dégâts à l'attaquant |
| 11 | **Élève du lancer** | - | 2 | 20/20 | 20 | Fidèle | Chaque fois que tu lances un sort : +4 ATQ pour de bon |
| 12 | **Maître des ricochets** | - | 3 | 30/34 | 21,3 | Brave | Chaque fois que tu lances un sort : 5 dégâts à une carte ou au roi ennemi au hasard |
| 13 | **Espionne du palais** | - | 3 | 34/28 | 20,7 | Assassin | Quand elle attaque : pioche 1 |
| 14 | **Fūma Kotarō, le seigneur des ombres** | Lieutenant | 3 | 28/32 | 20 | Stratège | Le premier sort que tu lances chaque tour : crée un Shuriken en main |
| 15 | **Mochizuki Chiyome, la maîtresse des kunoichi** | Colonel | 4 | 32/48 | 20 | Défensif | Chaque fois que tu lances un sort : pioche 1 (changé par Romain : « pioche 2 à la pose » ne collait pas à un colonel) |

Les noms ont été vérifiés contre [LISTE-DES-CARTES.md](../LISTE-DES-CARTES.md).

Les cartes sont dans la collection mais dans aucun deck de champion pour l'instant (leur équilibrage reste inchangé).
