# Standard graphique (décidé par Romain)

Référence : **Katana ZERO** — pixel art détaillé, éclairage marqué, formes toujours lisibles. On vise ce niveau de définition **dès maintenant** pour ne pas tout refaire plus tard. Sans copier sa patte.

## Règles
- **Résolution native des scènes : 384×216**, affichée agrandie **sans lissage** (`image-rendering: pixelated`).
- Contours sombres de 1 px, ombrage par **tramage** (dither) et aplats en bandes, lumières colorées (lune, lanternes, télé).
- Vues **de côté** pour les scènes narratives et cinématiques.
- Un décor/une scène peut être remplacé par une **image PNG 384×216** déposée dans `public/art/<scene>.png` (scènes de la cinématique : `legend`, `arena`, `tv`, `room`) : elle prend la place du dessin généré par le code.

## Honnêteté technique
Le pixel art actuel est **dessiné par le code** (formes, contours, tramage) : il suit le standard (résolution, style) mais n'atteint pas la finesse d'un artiste. Pour la qualité finale : images faites à la main/outil (Aseprite…) à ce format, déposées dans `public/art/`.

## Overworld (2026-12-02)
Décidé et fait : tuiles de **16 px**, personnages **16×24** style Pokémon, 4 directions, marche animée, ville moderne : voir [23-art-et-monde.md](23-art-et-monde.md).

## À définir plus tard
Portraits de dialogue, style des cartes et du plateau de duel.
