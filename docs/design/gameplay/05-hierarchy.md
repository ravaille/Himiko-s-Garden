# Hiérarchie : Roi, Général, Colonels, Lieutenants

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Statut : ✅ validé et codé ; grade fixe sur la carte (voir plus bas).

## Le Roi = le joueur
- Le joueur est le **Roi**, avec son **propre total de PV** (**250** dans le jeu). Les gradés sont ceux qui le protègent.
- Le Roi n'est **pas une carte** et n'occupe pas de case.

## L'état-major sur le terrain
- Le terrain a **7 cases = 1 Général + 2 Colonels + 4 Lieutenants** si le joueur pose tout son état-major.
- **Hors effets spéciaux, ce sont des cartes « normales »** (PV, Attaque, Coût, personnalité).
- Poser tout son état-major peut donner un avantage via des **effets dédiés** (synergies d'état-major).

## Portée des effets par grade
| Grade | Portée typique | Exemples (non fixés) |
|---|---|---|
| **Général** | Fondamentaux du jeu | Changer les conditions de victoire ; occuper plusieurs cases ; modifier les personnalités ; effet central sur le terrain |
| **Colonel** | Terrain et groupes | Cases à bonus ; auras locales à la pose ; affecter plusieurs catégories de cartes ; **offrande à 2 énergie** ; les plus rares : conditions de victoire cumulables |
| **Lieutenant** | Local, catégorie | Plus fort qu'une carte de base ; effet sur une catégorie (race / élément…) ; **ordres** : change la personnalité des seules cartes du terrain voisines/présentes avec lui (pas de tout le deck) |

## Le grade est fixe, écrit sur la carte (décidé, code vérifié le 2026-12-14)
Une carte est **conçue pour un grade** (champ `rank` : général, colonel, lieutenant, ou aucun) et **n'en change jamais**. Le deck-building ne désigne rien : il **limite** le nombre de gradés (1 Général, 2 Colonels, 4 Lieutenants au maximum, facultatifs ; 1 / 2 / 2 exemplaires par carte) et range les gradés dans un registre à part. Les anciennes pistes (« toute carte peut avoir tout grade », grade désigné avant le duel, passif qui s'étend selon le grade du moment, champ « grades autorisés ») sont **abandonnées**.

## Offrande
- **1 offrande par tour** par défaut.
- Exception : un Général dont l'effet unique est d'en autoriser une 2e, avec une **contrainte forte** (ex. aucune carte à coût élevé dans le deck).
- Un Colonel peut donner 2 énergie au lieu de 1 en offrande.
