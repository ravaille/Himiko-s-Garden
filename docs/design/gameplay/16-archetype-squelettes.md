# Archétype Squelettes (Xol Tol Ok) — premier deck de départ

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> ⚠ **Mise à jour 2026-12-02** : le deck de départ n'a plus aucun gradé et certaines stats ont changé : voir [21-decks-de-depart.md](21-decks-de-depart.md).

> Source : texte de Romain (2026-12-02), retours intégrés. Statut : ✅ codé (`src/data/skeletons.ts`, plan complet : [35](35-squelettes-plan.md)).
> Les stats marquées ~ sont des propositions de Claude à valider par simulation. « Points » = (ATK + PV) / énergie.

## Identité
Une armée de squelettes **faibles pour leur coût**, qui devient forte par le nombre et par les bonus de groupe. Les **Mages** rendent l'archétype pertinent (leurs effets sur les sorts), l'**Armée squelettique** est le cœur du scaling. Les squelettes n'ont pas besoin d'être invoqués : tout squelette posé compte (type « Squelette », via `grantType` si besoin).

Chaque jeton est la version « jeton » d'une **vraie carte** (à créer aussi).

## Général
**Xol Tol Ok, le Nécromancien** — coût 5 minimum, PV élevés, ATK modérée (stats ~30/80, à mesurer).
- Si **4 squelettes** sont sur le terrain, les effets des **Mages** s'activent 2 fois.
- Chaque tour, invoque **un seul** des deux au choix de l'implémentation (hasard ou alternance, à trancher) : Squelette Gardien ou Squelette Mage.

## Colonels
- **Swot Lok Do, le Stratège squelettique** (coût 4, stats faibles ~10/20) : tant qu'il est en jeu, chaque squelette gagne **+10 ATK / +5 PV** (existants et futurs). Seul, il est faible.
- **Ximo le Liche** (squelette & mage, coût 5, stats correctes ~30/40) : à sa mort invoque un **Reliquaire** (5/5, Lâche). Si le Reliquaire survit 2 tours, Ximo **revient avec la moitié de ses PV**. (Pas de boucle infinie : retour à mi-PV.)

## Commandants (gradés de rang inférieur au Colonel — à confirmer : = Lieutenants)
- **NOB, le Champion squelettique** (coût 4, ~35/45) : à une mise à mort, régénère 25 PV. Personnalité **« Dernier coup »** (nouvelle) : vise en priorité l'ennemi qu'il peut achever, sinon agit comme Brave.
- **NAB, grand maître assassin** (coût 3, 40/20) : cible « dernier coup » OU Assassin. À une mise à mort, 10 dégâts à un ennemi au hasard.
- **NIB, le Liche mineur** (coût 3, 25/35) : à une mise à mort, invoque un Squelette Mage.

## Unités
- **Squelette Gardien** (coût 1, commune) : **5/15**, Gardien (~20 pts, tier D). 
- **Squelette Mage** (coût 1, commune) : 10/5, Brave. Chaque sort lancé par le joueur inflige aussi **10 dégâts à un ennemi au hasard** (Roi inclus).
- **Squelette Guerrier** (jeton de la Tour squelettique) : 10/15 — vraie carte à créer.
- **Armée squelettique** (coût 4) : 30/40. Un squelette **non gradé** invoqué **sur sa case** fusionne avec elle : l'Armée gagne l'ATK et les PV du squelette (Gardien, Mage ou Guerrier seulement). Pas de limite de taille pour l'instant.
- **Archer squelettique** (coût 2, Lâche) : ATK haute (~25/10).
- Autres squelettes : volontairement faibles, compensés par les bâtiments qui les invoquent.

## Bâtiments
- **Tour squelettique** (0/5, coût ~3) : s'il n'y a pas de squelette sur sa case, y invoque un Squelette Guerrier 10/15 ; sinon ce squelette gagne +5/+10.
- **Tour d'os** (0/10, coût 2) : donne au joueur un **Bone Fetch** par tour (moteur de pioche).

## Sorts (un sort n'a pas de grade, seulement un tier)
- **Faux nécrotique** : 12 dégâts à n'importe quelle cible, coût 1.
- **Éclair nécrotique** : 5 dégâts par squelette allié sur le terrain, coût 1. Trop fort pour le deck de base (tier B+).
- **Bone Fetch** : pioche 1, coût 0 (carte générée).
- **Sacrifice d'os** : détruit un squelette (de l'un ou l'autre camp), pioche 3. Coût à définir.

## Cartes de l'archétype hors deck de base (tier B ou plus)
- 3 énergie : tue une cible, invoque en face un Squelette Mage.
- 4 énergie : invoque un Squelette Mage, pioche 2, les Mages gagnent Vol de vie ce tour.
- Sorts de dégâts de zone.

## Décisions et points ouverts
- ✅ Gardien 5/15, Faux à 12 dégâts, Ximo revient à mi-PV, NOB baissé, Archer & co « faibles pour le coût ».
- ✅ **PV du Roi : 250** (décidé le 2026-12-02, appliqué dans le moteur : `KING_START_HP`). Les simulations n°1 à 4 de BALANCE.md datent de l'époque à 150 PV, à refaire.
- ✅ Xol Tol Ok **alterne** : 1er squelette = Mage, puis Gardien, puis Mage…
- ✅ « Commandants » et « Lieutenants » désignent le même rang.
- ✅ Sacrifice d'os : deux versions (1 énergie, plus rare ; 2 énergie, plus commune). **Copies : 3 pour tous les tiers, 1 pour le tier S** (sorts compris).
- 🟡 Quelle case reçoit une invocation de Xol / NIB (condition de la fusion) ? Proposition : priorité à la case de l'Armée si elle existe.
- 🟡 Objectif d'équilibrage : un deck est équilibré si son taux de victoire contre les autres est de **45 à 55 %**. Le deck d'Olga doit être soigné (tier A, ~30 pts/énergie).

## Implémentation (2026-12-02) — `src/data/archetypes.ts`
✅ Codé et testé (`src/core/archetypes.test.ts`) : tout le deck ci-dessus, sauf les points ci-dessous.
- **Xol Tol Ok n'est pas de type Squelette** (c'est le nécromancien) : il ne compte donc pas dans les « 4 squelettes ».
- **Fusion de l'Armée** : un squelette non gradé que le moteur ne peut pas placer (**plus aucune case libre**) fusionne avec l'Armée. Les invocations normales vont sur une case libre. (La Tour squelettique n'a pas de fusion : sur un squelette, elle le fait grandir.) À confirmer par Romain.
- Cartes ajoutées : Squelette guerrier (coût 2, 10/15), Archer squelette (coût 2, 25/10, Lâche), Moisson funèbre (3 énergie : tue un ennemi, invoque un Mage de votre côté), Linceul d'os (5 énergie, 20 dégâts à tous les ennemis).
- ❌ Non codé : « 4 énergie, invoque un Mage, pioche 2, les Mages gagnent Vol de vie ce tour » (il faut un mot-clé temporaire, pas encore dans le moteur).
- Mots-clés / mécaniques ajoutés au moteur : personnalités **Achèveur** (NOB) et **Achèveur-assassin** (NAB), déclencheur « quand elle tue au combat », « Écho » (doublement des effets), invocation alternée, transformation après N tours (Ximo), carte créée dans la main (Bone Fetch), fusion, sélecteurs et compteurs de case.
- Simulation : voir BALANCE.md n°5 (≈ 50 % contre le deck générique : équilibré).
