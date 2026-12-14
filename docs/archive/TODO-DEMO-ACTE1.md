# Ce qui n'est pas prêt pour la démo de l'acte 1

> 🗄️ **Archivé le 2026-12-14** : remplacé par [STATUS.md](../STATUS.md). Gardé pour mémoire, ne plus mettre à jour.

> Créé le 2026-12-12 à la demande de Romain (« mon plan : tester l'acte 1 en vrai, liste-moi tout ce qui n'est pas prêt »).
> Objectif : un joueur qui ouvre le jeu dans un navigateur, joue l'acte 1 de bout en bout (champions de département) et peut y progresser en obtenant de nouvelles cartes.
> **Vérifié dans le code** = relu aujourd'hui. **D'après les docs** = repris de la ROADMAP, de design/30 et de design/15, pas revérifié.

## 1. Bloquant : sans ça, la démo ne tient pas
| # | Sujet | État | Source |
|---|---|---|---|
| 1 | **Rien n'a jamais été lancé dans un navigateur** : seulement tests et build. Des bugs d'affichage ou de parcours sont probables (cartes nouvelles : coût affiché 0 pour le Faon blanc qui compte comme 1, enchantement Rituel de la Tortue, sorts de pioche, jetons). | à faire en premier | ROADMAP étape 11 |
| 2 | **Boutique, machine, booster gratuit, boutiques des chefs** (🔨 codés le 2026-12-12, voir design/40, pas encore vus dans un navigateur) (vendeur de 12 cartes : 1 B et 2 C garanties, achat et revente au quart du prix) | **non codée** : le cas « shop » ne fait rien, le vendeur parle seulement | vérifié : `overworld.ts` ligne 278 |
| 3 | **Machine à boosters** (100 H#, 5 cartes, un booster par set, 1 gradé garanti, 3 fois les chances du shop) | **non codée** : l'écran affiche « Bientôt disponible » | vérifié : `overworld.ts` ligne 281 |
| 4 | **Booster gratuit** (toutes les 20 min, remis à zéro à une défaite) | non codé | design/30 |
| 5 | **Récompenses en cartes** : duels, tournois et quêtes ne donnent que des Heuros | non codé | vérifié : `reward` ne sert qu'à l'argent |
| 6 | **Quelles cartes le joueur peut-il obtenir ?** 419 cartes sur 582 ne sont dans aucun deck. Il faut décider quels sets sont dans les boosters de l'acte 1 (Himiko's protector, Earth invader, Beast and creature sont prêts ; Folklore Folks, Magic Academy, Modern phantasy sont presque vides : Oni 20, Yūrei 3, Vampires 1, Mages 6, Classroom 6, Robots 2) | décision de Romain | INVENTAIRE-CARTES |
| 7 | **Prix et économie** : récompenses (champions 350 à 500, bras droits 200, élèves 150, quêtes 100) à équilibrer avec les prix de la boutique et des boosters, départ à 250 H# | à équilibrer | design/15, design/30 |

## 2. Important : le jeu fonctionne, mais l'expérience est trouée
| # | Sujet | État |
|---|---|---|
| 8 | **Équilibrage contre l'IA** : Ronins trop forts pour un humain, Démons contre Bêtes à 76 %, Olga à 86-89 % contre Ronins et Bêtes, refaire les simulations 1 à 4, anomalie Rancunier/Fidèle, IA qui joue mal les sorts de sacrifice et de duel. Les 160 cartes ajoutées (Prédateurs, Petits, Herbivores, Squelettes et Démons étendus) n'ont **jamais été jouées en deck complet** | à faire (ROADMAP « Équilibrage ») |
| 9 | **Test humain de difficulté** : tester à la main avant les bêta-testeurs | à faire (étape 9) |
| 10 | **Fin d'acte** : seulement un message à la défaite de Full Crate, pas de vraie scène ; les certificats ne servent à rien après | provisoire (étape 8) |
| 11 | **Tutoriel** : ne couvre pas Poison, Esquive, cartes créées en main, enchantements, coût « compte comme » ; pas de rejeu depuis un menu ; pas d'aide sur les sorts à cible | à faire (étape 10) |
| 12 | **Sauvegarde** : une scène scriptée est perdue si on recharge en plein duel ; mobile non testé | connu |
| 13 | **Performance de l'écran de cartes et du constructeur de deck** avec 582 cartes (au lieu d'environ 150 à l'époque des tests) | jamais mesuré |
| 14 | **Decks adverses** : aucun adversaire (champion, disciple, rue, tournoi) ne joue les trois nouveaux archétypes de Bêtes, donc une partie de la collection du joueur n'a pas de miroir | optionnel |
| 15 | **Cartes à coder** : Invocation macabre, Sylfur ascendant, Duel d'honneur (la mécanique de duel existe) | à vérifier si encore ouvertes |

## 3. Contenu qui vient de Romain
| # | Sujet |
|---|---|
| 16 | Mots d'Olga (trois brouillons), dialogues de la maman |
| 17 | Textes provisoires : « décor provisoire », panneaux du quartier de départ, scènes, tutoriel, pensées du joueur, sortie bloquée, vendeur |
| 18 | Valider les choix provisoires de design/30 : ordre des disciples, porte des disciples, prix du tram (40), défaite à 15 %, tournois |
| 19 | Dire quelle carte est de quel tier (étape 6) : la table est faite lot par lot, mais jamais relue d'un bloc |
| 20 | Réo = ShamelessR (plus tard), qui est le chien (aujourd'hui un carton) |

## 4. Finitions (utiles, pas bloquantes)
| # | Sujet |
|---|---|
| 21 | Art : tuiles et personnages provisoires, 5 champions et 10 disciples avec un look de remplissage, chien en carton, portraits de dialogue |
| 22 | Sons et musique : placeholders générés par code |
| 23 | Symbole H# en texte brut dans les dialogues |
| 24 | Animation des attaques du Cyclope hors de son tour |
| 25 | Mini-quêtes des PNJ, pêche, échanges |
| 26 | Page itch.io : captures et images (docs/technique/ITCH-PAGE.md) |
| 27 | Commandes tactiles |

## 5. Plus tard (décidé)
- **Doublons entre archétypes** : repérer et fusionner en cartes multi-archétypes **après** les autres archétypes non faits (Oni, Yūrei, Vampires, Tsukumogami, Mages, Classroom, Élémentaires, Robots, Modern).
- Pause du design de cartes (Romain, 2026-12-12).

## Ordre proposé
1. **Passer l'acte 1 dans un navigateur**, corriger ce qui casse (1).
2. **Boutique, booster gratuit, machine à boosters** et **récompenses en cartes** (2 à 5), avec la décision sur les sets (6).
3. **Équilibrer les prix** (7), puis une session de test humain (9) avec les simulations de départ (8).
4. **Fin d'acte et tutoriel** (10, 11).
5. **Textes et art** quand Romain les écrit (16 à 21).

## Minicarte du tram (décidé par Romain le 2026-12-12, fait)
L'appli « Transport » du téléphone est une carte schématique du réseau (pas géographique) : centre-ville, ville thermale, port, campagne en chaîne, ville des néons au sud du centre. Les villes déjà visitées sont allumées et cliquables (voyage immédiat, billet 40 H# ou gratuit si le champion est battu) ; les autres sont grisées (« ??? à découvrir »). La ville où l'on se trouve est marquée « Tu es ici ». Code : `tramMapHtml` dans `src/ui/app.ts`.
