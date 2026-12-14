# Archétype Démons / sacrifices (Sylfur) — deck de départ n°2

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> ⚠ **Mise à jour 2026-12-02** : le deck de départ n'a plus aucun gradé, Sylfur passe à 7 et le Diablotin à 11/6 : voir [21-decks-de-depart.md](21-decks-de-depart.md).

> Source : texte de Romain (2026-12-02), « un peu en vrac ». Statut : ✅ codé (`archetypes.ts`, `demons.ts`, plan : [36](36-demons-plan.md)). Stats ~ = propositions à simuler.

## Identité
Un deck de **sacrifices** : la mort des unités est une ressource. Les effets « à la mort » (Concoction instable, Mika, Sita…) sont déclenchés, doublés ou provoqués.

## Général
**Sylfur, le démon alchimiste** (coût 4, stats peu importantes) : **toutes** les unités de type « Démon » du deck gagnent **Concoction instable** : à sa mort, l'unité inflige 5 dégâts à une cible aléatoire ; si elle est tuée par une autre unité, celle-ci perd aussi 5 PV.

## Colonels
- **Chat démon de Sylfur** (coût 3, 10/10) : revient 8 fois **s'il est tué au combat** (9 vies). Un sort ou une destruction (y compris un sacrifice) le tue **définitivement** : l'adversaire doit garder un sort pour lui. Avec Sylfur : jusqu'à 9 effets de mort.
- **Gardien du cimetière** (coût 4, 10/50) : tant qu'il est en jeu, les effets de mort s'activent **2 fois**.

## Lieutenants (Commandants)
- **Mika, le kamikaze** (coût 5, **40/20**, facile à tuer) : à sa mort, 10 dégâts à tous les ennemis ; quand il tue quelqu'un, déclenche son effet de mort. (Peut devenir Colonel si trop fort.)
- **Sita, l'organisatrice** (coût 2) : à sa mort, pioche 2 cartes.
- **Pita, l'artificier** : quand il est posé, déclenche les effets de mort des alliés **à côté de lui**.

## Unités
- **Chien démon** (coût 1) : 9/7, Célérité.
- **Démon invocateur dément** (coût 6) : 20/60, invoque un Chien démon chaque tour.
- **Démon mineur** (coût 2) : 20/20.

## Sorts
- Déclenche l'effet de mort d'un monstre (2 énergie).
- Tue une cible (4 énergie).
- Déclenche l'effet de mort de tous les monstres du terrain (4 énergie).

## Mécaniques à ajouter au moteur
- Donner un **effet** (pas seulement un type) à un ensemble de cartes du deck (aura de deck, « Concoction instable »).
- Action « déclencher l'effet de mort » sans mourir ; **doubler** les déclenchements (Gardien du cimetière) ; **Résurrection N fois**.
- Contenu : « tué par une autre unité » = l'attaquant perd 5 PV.

## Décisions de Romain (2026-12-02)
- ✅ Chat : la résurrection ne marche que sur une **mort au combat** (un sort doit le tuer pour de bon).
- ✅ Concoction instable : cibles aléatoires = **ennemis uniquement, Roi inclus**.
- ✅ Gardien du cimetière : double **uniquement les effets de mort de ses propres cartes**.
- ✅ Mika : stats penchées vers l'attaque (40/20), il doit mourir facilement.
- ✅ « Tue une unité » (4 énergie) peut viser n'importe quelle unité, **adverse comprise** : d'où le prix.
- ✅ Il faut un **moteur de sacrifice** et 2-3 cartes de plus à 1-2 énergie. Une unité qui **sacrifie ses voisins** pour grossir n'est **pas commune**.
- ✅ Le surplus trop puissant va dans les cartes de l'archétype **hors deck de base**.

## Propositions de Claude (à valider)
Barème : D 15-20 pts/énergie sans passif · C 20-25 ou 20 + passif · B 25-30 · A ~30 (« pts » = (ATK+PV)/énergie ; les effets de mort comptent comme du passif).

