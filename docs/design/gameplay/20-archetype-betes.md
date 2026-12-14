# Archétype Bêtes (la meute) — brouillon

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> ⚠ **Mise à jour 2026-12-02** : stats des communes rééquilibrées (pouvoir déplacé vers les passifs de meute), nouvelle commune Hyène, deck de départ sans gradés : voir [21-decks-de-depart.md](21-decks-de-depart.md).

> Source : idées de Romain (2026-12-02) + **propositions de Claude (🟡 à valider)**. Code : `src/data/beasts.ts`.
> **Thème (Romain)** : jouer sur le **volume**, la **masse**, la **reproduction**. Les bêtes ont beaucoup d'effets « quand je suis posée, les autres bêtes gagnent +2 ATK / +2 PV… » qui récompensent la meute. Les decks de départ sont **100 % communes** : il faut laisser de la marge de puissance aux cartes plus rares.

## Mécaniques ajoutées au moteur
- **`every: N`** sur un effet : se déclenche seulement à chacun des N tours de son propriétaire passés sur le terrain (Loup, Lapin, Lapine).
- **Sélecteur `weakestAlly`** et **`devour` avec cible** : le Loup mange l'allié le plus faible (moins d'ATK + PV) et garde **toutes** ses stats.
- **Action `duplicate`** : pose une copie de la carte sur une case libre.
- **Déclencheur `enemyPlayFacing`** : une carte ennemie est posée **sur la case en face**, même pendant le tour adverse ; avec `extraAttack` (`at: "facing"`) le Cyclope frappe cette carte aussitôt. *(Ces attaques hors de son tour ne sont pas animées dans l'interface, seulement appliquées.)*
- Réutilisés : Vol de vie (Sharkonado), Multihit (Triclope), `allyDeath`.

## Généraux
| Carte | Personnalité | Coût, stats | Effet |
|---|---|---|---|
| **Le Grand méchant loup** | Brave | 5, 32/85 | **Chaque tour**, dévore l'allié le plus faible et **garde toutes ses stats**. **Tous les 3 tours**, tous les alliés gagnent **+10 ATK** (permanent) tant qu'il est en jeu. |

## Colonels
| Carte | Personnalité | Coût, stats | Effet |
|---|---|---|---|
| **Lapin crétin** | Neutre | 3, 8/19 | **Tous les 2 tours**, se duplique (la copie aussi). |
| **Sharkonado** | Brave | 5, 42/58 | **Vol de vie** : se soigne de 50 % des dégâts qu'il inflige. |

## Lieutenants (« commandants »)
| Carte | Personnalité | Coût, stats | Effet |
|---|---|---|---|
| **Cyclope** | Brave | 3, 27/21 | **Attaque dès qu'une carte ennemie est posée en face**, même pendant le tour de l'adversaire. |
| **Triclope** | Brave | 3, 9/27 | **Multihit (3)** ; gagne **+2 ATK** à la mort d'un allié. |

## Bêtes communes (deck de départ) — propositions
| Carte | Coût | Stats | Effet |
|---|---|---|---|
| Lapereau | 1 | 7/6 | Posé : les autres bêtes gagnent **+2 PV**. |
| Louveteau | 1 | 8/6 | Posé : les autres bêtes gagnent **+2 ATK**. |
| Chacal | 2 | 14/10 | Gagne **+1 ATK** chaque fois qu'une autre bête est posée. |
| Loup gris | 2 | 12/10 | Posé : les autres bêtes gagnent **+2 ATK et +2 PV**. |
| Lapine mère | 2 | 8/9 | Tous les 2 tours, **invoque un Lapereau** (jeton 4/4). |
| Mère louve | 3 | 17/19 | Posée : **invoque 2 Louveteaux** (jetons 7/4). |
| Ours brun | 3 | 30/29 | — (gros corps). |
| Panthère | 3 | 34/23 | — (agressive). |
| Chef de meute | 4 | 24/32 | Gardien ; **aura : +4 ATK aux autres bêtes** tant qu'il est là. |
| Tigre | 4 | 42/36 | Posé : les autres bêtes gagnent **+3 ATK**. |

Magies : **Hurlement** (2) : toutes tes bêtes **+5 ATK** · **Mise bas** (2) : **invoque 2 Louveteaux**.

## À valider avec Romain
- « *(proposé au joueur)* » à côté de l'effet « tous les 3 tours » : j'ai codé **les deux effets sur le même Loup**. Si c'est une version « joueur » différente de la version « boss », je sépare.
- « Dévore un allié » : je choisis **le plus faible** (le Loup mange les jetons de lapereaux, ce qui fait tourner la reproduction). Variante possible : le plus fort, ou au choix du joueur.
- Le Lapin crétin se duplique **sans limite** (le plateau de 7 cases le borne) ; ses copies sont aussi des colonels.
- Équilibre : voir [BALANCE.md](BALANCE.md) n°9.
