# Archétype Ronins (les duellistes) — brouillon

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> ⚠ **Mise à jour 2026-12-02** : seul Himura est Général de départ, le deck n'a plus de gradés, nouvelle commune Yojimbo : voir [21-decks-de-depart.md](21-decks-de-depart.md).

> Source : idées de Romain (2026-12-02) + **propositions de Claude (🟡 à valider)**. Code : `src/data/ronins.ts`.
> **Décisions de Romain** : les ronins veulent **personne à côté d'eux**, et les duels sont créés **uniquement par les magies** (et la riposte de Kojiro) : il n'y a **pas de statut « en duel »** sur le plateau. Les ronins ne sont **pas forcés d'être alignés**. Une magie de duel se joue en **deux clics** : ton ronin, puis l'ennemi. Musashi : pas de limite de coups, il perd en force quand le terrain se remplit. Kenshin : chaque ronin peut le faire **une fois par tour**. Kojiro : Multihit (2), Rancunier, riposte = duel à mort. Ittosai : très peu de PV. Himura (le Kenshin des ronins) est bien le vagabond du manga. Les deux colonels sont validés.

## Identité
- **Isolé** = aucune carte alliée adjacente. C'est le seul « statut » : chaque ronin gagne de l'ATK quand il est isolé (passif, recalculé en continu).
- Peu d'unités, chères en stats, espacées ; les magies de duel font le reste.
- **Point faible** : les essaims (Squelettes) et les effets de zone.
- L'IA de simulation sait espacer les cartes qui veulent être isolées (`creatureSlot` dans `ai.ts`) : sans cela, les ronins étaient à 25-30 %.

## Mécaniques ajoutées au moteur
- **Duel à mort** (action `duel`) : le « combattant » frappe en premier, puis ils échangent leurs coups jusqu'à la mort de l'un d'eux. Coups simples (Vol de vie et Bushido s'appliquent) ; **pas d'événement « attaque »** pendant un duel, donc un duel ne peut pas en déclencher un autre.
- **Magies à deux cibles** : `target: "duel"` (un allié qui respecte `filter`, puis un ennemi) ; `playCard(..., choice, choice2)`, sélecteur `chosen2`. L'interface demande les deux clics ; l'IA essaie toutes les paires.
- **Déclencheur « attaquée »** (`attacked`) : avant que le coup arrive. Si la carte attaquée tue l'attaquant dans un duel, le coup n'a pas lieu.
- **Esquive** (`evade`) : annule le prochain coup visant la carte (Ittosai : une fois par tour).
- **Multihit supplémentaire** (`grantMultihit`) : + N coups, N pouvant dépendre du jeu (compteur `ownFreeSlots` = cases vides de ton terrain).
- **Ordres** (`grantOrders`) : le joueur peut ordonner la cible de cartes qui ne sont pas Stratèges (Munenori).
- **Attaque supplémentaire** (`extraAttack`) ; compteurs `chosenIsolated` (magies) ; valeur `chosenAttack` (« ta lame est ma lame »).
- Un buff négatif ne fait pas descendre l'ATK sous 0.

## Généraux (le joueur en choisit un par deck)
| Carte | Trait | Personnalité | Coût, stats | Effet |
|---|---|---|---|---|
| **Miyamoto Musashi** | pragmatique, imprévisible | Berzerk | 5, 12/60 | Frappe **1 fois de plus par case vide** de ton terrain (jusqu'à 7 coups). |
| **Sasaki Kojiro** | orgueilleux, gracieux | Rancunier, Multihit (2) | 5, 25/50 | Quand il est attaqué : **duel à mort** avec l'attaquant (il frappe en premier). |
| **Himura Kenshin** (offert au joueur) | vagabond | Brave | 4, 25/60 | Un ronin de coût **inférieur à 4**, **isolé**, qui **tue**, **attaque une 2ᵉ fois** (1×/tour par ronin ; effet depuis le deck). |

## Colonels (2 max par deck)
| Carte | Personnalité | Coût, stats | Effet |
|---|---|---|---|
| **Tsukahara Bokuden, le serein** | Défensif | 4, 10/55 | Au début de ton tour, l'ennemi en face perd 5 ATK (la maîtrise, pas la force). *Proposition de Claude, réécrite sans « statut de duel ».* |
| **Yagyu Munenori, le calculateur** | Stratège | 4, 20/40 | **Tu choisis la cible** de tes ronins (comme un Stratège). |

## Lieutenants (4 max par deck)
| Carte | Personnalité | Coût, stats | Effet |
|---|---|---|---|
| **Okita Soji, le prodige** | Brave, Multihit (3) | 3, 8/16 | Estoc en trois temps (de petits coups ; les magies le rendent fort). |
| **Ito Ittosai, l'implacable** | Brave | 3, 24/6 | **Esquive la première attaque de chaque tour** ; très peu de PV en contrepartie. |

*(Le lieutenant dupliqué dans ton message a été compris comme un copier-coller.)*

## Ronins (unités) — tous « isolés : +ATK »
| Carte | Coût | Stats | Mots-clés | Bonus isolé |
|---|---|---|---|---|
| Ronin vagabond | 1 | 8/7 | — | +8 ATK |
| Duelliste | 2 | 14/11 | Bushido | +11 ATK |
| Spadassin errant | 2 | 8/10 | Multihit (2) | +5 ATK |
| Lame solitaire | 3 | 22/15 | Bushido | +16 ATK |
| Escrimeur de l'ombre | 3 | 13/13 | Multihit (2) | +9 ATK |
| Maître sans maître | 4 | 33/26 | Bushido | +22 ATK |
| Ronin légendaire | 5 | 37/33 | Bushido, Multihit (2) | +22 ATK |

## Magies (propositions)
| Carte | Coût | Cibles | Effet |
|---|---|---|---|
| **Duel à mort** | 2 | un ronin, puis un ennemi | Duel à mort (ton ronin frappe en premier). |
| **Ta lame est ma lame** | 2 | un ronin, puis un ennemi | L'ennemi subit l'ATK de ton ronin ; pas de riposte. |
| **Concentration** | 1 | un ronin | +8 ATK, **+12 de plus s'il est isolé** (permanent). |
| **Résolution** | 2 | un ronin | +10 PV, et **+20 ATK s'il est isolé**. |
| **Retraite au temple** | 2 | — | Pioche 2 (le deck a peu d'unités : il lui faut du flux). |

## À valider avec Romain
- Bokuden : l'effet « ennemis en duel » n'existe plus (pas de statut) ; je propose −5 ATK à l'ennemi d'en face à chaque début de tour.
- Équilibre : voir [BALANCE.md](BALANCE.md) n°8.
- Non codé : Kojiro offert tel quel au joueur ou plus tard ; combinaisons « riposte mortelle » avec Multihit adverse (testé : le duel se joue au premier coup).