### Deck de base
| Carte | Coût | Stats | Effet | Tier |
|---|---|---|---|---|
| Diablotin | 1 | 10/5 | — (Concoction du Général) | D commune |
| Chien démon | 1 | 9/7 | Célérité | D commune |
| Démon mineur | 2 | 20/20 | — | D commune |
| Cultiste fanatique | 1 | 10/10 | gagne +5 ATK à chaque mort alliée (permanent) | C peu commune |
| Bouchère du clan | 2 | 10/10 | à la pose : détruit un allié voisin, pioche 1 | C |
| Pita, l'artificier | 3 | 15/20 | à la pose : déclenche les effets de mort des alliés voisins | C |
| Sita, l'organisatrice | 2 | 10/15 | à sa mort, pioche 2 | C |
| Autel de sang (bâtiment) | 2 | 0/10 | quand un allié meurt, ton Roi gagne 10 PV | C |
| Pacte de sang (sort) | 1 | — | détruit une de tes unités, pioche 2 | C |
| Exécution (sort) | 4 | — | tue une unité (adverse comprise) | C |
| Fournaise (sort) | 4 | — | déclenche les effets de mort de toutes tes unités | B |

### Hors deck de base (même archétype, trop fort pour un départ)
| Carte | Coût | Stats | Effet | Tier |
|---|---|---|---|---|
| Dévoreur | 3 | 15/15 | à la pose : détruit ses deux voisins alliés (déclenche leurs morts) et ajoute leurs stats aux siennes | B rare |
| Collecteur d'âmes | 3 | 20/30 | à chaque mort alliée, +5 ATK / +5 PV (permanent) | B rare |
| Four infernal (bâtiment) | 3 | 0/10 | une fois par tour, quand un de tes Démons meurt, invoque un Diablotin | B |
| Offrande (sort) | 2 | — | détruit un allié, +10/+10 à un autre | C |
| Résonance (sort) | 3 | — | déclenche **deux fois** l'effet de mort d'une unité | B |
| Marché infernal (sort) | 3 | — | détruit jusqu'à 2 de tes unités, pioche 3, +5 énergie max ce tour | B |
| Apocalypse (sort) | 6 | — | détruit toutes les unités (les deux camps), déclenche leurs morts | A légendaire |
| Sylfur ascendant (carte à lui) | 6 | 30/60 | **silence** : les créatures adverses sur le terrain n'ont plus de texte (ni effets ni mots-clés) | A |

Remarques : Dévoreur et Collecteur sont **peu communs**, un sacrifice « de voisins » ne se trouve pas en commun. Le Chat (9 vies) cesse d'être invincible dès que le Dévoreur ou un sort le détruit : à noter en simulation.

## Points ouverts
- Personnalité des Démons : Brave ? Berzerk ? (à tester en simulation.)
- Valeurs exactes (stats de Pita, Sita, Cultiste) : à simuler.
- Boucle potentielle Four infernal + Diablotin tués : limitée à une fois par tour, à tester.

## Implémentation (2026-12-02) — `src/data/archetypes.ts`
✅ Codé et testé : Sylfur, Chat, Gardien du cimetière, Mika, Sita, Pita, les unités, les bâtiments et les sorts listés ci-dessus (Sylfur ascendant codé le 2026-12-14 : passif « silence » (décision de Romain : les créatures en face agissent comme si elles n'avaient pas de texte ; personnalité et stats restent ; deux Sylfur ascendant s'annulent ; les bâtiments et sorts ne sont pas concernés)).
- **Résurrection du Chat (décidé)** : il revient en combat **et** par les effets de son propre camp (donc le **sacrifice est possible**) ; un sort ou un effet **adverse** le tue pour de bon.
- Ajouts (demande de Romain : gros démon qui se divise) : **Brute fendue** (4 énergie, 25/45, à sa mort 2 Rejetons) et **Colosse éclaté** (6 énergie, 30/60, à sa mort 4 Rejetons), **Rejeton démon** (1 énergie, 10/10). Avec le Gardien du cimetière : 4 et 8 Rejetons.
- Apocalypse détruit aussi les bâtiments ennemis (le sélecteur « tous les ennemis » les inclut).
- **Déséquilibre mesuré** : les Démons gagnent 73-76 % contre le deck générique, à cause de la Concoction instable (BALANCE.md n°5). À corriger avant de les proposer comme deck de départ : voir options dans le message à Romain.

**Équilibrage (2026-12-02)** : stats des Démons non gradés du deck de base réduites d'environ 25 % à la demande de Romain (BALANCE.md n°5). Squelettes ≈ 56 % contre Démons.
