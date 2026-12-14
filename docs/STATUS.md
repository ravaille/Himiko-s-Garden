# État des lieux (STATUS)

> Créé le 2026-12-14 à partir de l'[audit](archive/AUDIT-2026-12-14.md) et des réponses de Romain. **Remplace** la ROADMAP, OPEN-QUESTIONS et TODO-DEMO-ACTE1 (archivés dans [archive/](archive/)).
> Règles : **le code fait foi sur l'état des lieux ; Romain fait foi sur le design.** Cette page se met à jour dans le même commit que le travail.
> Légende : ✅ fait et validé · 🟡 fait, à valider/équilibrer · ⬜ à faire · ❓ question pour Romain.
> **TODO Acte 1** = à faire bientôt, **avant de passer à l'acte 2**. **TODO Acte 2** = peu prioritaire pour l'instant.

## ❓ Questions ouvertes pour Romain
Aucune pour l'instant (les 4 questions du 2026-12-14 sont tranchées, voir ci-dessous).

## Décisions closes (2026-12-14)
- **Disciples** : ils ont la même porte que leur maître, **et le maître n'est battable qu'après ses disciples** (déjà le cas).
- **Sylfur ascendant** : personnalité et stats restent ; **les bâtiments ne sont pas touchés** ; **si les deux joueurs en posent une, les silences s'annulent** (codé).
- **Duellistes de rue** : ce sont des **placeholders** (chacun joue un des 5 decks de départ, sans identité). Décision : **un deck dessiné à la main par duelliste**, avec un gameplay spécifique, pour qu'on puisse prendre sa revanche. Vérifié dans le code : la liste des cartes est fixe par duelliste (fonction seededDeck), seul l'ordre de pioche change.
- **Tuiles / personnages « au natif »** : on attend d'avoir mieux dessiné les villes.
- **Spectral** : ciblable par les Spectraux et par les sorts, pas par les effets de cartes (codé).
- **Grade** : **fixe, écrit sur la carte**, jamais changé (code vérifié ; docs 02 et 05 corrigés). Le deck limite seulement 1 Général / 2 Colonels / 4 Lieutenants.
- **Limite de tours** : **100 tours chacun** (200 en tout), puis partie nulle (code et [01-rules](design/gameplay/01-rules.md) mis à jour ; c'était 60).
- **Sylfur ascendant** : silence total des créatures adverses (« comme si elles n'avaient pas de texte »).
- **Monnaie** : Heuro (H#). **Style** : chibi pour le ton des personnages, Katana ZERO pour la définition et les dialogues dynamiques.
- **Packs** : les chances actuelles (S 0,01 % au début, A 1 %, B 5 %, C 30 %) sont OK pour l'instant. Les S restent dans les packs.
- **Champions** : battu, un champion devient une boutique de ses cartes maîtresses ; il donne beaucoup d'Heuros. Les tournois aussi. (Codé : `masterCards`, tournois dans `league.ts` / `story.ts`.)
- **Tram** : 40 Heuros, puis gratuit une fois champion (OK). **Défaite** : 15 % de l'argent perdu (OK). **Ordre des disciples** : élève et bras droit dans n'importe quel ordre (OK).
- **Textes provisoires** (scènes, tutoriel, Olga, maman, vendeur…) : **validés jusqu'à la review finale de l'acte 1**.
- **Couleurs d'archétypes** : jolies en jeu, OK jusqu'à indication contraire.
- **Invocation macabre** = **Banquet des morts** (déjà codée sous ce nom).

---

## Par catégorie

### Gameplay
| Sujet | État | Notes |
|---|---|---|
| Moteur (stats, personnalités, mots-clés, effets, sorts, bâtiments, jetons, Stratège, duels, silence) | ✅ | 533 tests |
| 6 archétypes complets (Samouraïs 84, Ronins 73, Ninjas 57, Squelettes 77, Démons 95, Bêtes 3×~55) | ✅ codé · 🟡 équilibrage | |
| Decks de départ (5 Généraux) | ✅ | `starters.ts` |
| Équilibrage contre l'IA | ⬜ | voir TODO Acte 1 |
| Archétypes presque vides (Oni 20, Yūrei 3, Mages 6, Classroom 6, Robots 2, Vampires 1) ; vides : Tsukumogami, Élémentaires, Modern | ⬜ | TODO Acte 2 |

### Économie et progression
| Sujet | État | Notes |
|---|---|---|
| Tiers, packs, boutique, machine, booster gratuit, revente, 6 sets (3 ouverts) | ✅ codé | [40](design/economie/40-boosters-et-boutique.md) |
| Chances des packs, S dans les packs | ✅ OK pour l'instant | |
| Prix et récompenses (champions 350–500, rue 75–120, pack 100) | 🟡 « semblent OK » | tableau à faire |
| Cartes données par les quêtes | ⬜ | quêtes à écrire |
| Boutique dans les autres villes (une seule existe) | ⬜ | TODO Acte 1 |

### Storytelling et campagne
| Sujet | État | Notes |
|---|---|---|
| Intro (légende, finale, salon, création de personnage), Olga, maman, tutoriel | ✅ | textes provisoires validés jusqu'à la review finale |
| Acte 1 : 15 maps, tram, téléphone, 5 champions + 10 disciples, 16 duellistes de rue, tournois, certificats | ✅ codé | |
| Fin de l'acte 1 | ⬜ | simple message aujourd'hui |
| Quêtes, thématiques par zone, écrans de transition entre villes | ⬜ | **point noir des tests de la démo** : l'aventure est monotone |
| Actes 2 et 3, grande finale | ⬜ | TODO Acte 2 |

### Art, UI et audio
| Sujet | État | Notes |
|---|---|---|
| Style chibi, viewer `#art`, cinématique complète | ✅ | |
| Écrans boutique et collection | 🟡 fonctionnels, art à revoir | vus par Romain |
| Cartes (couleurs d'archétypes, gabarit) | ✅ OK | |
| Villes vues du dessus, écran géant de l'arène, portraits de dialogue | ⬜ | TODO Acte 1 |
| Sons et musique (générés par code) | ⬜ | TODO Acte 1 |

### Lore
| Sujet | État | Notes |
|---|---|---|
| Deux mondes, 3 organisations, Himiko / Ter Ming Yinator, ligue | ✅ décidé | [lore/](design/lore/) |
| Lore des cartes, cartes de faction (A/S), carte du monde, village d'Olga | ⬜ | « le storytelling est encore très incomplet » : TODO Acte 1 |

### Technique et production
| Sujet | État | Notes |
|---|---|---|
| Vite / TS / vitest, GitHub Pages, package itch, sauvegarde exportable, scripts Playwright | ✅ | |
| Performance (583 cartes), mobile / tactile, ADR manquants | ⬜ | voir TODO |

---

## TODO Acte 1 (avant l'acte 2) — par axes de travail, du plus urgent au moins urgent

> Priorités de Romain (2026-12-14). Les numéros entre parenthèses (#n) sont ceux de la liste de travail du même jour, gardés pour s'y retrouver.
> Fait le 2026-12-14 : (#29) les 5 documents mélangés ont été coupés par catégorie (13 → 44, 29 → 29b, 30 → technique, 07 → 07b, 40 → 45).

### 🔴 Axe 1 — L'entre-deux : le monde, le rythme et les adversaires (priorité la plus haute)
*Un seul chantier : rendre l'aventure entre deux duels importants vivante. Ces tâches sont liées et se conçoivent ensemble, d'abord sur le papier, ensuite en code.*
- [ ] **Refonte de « l'entre-deux »** (#10) : l'expérience du joueur entre deux duels importants (rues, transitions, rythme).
- [ ] **Écrans de transition entre les villes et thématiques par zone** (#11) : point noir des tests de la démo, l'aventure est monotone.
- [ ] **Villes vues du dessus**, redessinées en chibi (#20) : le cadre visuel de tout ce qui précède. Harmoniser ensuite tuiles et personnages « au natif ».
- [ ] **Un vrai deck par duelliste de rue** (#1) : identité et gameplay propres, revanche possible (aujourd'hui : 5 decks de départ réutilisés).
- [ ] **Les quêtes** (#13) : structure, puis détail ; mini-quêtes des PNJ, pêche, échanges.
- [ ] Dépend de cet axe : les récompenses en cartes des quêtes (axe 2).

### 🔴 Axe 2 — L'économie jouable de l'acte 1 (priorité la plus haute)
- [ ] **Boutiques dans les autres villes** (#6) : une par ville, avec le set du champion.
- [ ] **Quêtes qui donnent des cartes et des Heuros** (#7) : à brancher sur l'axe 1 (#13).
- [ ] **Revoir les tournois** (#8) : récompenses et difficulté.
- [ ] *(basse)* **Tableau économique** (#5) : combien de duels pour acheter quoi, « environ 1 pack par duel », départ à 250 Heuros. À faire une fois les quêtes et les boutiques posées.

### 🟠 Axe 3 — Cap sur la carte du monde et la présentation (priorité haute)
- [ ] **Carte du monde du département** (#14, partie acte 1) : le plan des villes et des routes. Le reste du point 14 est dans l'acte 2.
- [ ] **Revoir l'art de la boutique et de la collection** (#19).
- [ ] **Portraits de dialogue** (#22).
- [ ] **Sons et musique** (#23) : un plan (aujourd'hui générés par code).

### 🟠 Axe 4 — Préparer l'avenir technique (priorité haute)
- [ ] **ADR** (#25) : je prépare la liste des questions, tu y réponds, on avance selon les réponses (moteur d'effets en données, sauvegarde exportable, style chibi, déterminisme, remplacement d'un décor par PNG).
- [ ] **Mobile et commandes tactiles** (#26).

### 🟡 Axe 5 — Équilibrage et intelligence des adversaires (priorité basse)
- [ ] **Refaire les simulations n°1 à 4 à 250 PV** et jouer les ~160 dernières cartes en deck complet (#2).
- [ ] **Corriger les déséquilibres connus** (#3) : Ronins trop forts, Démons contre Bêtes à 76 %, Olga à 86–89 % contre Ronins et Bêtes, anomalie Rancunier/Fidèle, mesurer Bushido et Célérité.
- [ ] **IA** (#4) : elle joue mal les sorts de sacrifice et de duel, et ne donne jamais d'ordre aux Stratèges. **Ajout de Romain : adapter l'IA pour que les duellistes plus forts soient plus intelligents** (niveaux d'IA par adversaire).
- [ ] **Tutoriel** (#17) : Poison, Esquive, cartes créées en main, enchantements, coût « compte comme » ; rejeu depuis un menu ; aide sur les sorts à cible.
- [ ] **Voix et marquage d'émotion** des dialogues (#18).

### 🟡 Axe 6 — Finitions (priorité basse)
- [ ] **Écran géant de l'arène** (#21) : dessiner les cartes au lieu des rectangles.
- [ ] **Symbole H# dans les dialogues et captures pour la page itch.io** (#24).
- [ ] **Deux défauts connus** (#27) : la scène scriptée perdue au rechargement en plein duel ; l'animation des attaques du Cyclope hors de son tour. Revue de la sauvegarde.

### ⚪ Axe 7 — Juste avant les bêta-testeurs (derniers)
- [ ] **Review complète des cartes et des tiers** (#9) : toute la table, d'un bloc. Romain a plusieurs idées.
- [ ] **Fin de l'acte 1** (#12) : une vraie scène, à la place du message.
- [ ] **Review finale de tous les textes** (#16) : Olga (3 brouillons), maman, commentateur (2 lignes), tutoriel, pensées du joueur, vendeur, « décor provisoire ». Les textes actuels sont validés jusque-là.
- [ ] **Mesurer la performance** avec 583 cartes (#28).
- [ ] **Parcours complet de l'acte 1 à la main, puis avec les bêta-testeurs** (#30).

## TODO Acte 2 et plus (peu prioritaire)
- [ ] **Storytelling hors carte du département** (#14) : lore par archétype et par carte, cartes de faction (Général + gradés A/S des 3 organisations), village d'Olga, qui sont les « chefs du jeu », carte du monde au-delà du département.
- [ ] **Réo (= ShamelessR)** (#15), aujourd'hui un carton.
- [ ] **Acte 2 : les régions** (Spartatouille, Hayasi Mo, Shi khan, avec bras droits et aspirants) ; les 2 champions de pays (ShamelessR, Xela) ; archétypes à créer : **Guerriers, Mages, Tsukumogami**.
- [ ] **Compléter les archétypes presque vides** : Oni, Yūrei, Vampires, Mages, Classroom, Robots, Élémentaires, Modern.
- [ ] **Acte 3 : les Worlds** (Lai Shi, Aglom, la ligue) et **grande finale** (choix de l'organisation, cartes de faction A/S).
- [ ] Ouvrir les sets verrouillés (« TO BE ADDED LATER » : Folklore Folks, Magic Academy, Modern phantasy).
