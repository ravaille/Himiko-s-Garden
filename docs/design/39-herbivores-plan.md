# Herbivores : plan et cartes

Troisième petit archétype des Bêtes (voir `37-betes-plan.md`). Cible : 50 à 60 cartes. Code : `src/data/herbivores.ts`, tests : `src/core/herbivores.test.ts`.

## 1. Identité
- **Troupeau** : bonus qui grandissent avec le nombre d'herbivores en jeu (Cerf alpha, Bouc émissaire).
- **Pâture** : bâtiments qui soignent et font grossir les herbivores (Prairie).
- **Ferme** : pioche et lait (Biche, Chameau, Vache laitière).
- **Mastodontes** : gagnent des PV max chaque tour et frappent une fois de plus par **petite carte alliée**.
- **Petite carte** : carte alliée de **coût 2 ou moins**, tous types confondus, jetons compris (décision de Romain, 2026-12-12).
- Perk unique prévu en rang B ou A : une carte de coût 0 qui agit comme si elle coûtait 1.

## 2. Lot D (13 cartes) et lot C (11 cartes), validés
| Carte | Type | Grade | Coût | ATQ/PV | Effet |
|---|---|---|---|---|---|
| Agneau, Faon | créature | - | 0 | 4/6, 5/5 | aucun |
| Mouton, Marmotte, Chevreau têtu | créature | - | 1 | 7/13, 4/15, 12/8 | aucun |
| Cochon d'Inde | créature | - | 1 | 6/6 | pose : un Cochonnet (3/3) |
| Koala | créature | - | 1 | 5/12 | régénère 10 PV par tour |
| Biche | créature | - | 2 | 13/19 | pose : pioche 1 |
| Zèbre, Antilope, Chèvre des montagnes | créature | - | 2 | 16/20, 25/11 (célérité), 20/18 | aucun |
| Lama | créature | - | 2 | 14/18 | pose : 10 dégâts à la carte en face |
| Bison | créature | - | 3 | 30/28 | aucun |
| Migration du troupeau | sort | - | 3 | - | invoque 3 Gnous (6/6) |
| Prairie | bâtiment | - | 2 | 0/30 | début de tour : soigne les herbivores de 10 et +5 PV max |
| Vache laitière | créature | - | 2 | 14/24 | début de tour : une carte Lait en main (sort 0 PA, soigne 10) |
| Chameau | créature | - | 3 | 18/36 | pioche 1 à chaque début de tour |
| Bouc émissaire | créature | - | 1 | 6/16 | mort : les herbivores gagnent +5 ATQ |
| Rhinocéros | créature | - | 3 | 38/32 | perforant |
| Girafe | créature | - | 3 | 20/40 | les herbivores peuvent recevoir des ordres d'attaque |
| Hippopotame | créature | - | 3 | 24/48 | attaqué : 12 dégâts à l'attaquant |
| Éléphanteau | créature | Lieutenant | 3 | 9/40 | +8 PV max par tour ; multihit +1 par petite carte |
| Mastodonte laineux | créature | Colonel | 4 | 12/60 | +10 PV max par tour ; multihit +1 par petite carte ; aura herbivores +10 PV |
| Cerf alpha | créature | Colonel | 4 | 34/62 | aura : autres herbivores +3 ATQ par autre herbivore en jeu |

Points (multihit compté coup par coup) : Éléphanteau 22 à 3 coups, Mastodonte 24 à 3 coups (18 sans petite carte), Cerf alpha 24 plus l'aura. Chameau 18 et Biche 16 : sous la fourchette parce qu'elles piochent.

## 3. Moteur
`heal` accepte désormais un filtre `where` (la Prairie ne soigne que les herbivores). Le multihit variable utilise `grantMultihit` avec un compteur.
