# Tiers, sets et obtention des cartes (décidé par Romain)

> Catégorie : **économie et progression** · dernière vérification des statuts : 2026-12-14

> Source : texte de Romain (2026-11-29). Statut : 🟡 cadre validé, chiffres à affiner avec les sets.
> But : Romain décrit des **règles et des grilles**, Claude **génère les cartes** à partir de là (les Généraux et Colonels, ~30 cartes, sont dessinés à la main).

## 0. Archétype
Un ensemble de cartes prévues pour fonctionner ensemble autour d'un concept. Liste actuelle : [09-archetypes.md](../gameplay/09-archetypes.md).

## 1. Tiers (puissance de la carte)
*Implémentation (2026-12-02) : champ `tier` sur les cartes, table des exceptions dans `src/data/tiers.ts`, valeur par défaut = le minimum du grade (`src/core/tiers.ts`), affiché sur chaque carte. Le tier est intrinsèque : le joueur ne peut pas le modifier. Voir [22](../art/22-visualiseur-de-cartes.md).*

« Points » = **ATK + PV par point d'énergie** (la mesure de Romain, vérifiée sur la collection de test : 12 à 20 par énergie, donc tout y est actuellement de tier D).

| Tier | Rareté | Puissance | Passif | Achat (shop) | Revente |
|---|---|---|---|---|---|
| **D** | Commune | 15 à 20 pts/énergie, strict | non | 20 H# | 5 H# |
| **C** | Peu commune | 20 à 25 pts, ou 20 + un passif en contrepartie | parfois | ~50 H# | 15 H# |
| **B** | Rare | 25 à 30 pts | souvent | ~80 H# | 20 H# |
| **A** | Légendaire | ~30 pts | oui | 150 H# | 30 H# |
| **S** | Mythique | 35+ pts, cartes exceptionnelles | oui | pas en vente normale | n/a |

- La revente vaut **le quart du prix ou moins**.
- **Tier S** : seulement en **récompense de quête** ou vendues par des **boss** (très, très rarement dans un shop).
- **Tiers et grades sont différents mais liés** : un gradé ne peut pas être commun ; un **Général ne peut être ni commun ni peu commun** (donc B ou plus).
- **Méthode (Romain, 2026-12-04)** : à la création d'une carte, on **teste d'abord les stats**, puis on regarde **le tier que ses points imposent** (`npx tsx scripts/tier-check.ts`) ; on n'affaiblit pas une carte pour la faire entrer dans un tier. On **peuple volontairement les tiers hauts**. Seul danger : **trop de A et de S**. Se tromper entre D et C n'est pas grave ; B et A sont plus spécifiques ; **S doit être validé minutieusement par Romain**.
- Exemple : le deck d'Olga (~30 pts/énergie) est un deck de tier A.

## 2. Sets
Un set est un sous-ensemble d'**archétypes** (3 à 4). **Un booster concerne un set** et garantit d'y voir des cartes de ce set.

**Sets décidés (Romain, 2026-12-02)** :
| Set | Archétypes |
|---|---|
| **Himiko's protector** | Ronins + Samouraïs |
| **Earth invader** | Démons + Squelettes |
| **Beast and creature** | Bêtes (le plus vide pour l'instant) |

Les **Ninjas** sont depuis dans Himiko's protector ; trois sets de plus existent (verrouillés « TO BE ADDED LATER ») : voir [41](../art/41-apparence-des-cartes.md) et [40](40-boosters-et-boutique.md). Le joueur prend ses boosters dans ces sets.

*Monnaie : le **H#** (« Heuro », dont le symbole maison ressemble à un dièse ; voir `src/ui/currency.ts`).*

## 3. Comment obtenir des cartes
> ⚠ **2026-12-14 : cette section est en partie remplacée par [40](40-boosters-et-boutique.md)** (chances des packs selon le stade de l'histoire, 6 sets, boutique par ville). Les prix par tier de ce document (§ 1) restent valables.
- **a. Machines à boosters** : 100 H#. Un peu partout ; chaque gros shop en contient une.
- **b. Shops** : une machine à boosters + un **vendeur** qui propose **12 cartes** : **1 garantie de tier B, 2 garanties de tier C**, le reste tiré au sort : mythique 0,1 %, légendaire 1 %, rare 5 %, peu commune 20 %, le reste commun.
- **c. Champions régionaux** : après avoir battu l'équivalent d'un boss, il propose ses **cartes fétiches** à l'achat (mythiques). Des **quêtes** donnent des cartes exceptionnelles.
- Départ : 50 H# + 200 de la mère.

## Structure du monde envisagée (Romain)
- **X régions** (nombre non fixé) et **3 organisations transverses** : une **rivale finale**, une **de soutien**, une **neutre**.
- Chaque région et organisation a un **thème autour d'archétypes**.

## Précisions (Romain, 2026-11-29)
- **Prix** : le joueur **paie** le prix d'achat et **revend** au prix de revente : on ne peut **pas gagner d'argent** en faisant du commerce de cartes ni de boosters.
- **Départ à 250 H#** : un deck compte 40 cartes, 2 grosses cartes n'y changent pas grand-chose. On peut tout de même régler les prix pour qu'avec l'argent de départ le joueur n'achète que **1 carte de tier A ou 2 de tier B**, ou écrire que **le marchand est absent au début** pour pousser à utiliser des boosters.
- **Boosters** : **5 cartes**, avec **3 fois les chances du shop** (3 % de légendaires, etc.). Si les 5 cartes sont communes, l'une est **montée en peu commune**. Plus fort en puissance brute que le shop, mais on ne sait pas ce qu'on obtient. Les pourcentages sont à ajuster : plus bas au début, vers **~100 % d'au moins une peu commune** en fin de jeu. Un booster est un **pari sur les archétypes** du set.
- **Shops** : le stock est **renouvelé (reroll) toutes les 20 min de temps réel** pour commencer (à rendre peu exploitable). Un shop tire parmi les cartes de **sa région** (chaque région a un thème).
- **Deck de départ** : un deck de l'**archétype du Général**, le Général bien au-dessus du lot, tout le reste autour du **tier D**, peut-être 1-2 gradés de tier C, rien de plus.
- A = légendaire, S = mythique ; Général ≥ B, gradé ≥ C : **confirmés**.

## Plan de production de cartes
1. Liste des archétypes, des mots-clés et des personnalités (Claude → Romain).
2. Romain écrit la « personnalité » de chaque archétype : **grille archétype / tier / tags autour desquels il joue / quelle IA (personnalité) / combien vaut chaque tag en compensation de stats**.
3. Romain dessine à la main les **Généraux et Colonels** (~30 cartes).
4. Claude génère le reste à partir de la grille et propose, Romain valide.

## Points à confirmer
- Comment rendre le reroll de 20 min peu exploitable (changer l'heure du système, recharger la page) ? Piste : tirage déterminé par `floor(temps / 20 min)` et l'id du shop, jamais par un tirage à chaque visite.
- Pourcentages exacts des boosters (début de jeu → fin de jeu).
