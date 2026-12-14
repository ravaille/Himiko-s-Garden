# Ninjas : plan de complétion et lot 1 (D et C)

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Même méthode que [32](32-samourais-lot-1.md) et [33](33-ronins-plan-et-lot-1.md). Objectif Ninjas (archétype mineur, [31](../economie/31-sets-et-objectifs-de-cartes.md)) : environ 60 cartes, avec D ~20, C ~15, B 10 à 12, A 5 à 8, S 2 à 3. Les cartes de personnalité Assassin des Samouraïs et des Ronins comptent aussi comme Ninjas.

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

Les noms ont été vérifiés contre [LISTE-DES-CARTES.md](../../generated/LISTE-DES-CARTES.md).

Les cartes sont dans la collection mais dans aucun deck de champion pour l'instant (leur équilibrage reste inchangé).

## Lot 2 : 9 cartes B + le Garrot en A (✅ validé et implémenté le 2026-12-06)

Corrections de Romain : Garrot passe en **A** (3 énergie, détruit une carte) ; le Yamabushi (célérité seule) est remplacé par le **Poseur de pièges** ; Goemon reçoit Célérité et « à chaque coup : crée un Kunai » ; Hanzō lance un shuriken de 12 dégâts au hasard après l'attaque de chaque assassin. Le Grappin d'assaut complète les 6 B non gradés. Thème : les ninjas jouent autour des gadgets (sorts).

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| B | **Lame de l'aube** | - | 1 | 18/12 | Assassin | Célérité |
| B | **Réserve secrète** (sort) | - | 1 | - | - | Crée 2 Kunai en main |
| B | **Lanceuse en danse** | - | 2 | 22/22 | Assassin | Quand elle attaque : crée un Shuriken en main |
| B | **Grappin d'assaut** (sort) | - | 2 | - | - | Un ninja gagne +10 ATQ et attaque tout de suite |
| B | **Poseur de pièges** | - | 3 | 26/32 | Défensif | Tous les 2 tours : crée une Fosse aux pieux en main |
| B | **Armurerie secrète** (bâtiment) | - | 3 | 0/25 | - | Début de tour : crée un Kunai en main |
| B | **Ishikawa Goemon, le voleur légendaire** | Lieutenant | 2 | 24/26 | Brave | Célérité. À chaque coup porté : crée un Kunai en main |
| B | **Momochi Sandayū, le double visage** | Colonel | 4 | 30/50 | Stratège | Chaque fois que tu lances un sort : les autres ninjas alliés gagnent +3 ATQ pour de bon |
| B | **Hattori Hanzō, l'ombre du shogun** | Général | 5 | 30/80 | Aucune | Depuis le deck : chaque assassin allié lance après son attaque un shuriken de 12 dégâts à une carte ennemie au hasard |
| A | **Garrot** (sort) | - | 3 | - | - | Détruit une carte ennemie |

Moteur : filtre `personality` dans `CardFilter` (viser les assassins). Hanzō touche aussi les assassins des Samouraïs et des Ronins.

## Lot 3 : 3 cartes A et 2 cartes S (✅ validé et implémenté le 2026-12-06)

Corrections de Romain : Jiraiya passe en **S** (« l'ermite aux crapauds » : un Shuriken lancé invoque un crapaud, un Kunai un gros crapaud) ; Sasuke passe en **S** avec 35 ATQ / 30 PV (célérité trop forte pour un A) ; l'Alchimiste devient **lieutenant** (12 dégâts au hasard) pour remplacer Sasuke ; le sort devient « Tempête de shuriken ».

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| S | **Jiraiya, l'ermite aux crapauds** | Général | 5 | 36/90 | Aucune | Début de tour : crée un Kunai et un Shuriken en main. Quand tu lances un Shuriken : invoque un Crapaud (16/20) ; un Kunai : un Gros crapaud (34/60, Gardien) |
| S | **Sarutobi Sasuke, le singe de l'ombre** | Lieutenant | 2 | 35/30 | Brave | Célérité. Esquive la première attaque de chaque tour |
| A | **La Veuve noire** | Colonel | 4 | 30/50 | Brave | Poison 6. Quand elle blesse une carte : cette carte perd 10 ATQ |
| A | **Alchimiste des mille poudres** | Lieutenant | 3 | 40/36 | Fidèle | Chaque fois que tu lances un sort : 12 dégâts à une carte ennemie ou au roi ennemi au hasard |
| A | **Tempête de shuriken** (sort) | - | 4 | - | - | 25 dégâts à toutes les cartes ennemies et 10 au roi ennemi |

Moteur : champ `spellId` d'un effet (ne réagit qu'à un sort précis). Interprétation : Jiraiya garde sa création de gadgets en début de tour (à retirer si trop fort) ; crapauds = jetons de race Bête, hors collection ; ils n'apparaissent que s'il reste une case libre.

Résultat : Ninjas A = 5 (Garrot, Takechi, Veuve, Alchimiste, Tempête), S = 2 (Jiraiya, Sasuke). Il reste de la place pour 1 S (un assassin ?).

## Lot 4 : 3 cartes S (✅ validé et implémenté le 2026-12-06)

Romain : un Général assassin ; l'idée du « roi des ombres » est devenue « il se clone quand un sort est utilisé » (le bonus aux assassins existe déjà avec Hanzō). Les deux S non gradés proposés sont gardés.

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| S | **Kagemaru, le roi de l'ombre** | Général | 5 | 40/90 | Assassin | Chaque fois que tu lances un sort : il se clone (sur une case libre) |
| S | **Yoru, l'assassin sans visage** | - | 2 | 40/30 | Assassin | Célérité. Quand il attaque (donc le roi) : crée un Kunai en main |
| S | **La nuit des longs couteaux** (sort) | - | 4 | - | - | Tes assassins gagnent +15 ATQ pour de bon et attaquent une seconde fois |

Interprétations : « un sort est utilisé » = un sort lancé par son propriétaire ; les clones sont des copies sans l'effet de clonage (sinon le plateau se remplit en doublant). Moteur : l'action `duplicate` retire de la copie tous les effets qui dupliquent. Si c'est trop fort : une fois par tour.

Résultat : Ninjas 57 cartes, S = 5 (Jiraiya, Sasuke, Kagemaru, Yoru, La nuit des longs couteaux).
