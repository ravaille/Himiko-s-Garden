# Ronins : plan de complétion et lot 1 (tier C)

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Méthode identique aux Samouraïs ([32](32-samourais-lot-1.md)) : un lot par tier, Claude propose, Romain ajuste, puis implémentation et tests. Objectifs : [31](../economie/31-sets-et-objectifs-de-cartes.md). Identité de l'archétype : [19](19-archetype-ronins.md) (isolés, duels, érosion de l'ennemi chez Full Crate).

## État de départ (2026-12-06)
Ronins = 38 cartes, D/C/B/A/S = 25/7/6/0/0 ; non gradés 25/2/0/0/0 ; gradés 0/5/6/0/0.

## Plan (calqué sur les Samouraïs)
| Lot | Contenu | Cartes |
|---|---|---|
| 1 | C : 8 non gradés + 5 gradés (pour atteindre 10 C non gradés et 10 C gradés) | 13 |
| 2 | B : 6 non gradés (pour atteindre 6 non gradés et 6 gradés) | 6 |
| 3 | A (5 gradés, 5 non gradés dont 1 à 2 sorts) et S (2 à 3 gradés, 2 à 3 non gradés dont 1 sort) | 15 |
Total visé : 72 cartes. À valider : l'objectif A/S est-il le même que les Samouraïs (10 A et 5 S) ?

## Lot 1 : 13 cartes C (✅ validées et implémentées le 2026-12-06)

| # | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| 1 | **Pèlerin du Tōkaidō** | - | 1 | 12/12 | Passif | Isolé : +10 ATQ |
| 2 | **Chasseur de primes** | - | 2 | 24/22 | Finisseur | Quand il tue une carte : pioche 1 |
| 3 | **Archer solitaire** | - | 2 | 28/20 | Lâche | Isolé : +12 ATQ |
| 4 | **Garde du pont** | - | 3 | 24/46 | Gardien | Quand il est attaqué : **10** dégâts à l'attaquant |
| 5 | **Épéiste aveugle** | - | 3 | 28/26 | **Berserk** | Multihit 2. Isolé : +10 ATQ |
| 6 | **Ronin aux mille cicatrices** | - | 4 | 30/60 | Défensif | Régénère **10** PV par tour. Isolé : +12 ATQ |
| 7 | **Coup au poignet** (sort) | - | 1 | - | - | Un ennemi perd 15 ATQ pour de bon |
| 8 | **Auberge du bord de route** (bâtiment) | - | 2 | 0/15 | - | Début de tour : soigne ton roi de **10** |
| 9 | **Sakamoto Ryōma, le ronin du Tosa** | Lieutenant | **1** | **10/20** | Fidèle | À la pose : pioche 1 (écart de stats voulu à cause du Fidèle) |
| 10 | **Okada Izō, le tueur** | Lieutenant | 3 | 36/26 | Assassin | Quand il attaque : 20 dégâts à la carte en face ; **s'il n'y en a pas, pioche 1** (choix de Romain : B puis C, un assassin vise toujours le roi) |
| 11 | **Yamaoka Tesshū, le maître sans épée** | Lieutenant | 3 | 24/**48** | Fidèle | Début de tour : +4 ATQ pour de bon |
| 12 | **Kawakami Gensai, le tueur sans pitié** | Colonel | 4 | 30/46 | Assassin | **Début de tour** : les autres ronins alliés gagnent +5 ATQ pour de bon |
| 13 | **Nakaoka Shintarō, l'organisateur** | Colonel | 5 | 36/60 | Stratège | Quand un ronin allié tue une carte : pioche 1 |

Tier C pour toutes. Code : `src/data/ronins.ts`, tests : `src/core/ronin-batch.test.ts`.

## Lot 2 : B et A (✅ validé et implémenté le 2026-12-06)

Décisions de Romain : Musashi et Kojiro passent de B à **A** puis à **S** (« les deux grands noms ») avec des stats boostées : Musashi 20/100, Kojiro 40/90. Loup du col et Tigre du Tōkaidō supprimés (pas originaux, « loup » pour les Bêtes). Takasugi devient non gradé. Katsu reçoit un passif original. Deux sorts A ajoutés.

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| A | **Apprenti sans maître** | - | 1 | 16/14 | Rancunier | Isolé : +10 ATQ |
| A | **Seppuku** (sort) | - | 3 | - | - | Détruit un de tes ronins ; tous les ennemis perdent la moitié de leur attaque |
| A | **Dernière bataille** (sort) | - | 4 | - | - | Un de tes ronins défie tous les ennemis un à un (il frappe en premier) ; il récupère 10 PV après chaque victoire et s'arrête s'il meurt |
| B | **Conteur de la route** | - | 1 | 8/10 | Passif | Début de tour : pioche 1 |
| B | **Spadassin aux deux lames** | - | 2 | **20**/24 | Brave | Multihit 2. Isolé : +10 ATQ |
| B | **Duel d'honneur** (sort) | - | 2 | - | - | Duel à mort ; ton ronin récupère 25 PV et tu pioches 1 |
| B | **Lame fulgurante** (sort) | - | **3** | - | - | Un ronin gagne +20 ATQ pour de bon et attaque tout de suite |
| B | **Ronin du crépuscule** | - | 3 | 42/36 | Brave | Bushido. Isolé : +16 ATQ |
| B | **Takasugi Shinsaku, le tigre de Chōshū** | - | 2 | 24/26 | Brave | À la pose : 20 dégâts à une carte ou au roi ennemi au hasard |
| B | **Ermite des neiges** | - | 2 | 18/24 | Défensif | Début de tour, s'il est isolé : +10 ATQ et +10 PV pour de bon |
| B | **Bourreau de Kyōto** | - | 4 | 44/40 | Finisseur | Quand il tue une carte : 20 dégâts au roi ennemi |
| B | **Chiba Shūsaku, le maître de l'Hokushin** | Lieutenant | 2 | 24/26 | Brave | Chaque fois que tu lances un sort : +6 ATQ pour de bon |
| B | **Katsu Kaishū, le maître de la mer** | Colonel | 4 | 28/56 | Stratège | **À sa mort : aucune carte alliée (roi compris) ne peut mourir jusqu'à la fin du tour** |

