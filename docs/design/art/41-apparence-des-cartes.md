# Apparence des cartes et collection

> Catégorie : **art, UI et audio** · dernière vérification des statuts : 2026-12-14

> Discussion du 2026-12-12 avec Romain. Statut : 🔨 nouvelle carte codée (`src/ui/card.ts`, `src/ui/archetypecolors.ts`), **pas encore regardée dans un navigateur** ; l'écran de collection reste à faire.

## Décisions de Romain
- **Grande carte lisible**, dans les interfaces aussi : on grossit les cartes (main, constructeur de deck, boutique, révélation, galerie). Coût, ATQ et PV doivent être bien lisibles, pas énormes.
- **Blocs visibles** (rectangles bordés), comme dans presque tous les jeux de cartes : coût + nom, illustration, ligne de type, texte, stats.
- **Premier coup d'œil, en duel** : coût, ATQ, PV et personnalité.
- **Mots-clés en toutes lettres**, avec explication au survol (pas de pictos à deviner). Exemple : « Célérité » → « Agit dès le tour où elle est posée. ». Les explications viennent de `KEYWORD_HELP` dans `labels.ts`.
- **Couleur de la carte = archétype** (une famille de couleur par set) ; **deux archétypes ou plus : la carte est partagée en parts égales** de leurs couleurs.
- **Icône = type de carte** : Général (4 étoiles en carré), Colonel (une étoile et deux V dessous, comme une médaille de gradé), Lieutenant (deux V), créature, bâtiment, sort.
- **Rareté** : D gris, C vert, B bleu, A jaune, S orange, en pastille (la couleur de la carte, elle, est celle de l'archétype).
- **Collection** : progression par set, exemplaires et nouveautés, filtres et tris rapides. Pas de vue album pour l'instant.

## Couleurs par archétype (Romain, 2026-12-12, « à voir en jeu »)
| Set (famille) | Archétype | Couleur |
|---|---|---|
| Himiko's protector (gris) | Samouraïs · Ronins · Ninjas | gris métal · blanc grisé · noir |
| Earth invader (violet) | Squelettes · Démons | violet profond · violet clair |
| Beast and creature (vert) | Prédateurs · Petits · Herbivores | vert foncé · vert pâle · vert olive |
| Folklore Folks (rouge) | Oni · Vampires · Yūrei · Tsukumogami | rouge · rouge sang · rose · rouge brique |
| Magic Academy (bleu) | Mages · Classroom · Élémentaires | bleu roi · turquoise · bleu ciel |
| Modern phantasy (orange) | Robots · Modern | orange cuivré · orange |

Les valeurs exactes (codes couleur) sont dans `ARCHETYPE_COLOR` ; les ajuster après avoir vu les cartes en jeu.

## Retours du 2026-12-12 (après la première version)
- Les zones sont **régulières** : l'illustration, le texte et les stats sont toujours au même endroit, une carte sans texte laisse la zone vide.
- **Nom sur une ligne** ; plus il est long, plus la police diminue (deux lignes seulement s'il est vraiment très long). **Texte : 2 à 3 lignes** avec la police normale, la police rétrécit au-delà.
- **Plusieurs archétypes : parts égales côte à côte** (coupure verticale alignée sur l'image), pas en diagonale.
- **Mots à infobulle en gras et en or** : mots-clés, grades, type de carte (Général, Colonel, Lieutenant, Créature, Bâtiment, Sort, Équipement) et personnalité. L'infobulle est une boîte flottante (`src/ui/tooltip.ts`), pas l'infobulle du navigateur, qui n'était pas fiable et que les bords de la carte coupaient.

- (2e retour) **Nom** : police calculée selon la longueur (7,9 pour « Vengeur masqué », 6,5 pour « Loup des cavernes ») ; deux lignes seulement au-delà de 22 caractères. **Texte** : police réduite par paliers (7,4 · 6,6 · 5,8 · 5,2 · 4,7) jusqu'à ce que tout tienne. **Rareté** : petite pastille sous le coût en énergie, qui est un peu plus petit. **Ligne de type** : le signe seul (créature, bâtiment, sort, insigne de grade) avec l'infobulle « Nom : explication » ; la personnalité garde son nom.

## Gabarit
Nom et coût en haut, pastille de rareté, illustration (environ un tiers), ligne de type (icône de grade ou de type + personnalité), bloc de texte (mots-clés puis une ligne par effet ; la police rétrécit par paliers si le texte est long), stats en bas. Sur une petite carte (moins de 108 px de large, le plateau), le texte et les libellés disparaissent : restent coût, nom, stats et icônes ; le texte complet est dans la fiche et au survol.

## À voir
- Galerie : ouvrir le jeu avec `#gallery` à la fin de l'adresse : une carte D par archétype, des cartes à plusieurs archétypes, les grades et les types de carte. (Tsukumogami, Élémentaires et Modern n'ont pas encore de carte.)
- **Écran de collection** (constructeur de deck, `src/ui/deckbuilder.ts`), codé le 2026-12-12 : onglets par set avec « possédées/total » (sets verrouillés grisés), puces d'archétypes du set choisi avec leur compteur, **silhouettes** des cartes manquantes (couleurs, nom et rareté seulement : les stats restent une surprise), pastille « ×N » (exemplaires possédés), point **NEW** tant que la carte n'a pas été survolée ou ajoutée au deck (`src/ui/seenstore.ts` ; une sauvegarde existante ne reçoit pas de points), filtre « Mes cartes / Toutes / Celles qui me manquent / Doublons à vendre », plus les filtres de rareté, coût, genre, grade et la recherche (le nom seulement pour une carte manquante). Pas de vue album.
