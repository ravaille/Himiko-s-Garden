# Dialogues vivants (bulles et texte animé)

> Catégorie : **storytelling et campagne** · dernière vérification des statuts : 2026-12-14

Demande de Romain (2026-12-12), inspirée de Katana Zero : les dialogues s'affichent en **bulle noire ancrée au personnage qui parle**, et le texte est **vivant** : il apparaît lettre par lettre, bouge, et le rythme et le son d'apparition laissent « entendre » l'intonation. Pas de voix lue : des bips et des boops, comme des touches de calculatrice ; un **TCH** (appui fort) quand il y a colère ou un mot sur lequel insister.

## Comportement
- Un personnage qui parle (PNJ visible sur la carte, ou le joueur) : bulle au-dessus de lui, queue pointée sur sa tête (sous lui s'il n'y a pas de place). Plusieurs PNJ du même nom : le plus proche du joueur.
- **Pensées du joueur** : texte écrit entre parenthèses « (comme ceci) » → bulle blanche en nuage au-dessus du joueur, même texte vivant (sons doux et aigus).
- Narration (descriptions, gains d'argent…) et personnage hors écran (ex. Réo dans le salon) : boîte en bas, texte tapé en silence.
- Les choix (Oui/Non…) : la question reste dans sa bulle (déjà affichée, sans refrappe) ; seules les options sont dans la boîte du bas.
- Entrée / clic pendant la frappe : la ligne s'affiche en entier ; une seconde pression passe à la suivante.

## Les tons (`src/ui/dialogfx.ts`)
| Ton | Rythme | Son | Mouvement des lettres |
|---|---|---|---|
| calme | moyen | bip doux (triangle) | aucun |
| motivé / hype (`cheer`) | rapide | bips légers ; un mot insisté **tombe sur la bulle** avec un impact grave | oscillation lente haut-bas ; mot insisté plus grand qui se balance |
| colère (`angry`) | moyen, saccadé | **TCH au début de chaque mot** (pas par lettre) | secousse gauche-droite, texte rouge |
| nerveux (`nervous`) | très rapide, irrégulier | tic aigu | tremblement |
| solennel (`solemn`) | lent | boop grave | aucun |

**Les émotions se mélangent dans une même réplique** : `<angry>` (ou `<cheer>`, `<calm>`, `<nervous>`, `<solemn>`) change le ton à partir de cet endroit, `</>` revient au ton du personnage. `<fast>` et `<slow>` changent la vitesse des lettres (jusqu'à `</>`). Un mot insisté est ralenti (en hype, deux fois plus lent, lettres répétées étirées, courte pause après le mot) pour donner de l'impact. Exemple : `<calm>Entre donc. <angry>Pas avec les chaussures sales ! <cheer>Je plaisante.`
Sans balise, c'est la **voix du personnage** (`VOICES` : ton + hauteur du son), puis « calme ».

## Balisage dans les textes
- `{r|mot}` colore un mot (r rouge, y jaune, g vert, o orange, c cyan, p violet).
- Un code peut combiner couleur et effet : `{g!|doucement}` (vert + insiste), `{o!|beaucoup}`, `{#8a929c|Lucius}` (couleur libre). `<pause>` ajoute un silence de 0,3 s.
- **Surlignage automatique** : les noms des champions et de leurs villes (Lucius Confu, ville thermale, Port-aux-Fléchettes…) sont affichés partout dans la couleur de leur archétype (`src/data/colors.ts`), sans rien marquer dans les textes. Les couleurs trop sombres (ninjas) sont éclaircies pour rester lisibles.
- `{~|mots}` : les lettres ondulent lentement de haut en bas (sans impact ni changement de son).
- `{!|mot}` insiste sur un mot : plus gros, secoué, TCH.
- Un mot en MAJUSCULES (3 lettres ou plus) est automatiquement insisté.
- `H€` s'affiche avec le symbole du jeu.

## Rythme (Romain, 2026-12-12)
- **Les mots qui comptent sont plus lents que le reste** (en hype, le reste est rapide). Les lettres répétées (OOOO) sont étirées, une courte pause suit le mot.
- **Hype : pas de bips** (ni aigus, ni rapides) : seulement l'impact grave quand un mot insisté tombe sur la bulle (chute d'environ une demi-seconde, l'impact arrive avec elle).
- **Une vraie pause à chaque point** (. ! ? …) dans le son et le texte.
- **Une bulle par phrase** (`src/core/sentences.ts`, testé) : les répliques de plusieurs phrases sont coupées automatiquement, les balises de ton se poursuivent d'une bulle à l'autre, les pensées gardent leurs parenthèses, les morceaux trop courts (« Hé ! ») sont recollés à la suite.

## Musique
Pour l'instant **seule la légende de Himiko contre le Démon a de la musique** ; tout le reste est silencieux jusqu'à ce que Romain définisse la musique (`MUSIC_ON` dans `src/ui/audio.ts`).

## Les deux commentateurs de la finale (Romain, 2026-12-12)
Comme l'e-sport à la télé : **Commentateur 1** fait la hype (ton motivé, voix aiguë), **Commentateur 2** explique (ton calme, voix grave, plus lente). Ils se répondent. Les répliques du 2 dans l'arène sont des brouillons de Claude (marquées DRAFT dans `src/ui/cinematic.ts`).

## Voix (brouillon, à corriger par Romain)
Olga : calme, grave. Maman : calme, plus aigu. Réo : motivé. Full Crate : solennel, très grave. Lucius Confu, Henri tôtes, Pluto : calmes. Gall Ill laid, Xela : motivés, aigus. Le fermier : nerveux.

## À faire
- Marquer dans les scènes les répliques en colère ou à mots insistés (balisage) : texte à reprendre par Romain.
- Affiner les sons à l'oreille (je ne peux pas les écouter).

## Pas de narrateur (Romain, 2026-12-12)
Le joueur ne lit pas le script : il le **voit**. Plus de texte de narrateur (**seule exception : la légende de Himiko contre le Démon, au début de la cinématique**) ; ce que le narrateur décrivait est **joué** par les personnages (`src/core/story.ts`, étapes `act`) :
- `walk` (le joueur ou un PNJ traverse des cases), `face`, `wait`, `toast` (message court à l'écran : récompense, objet trouvé).
- Fait : la cinématique d'ouverture (plus de narrateur : Himiko contre le Démon avec la musique étrange, puis silence pour la finale), le réveil (c'est Maman qui parle), Olga qui va chercher le coffret dans la bibliothèque, le joueur qui porte les cartons, Olga qui s'en va quand il perd, Réo présent dans le salon, tous les « Tu reçois X H€ » (message à l'écran + son de pièce).
- À faire : les dernières scènes narrées (fin de la quête du Gall, chien de la ferme : pour l'instant un message à l'écran), des répliques de Himiko et du Démon dans la légende (idée, à voir plus tard).

## Réglages sonores
Options : volume général (multiplie le reste), musique, voix (sons des dialogues). 100 % = le niveau complet.
