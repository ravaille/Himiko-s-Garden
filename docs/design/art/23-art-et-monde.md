# Art du monde (overworld) — première version

> Catégorie : **art, UI et audio** · dernière vérification des statuts : 2026-12-14

> Source : décisions de Romain (2026-12-02). Statut : ✅ premier jet codé (graphismes dessinés par le code) ; **à regarder et ajuster avec Romain**.

## Décisions de Romain
- Approche **A + C** : pixel art dessiné par le code **et** possibilité de le remplacer par des images PNG sans toucher au code.
- Le joueur vit dans le **monde moderne** : une **ville moderne**, pas un décor japonais (seul le jeu de cartes est japonais).
- **Intérieurs meublés.**
- Personnages **style Pokémon** (ou Breath of Fire 3) : petits, mignons.
- Personnage **vaguement personnalisable** : 5 à 10 coupes, couleur des cheveux, haut, bas, et **2 sexes** choisis en même temps que le prénom.
- Objectif : optimiser **les 5 premières minutes** pour une démo jouable.

## Ce qui est fait
- **Moteur de dessin** (`src/ui/art/`) : tout est dessiné sur une surface en mémoire (`surface.ts`), sans navigateur, donc testable et exportable en PNG. Les dessins sont faits sur une grille de 16 px puis **doublés à 32 px** (4 fois plus de pixels) avec une règle de lissage (EPX) qui adoucit les diagonales, plus un grain fin ; les **contours des personnages sont finis à la résolution doublée** (traits fins). Affichage sans lissage.
- **Tuiles** (`tiles.ts`) : herbe, trottoirs, route avec lignes, passage piéton, eau animée, arbres, buissons, haies, clôtures, lampadaires, voitures garées, **toits** (ardoise, tuile), **façades** à fenêtres, **vitrines de boutique** à store rayé, portes ; **intérieurs** : parquet, carrelage, tapis, murs avec fenêtres et rideaux, lit, canapé, table, étagère, plante, plan de travail, frigo, comptoir et rayons de boutique, meuble télé, chaise. Les tuiles regardent leurs voisines (bords de toit, trottoir, route, canapés qui se joignent…).
- **Personnages** (`chars.ts`, `looks.ts`) : 16×24 px, **4 directions × 3 images** (debout, 2 de marche), contour sombre automatique, ombre au sol. **8 coupes**, 8 couleurs de cheveux, 4 teintes de peau, 8 couleurs de haut, 8 de bas, 3 formes de bas (pantalon, short, jupe), accessoires (tablier, lunettes, moustache, casquette, sac à dos, canne, veste). **Objets** : PC, distributeur de boosters, carton, panneau.
- **Créateur de personnage** (écran du prénom) : sexe, coupe, couleur des cheveux, peau, haut, bas, avec aperçu qui marche. Le look est sauvegardé avec la partie (`story.look`) ; une ancienne sauvegarde reçoit un look valide.
- **Le quartier** (provisoire) : une rue avec trottoirs, la maison du joueur, une boutique, la maison d'Olga au bout du chemin, un étang, des arbres, une voiture, un distributeur de boosters. **Maison, boutique et maison d'Olga meublées.** L'**avenue** (3 dresseurs : joueur de jogging, étudiante, agent) prolonge la rue à l'est.
- **Ambiance** : coins légèrement assombris, animation de marche, eau animée, bulle « ! » des dresseurs.
- **Remplaçable par des PNG** : `npm run art:export` écrit le dessin actuel dans `art-export/` (aperçus agrandis pour regarder, et **`art-export/template/`** : `tileset.png` et `characters.png` à la taille native, dans le format exact que le jeu lit). Déposés dans `public/art/world/`, ces fichiers **prennent la place** du dessin code, tuile par tuile et personnage par personnage.
  - `tileset.png` : tuiles de 32×32, 8 par ligne, dans l'ordre des lettres de `TILES` (`TILE_ORDER`).
  - `characters.png` : une ligne par personnage de `NPC_LOOKS` ; 12 images de 32×48 par ligne : bas, haut, gauche, droite × (debout, pas, pas). Le joueur, personnalisable, reste dessiné par le code.

## Alphabet des cartes (core/world.ts)
Dehors : `.` herbe · `,` trottoir · `r a e m n` route (a/e : voies avec pointillés au milieu ; m/n : voies verticales) · `z` passage piéton · `~` eau · `T` arbre · `B` buisson · `F` fleurs · `K` haie · `P` clôture · `U` lampadaire · `C O` voiture (moitié gauche, moitié droite) · `Y X` toits · `H` façade · `J` vitrine · `D` porte.
Dedans : `#` mur · `w` fenêtre · `d` porte · `f` parquet · `k` carrelage · `u` tapis · `b` lit · `s` canapé · `t` table · `h` étagère · `p` plante · `q` plan de travail · `R` frigo · `x` comptoir · `i` rayon · `v` meuble télé · `g` chaise.

## Retouches du 2026-12-02 (soir)
- Maison : un seul salon cohérent (canapé, télé, PC, étagères, tapis, plante) ; le lit devient un **futon roulé** ; plus de frigo ni de cuisine (une maison à plusieurs pièces viendra peut-être).
- Boutique : enseigne **SHOP** en lettres sur la façade, et **cartes à jouer** visibles dans les vitrines.
- Tant que le joueur n'a pas aidé Olga, **il refuse de quitter le quartier** (« Si je n'aide pas le vieux crouton, ma mère va me buter… Je préfère la vie. »), via `needs`/`blocked` sur les sorties (`core/world.ts`).
- **Après Olga, l'avenue (et ses duellistes) reste fermée jusqu'à la récompense de la mère** (Romain, 2026-12-12) : « Maman m'attend sûrement : je ferais mieux de rentrer d'abord. » Ce sont des pensées du joueur (texte entre parenthèses = nuage). Aucun texte d'Olga n'envoie vers les duellistes : c'est la mère puis la pensée du joueur qui ouvrent la suite.
- Après un duel perdu contre Olga, le joueur **pense** : « Ce vieux crouton m'a donné les cartes qu'il ne voulait plus… Un jour, je lui montrerai. » ; la maman de la cinématique demande d'aider le voisin **demain matin**.
- Le vendeur dit que la boutique ouvre bientôt et envoie le joueur à la **borne à boosters** (pas encore fonctionnelle : « bientôt disponible »).

## À faire ensuite (non fait)
- **Les 5 premières minutes** : lisser le parcours (maison → quartier → Olga → premier duel), dialogues et rythme ; tout est encore du texte provisoire.
- Portraits de dialogue, plus de mobilier et de décors (parc, magasins, école…), cycle jour/nuit, vrai art fait à la main.
- Le texte des dialogues affiche « H€ » en texte brut (le symbole maison n'y est pas encore).
- **Murs des pièces (fait le 2026-12-02)** : le mur du fond montre sa face ; les murs latéraux sont cette même face **tournée de 90°** (la plinthe longe le sol de chaque côté) ; le mur du bas ne montre que sa tranche.
- **Profil des personnages** : bras de devant et bras de derrière, mâchoire, oreille. Le vrai détail fin demandera de vraies images : le doublement lisse mais n'invente pas de détails.
