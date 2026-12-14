# Squelettes : état des lieux et plan de complétion

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Même méthode que les Samouraïs ([32](32-samourais-lot-1.md)), les Ronins ([33](33-ronins-plan-et-lot-1.md)) et les Ninjas ([34](34-ninjas-plan-et-lot-1.md)). Identité de l'archétype : [16](16-archetype-squelettes.md). Objectifs : [31](../economie/31-sets-et-objectifs-de-cartes.md) (« nombreux » : au niveau des Samouraïs, environ 84 cartes). Statut : ✅ plan validé le 2026-12-06 (80 à 100 cartes, axe « achèvement » retiré) ; lot 1 implémenté (`src/data/skeletons.ts`, tests `src/core/skeleton-batch.test.ts`).

## 1. Ce qui existe (2026-12-06) : 23 cartes

D/C/B/A/S = 13/6/4/0/0. Non gradés 13/1/3/0/0, gradés 0/5/1/0/0. 17 cartes dans le deck de Xol Tol Ok, 6 hors decks. Jetons (hors collection) : Reliquaire (5/5, Lâche).

| Carte | Type | Coût | ATQ/PV | Grade | Tier | Effet | Deck |
|---|---|---|---|---|---|---|---|
| Squelette gardien | créature | 1 | 4/12 | - | D | (Gardien) | Xol |
| Squelette mage | créature | 1 | 8/4 | - | D | Quand tu lances un sort : 10 dégâts à un ennemi au hasard (roi compris) | Xol |
| Faux nécrotique | sort | 1 | - | - | D | 12 dégâts à une cible | Xol |
| Éclat d'os | sort | 1 | - | - | D | 3 dégâts par squelette allié | Xol |
| Éclair nécrotique | sort | 1 | - | - | B | 5 dégâts par squelette allié | hors decks |
| Rituel d'os | sort | 1 | - | - | C | Détruit une carte, pioche 3 | hors decks |
| Squelette guerrier | créature | 2 | 8/12 | - | D | - | Xol |
| Archer squelette | créature | 2 | 23/7 | - | D | (Lâche) | Xol |
| Tour d'os | bâtiment | 2 | 0/10 | - | D | Début de tour : crée un Bone Fetch (pioche 1) en main | Xol |
| Sacrifice d'os | sort | 2 | - | - | D | Détruit une carte, pioche 3 | Xol |
| NAB, grand maître assassin | créature | 3 | 40/20 | Lieutenant | C | Achève le roi ; quand elle tue : 10 dégâts à un ennemi au hasard | hors decks |
| NIB, le liche mineur | créature | 3 | 25/35 | Lieutenant | C | Quand elle tue : invoque un Squelette mage | hors decks |
| Squelette lancier | créature | 3 | 12/16 | - | D | - | Xol |
| Tour squelettique | bâtiment | 3 | 0/5 | - | D | Début de tour : invoque un Squelette guerrier sur sa case, ou donne +5/+10 au squelette dessus | Xol |
| Glanage | sort | 3 | - | - | D | 25 dégâts à un ennemi, invoque un Squelette mage | Xol |
| Moisson funèbre | sort | 3 | - | - | B | Détruit un ennemi, invoque un Squelette mage | hors decks |
| Swot Lok Do, le stratège squelettique | créature | 4 | 10/20 | Colonel | C | Tous les squelettes alliés : +10 ATQ, +5 PV | hors decks |
| NOB, le champion squelettique | créature | 4 | 35/45 | Lieutenant | C | Achève ; quand il tue : se soigne de 25 | hors decks |
| Armée squelettique | créature | 4 | 28/37 | - | D | (fusionne avec les squelettes sans case libre) | Xol |
| Brume d'os | sort | 4 | - | - | D | 10 dégâts à tous les ennemis | Xol |
| Xol Tol Ok, le nécromancien | créature | 5 | 30/80 | Général | B | Début de tour : invoque un Mage / Gardien en alternance ; avec 4 squelettes, les effets des mages s'activent 2 fois | Xol |
| Ximo le Liche | créature | 5 | 30/40 | Colonel | C | À sa mort : invoque un Reliquaire (revient à mi-PV s'il survit 2 tours) | hors decks |
| Linceul d'os | sort | 5 | - | - | B | 20 dégâts à tous les ennemis | hors decks |

## 2. Diagnostic
- **Aucun A ni S.** C'est le plus gros trou : l'archétype n'a pas de sommet.
- **Presque aucun C non gradé** (1) et **un seul B gradé** (Xol) : la répartition gradés / non gradés est très déséquilibrée.
- **Un seul Général**, et tous les gradés (sauf Xol) sont hors decks.
- **Peu de bâtiments** (2) et **un seul jeton de mage** : les mages sont presque tous « un squelette de plus ».
- **Axes absents** : la **mort et la renaissance** (aucun squelette ne revient du cimetière, seul Ximo revient), le **sacrifice** (seulement 2 sorts), les **gros squelettes** (le plus fort non gradé fait 28/37).
- **Moteur** : le point « 4 énergie : invoque un Mage, pioche 2, les Mages gagnent Vol de vie ce tour » du doc 16 n'a jamais été codé (il faut un mot-clé temporaire).

## 3. Objectif
Même forme que les Samouraïs (84 cartes) : D 21 · C 28 · B 20 · A 10 · S 5, avec A, B et C répartis moitié gradés / moitié non gradés.

| Tier | Total visé | Non gradés (visé) | Gradés (visé) | Existant | À ajouter (non gradés / gradés) |
|---|---|---|---|---|---|
| D | 21 | 21 | 0 | 13 | **8** / 0 |
| C | 28 | 14 | 14 | 6 | **13** / 9 |
| B | 20 | 10 | 10 | 4 | **7** / 9 |
| A | 10 | 5 | 5 | 0 | **5** / 5 |
| S | 5 | 3 | 2 | 0 | **3** / 2 |
| **Total** | **84** | | | 23 | **61** |

Environ 14 sorts, 7 bâtiments (en tout, avec les deux existants) et 4 Généraux (Xol plus 3 nouveaux, un en B, un en A, un en S).

## 4. Comment je compte le compléter : sept axes
Les cartes ci-dessous sont des directions, pas des cartes : les vraies propositions viennent lot par lot, avec stats et noms vérifiés contre [LISTE-DES-CARTES.md](../../generated/LISTE-DES-CARTES.md).

| # | Axe | Idée | Cartes | Existant qui s'y rattache |
|---|---|---|---|---|
| 1 | **La nuée** | Beaucoup de petits squelettes, des bonus par squelette en jeu, de gros squelettes qui grandissent avec le nombre | ~13 | Swot, Armée, Éclat/Éclair, tours |
| 2 | **Mages et sorts** | Plus de mages (liches, nécromanciens, acolytes), bonus quand tu lances un sort, sorts peu chers qui nourrissent les mages, le vol de vie temporaire du doc 16 | ~14 | Squelette mage, NIB, Xol |
| 3 | **Mort et renaissance** | Des squelettes qui reviennent (cimetière, « revient 1 fois »), effets à la mort, jetons de relique | ~12 | Ximo, Reliquaire |
| 4 | **Sacrifice et pioche** | Détruire ses propres squelettes pour un effet fort (pioche, dégâts, soin), bâtiments de pioche | ~9 | Rituel / Sacrifice d'os, Tour d'os |
| 5 | **Bâtiments** | Cryptes, ossuaire, autel d'os : invoquer, soigner, renforcer, piéger | ~8 | Tour squelettique, Tour d'os |
| 6 | **Sorts de zone et retrait** | Dégâts de zone (au-delà de Brume et Linceul), destruction ciblée qui laisse un squelette | ~5 | Moisson funèbre, Glanage, Brume, Linceul |

Axe « achèvement et assassins » retiré par Romain (NAB et NOB suffisent). Objectif revu : **80 à 100 cartes** (84 visées).

Les trois Généraux nouveaux suivraient trois de ces axes : un chef de nuée (B), un maître de la renaissance (A), un maître du sacrifice et des sorts (S).

## 5. Lots proposés
| Lot | Contenu | Cartes |
|---|---|---|
| 1 | 8 D (non gradés) et 22 C (13 non gradés, 9 gradés) | 30 |
| 2 | 16 B (7 non gradés, 9 gradés dont 1 Général) | 16 |
| 3 | 10 A et 5 S (moitié gradés, moitié non gradés, avec 1 Général A et 1 Général S) | 15 |

Les cartes restent dans la collection, sans les ajouter au deck de Xol (l'équilibre du champion ne change pas).

## 6. Points à valider par Romain
1. Objectif 84 cartes avec la répartition ci-dessus (D 21, C 28, B 20, A 10, S 5).
2. Les sept axes, et si un axe en manque ou en trop (par exemple : plus de bâtiments ?).
3. Moteur à ajouter : faire revenir une carte du cimetière (axe 3) et un mot-clé temporaire (vol de vie pour un tour).
4. Les mages (liches, nécromanciens) restent dans les Squelettes avec le type squelette ou mage ; Xol Tol Ok reste le seul « nécromancien » hors type squelette.

## Décisions de Romain (2026-12-06)
Objectif 80 à 100 cartes ; axe « achèvement » retiré ; moteur : retour du cimetière et vol de vie temporaire acceptés ; les nouveaux mages ont le type squelette (sauf exceptions).

## Lot 1 : 8 D, 16 C et Ulm Kar en B (✅ validé et implémenté le 2026-12-06)

Retours de Romain : cartes 9, 10, 11 (Légionnaire, Mur de côtes, Géant d'os) supprimées ; 28 et 29 (Nyx Orm, Zar Kul) non faites ; Dor Gul invoque **2** guerriers ; Ulm Kar passe en **B**. Ci-dessous la proposition initiale (les cartes 9 à 11, 28 et 29 ne sont pas codées). Moteur : les bâtiments ont maintenant un âge (effets « tous les N tours »).

_Proposition initiale :_
Échelle des squelettes : « faibles pour leur coût » (doc 16), donc stats autour de 10 à 16 points par énergie, la force venant du nombre et des effets. Tout est hors decks.

### 8 cartes D (non gradées)
| # | Carte | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|
| 1 | **Crâne rieur** | 1 | 10/6 | Berserk | - |
| 2 | **Squelette fantassin** | 2 | 18/14 | Fidèle | - |
| 3 | **Squelette sapeur** | 2 | 8/22 | Défensif | - |
| 4 | **Squelette pilleur** | 2 | 22/8 | Rancunier | - |
| 5 | **Squelette hallebardier** | 3 | 20/24 | Brave | - |
| 6 | **Éclats de côtes** (sort) | 2 | - | - | 5 dégâts à tous les ennemis |
| 7 | **Fouille des tombes** (sort) | 1 | - | - | Pioche 1 |
| 8 | **Charnier** (bâtiment 0/12) | 2 | - | - | Début de tour : soigne ton roi de 5 |

### 13 cartes C non gradées
| # | Carte | Coût | ATQ/PV | Personnalité | Effet | Axe |
|---|---|---|---|---|---|---|
| 9 | **Légionnaire d'os** | 2 | 14/14 | Fidèle | +2 ATQ par autre squelette allié | nuée |
| 10 | **Mur de côtes** | 3 | 6/32 | Gardien | Les squelettes voisins gagnent +8 PV | nuée |
| 11 | **Géant d'os** | 5 | 28/40 | Brave | +3 ATQ et +3 PV par autre squelette allié | nuée |
| 12 | **Acolyte du cimetière** | 1 | 8/10 | Fidèle | Chaque fois que tu lances un sort : soigne ton roi de 10 | mages |
| 13 | **Mage de bataille squelette** | 3 | 22/22 | Stratège | Chaque fois que tu lances un sort : 10 dégâts à la carte en face | mages |
| 14 | **Squelette tenace** | 2 | 14/16 | Défensif | Revient 1 fois avec tous ses PV | mort |
| 15 | **Gardien du charnier** | 3 | 16/28 | Gardien | À sa mort : invoque un Squelette gardien | mort |
| 16 | **Squelette martyr** | 1 | 12/6 | Lâche | À sa mort : 15 dégâts au roi ennemi | sacrifice |
| 17 | **Appel des os** (sort) | 3 | - | - | Invoque 3 Squelettes guerriers | nuée |
| 18 | **Pacte d'os** (sort) | 1 | - | - | Détruit un de tes squelettes, pioche 2 | sacrifice |
| 19 | **Tempête d'os** (sort) | 3 | - | - | 12 dégâts à tous les ennemis | zone |
| 20 | **Ossuaire** (bâtiment 0/20) | 3 | - | - | Une fois par tour, quand un squelette allié meurt : pioche 1 | sacrifice |
| 21 | **Chapelle des mages** (bâtiment 0/15) | 3 | - | - | Chaque tour, si sa case est vide : invoque un Squelette mage dessus (changé par Romain : « tous les 2 tours » remplacé) | mages |

### 9 cartes C gradées
| # | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet | Axe |
|---|---|---|---|---|---|---|---|
| 22 | **Dor Gul, le sergent d'os** | Lieutenant | 2 | 20/20 | Brave | À la pose : invoque un Squelette guerrier | nuée |
| 23 | **Mal Ek, l'archiviste de cendres** | Lieutenant | 2 | 12/24 | Stratège | Le premier sort que tu lances chaque tour : pioche 1 | mages |
| 24 | **Tuk Rem, le fossoyeur** | Lieutenant | 3 | 24/30 | Fidèle | Quand un squelette allié meurt : +5 ATQ pour de bon | mort |
| 25 | **Vor Zan, le briseur** | Lieutenant | 3 | 30/26 | Berserk | Quand il est touché : invoque un Squelette guerrier | nuée |
| 26 | **Ash Ul, le revenant** | Lieutenant | 3 | 24/30 | Défensif | Revient 1 fois avec tous ses PV | mort |
| 27 | **Gor Tal, le seigneur des os** | Colonel | 4 | 24/50 | Stratège | Début de tour : invoque un Squelette guerrier | nuée |
| 28 | **Nyx Orm, la prêtresse du cimetière** | Colonel | 4 | 22/46 | Défensif | Quand un squelette allié meurt : soigne ton roi de 8 | mort |
| 29 | **Zar Kul, le maître-sacrificateur** | Colonel | 4 | 28/44 | Brave | Début de tour : un squelette allié au hasard gagne +8 ATQ et +8 PV | sacrifice |
| 30 | **Ulm Kar, le premier mage mort** | Colonel | 5 | 30/50 | Stratège | Une fois par tour, quand tu lances un sort : invoque un Squelette mage | mages |

Noms vérifiés contre [LISTE-DES-CARTES.md](../../generated/LISTE-DES-CARTES.md) (« Colosse », « Crypte » et « Offrande » existent : j'ai évité ces noms). Résultat si validé : Squelettes 53 cartes, D 21, C 28 (14/14), B 4.

Résultat : 25 cartes ajoutées (8 D, 10 C non gradées, 6 C gradées, 1 B). Squelettes = 48 cartes. Les cartes C supprimées ou non faites laissent des places à reprendre dans les lots suivants (C non gradés : 11 sur 14 visés, C gradés : 11 sur 14).

## Lot 2 : 14 B (✅ validé et implémenté le 2026-12-06)

Retours de Romain : Tourbillon d'os à **20** dégâts ; Cavalier de la tombe **30/35** ; Nécromancien novice limité aux squelettes de coût **2 ou moins** ; **Rok Zul** refait autour de la pioche (« chaque fois que tu pioches : invoque un Squelette guerrier ») ; **Mor Kai 10/10, revient 3 fois**, même passif ; **Hek Dor** crée **2** Tours d'os ; **Pol Rak** supprimé ; **Dak Mol** donne des **PV** (+10 par bâtiment) au lieu d'ATQ. Moteur : actions `reviveFromGraveyard` et `grantLifestealTurn`. Tableau initial ci-dessous (voir les corrections ci-dessus) :

Départ : 5 B (Xol Tol Ok, Éclair nécrotique, Moisson funèbre, Linceul d'os, Ulm Kar). Avec ce lot : 20 B, 10 gradés et 10 non gradés. Moteur à ajouter : action `reviveFromGraveyard` (ramène des squelettes du cimetière avec tous leurs PV) et vol de vie temporaire pour les mages.

| # | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet | Axe |
|---|---|---|---|---|---|---|---|
| 1 | **Rappel des morts** (sort) | - | 3 | - | - | Ramène 2 squelettes du cimetière sur le plateau (au hasard, tous leurs PV) | mort |
| 2 | **Banquet des morts** (sort) | - | 4 | - | - | Invoque un Squelette mage, pioche 2, tes mages gagnent le vol de vie jusqu'à la fin du tour | mages |
| 3 | **Tourbillon d'os** (sort) | - | 4 | - | - | 16 dégâts à tous les ennemis, pioche 1 | zone |
| 4 | **Autel d'os** (bâtiment 0/25) | - | 2 | - | - | Quand un squelette allié meurt : 10 dégâts à une carte ennemie ou au roi ennemi au hasard | sacrifice |
| 5 | **Chevalier d'os** | - | 4 | 36/44 | Brave | Revient 1 fois avec tous ses PV | mort |
| 6 | **Cavalier de la tombe** | - | 3 | 38/26 | Brave | Célérité | nuée |
| 7 | **Nécromancien novice** | - | 2 | 16/24 | Stratège | À la pose : ramène un squelette du cimetière | mort |
| 8 | **Rok Zul, le roi des os** | Général | 5 | 30/85 | Stratège | Les squelettes alliés gagnent +2 ATQ par autre squelette allié. Début de tour : invoque un Squelette guerrier | nuée |
| 9 | **Sil Nor, l'élève de Xol** | Lieutenant | 2 | 18/26 | Stratège | Chaque fois que tu lances un sort : tes mages gagnent +3 ATQ pour de bon | mages |
| 10 | **Mor Kai, le chevalier déchu** | Lieutenant | 3 | 32/38 | Brave | Revient 1 fois. À sa mort : pioche 1 | mort |
| 11 | **Hek Dor, le maçon d'os** | Lieutenant | 2 | 20/28 | Défensif | À la pose : crée une Tour d'os en main | bâtiments |
| 12 | **Pol Rak, le chef de meute** | Lieutenant | 2 | 22/24 | Brave | Début de tour : les squelettes voisins gagnent +4 ATQ pour de bon | nuée |
| 13 | **Ixa Mor, la reine des liches** | Colonel | 5 | 28/60 | Stratège | Une fois par tour, quand tu lances un sort : ramène un squelette du cimetière | mages / mort |
| 14 | **Dak Mol, le maître des cryptes** | Colonel | 4 | 24/58 | Défensif | Les squelettes alliés gagnent +6 ATQ par bâtiment allié | bâtiments |
| 15 | **Vel Tur, la faucheuse** | Colonel | 4 | 30/48 | Rancunier | Une fois par tour, quand une carte ennemie meurt : invoque un Squelette guerrier | nuée |

Résultat : Squelettes = 62 cartes, D/C/B/A/S = 21/22/19/0/0. Banquet des morts : le Mage invoqué reçoit aussi le vol de vie.

## Lot 3 : 8 A et Mara Ul en S (✅ validé et implémenté le 2026-12-06)

Retours de Romain : Copiste des os **+3 ATQ et +3 PV** ; **Kor Vash supprimé** ; **Zhen Kor devient Général**, avec son effet appliqué à tout le deck (« Depuis le deck ») ; **Mara Ul passe en S**. Tableau initial :

Plusieurs cartes autour de la pioche (demande de Romain). Départ : 0 A. Avec ce lot : 10 A, 5 gradés (dont 1 Général) et 5 non gradés.

| # | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet | Axe |
|---|---|---|---|---|---|---|---|
| 1 | **Grimoire des os** (bâtiment 0/30) | - | 3 | - | - | Une fois par tour, quand tu lances un sort : pioche 1 | pioche / mages |
| 2 | **Marée de squelettes** (sort) | - | 5 | - | - | Invoque 4 Squelettes guerriers et pioche 2 | nuée / pioche |
| 3 | **Nécromancie de masse** (sort) | - | 5 | - | - | Ramène 4 squelettes du cimetière | mort |
| 4 | **Gashadokuro, le géant des os** | - | 6 | 50/100 | Brave | Perforant. Quand un squelette allié meurt : +10 ATQ et +10 PV | sacrifice |
| 5 | **Copiste des os** | - | 2 | 20/24 | Fidèle | Chaque fois que tu pioches : +3 ATQ pour de bon | pioche |
| 6 | **Izanami, la reine du Yomi** | Général | 6 | 40/100 | Défensif | Début de tour : ramène un squelette du cimetière | mort |
| 7 | **Ono Kur, le bibliothécaire** | Lieutenant | 3 | 30/34 | Stratège | Chaque fois que tu pioches : 5 dégâts à une carte ennemie ou au roi ennemi au hasard | pioche |
| 8 | **Kor Vash, le sacrificateur** | Lieutenant | 3 | 30/32 | Berserk | Quand un squelette allié meurt : tous tes squelettes gagnent +6 ATQ pour de bon | sacrifice |
| 9 | **Zhen Kor, le grand stratège** | Colonel | 4 | 28/52 | Stratège | Tes squelettes qui coûtent 2 ou moins ont la célérité | nuée |
| 10 | **Mara Ul, la mère des mages** | Colonel | 5 | 30/60 | Stratège | Les effets « quand tu lances un sort » de tes mages s'activent 2 fois | mages |

Résultat : Squelettes = 71 cartes, D/C/B/A/S = 21/22/19/8/1. A : 5 non gradés, 3 gradés (Izanami, Zhen Kor, Ono Kur). Liste exhaustive : [INVENTAIRE-CARTES.md](../../generated/INVENTAIRE-CARTES.md).

## Lot 4 : 4 S et 2 A gradés (✅ validé et implémenté le 2026-12-06)

Retours de Romain : **Enma** marche aussi avec les **Démons** (les squelettes et les démons du deck) et sera joué par TermingYinator (**pas encore ajouté à son deck**) ; « Le grand réveil » devient **L'appel d'Enma** et **exclut les jetons** ; **Cathédrale d'os** à 4 énergie et 35 PV ; **Gui Rok** sans limite par tour ; Hol Zan validé.

Règle de moteur : une carte invoquée par un effet est un **jeton** : à sa mort elle va au cimetière marquée jeton et aucun effet « ramène du cimetière » ne peut la relever. Filtre `types` (l'un ou l'autre de ces types).

Départ : 1 S (Mara Ul), 8 A. Avec ce lot : 5 S (2 gradés, 3 non gradés) et 10 A (5 gradés, 5 non gradés). Les deux A gradés remplacent Kor Vash (facultatifs).

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| S | **Enma, le juge des squelettes** | Général | 6 | 45/110 | Défensif | Depuis le deck : chaque squelette allié, à sa mort, inflige 10 dégâts à une carte ennemie ou au roi ennemi au hasard et te fait piocher 1 |
| S | **L'appel d'Enma** (sort) | - | 6 | - | - | Ramène tous les squelettes du cimetière (autant que de cases libres) ; tous tes squelettes gagnent +10 ATQ et +10 PV |
| S | **Squelette sans repos** | - | 2 | 32/32 | Brave | Revient 3 fois avec tous ses PV |
| S | **Cathédrale d'os** (bâtiment 0/35) | - | 4 | - | - | Début de tour : invoque un Squelette mage et pioche 1 |
| A | **Gui Rok, le chasseur d'âmes** | Lieutenant | 2 | 28/26 | Rancunier | Quand une carte ennemie meurt : pioche 1 |
| A | **Hol Zan, l'oracle des tombes** | Colonel | 4 | 28/54 | Défensif | Chaque fois que tu pioches : soigne ton roi de 5 |

Résultat : **Squelettes = 77 cartes** (D/C/B/A/S = 21/22/19/10/5), archétype **validé** par Romain (« close enough », on verra avec les retours des testeurs). Idée à reprendre à la fin, avec l'équilibrage : beaucoup d'effets sont cloisonnés à leur archétype ; il faudrait des cartes moins cloisonnées.
