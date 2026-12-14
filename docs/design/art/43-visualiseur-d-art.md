# Visualiseur d'art (`#art`) et proposition de personnages « mignons »

> Catégorie : **art, UI et audio** · dernière vérification des statuts : 2026-12-14

> **Statut (2026-12-14) : ✅ le style mignon (chibi) est adopté depuis le 2026-12-13** ; le viewer reste utile pour dessiner les villes.
> Source : demande de Romain (2026-12-12) : mieux définir les personnages et les villes comme on l'a fait pour les cartes ; personnages plus mignons, plus définis (entre Pokémon et Animal Crossing) ; un visualiseur séparé pour avancer à tâtons.

## Le visualiseur
Ouvrir **`/#art`** (local : http://127.0.0.1:5173/#art, en ligne : …/Himiko-s-Garden/#art). Outil pour Romain et les artistes, hors jeu.
- **Personnage** : au choix le joueur (garçon / fille) ou n'importe quel PNJ existant (`NPC_LOOKS`).
- **Deux styles côte à côte** : *Actuel* (16×24 doublé) et *Proposition « mignonne »* (32×48 dessiné directement). Pour chacun : 4 directions × (immobile, pas 1, pas 2) et une ligne **Marche** animée.
- **Éditeur de look** façon création de personnage (sexe, coiffure, couleurs, tenue, accessoires). « Copier le look » met le JSON dans le presse-papiers, à me coller pour l'enregistrer.
- Zoom, fond (herbe, trottoir, clair, sombre, damier), **grille de pixels**.
- **Villes vues du dessus** : toutes les cartes du jeu, avec leurs PNJ dessinés dans le style choisi ; un clic pose le personnage choisi sur la carte. Grille fine des **blocs** (32 px) et demi-blocs ; une **loupe** (4×4 blocs) au survol montre les blocs, les demi-blocs et les pixels natifs du dessin actuel (2 px).

## Ce que dit la grille (précision possible)
Les tuiles sont dessinées en 16×16 puis doublées en 32×32 : **un bloc = 32 px à l'écran = 16 pixels natifs**. Les personnages actuels sont aussi en 16×24 doublés. La proposition mignonne est dessinée à la **résolution de l'écran (32×48)**, soit deux fois plus fine que le reste : plus de détails (yeux, joues, volumes), mais un mélange de résolutions avec les décors. Si elle plaît, on pourra affiner aussi les tuiles.

## La proposition (`src/ui/art/cute.ts`)
Même format que l'actuel (32×48, 4 directions, 3 images, mêmes `Look`), donc remplaçable sans toucher au reste : `setCharStyle("cute")` dans `chars.ts` (le jeu reste en « classic » tant que Romain n'a pas choisi). Caractéristiques : tête ronde presque la moitié du corps, grands yeux brillants, joues roses, sourcils, mains rondes, volumes avec lumière en haut à gauche et ombre en bas à droite, contour doux de la couleur de la forme, 8 coiffures, tous les accessoires existants.

## Direction artistique (Romain, 2026-12-12)
Références : chibis pixel-art type Hetalia (principale) et pastel (secondaire) ; le style épuré à points pour les yeux seulement en dernier recours. Principes retenus : palette pastel, ombres teintées de violet et lumières chaudes, contour plum d'une seule teinte, cheveux en grosses masses avec reflet, grands yeux à iris coloré, mèche rebelle, accessoires de cheveux (nœud : extra `bow`).

## À décider (Romain)
- Garder l'actuel, adopter la proposition, ou la faire évoluer (proportions, yeux, taille de tête) ?
- Si adoptée : affiner les tuiles à 32×32 natif ? Ajuster la taille de la case à l'écran ?

## Coiffures et couleurs (2026-12-12)
18 coiffures (`HAIR_NAMES`) et 20 couleurs (`HAIR_COLORS`), toutes dessinées pour la proposition mignonne, dans les 3 vues (face, dos, côté) : court, hérissé, mi-long, long, queue de cheval, chignon, frange, bouclé, carré, couettes, deux chignons, tresse, mèche sur le côté, afro, crête, petites couettes, queue sur le côté, rasé. Le viewer affiche toutes les coiffures et toutes les couleurs sur le personnage choisi.
Le dessin **classique** ne connaît que 8 coiffures : les autres empruntent la plus proche, et la création de personnage du jeu n'en propose que 8 (`HAIR_BASIC`) tant que Romain n'a pas choisi son style. Toutes les couleurs sont utilisables partout.

## Adopté (Romain, 2026-12-13)
Le style mignon est **le style du jeu** : tous les personnages (joueur et PNJ) sont dessinés avec `cute.ts` (`chars.ts` : style par défaut `cute`). L'ancien style reste dans le viewer (`#art`, « Ancien style ») pour comparer.
- **Création de personnage** : toutes les coiffures (18), toutes les couleurs de cheveux (20), la peau, les couleurs du haut et du bas, la tenue du bas, les **objets** (lunettes, casquette, nœud, élastiques de couettes, sac à dos, veste) avec une couleur d'accent pour la casquette, le nœud, les élastiques et le sac. Un clic sur l'aperçu le fait tourner. Les objets sont gardés par la sauvegarde (`sanitizeLook`).
- Les PNJ gardent leurs looks provisoires (`ui/art/looks.ts`) ; le viewer permet de les retoucher et de copier le look.
- Le viewer reste utile pour la suite : dessin des villes par-dessus la grille des blocs (tuiles en 16×16 natifs doublées, un bloc = 32 px).

