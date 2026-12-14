# Parcours de l'acte 1 : tests navigateur automatisés

Deux scripts pilotent le vrai jeu dans Edge (`playwright-core`, pas de navigateur à télécharger). Il faut `npm run dev` lancé.

| Script | Rôle |
|---|---|
| `node scripts/playthrough.mjs` | Explore les cartes depuis `#act1` : cherche son chemin (BFS à travers les portes), parle à chaque PNJ, joue les duels avec un bot naïf (sacrifie une carte, pose ce qu'il peut, fin de tour). Capture d'écran à chaque duel, journal dans `scripts/shots/`. |
| `node scripts/shop-check.mjs` | Se téléporte à côté de la borne et de la boutique thermale, achète un booster, le révèle, ouvre la collection. Vérifie le prix payé et le nombre de cartes. |

Le jeu expose `window.__himiko` (position, cartes, histoire) **uniquement en mode dev** (`import.meta.env.DEV`), jamais dans le build.

## Ce que ça ne dit pas
- Le bot est faible : ses défaites ne disent **rien** de l'équilibrage.
- Le ressenti (rythme, plaisir, difficulté) reste un test humain.

## Résultat du premier passage (2026-12-12)
- 8 cartes parcourues : centre-ville, hameau, maison, chez Olga, route 1, route thermale, ville thermale, spa. Aucune erreur de console.
- Borne à boosters, boutique, révélation, collection : fonctionnent (5 cartes, 100 H# prélevés, 3 sets ouverts et 3 verrouillés, 24 cartes en boutique).
- Corrigé : cartes du pack qui se chevauchaient (5e carte sur les raretés), pastille « 1/1 » qui cachait les PV dans la collection, écran de la borne (grille 3×2).

## À examiner (non corrigé)
- Les textes de dialogue écrivent « H€ » alors que l'interface affiche le symbole H# : à uniformiser.
- La carte du hameau s'appelle « Quartier (provisoire) ».
- Le bot n'a pas atteint casino, mer, campagne ni la tour Full Crate : il perd trop de duels. Parcours à finir avec de meilleurs decks de départ ou un bot plus fort.
- La boutique du hameau (`shopkeeper`) n'est pas atteignable par le bot (« wrong map ») : à vérifier à la main.