Moteur : actions `scaleAttack` (pourcentage de l'attaque), `duelChain` (duel contre tous les ennemis) et `preventDeaths` (les PV s'arrêtent à 1 pour le tour en cours ; le roi aussi).
Interprétations : Seppuku et Dernière bataille ne ciblent que des ronins (comme les autres sorts de l'archétype).

## Lot 3 : 6 cartes A + 1 carte S (✅ validé et implémenté le 2026-12-06)

Après la montée de Musashi et Kojiro en S : A = 3 non gradés au départ. Corrections de Romain : Yamada passe en **S** (la destruction touche aussi le bâtiment en face), le fantôme descend à 20 d'attaque, les jumeaux apparaissent en symétrie. Le trou laissé par Yamada côté A n'est pas remplacé.

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| A | **Kiyokawa Hachirō, le chef des rōshi** | Général | 4 | 30/70 | Brave | Depuis le deck : chaque ronin allié gagne +8 ATQ et +8 PV pour de bon quand il tue une carte |
| A | **Diogène, le cynique au tonneau** | Colonel | 3 | 24/50 | Défensif | Début de tour : la carte ennemie en face perd la moitié de son attaque |
| A | **Takechi Hanpeita, le roi des assassins** | Colonel | 5 | 40/70 | Assassin | Quand il attaque : 30 dégâts supplémentaires au roi ennemi |
| A | **Hōzōin Inshun, la lance en croix** | Lieutenant | 2 | 34/30 | Brave | Perforant. Isolé : +10 ATQ |
| A | **Le fantôme de Kyōto** | - | 2 | **20**/22 | Brave | Spectral. Isolé : +12 ATQ |
| A | **Les jumeaux de la route** | - | 3 | 24/22 | Lâche | À la pose : une copie apparaît **sur la case symétrique** (si libre). Isolé : +14 ATQ |
| **S** | **Yamada Asaemon, l'exécuteur du shogun** | Lieutenant | 3 | 28/32 | Rancunier | À la pose : détruit la carte ennemie en face **et le bâtiment ennemi de cette case** |

Moteur : sélecteur `facingBuilding`, option `mirror` de l'action `duplicate` (la copie ne se duplique pas elle-même).

## Lot 4 : 2 cartes S non gradées (✅ validé et implémenté le 2026-12-06)

| Carte | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|
| **Le Sans-Nom** | 3 | 60/45 | Brave | Bushido. Isolé : +30 ATQ (soit 90 d'attaque) |
| **Il ne peut en rester qu'un** (sort) | 5 | - | - | Tes ronins et les cartes ennemies s'affrontent de gauche à droite : le premier ronin défie le premier ennemi en duel à mort (il frappe en premier) ; le survivant défie la carte suivante de l'autre camp et frappe en premier ; jusqu'à ce qu'un camp n'ait plus de cartes |

Précisions : seuls les ronins alliés participent ; aucun soin entre les duels (les blessures restent) ; si un ronin gagne, il défie l'ennemi suivant, si c'est l'ennemi qui gagne, il défie le ronin suivant. Moteur : action `duelLine`.

Résultat : les Ronins sont à 73 cartes, 5 S (3 gradés, 2 non gradés), objectif atteint.
