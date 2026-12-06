# Démons : état des lieux, plan et les sept péchés capitaux

> Même méthode que les Samouraïs, les Ronins, les Ninjas ([34](34-ninjas-plan-et-lot-1.md)) et les Squelettes ([35](35-squelettes-plan.md)). Identité de l'archétype : [17](17-archetype-demons.md) (sacrifices, effets de mort). Statut : 🟡 plan à valider. Liste exhaustive des 47 cartes : [INVENTAIRE-CARTES.md](../INVENTAIRE-CARTES.md).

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
| Orgueil | **Lucifer, l'étoile déchue** | S | 7 | 60/120 | Brave | Depuis le deck : tant que ton roi a plus de 75 % de ses PV, tes démons gagnent +15 ATQ ; ton roi ne peut plus être soigné (« l'orgueil ne se soigne pas ») |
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
| **Kikth, la dévoreuse de cartes** | S | 6 | 40/90 | Assassin | Depuis le deck : au début de chacun de tes tours, l'adversaire défausse 1 carte. Sur le plateau : chaque fois que l'adversaire défausse, 8 dégâts à son Roi |

## 5. Comment je compte compléter les autres rangs
Axes : **sacrifice** (détruire ses démons pour un effet), **effets de mort** (doublés, déclenchés, ramassés), **énergie** (sacrifice → énergie, comme Mammon), **bâtiments démoniaques**, **soin / cimetière** (les démons ne se soignent pas facilement), **cartes liées aux péchés** pour les rangs bas (jetons de péché, sorts).
Lots : 1 = C (19 cartes), 2 = B (10), 3 = A et S non Généraux (7).

## 6. Avancement
- ✅ Lot « péchés » : 6 Généraux + Kikth (7 cartes, tests dans `src/core/demon-batch.test.ts`). Total Démons : 54. Tiers D/C/B/A/S = 27/9/10/4/4 (Apocalypse + Mammon, Léviathan, Bélial en A ; Lucifer, Satan, Belzébuth, Kikth en S).
- 🟡 Lot C (19 cartes) : proposé à Romain, à valider.

## 7. Lot C proposé (19 cartes, 🟡 à valider) : défausse, sacrifice, effets de mort
Chiffres de premier jet. Non gradés (13) puis gradés (6).
**Défausse adverse (6)** : Voleur de songes (2, 20/18, à la pose : l'adversaire défausse 1) · Lutin pickpocket (1, 12/10, quand il blesse une carte : défausse 1, une fois par tour) · Cerbère des archives (3, 30/34, +5 ATQ pour de bon à chaque défausse adverse) · Main vide (sort 3 : l'adversaire défausse 2, tu pioches 1) · Cauchemar (sort 2 : défausse 1 et 10 dégâts au Roi) · Autel des oublis (bâtiment 3, 14 PV : début de ton tour, l'adversaire défausse 1).
**Mort / sacrifice (4)** : Possédé (2, 18/16, à sa mort : l'adversaire défausse 1 et 5 dégâts au Roi) · Gargouille (3, 15/40 gardien, à sa mort : 2 diablotins) · Pacte de cendres (sort 2 : détruis un démon allié, pioche 2 et +1 énergie) · Brasero (bâtiment 2 : quand un démon allié meurt, 5 dégâts au Roi ennemi).
**Énergie / pioche (3)** : Marchand d'âmes (2, 14/18, à la pose : +1 énergie) · Chien de l'enfer (3, 28/20, célérité, vol de vie) · Faim insatiable (sort 3 : pioche 2, tu défausses 1).
**Gradés (6)** : Morgul, le voleur de mains (lieutenant 2, 20/18 assassin : +5 ATQ à chaque défausse adverse) · Nyx, l'ombre qui murmure (lieutenant 3, 26/30 : début de tour, défausse 1 si l'adversaire a 4 cartes ou plus) · Ose, le trompeur (lieutenant 2, 22/20 : sacrifice, pioche 1) · Vassago, le pilleur d'âmes (colonel 4, 30/50 : quand un démon allié meurt, pioche 1, une fois par tour) · Gaap, le seigneur des vœux (colonel 4, 32/46 : à la pose, l'adversaire défausse 2) · Furfur, le collecteur (colonel 4, 28/52 : quand l'adversaire défausse, +1 énergie ce tour).
