# Squelettes : état des lieux et plan de complétion

> Même méthode que les Samouraïs ([32](32-samourais-lot-1.md)), les Ronins ([33](33-ronins-plan-et-lot-1.md)) et les Ninjas ([34](34-ninjas-plan-et-lot-1.md)). Identité de l'archétype : [16](16-archetype-squelettes.md). Objectifs : [31](31-sets-et-objectifs-de-cartes.md) (« nombreux » : au niveau des Samouraïs, environ 84 cartes). Statut : 🟡 **plan à valider**, aucune carte ajoutée.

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
Les cartes ci-dessous sont des directions, pas des cartes : les vraies propositions viennent lot par lot, avec stats et noms vérifiés contre [LISTE-DES-CARTES.md](../LISTE-DES-CARTES.md).

| # | Axe | Idée | Cartes | Existant qui s'y rattache |
|---|---|---|---|---|
| 1 | **La nuée** | Beaucoup de petits squelettes, des bonus par squelette en jeu, de gros squelettes qui grandissent avec le nombre | ~12 | Swot, Armée, Éclat/Éclair, tours |
| 2 | **Mages et sorts** | Plus de mages (liches, nécromanciens, acolytes), bonus quand tu lances un sort, sorts peu chers qui nourrissent les mages, le vol de vie temporaire du doc 16 | ~12 | Squelette mage, NIB, Xol |
| 3 | **Mort et renaissance** | Des squelettes qui reviennent (cimetière, « revient 1 fois »), effets à la mort, jetons de relique | ~11 | Ximo, Reliquaire |
| 4 | **Sacrifice et pioche** | Détruire ses propres squelettes pour un effet fort (pioche, dégâts, soin), bâtiments de pioche | ~8 | Rituel / Sacrifice d'os, Tour d'os |
| 5 | **Bâtiments** | Cryptes, ossuaire, autel d'os : invoquer, soigner, renforcer, piéger | ~7 | Tour squelettique, Tour d'os |
| 6 | **Achèvement et assassins** | Squelettes qui finissent les blessés ou visent le roi, gains à chaque mise à mort | ~6 | NAB, NOB |
| 7 | **Sorts de zone et retrait** | Dégâts de zone (au-delà de Brume et Linceul), destruction ciblée qui laisse un squelette | ~5 | Moisson funèbre, Glanage, Brume, Linceul |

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
