# La cinématique d'introduction : mise en scène et implémentation

> Catégorie : **art** · extrait le 2026-12-14 de [13-intro-story.md](../storytelling/13-intro-story.md). Le scénario (dialogues, déroulé) reste dans 13.

## Direction artistique de la cinématique (Romain)
- **Monnaie** : le symbole du Heuro est un **H avec deux barres légèrement penchées** (comme le E de l'euro), pour ne pas être confondu avec une vraie monnaie. Implémenté : `src/ui/currency.ts`.
- **Image 1** : fixe, très « Himiko contre le Démon ».
- **Image 2** : une **arène** avec les joueurs au centre, un **écran géant** au-dessus et le **public** autour (esprit des Worlds de League of Legends), le tout en **pixel art**.
- **Image 3** : l'image de l'arène devient la **télé** (animation ou simple fondu au noir). Le texte passe du narrateur (en bas) au commentateur à la télé. « Du jamais vu » est la **dernière phrase** de la cinématique. Ensuite, dans la pièce, le palmarès continue de sortir de la télé.
- Implémentation actuelle (v0) : pixel art **dessiné par le code** (`src/ui/cinematic.ts`), à remplacer par de vraies images. Textes du narrateur : brouillon provisoire de Claude, la ligne du commentateur est de Romain.


## Implémentation (étape 3)
- Scènes en données : `src/data/scenes.ts` (interprète : `src/core/story.ts`). Les répliques marquées DRAFT (réaction d'Olga si le joueur gagne, refus après 2 duels, mot de la mère au retour) sont de Claude, à réécrire par Romain.
- **Création du personnage dans la cinématique** (Romain, 2026-12-13) : dans le salon on voit le canapé de dos, avec un corps allongé sous une couverture (genoux, hanches, épaule), seules les chaussures qui sortent de la couverture à gauche, sur le rose du canapé, et la tête sur un coussin à droite (avant la création, cheveux par défaut ; ensuite, ceux du joueur). Quand Maman a dit « Hé ! Justement, je voulais te voir. », le menu de création (nom, apparence) s'ouvre par-dessus ; une fois validé, les jambes prennent l'apparence du joueur créé et la cinématique continue. Si on passe toute la cinématique (Échap) avant ce moment, l'écran de création s'affiche à la fin comme avant. Nouvelle partie : le joueur commence chez lui (objectif : voir le vieil homme).
- Olga : devant sa maison (présente tant que `olgaMet` est faux), puis à l'intérieur. Cartons dans le jardin jusqu'à la visite.
- Choix du Général : **les 5 vrais Généraux** (Tomoe Gozen, Xol Tol Ok, Sylfur, Himura Kenshin, Le Grand méchant loup), chacun avec son deck de 40 cartes ([design/21](../gameplay/21-decks-de-depart.md), `src/data/starters.ts`, `starterDeck`).
- Duel d'Olga : **son vrai deck** (Nobunaga, cartes rares de force brute, `OLGA_DECK`) ; elle gagne 85 à 99 % contre les decks de départ. Le résultat (`lastDuelWon`) choisit la réaction d'Olga.
- Maman donne 200 H# au retour (une seule fois). Après 2 duels, Olga refuse. Le HUD affiche l'objectif et les H#.

- **Finale de l'intro** : Aglom affronte **LaiShi** (nom affiché sur l'écran géant de la cinématique).


## Points techniques déduits (à confirmer)
- Une **scène scriptée** (dialogues, choix, ellipses, changements de lieu) doit être décrite en **données** (`src/data/`), pas en code.
- Le choix du Général de départ fixe le deck de départ (les 5 archétypes restent à définir).
- Une **progression de quête** (objectif courant, intro terminée, nombre de duels contre Olga) doit être sauvegardée.
- Le **Heuro** est la monnaie (portefeuille sauvegardé).