## Cinématique d'intro : Himiko contre le Démon (2026-12-13)
La scène « légende » de la cinématique (`ui/cinematic.ts`) utilisait deux silhouettes de rectangles. Elle reprend maintenant le style mignon, en plus grand (`ui/art/legend.ts`) : Himiko (96 px de haut : coupe hime, nœud rouge et épingle dorée, kimono rose et obi, carte levée) et le Démon (124 px : oni rond et imposant, cornes, crocs, yeux qui pulsent, cape qui ondule, carte à la main).
- Mêmes techniques que `cute.ts` : formes peintes avec une lumière en haut à gauche et une ombre en bas à droite, contour doux coloré, lumière de lune sur le bord tourné vers elle, balancement qui garde le même nombre de pixels.
- Les figures sont dessinées une fois par pose puis mises en cache. Elles sont placées assez haut pour que la boîte de texte ne couvre plus leurs pieds. Chacune a une ombre au sol et sa carte rayonne (blanc et acier samouraï pour Himiko, rouge pour le Démon).
- Script de capture : `scripts/legend-check.mjs`. Un PNG déposé dans `public/art/legend.png` remplace toujours le dessin du code.

## Cinématique d'intro : la finale (2026-12-13)
La scène de l'arène (et la télé du salon, qui la montre) a deux finalistes dessinés comme les personnages du jeu (`ui/art/arena.ts`, mêmes `Look` que dans la création de personnage), vus de face de part et d'autre de la table :
- **Aglom** : le même homme qu'Olga, dans sa force de l'âge : cheveux gris dressés, moustache, long manteau sombre, sans canne.
- **LaiShi** (Romain, 2026-12-13) : un homme bien habillé avec une tresse rouge : veste sombre et cravate rouge.
- **Foule** : cinq gradins de spectateurs vus de dos, chacun avec sa peau, sa coiffure (courte, longue, chignon, queue de cheval, afro, casquette, chauve), son haut. Les fans de LaiShi (bleu) sont à gauche, ceux d'Aglom (or) à droite, une « ola » de bras levés traverse la salle, avec bâtons lumineux et drapeaux. Quelques fans tiennent une pancarte avec un cœur, et deux parlent à la caméra par de petites bulles muettes (« Hey, je suis à la télé ! », « Coucou maman ! ») qui vont et viennent. La foule est déterministe (numéro de siège), elle ne scintille pas.
- Capture : `scripts/arena-check.mjs`.

## Couleurs de la création de personnage et réactions de la foule (2026-12-13)
- **Peau** : 16 teintes (8 naturelles, puis vert, bleu, rose, lavande, gris, jaune, rouge, turquoise). **Haut et bas** : les 8 couleurs d'origine puis les 20 couleurs de cheveux. Les nouvelles couleurs sont ajoutées à la fin des listes : les sauvegardes gardent leurs indices.
- **Noms appelés** (cinématique) : quand le commentateur appelle LaiShi ou Aglom (`cheer` sur la réplique), le finaliste salue (bras en l'air). Dans la foule, du côté de ses fans, 4 à 6 pancartes à cœur se lèvent, bleues pour LaiShi, grises pour Aglom, et beaucoup de fans lèvent le bras ; tout redescend après environ 4 s. **Code couleurs** : fans de LaiShi en bleu, fans d'Aglom en gris (vêtements, drapeaux, bâtons, cœurs).
- Aglom est un homme : cheveux gris dressés, moustache seule (comme Olga, sans canne), veste sombre, avec un petit ventre (`elderBelly`) pour son âge. LaiShi porte du bleu (sa couleur), une tresse rouge, une cravate rouge.
- **Salut** : le finaliste lève SON bras du côté opposé à l'adversaire : le bras du sprite est retourné autour de l'épaule (même point d'attache), plus court, collé au corps (`raisedArm`).
- **Bulles de la foule** : « Hey, je suis à la télé ! » puis « Coucou maman ! » ne paraissent qu'une fois chacune, à deux moments de la présentation (champ `bubble` des répliques).

## Cinématique d'intro : le salon (2026-12-13)
- Maman est dessinée avec le personnage du jeu (`NPC_LOOKS.mom`, `cute.ts`, agrandi par `scale2x`), plus la silhouette de blocs.
- Le canapé est vu de dos. Le joueur y est allongé sous une couverture dont le relief dépasse du dossier (genoux, hanches, épaule) ; seules ses chaussures sortent de la couverture, à gauche, sur le rose du canapé (celle du fond remue), et ses cheveux dépassent sur un coussin à droite. Les versions avec des jambes qui dépassent à côté du canapé « sortaient du vide » : les pieds doivent toujours être reliés à un corps, ici la couverture. Avant la création c'est un personnage par défaut, ensuite le look créé (`playerLook`).
- Le créateur de personnage s'ouvre dans la cinématique (`create` sur la réplique de Maman, `askLook` côté `ui/app.ts`) ; pendant ce temps la cinématique attend (`waiting`) : ses touches et clics sont ignorés. Le reste du salon (télé, fenêtre, tableau) est inchangé. Capture : `scripts/room-check.mjs`.
