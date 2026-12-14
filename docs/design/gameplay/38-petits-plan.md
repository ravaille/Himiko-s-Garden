# Les Petits (bêtes) : cadre et lots D / C

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Archétype « Petits » (type `small`, anciennes souris + clins d'œil Disney et Kung Fu Panda, sans copier les noms). Cible : 50 à 60 cartes. Statut : terminé, 55 cartes (D 19, C 14, B 11, A 7, S 4). Source des décisions : Romain.

## 1. Cadre voulu
Beaucoup de cartes à **0, 1 et 2 PA** (plus que les autres archétypes), fragiles seules, fortes en nombre. Les piliers :
1. **Les essaims** : les **insectes** (type `insect`) et les **rats** (type `rat`) invoquent des copies d'eux-mêmes quand d'autres sont déjà là.
2. **Les cachettes** : des bâtiments (arbres, buissons) abritent le Petit posé sur leur case.
3. **Les métamorphoses** : Têtard → Grenouille, Chenille → Papillon (action `transform`).
4. **L'évolution** (Sage Tortue, Général A) : 3 cartes de même coût en jeu → l'une devient un Petit de coût +1 et de même tier.
5. **Le poison des souris** (déjà là), plus les abeilles.
**Garde-fou (Romain)** : tout ne doit pas s'articuler autour du Sage Tortue ; d'autres Généraux et d'autres gameplays suivront (arbres, essaims, rats...).

## 2. Règles codées
- **Insecte** : à la pose, si un autre insecte est en jeu, **2 copies** (jetons) rejoignent l'insecte posé ; leurs effets de pose se déclenchent, mais elles n'essaiment pas à leur tour. Les jetons et la Reine des abeilles n'ont pas ce passif.
- **Rat** : pareil avec **au moins 2 autres rats** en jeu (interprétation : Romain a écrit « si 2 présent » ; à corriger si c'était « 1 autre »). Cartes : Petit chef rat, Rat pestiféré (qui gagne ce passif).
- **Cachette** (`shelter`) : un `small` sur la même case qu'un bâtiment abri ne subit aucun dégât ; le bâtiment perd **5 PV par coup** à la place (Romain : pas d'invulnérabilité). Les effets du propriétaire lui-même (sacrifice, `eat`...) ne sont pas absorbés. Le Buisson d'épines renvoie 8 dégâts à l'attaquant.
- **Évolution** (`evolve`) : au début de ton tour, si 3 cartes (autres que le Général) ont le même coût, l'une, au hasard, est remplacée par une créature `small` de coût +1 et de même tier (jetons et Généraux exclus ; rien si aucune ne convient). Le réservoir est la collection (`setEvolvePool`). Un test liste les « culs-de-sac » : à ce jour seulement les colonels de coût 4 (à remplir en B).
- **Lecture des stats (Romain)** : une carte qui n'a pas de passif de double pose est **près de la limite haute de son tier** (D : 20 PV+ATQ par PA) ; les insectes et rats, qui se multiplient, sont plus bas.

## 3. Lot D (14 cartes)
| Carte | Coût | ATQ/PV | Effet |
|---|---|---|---|
| Fourmi ouvrière, Moustique (poison 1) | 0 | 5/5 | insectes |
| Têtard | 0 | 2/5 | après 2 tours : Grenouille (14/12, coût 1) |
| Campagnol | 1 | 10/10 | - |
| Hamster / Escargot | 1 | 4/16 / 3/17 | défensive / gardien |
| Moineau | 1 | 13/7 | assassin, Célérité |
| Criquet (Célérité), Coccinelle (mort : +5 PV au roi), Abeille ouvrière (mort : 5 dégâts au tueur) | 1 | 9/6, 7/8, 8/7 | insectes |
| Taupe | 2 | 24/16 | assassin |
| Tortue | 2 | 6/34 | défensive (haut de la fourchette D, tournée PV) |
| Chauve-souris | 2 | 18/14 | assassin, vol de vie |
| Blaireau | 3 | 28/30 | (maillon D de l'évolution 2 → 3) |

## 4. Lot C (12 cartes) et Général A
| Carte | Type / grade | Coût | ATQ/PV | Effet |
|---|---|---|---|---|
| Pommier | bâtiment | 2 | 0/24 | cachette ; chaque début de tour le Petit abrité gagne +3/+3 |
| Buisson d'épines | bâtiment | 1 | 0/18 | cachette (renvoie 8 dégâts) ; 8 dégâts à qui l'attaque |
| Chenille | insecte | 1 | 8/8 | après 2 tours : Papillon (22/14, Célérité, coût 2) |
| Triplés de campagnol | créature | 1 | 7/7 | invoque 2 jetons Triplé de campagnol (5/5, coût 1) |
| Panda gourmand | créature | 2 | 24/22 | Multihit 2 |
| Mante religieuse | insecte | 2 | 22/16 | assassin ; quand elle tue : +6 ATQ |
| Petit chef rat | rat | 1 | 10/10 | pioche 1 à la pose (donc 3 pioches avec ses copies) |
| Écureuil prévoyant | créature | 1 | 12/10 | à la mort : pioche 1 |
| Hérisson | créature | 2 | 16/24 | quand on l'attaque : 6 dégâts à l'attaquant |
| Petit maître roux | **lieutenant** | 3 | 28/36 | aura : les Petits de coût ≤ 1 gagnent +5 ATQ |
| Souris détective | **colonel** | 3 | 26/38 | chaque début de tour : tire un Petit de la pioche (Romain : à chaque tour, et colonel) |
| Reine des abeilles | **colonel** | 4 | 20/38 | chaque début de tour : 1 Abeille (jeton 0 PA, 6/3, Célérité, poison 2) |
| **Sage Tortue millénaire** | **Général A** | 4 | 28/70 | évolution (ci-dessus) |

## 5. Lot B codé (10 cartes)
Validé par Romain. Correction de méthode : **un B vaut 25 à 30 points (ATQ+PV) par PA, souvent avec un passif** (doc 15) ; mon intro « B plus bas, vers 17-19 » était fausse. Le Gardien du bosquet soigne **4** PV (et non 8). Romain avait aussi précisé : sur la limite basse c'est acceptable, mais pas trop loin de 15 à 20 pour les D.
| Carte | Type / grade | Coût | ATQ/PV | Effet |
|---|---|---|---|---|
| **Gardien du bosquet** | **Général B** | 5 | 40/100 | à la pose : Pommier + Buisson en main ; chaque début de tour : soigne tes bâtiments de 4 et ajoute un Buisson en main |
| Chêne creux | bâtiment | 3 | 0/40 | cachette pour sa case **et les 2 voisines** (5 PV par coup) |
| Termitière | bâtiment | 3 | 0/30 | chaque début de tour : 1 Termite (jeton insecte 1 PA, 7/7) |
| Opossum | créature | 2 | 24/28 | Revive 1 |
| Pique-bœuf | créature | 2 | 26/26 | symbiose : prédateurs et herbivores voisins +10/+10 |
| Les Sauveteurs | créature | 2 | 26/26 | invoque le jeton Partenaire (2 PA, 12/12) |
| Ver de terre | créature | 1 | 14/14 | à la mort : 2 Vers (jeton 1 PA, 5/5) |
| Maître panda | **lieutenant** | 3 | 40/38 | Multihit 3 |
| Roi des rats | **colonel** | 4 | 48/56 | aura : rats +8 ATQ ; un rat posé fait piocher 1 (1×/tour) |
| Appel de la ruche | sort | 3 | - | 3 Abeilles (jetons) |
Moteur : sélecteur `ownBuildings`, `shelter.adjacent`. Test d'évolution : les culs-de-sac restants sont les cartes de coût 4 (Reine des égouts, Reine des abeilles, Roi des rats).

## 6. Lot A codé (6 cartes) + Grande migration (S) et règle Multihit
**Règle Multihit (Romain)** : on **compte chaque coup** : points = (ATQ × coups + PV) / coût, avec **+10 à +20 %** de marge sur la fourchette du tier. Retouchés : Panda gourmand (C) 18/20, Maître panda (B) 22/36, Renard à deux queues (D) 14/18.
| Carte | Type / grade | Coût | ATQ/PV | Effet |
|---|---|---|---|---|
| **Mère fourmilière** | **Général A** (insecte) | 5 | 50/110 | **depuis le deck** : chaque insecte gagne +2/+2 par insecte en jeu ; **sur le plateau** : chaque début de tour, une Fourmi ouvrière (0 PA) est ajoutée à ta main (à jouer ou à sacrifier) |
| Toile géante | bâtiment | 3 | 0/40 | l'ennemi posé en face est empoisonné (10 × 3 tours) et perd 50 % d'ATQ (déclencheur `enemyPlayFacing` ouvert aux bâtiments) |
| Araignée tisseuse | créature | 4 | 34/62 | Poison 8, Multihit 2 |
| Maître grue | **lieutenant** | 3 | 44/42 | Célérité ; esquive 1 coup par tour |
| Panda élu | **colonel** | 5 | 20/75 | Multihit 4 ; +10/+10 à chaque mort infligée |
| Colibri | créature | 2 | 14/24 | Célérité, Multihit 3 |
| **Grande migration** | sort **S** | 4 | - | chacun de tes Petits évolue (coût +1, même tier) ; action `evolve` avec `all` |
Choix à confirmer : la génération de Fourmi se fait **sur le plateau** seulement (depuis le deck, ce serait une main infinie gratuite) ; seule l'aura marche depuis le deck.

## 7. Lot S codé (3 cartes) : les Petits sont terminés (55 cartes)
Validé par Romain. Rappel : un S vaut 35+ points par PA (Multihit compté coup par coup).
| Carte | Type / grade | Coût | ATQ/PV | Effet |
|---|---|---|---|---|
| **Le Joueur de flûte** | **Général S** (rat) | 6 | 60/150 | **depuis le deck** : les effets de pose des rats se déclenchent 2 fois (`echo`) |
| Ver des sables | créature | 6 | 45/125 | Spectral (ciblable seulement par des cartes spectrales), Multihit 2 : (90 + 125) / 6 = 35,8 |
| **L'Arbre-monde** | bâtiment | 5 | 0/90 | cachette pour **tous** les Petits (3 PV par coup sur le bâtiment) ; chaque début de tour : Petits +2/+2, il se soigne de 6 |
Moteur : `shelter.all`. Grande migration (S) est la 4e carte S.
