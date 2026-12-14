# Samouraïs : lot 1, 9 cartes de tier C non gradées

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> 🟡 Proposition de Claude (2026-12-05), à valider ou corriger par Romain. Objectif : combler les 9 C non gradés manquants ([31](../economie/31-sets-et-objectifs-de-cartes.md)).
> Principe : des cartes qui renforcent les decks existants avec ce qui leur manque, des personnalités variées, quelques sorts et un bâtiment. Doublons supprimés (Ashigaru 20/20 et Samouraï errant 22/18, cartes de test).

| # | Carte | Coût | ATQ/PV | Pts/éner. | Personnalité | Effet | Deck qui en profite |
|---|---|---|---|---|---|---|---|
| 1 | **Lancier ashigaru** | 2 | 25/22 | 23,5 | Assassin | Perforant | Lyn, Tomoe |
| 2 | **Messager du clan** | 1 | 10/10 | 20 | Passif | À la pose : pioche 1 | Hippo, Confu, Tomoe |
| 3 | **Gardienne du sanctuaire** | 3 | 24/46 | 23,3 | Défensif | Fin de tour : soigne l'allié le plus blessé de 8 | Lyn, Tomoe |
| 4 | **Archer à cheval** | 3 | 36/34 | 23,3 | Lâche | Célérité | Lyn, Olga |
| 5 | **Samouraï enragé** | 2 | 30/20 | 25 | Berserk | Quand il est touché : +5 ATQ | Lyn, Tomoe |
| 6 | **Forgeron de sabres** | 3 | 25/35 | 20 | Fidèle | **Chaque tour** : un allié au hasard gagne +10 ATQ et +5 PV | Confu, Hippo |
| 7 | **Entraînement matinal** (sort) | 1 | - | - | - | Un allié : +12 ATQ, +10 PV | Tomoe, Lyn |
| 8 | **Leçon du sensei** (sort) | 3 | - | - | - | Un ennemi : 28 dégâts, soigne ton roi de 12 | Confu, Hippo |
| 9 | **Tour de guet** (bâtiment) | 2 | 0/25 | - | - | Quand l'emplacement est attaqué : 10 dégâts à l'attaquant | Hippo, Confu |

✅ Validé et implémenté le 2026-12-05 (`src/data/samurai.ts`), tier C. Corrections de Romain : Messager 10/10, Forgeron 25/35 avec effet à chaque tour. Les cartes sont dans la collection, pas encore dans les decks de champions (leur équilibrage reste à l'identique).
Zones de tier : D 15 à 20, C 20 à 25 (ou 20 + passif), B 25 à 30, A ~30, S 35+.

# Lot 2 : 5 gradés de tier B (✅ validé et implémenté le 2026-12-05)

Règle de Romain : ambitieux sur les stats **ou** sur le passif, pas les deux ; coûts étalés (1 à 5) avec des cartes à 1-2 énergie qui semblent fortes ; jamais de gradé sans effet. Contrôle des doublons avec [LISTE-DES-CARTES.md](../../generated/LISTE-DES-CARTES.md) (Okita Soji et Miyamoto Musashi existent déjà chez les Ronins, d'où les remplaçants).

| Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|
| **Saitō Hajime, le loup de Mibu** | Lieutenant | 1 | 20/10 | Assassin | Célérité |
| **Hijikata Toshizō, le vice-commandant démon** | Lieutenant | 2 | 22/24 | Finisseur | Quand il tue une carte, il attaque une seconde fois |
| **Honda Tadakatsu, la lance jamais blessée** | Lieutenant | 3 | 26/52 | Gardien | Début de tour : se soigne et soigne ses alliés de 12 |
| **Sanada Yukimura, le dernier héros** | Colonel | 4 | 25/50 | Stratège | Quand un autre samouraï est posé : 10 dégâts au roi ennemi |
| **Minamoto no Yoshitsune, le prodige** | Colonel | 5 | 48/95 | Brave | Célérité (28,6 pts) |

Honda : ses stats baissent (30/60 → 26/52) parce qu'il a maintenant un passif de soin.
Noms de Romain encore disponibles pour de futures cartes : Hideyoshi (autre général) ; colonels Ieyasu, Shingen, Kenshin, Masako et commandants Ginchiyo, Masamune, Takeko, Komatsuhime (déjà faits : voir la liste).

# Lot 3 : 7 cartes A et 4 cartes S (✅ validé et implémenté le 2026-12-06)

Objectif de Romain : 10 A et 5 S pour les Samouraïs, moitié gradés, moitié non gradés, 1 à 2 sorts en A et un en S. Résultat : A = 10 (5 gradés, 5 non gradés), S = 5 (2 gradés, 3 non gradés).
Corrections de Romain appliquées : passifs du Héraut et de Jūbei échangés, Héraut doublé et coût 2, Ōishi +20, Kawanakajima « tous les samouraïs attaquent » avec coût +1, Armure renommée, Kiyomori refait (« pour chaque mort »), Vent divin renommé.

| Tier | Carte | Grade | Coût | ATQ/PV | Personnalité | Effet |
|---|---|---|---|---|---|---|
| A | **Héraut du shogun** | - | 2 | 28/32 | Fidèle | Quand il est touché : 15 dégâts à l'attaquant |
| A | **Yagyū Jūbei, l'œil unique** | Lieutenant | 2 | 20/40 | Rancunier | À la pose : tous les samouraïs alliés gagnent +10 ATQ |
| A | **Ōishi Kuranosuke, chef des quarante-sept** | Colonel | 3 | 30/54 | Fidèle | Quand un samouraï allié meurt : tous les samouraïs alliés, lui compris, gagnent +20 ATQ |
| A | **Saigō Takamori, le dernier samouraï** | Colonel | 4 | 44/64 | Brave | Quand il meurt : tous les samouraïs alliés gagnent +15 ATQ et +15 PV |
| A | **Minamoto no Yoritomo, le premier shogun** | Général | 5 | 40/90 | Stratège | Début de tour : pioche un samouraï du deck. Deck 100 % samouraï |
| A | **Grande cérémonie du thé** (sort) | - | 3 | - | - | Soigne tous les alliés de 20, +10 PV, pioche 1 |
| A | **Charge de Kawanakajima** (sort) | - | 5 | - | - | Tous les samouraïs alliés attaquent une seconde fois |
| S | **Le Vétéran des mille batailles** | - | 3 | 45/75 | Brave | Bushido, revient 1 fois avec tous ses PV |
| S | **Hōjō Tokimune, le vainqueur des Mongols** | Colonel | 5 | 45/90 | Défensif | Samouraïs alliés +10 ATQ et +10 PV ; quand un allié meurt : soigne ton roi de 20 |
| S | **Taira no Kiyomori, le maître de la mer** | Général | 7 | 50/100 | Stratège | Perforant. Pour chaque carte qui meurt, alliée ou ennemie : +5 ATQ et +10 PV. Deck 100 % samouraï |
| S | **Massacre divin** (sort) | - | 6 | - | - | Détruit toutes les cartes ennemies |

Notes d'interprétation (à corriger si besoin) : « échange PV et DMG » appliqué au Héraut doublé (32/28 devient 28/32) ; « Ōishi +20 » lu comme « le bonus devient +20 ATQ » (au lieu de +6) ; le Vétéran « revient » seulement s'il meurt au combat ou par un effet de son camp (règle existante de Revive).
Moteur : l'action `extraAttack` accepte maintenant des cibles (`to`, `where`).
