# Herbivores : plan et cartes

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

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

## 3. Lot B (11 cartes), validé
| Carte | Type | Grade | Coût | ATQ/PV | Perso | Effet |
|---|---|---|---|---|---|---|
| **Faon blanc** (tier A) | créature | - | 0 (compte comme 1) | 12/16 | brave | Pour tous les effets et filtres de coût, vaut 1. Pose : soigne les herbivores de 10. |
| Gnou meneur | créature | - | 2 | 22/32 | brave | Pose : invoque **2** Gnous. |
| Kangourou | créature | - | 3 | 32/48 | brave | Pose : invoque un Petit kangourou (0 PA, 12/12). |
| Yack | créature | - | 3 | 16/60 | défensive | Aura : autres herbivores +8 PV. |
| Taureau furieux | créature | - | 3 | 40/42 | **berserk** | Célérité. Attaqué : +10 ATQ. |
| Éléphant | créature | - | 4 | 12/72 | brave | +10 PV max par tour ; multihit +1 par petite carte. |
| Gorille | créature | - | 4 | 38/72 | **berserk** | Un herbivore allié meurt : +10 ATQ. |
| Oasis | bâtiment | - | 3 | 0/60 | - | Soigne les herbivores de 12 ; pioche 1 avec 4 herbivores ou plus. |
| **Transhumance** | sort | - | 4 | - | - | Pioche 6 cartes, puis pose gratuitement les créatures de coût 2 ou moins de la main. |
| Bœuf musqué | créature | Colonel | 4 | 32/70 | brave | Attaqué : herbivores adjacents +8 PV. |
| La Matriarche | créature | Général | 5 | 40/100 | brave | Pose : Prairie en main. Début de tour : un Veau (10/10) et +2 PV max aux herbivores, **aussi depuis le deck** pour les PV max. |

Transhumance remplace la Ruée du troupeau (Romain voulait plus de pioche dans l'archétype).

## 4. Lot A (6 cartes) + Pâturage éternel (S) + Alpaga (C), validés
| Carte | Type | Grade | Tier | Coût | ATQ/PV | Perso | Effet |
|---|---|---|---|---|---|---|---|
| Le Roi des savanes | créature | Général | A | 6 | 50/130 | brave | Chaque herbivore posé : pioche 1 (sans limite). Pas d'aura d'ATQ (retirée par Romain). |
| Mammouth des steppes | créature | - | A | 5 | 16/100 | brave | +15 PV max par tour ; multihit +1 par petite carte. |
| Éléphant de guerre | créature | Lieutenant | A | 5 | 20/100 | brave | Comme le Mammouth (+15 PV max par tour, sans condition), et chaque kill redonne +15 PV max une fois. Un gradé est plus fort qu'un non gradé. |
| Buffle du Cap | créature | - | A | 4 | 56/66 | berserk | Perforant ; attaqué : +8 ATQ. |
| Vache sacrée | créature | Colonel | A | 3 | 34/66 | défensive | Un herbivore allié meurt : pioche 1 (une fois par tour). |
| Baobab | bâtiment | - | A | 4 | 0/100 | - | Aura : herbivores +10 PV ; début de tour : un Gnou. |
| Pâturage éternel | sort | - | **S** | **2** | - | - | Herbivores : +10 PV max, soin complet ; pioche 2. |
| Alpaga | créature | - | C | 2 | 15/26 | aucune | Pose : soigne un allié de 10. |

Romain a arrêté les D et C ici : « on a déjà beaucoup de cartes, on va certainement en supprimer à un moment ».

## 5. Lot S (2 cartes validées, 1 en attente)
| Carte | Type | Grade | Coût | ATQ/PV | Perso | Effet |
|---|---|---|---|---|---|---|
| Le Cerf blanc | créature | Général | 7 | 60/200 | brave | Début de tour : pose gratuitement un herbivore de coût 3 ou moins tiré du deck. |
| Mastodonte primordial | créature | - | 7 | 24/190 | brave | +25 PV max par tour ; multihit +1 par petite carte. |
| Rituel de la Tortue | sort (enchantement) | - | 4 | - | - | Reste actif jusqu'à la fin du duel : chaque début de tour, si 3 de tes cartes ont le même coût, l'une évolue en une carte de coût +1 et même tier (passif de la Sage Tortue). |

Le lot S remplace la Grande transhumance proposée au départ par ce Rituel (Romain, 2026-12-12).

## 6. Moteur
**Enchantement** (`CardDef.enchantment`) : un sort qui, une fois joué, reste actif jusqu'à la fin du duel (liste `enchantments` du joueur). Il ne prend aucune case et ne peut pas être ciblé. `CardDef.costAs` : coût compté pour les effets et filtres (Faon blanc : 0 PA, compte comme 1 : petite carte, évolution, proies). `placeFromHand {maxCost}` : pose gratuitement les créatures de la main. 
Aussi : `heal` accepte désormais un filtre `where` (la Prairie ne soigne que les herbivores). Le multihit variable utilise `grantMultihit` avec un compteur.
