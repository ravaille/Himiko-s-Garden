# Démons : état des lieux, plan et les sept péchés capitaux

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Même méthode que les Samouraïs, les Ronins, les Ninjas ([34](34-ninjas-plan-et-lot-1.md)) et les Squelettes ([35](35-squelettes-plan.md)). Identité de l'archétype : [17](17-archetype-demons.md) (sacrifices, effets de mort). Statut : 🟡 plan à valider. Liste exhaustive des 47 cartes : [INVENTAIRE-CARTES.md](../../generated/INVENTAIRE-CARTES.md).

## 1. Ce qui existe (2026-12-06) : 47 cartes
D/C/B/A/S = 27/9/10/1/0. Non gradés 27/1/5/1/0, gradés 0/8/5/0/0. Généraux existants : Sylfur (B, deck de départ), Gall Ill laid (Héliodor), Abyssia, Asmodée « le vide » et Belphégor « la faim » (B, 7 énergie, effets de pioche vide, [07](07-keywords-and-effects.md)).

## 2. Diagnostic
- **Presque aucun A ni S** (Apocalypse seule) ; très peu de C non gradés (1) ; 27 D, déjà plus que la cible.
- **Gradés** : 8 C et 5 B, aucun A ni S.
- Beaucoup de **D** à effets de mort ; le reste de l'archétype (sacrifice, énergie, pioche, effets de mort doublés) a de la place pour de nouveaux axes.
- Les Démons n'ont presque aucun **bâtiment** (Autel de sang, Four d'athanor, Four infernal, Crypte).

## 3. Objectif (« nombreux », comme les Samouraïs)
D 27 (déjà atteint) · C 28 (14 / 14) · B 20 (10 / 10) · A 10 (5 / 5) · S 5 (3 / 2).

| Tier | Visé | Existant | À ajouter |
|---|---|---|---|
| D | 27 | 27 | 0 |
| C | 28 | 9 | **19** (13 non gradés, 6 gradés) |
| B | 20 | 10 | **10** (5 / 5) |
| A | 10 | 1 | **9** (dont 4 Généraux-péchés) |
| S | 5 | 0 | **5** (dont 3 Généraux-péchés) |
| **Total** | **90** | 47 | **43** |

## 4. Les sept péchés capitaux : Généraux (✅ validés par Romain, codés dans `src/data/demons.ts`)
Généraux de fin de jeu (A et S), dont l'effet fait référence au péché. **Lilith est remplacée par Kikth** (voir §4 bis) ; la luxure reste portée par **Asmodée** (déjà en collection, B).

