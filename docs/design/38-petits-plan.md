# Les Petits (bêtes) : cadre et lots D / C

> Archétype « Petits » (type `small`, anciennes souris + clins d'œil Disney et Kung Fu Panda, sans copier les noms). Cible : 50 à 60 cartes. Statut : lots D et C codés (2026-12-09), B / A / S à venir. Source des décisions : Romain.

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
