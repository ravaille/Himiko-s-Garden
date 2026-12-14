# Archétype Samouraïs (deck d'Olga et deck du joueur) — brouillon

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> ⚠ **Mise à jour 2026-12-02** : le deck de départ de Tomoe n'a plus aucun gradé : voir [21-decks-de-depart.md](21-decks-de-depart.md).

> Source : brouillon de Romain (2026-12-02) + **propositions de Claude (🟡 à valider)**. Cartes codées (`src/data/samurai.ts`).
> **Décisions de Romain (2026-12-02)** : Takeko = +5 ATK / +5 PV à chaque mort d'un allié ; Hideyoshi pioche **sans limite** quand un samouraï est posé ; **contrainte de deck : uniquement pour Nobunaga** (que des samouraïs) ; **Olga est la seule à avoir Nobunaga** (le joueur ne l'aura que bien plus tard) ; la Célérité ne coûte pas de stats en plus (la puissance d'Olga est délibérée) ; les Généraux proposés par Olga au joueur sont **Tomoe Gozen, Xol Tol Ok, Sylfur + 2 autres** (les autres personnages sont des colonels et lieutenants).
> Bases : les samouraïs jouent sur **Bushido** et la **force brute**. Olga a des cartes rares à la force brute très élevée.
> Barème : D 15-20 pts/énergie · C 20-25 (ou 20 + passif) · B 25-30 · A ~30 · S 35+. Les valeurs de Bushido et de Célérité ne sont pas encore mesurées : à simuler.

## Généraux (Romain)
- **Nobunaga, le shogun** (maître du deck d'Olga) : tous les samouraïs gagnent **Célérité** s'ils ont **Bushido** (délibérément très fort). Proposition : coût 6, 40/90.
- **Tomoe Gozen, la juste** (offerte par Olga au joueur) : quand un samouraï tue une cible, il se soigne de 10 PV. Proposition : coût 5, 30/70.
- **Toyotomi Hideyoshi, le charmeur** : effet à définir. Deux pistes : (A, **choisi, sans limite**) *quand tu poses un samouraï, pioche 1* ; (B) *+1 énergie au début de ton tour si tu as 3 samouraïs ou plus* (le paysan devenu seigneur). Je recommande A : le « charme » attire les cartes.

## Colonels (traits de Romain → personnalité de jeu)
| Carte | Trait | Personnalité | Coût, stats | Effet proposé |
|---|---|---|---|---|
| **Tokugawa Ieyasu, le patient** | patient | Défensif | 4, 15/60 | Tes samouraïs gagnent +10 PV (aura). |
| **Takeda Shingen, le tigre de Kai** | méthodique | Stratège (tu lui donnes ses cibles) | 5, 25/55 | Avec 3 samouraïs ou plus, tes samouraïs gagnent +10 ATK (la « formation »). |
| **Uesugi Kenshin, le dragon d'Echigo** | pieux | Brave, Bushido | 5, 40/40 | Quand il tue une carte, il soigne ton Roi de 20. |
| **Hojo Masako** | autoritaire, stratège | Stratège | 4, 15/45 | Les samouraïs voisins gagnent Bushido (donc Célérité avec Nobunaga). |

## Commandants / Lieutenants
| Carte | Trait | Personnalité | Coût, stats | Effet proposé |
|---|---|---|---|---|
| **Tachibana Ginchiyo** | fière, indépendante | Neutre | 3, 35/25 | +20 ATK tant qu'aucun allié n'est adjacent. |
| **Date Masamune** | impulsif | Berzerk, Célérité | 3, 40/15 | — (pure agressivité). |
| **Nakano Takeko** | loyale, combative | Fidèle, Bushido | 3, 25/30 | +5 ATK / +5 PV à chaque mort d'un allié. |
| **Komatsuhime** | courageuse, incorruptible | Brave, Bushido | 3, 20/30 | Résurrection (1) : revient une fois avec ses PV complets. |

## Unités
| Carte | Coût | Stats | Particularité | Tier |
|---|---|---|---|---|
| Ashigaru | 1 | 10/8 | Bushido | D |
| Archer ashigaru | 2 | 24/12 | Lâche | D |
| Samouraï errant | 2 | 22/16 | Bushido | D |
| Garde de clan | 2 | 12/26 | Gardien | D |
| Cavalier | 3 | 34/24 | Bushido | D |
| Moine guerrier (sōhei) | 3 | 18/40 | Gardien | D |
| Porte-étendard | 2 | 14/14 | adjacents : +5 ATK (aura) | C |
| Cavalier d'élite | 3 | 36/30 | Bushido, Célérité | C |
| Ronin vengeur | 3 | 30/32 | Rancunier, Bushido | C |
| Maître d'armes | 4 | 40/55 | Bushido | C |
| Arquebusier | 3 | 45/30 | Lâche | B |
| Garde de bannière | 4 | 50/55 | Bushido | B |
| **Garde du shogun** | 4 | 60/60 | Bushido | A (Olga) |
| **Champion de Sekigahara** | 5 | 80/75 | Bushido, Célérité | A (Olga) |
| **Hachiman, dieu de la guerre** | 6 | 120/100 | Bushido | S (récompense de quête) |

## Bâtiments et sorts
- **Dojo** (2 énergie, 0/15, C) : chaque tour, la carte sur sa case gagne +5 ATK.
- **Château** (4 énergie, 0/40, B) : chaque tour, soigne de 15 la carte sur sa case.
- **Cri de guerre** (3, C) : tous tes samouraïs gagnent +5 ATK définitivement.
- **Pluie de flèches** (4, B) : 10 dégâts à tous les ennemis.
- **Rassemblement** (3, C) : pioche 2, soigne ton Roi de 20.
- Katana béni (existe déjà : +10 ATK, équipement).
- *Duel d'honneur* (3, B) : une de tes cartes affronte un ennemi (idée à préciser, il faudra une nouvelle mécanique).

## Deck d'Olga (esquisse)
Nobunaga + Ieyasu + Kenshin + 4 commandants + Garde du shogun et Champion de Sekigahara (A) + Garde de bannière et Maître d'armes + Porte-étendard + Dojo + Cri de guerre : ~30 pts/énergie en moyenne, **à calibrer par simulation** (victoire du joueur : très difficile, mais pas impossible avec Tomoe).

## Mécaniques à ajouter au moteur
- Donner un **mot-clé** par aura (Célérité aux Bushido, Bushido aux voisins).
- Déclencheur « un allié tue une carte » + sélecteur « celui qui a tué ».
- Déclencheur « un allié est posé ».

## Implémentation (2026-12-02) — `src/data/samurai.ts`
✅ Tout est codé et testé, avec les nouveautés moteur : mot-clé donné par aura (Célérité aux Bushido, Bushido aux voisins), déclencheurs « un allié tue » / « un allié est posé », sélecteur « celui qui a tué », filtre sur les bonus ponctuels. Voir BALANCE.md n°6 pour les résultats de simulation.

## Questions pour Romain (réponses ci-dessus)
1. Le Général a-t-il une contrainte de deck (que des samouraïs) ?
2. Tomoe est offerte par Olga : le choix de 5 Généraux de l'intro change-t-il (5 samouraïs différents, ou un seul : Tomoe) ?
3. Les samouraïs de Nobunaga ont Célérité + Bushido : veux-tu que Célérité rende le Bushido plus cher en stats (je mesurerai) ?

## Cartes rares d'Olga (clones, 2026-12-02)
Ashigaru du shogun (1, 15/11), Samouraï du shogun (2, 29/22), Cavalier cuirassé (3, 43/36), Cavalier du shogun (3, 44/36, Célérité), Maître d'armes du shogun (4, 54/49) : même idée qu'une carte commune, bien plus de stats brutes (tier B/A). Olga gagne 94-97 % (BALANCE.md n°7).