| Péché | Général | Tier | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| Orgueil | **Lucifer, l'étoile déchue** | S | 7 | 60/120 | Brave | Depuis le deck : tant que ton roi a plus de 75 % de ses PV, tes démons gagnent +15 ATQ ; tes démons gagnent aussi +20 PV ; ton roi ne peut plus être soigné (« l'orgueil ne se soigne pas ») |
| Colère | **Satan, l'incendie** | S | 6 | 60/80 | Berserk | Chaque fois que ton roi est touché : lui et tes autres démons gagnent +10 ATQ pour de bon, et il attaque une seconde fois |
| Gourmandise | **Belzébuth, le seigneur des mouches** | S | 6 | 40/90 | Brave | Début de tour : dévore ses voisins alliés (leurs stats s'ajoutent aux siennes) |
| Avarice | **Mammon, le trésorier** | A | 5 | 30/90 | Stratège | Chaque fois qu'un démon allié meurt : +1 énergie ce tour |
| Envie | **Léviathan, le serpent jaloux** | A | 6 | 40/100 | Rancunier | Chaque fois qu'une carte ennemie meurt : +8 ATQ et +8 PV pour de bon |
| Paresse | **Bélial, le dormeur** | A | 5 | 25/110 | Passif | Début de tour : toutes les cartes ennemies perdent 20 % de leur attaque |
| Luxure | *Asmodée, le vide* (existant) | B | 7 | 60/80 | Passif | Pioche vide : tu gagnes la partie (à monter peut-être en A plus tard) |

### 4 bis. La défausse adverse (idée de Romain)
Nouvel axe des Démons : **faire défausser l'adversaire**. Moteur ajouté : action `discard` (l'adversaire, ou soi, défausse N cartes de sa main au hasard, elles vont à son cimetière), action passive `noKingHeal`, déclencheur `enemyDiscard` (« quand l'adversaire défausse une carte »).
| Général | Tier | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|
| **Kikth, la dévoreuse de cartes** | S | 6 | 40/90 | Assassin | Sur le plateau : au début de chacun de tes tours, l'adversaire défausse 1 carte. Depuis le deck : chaque fois que l'adversaire défausse, 8 dégâts à son Roi (inversé sur demande de Romain) |

## 5. Comment je compte compléter les autres rangs
Axes : **sacrifice** (détruire ses démons pour un effet), **effets de mort** (doublés, déclenchés, ramassés), **énergie** (sacrifice → énergie, comme Mammon), **bâtiments démoniaques**, **soin / cimetière** (les démons ne se soignent pas facilement), **cartes liées aux péchés** pour les rangs bas (jetons de péché, sorts).
Lots : 1 = C (19 cartes), 2 = B (10), 3 = A et S non Généraux (7).

## 6. Avancement
- ✅ Lot « péchés » : 6 Généraux + Kikth (7 cartes, tests dans `src/core/demon-batch.test.ts`). Total Démons : 54. Tiers D/C/B/A/S = 27/9/10/4/4 (Apocalypse + Mammon, Léviathan, Bélial en A ; Lucifer, Satan, Belzébuth, Kikth en S).
- 🟡 Lot C (19 cartes) : proposé à Romain, à valider.

## 7. Lot C (✅ validé par Romain, codé dans `src/data/demons.ts`, 19 cartes)
Corrections de Romain appliquées : Voleur de songes plus faible (14/12) ; **Lutin pickpocket rang A** ; Cerbère +5/+5 ; **Main vide rang B** ; **Autel des oublis rang A** ; Pacte de cendres coûte 1 ; Marchand d'âmes rembourse 1 énergie (temporaire, jamais de max) ; Faim insatiable coûte 1 ; Morgul devient colonel et pioche 1 quand l'adversaire défausse ; Gaap double les effets « quand l'adversaire défausse » des démons. Nouveau compteur : `enemyHand` (cartes dans la main adverse).
| Carte | Type | Coût | ATQ/PV | Tier | Effet |
|---|---|---|---|---|---|
| Voleur de songes | créature | 2 | 14/12 assassin | C | À la pose : l'adversaire défausse 1 |
| Lutin pickpocket | créature | 1 | 12/10 rancunier | **A** | Quand il blesse une carte : l'adversaire défausse 1 (1×/tour) |
| Cerbère des archives | créature | 3 | 30/34 gardien | C | Quand l'adversaire défausse : +5/+5 |
| Main vide | sort | 3 | - | **B** | L'adversaire défausse 2, tu pioches 1 |
| Cauchemar | sort | 2 | - | C | L'adversaire défausse 1 et 10 dégâts à son Roi |
| Autel des oublis | bâtiment | 3 | 0/14 | **A** | Début de tour : l'adversaire défausse 1 |
| Possédé | créature | 2 | 18/16 brave | C | À sa mort : l'adversaire défausse 1 et 5 dégâts à son Roi |
| Gargouille | créature | 3 | 15/40 gardien | C | À sa mort : 2 diablotins |
| Pacte de cendres | sort | 1 | - | C | Détruit un démon allié ; pioche 2 et +1 énergie ce tour |
| Brasero | bâtiment | 2 | 0/12 | C | Quand un démon allié meurt : 5 dégâts au Roi adverse |
| Marchand d'âmes | créature | 2 | 14/18 lâche | C | À la pose : +1 énergie ce tour |
| Chien de l'enfer | créature | 3 | 28/20 brave | C | Célérité, vol de vie |
| Faim insatiable | sort | 1 | - | C | Pioche 2, tu défausses 1 |
| Morgul, le voleur de mains | colonel | 3 | 26/44 assassin | C | Quand l'adversaire défausse : tu pioches 1 |
| Nyx, l'ombre qui murmure | lieutenant | 3 | 26/30 stratège | C | Début de tour : si l'adversaire a ≥ 4 cartes en main, il défausse 1 |
| Ose, le trompeur | lieutenant | 2 | 22/20 rancunier | C | Quand tu sacrifies une carte : pioche 1 |
| Vassago, le pilleur d'âmes | colonel | 4 | 30/50 brave | C | Quand un démon allié meurt : pioche 1 (1×/tour) |
| Gaap, le seigneur des vœux | colonel | 4 | 32/46 défensif | C | À la pose : l'adversaire défausse 2 ; les effets « quand l'adversaire défausse » des démons se déclenchent 2 fois |
| Furfur, le collecteur | colonel | 4 | 28/52 gardien | C | Quand l'adversaire défausse : +1 énergie ce tour |

## 8. Lot B (✅ validé par Romain, codé dans `src/data/demons.ts`, 9 cartes)
Corrections de Romain : Rituel de sang coûte **4 et passe en A** (à 2 il était trop fort) ; Baal agit depuis le deck ; Astaroth reste (un deck n'a qu'un Général, donc pas de cumul avec Sylfur) ; Zepar : +2/+2 pour lui seul (corrigé ensuite, voir ci-dessous). Choix de Claude : Astaroth ne concerne que les démons de coût 2 ou plus (sinon les Diablotins se relanceraient sans fin) ; Seigneur des cendres ne peut pas se ramener lui-même (option `notSelf` de l'action de renaissance).
| Carte | Type | Coût | ATQ/PV | Tier | Effet |
|---|---|---|---|---|---|
| Bûcher des damnés | bâtiment | 3 | 0/16 | B | Quand tu sacrifies une carte : 15 dégâts à un ennemi au hasard (Roi inclus) |
| Rituel de sang | sort | 4 | - | **A** | Cible un démon allié : 100 % de son attaque en dégâts à tous les ennemis, puis il est détruit (effet de mort inclus) |
| Écho des damnés | sort | 4 | - | B | Déclenche l'effet de mort de tous tes autres alliés (ils restent) |
| Seigneur des cendres | créature | 4 | 24/36 brave | B | À sa mort : ramène 1 démon du cimetière (pas lui) et 15 dégâts à un ennemi au hasard |
| Baal, le sacrificateur | Général | 5 | 28/70 stratège | B | Depuis le deck : quand tu sacrifies une carte, invoque 2 Diablotins |
| Astaroth, le déchu | Général | 6 | 35/85 brave | B | Depuis le deck : les démons de coût ≥ 2 laissent un Diablotin à leur mort |
| Marbas, le charognard | colonel | 5 | 36/56 rancunier | B | À sa mort : tous tes démons gagnent +10/+10 |
| Ronove, le fossoyeur | colonel | 4 | 28/52 défensif | B | Début de tour : ramène 1 démon de coût ≤ 3 du cimetière |
| Zepar, l'affamé | lieutenant | 2 | 20/20 vengeur | B | +2/+2 (lui seul) par carte sacrifiée depuis le début du duel, même avant son arrivée (compteur `ownSacrifices`) |

## 9. Lot A et S (✅ validé par Romain, codé, 4 cartes)
| Carte | Type | Coût | ATQ/PV | Tier | Effet |
|---|---|---|---|---|---|
| Moloch, le dévoreur | colonel | 5 | 45/60 brave | A | Quand tu sacrifies une carte : il attaque une seconde fois (sans limite, sans gain) |
| Dantalion, le lecteur d'esprits | lieutenant | 2 | 25/25 assassin | A | Depuis le deck : chaque sort que tu lances fait défausser 1 carte à l'adversaire |
| Grand Sabbat | sort | 5 | - | A | Ramène 3 démons du cimetière, puis tes démons gagnent +5/+5 |
| Porte des Enfers | bâtiment | 5 | 0/40 | **S** | Début de tour : 2 Diablotins et l'adversaire défausse 1 ; quand un démon allié meurt (1×/tour) : 10 dégâts à un ennemi au hasard ; les démons de coût 1 (Diablotins) ont Célérité |

## 10. Quatre S non Généraux de plus (✅ validés par Romain, codés)
Corrections : Banqueroute à **coût 3** avec repioche (« l'adversaire repioche autant que ce qu'il a défaussé ») ; Méphisto garde seulement la pioche. Moteur : `discard` accepte `count: "all"` et `redraw: true`.
| Carte | Type | Coût | ATQ/PV | Tier | Effet |
|---|---|---|---|---|---|
| Banqueroute | sort | 3 | - | S | L'adversaire défausse toute sa main, puis repioche autant de cartes (chaque défausse déclenche les effets de défausse) |
| Méphisto, le marchand de contrats | colonel | 4 | 40/70 stratège | S | Quand tu sacrifies une carte : pioche 2 |
| Béhémoth, le colosse | créature | 5 | 70/110 brave | S | À sa mort : 30 dégâts à tous les ennemis et ramène 2 démons du cimetière (pas lui) |
| Pacte du Prince | sort | 6 | - | S | Pose gratuitement 4 démons pris au hasard dans ton deck |

## 11. Quatre cartes de remplissage : défausse + repioche (✅ validées par Romain, codées)
But : faire piocher l'adversaire (vider son deck) tout en perturbant sa main. Romain a **inversé les effets du bâtiment et du Marchand** par rapport à la proposition. Moteur : `discard` avec `redraw: true`.
| Carte | Type | Coût | ATQ/PV | Tier | Effet |
|---|---|---|---|---|---|
| Sablier brisé | sort | 2 | - | C | L'adversaire défausse 2 cartes, puis repioche 2 |
| Marchande d'oubli | créature | 3 | 22/26 défensive | C | À la pose : l'adversaire défausse 2 cartes, puis repioche 2 |
| Cloche des regrets | bâtiment | 2 | 0/12 | C | À la pose et au début de chacun de tes tours : l'adversaire défausse 2 cartes, puis repioche 2 |
| Marchand de cauchemars | créature | 4 | 30/40 assassin | B | Début de chacun de tes tours : l'adversaire défausse 1 carte, puis repioche 1 |

## 12. Bilan : Démons terminés (94 cartes)
D/C/B/A/S = 27/28/20/10/9. Aucune de ces cartes n'est encore dans un deck de champion (Enma chez TermingYinator reste à faire, sur demande).
