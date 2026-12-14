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

## TODO Acte 1 (avant l'acte 2)

### Gameplay et équilibrage
- [ ] **Refaire les simulations n°1 à 4 à 250 PV** (Assassin, durée des duels, avantage du premier joueur) et **jouer les ~160 dernières cartes en deck complet** (Prédateurs, Petits, Herbivores, Squelettes et Démons étendus). *(G2 : pas maintenant.)*
- [ ] Ronins trop forts pour un humain ; Démons contre Bêtes à 76 % ; Olga à 86–89 % contre Ronins et Bêtes ; mesurer Bushido et Célérité ; anomalie Rancunier/Fidèle ; IA qui joue mal les sorts de sacrifice et de duel ; Stratège jamais utilisé par l'IA.
- [ ] **Refonte de « l'entre-deux »** : l'expérience du joueur entre deux duels importants (rues, transitions, rythme).
- [ ] **Un vrai deck par duelliste de rue** (identité et gameplay spécifique, revanche possible) à la place des 5 decks de départ réutilisés.

### Économie
- [ ] **Tableau économique** : combien de duels (rue, disciples, tournois, champions) pour acheter quoi ; vérifier « environ 1 pack par duel » ; départ à 250 Heuros.
- [ ] **Boutiques dans les autres villes** (une par ville, avec le set du champion).
- [ ] **Quêtes** : elles donneront des **cartes et des Heuros**.
- [ ] **Tournois** : revoir (récompenses, difficulté).
- [ ] **Review complète des cartes et des tiers** (toute la table, d'un bloc). *Probablement la dernière tâche avant de lancer les bêta-testeurs.*

### Storytelling et contenu
- [ ] **Fin de l'acte 1** (vraie scène).
- [ ] **Quêtes, thématiques par zone, davantage d'écrans de transition entre les villes** (aventure moins monotone).
- [ ] **Storytelling à compléter** : lore par archétype/carte, cartes de faction (Général + gradés A/S des 3 organisations), carte du monde, village d'Olga, mapping « chefs du jeu ».
- [ ] Mini-quêtes des PNJ, pêche, échanges, Réo (= ShamelessR, aujourd'hui un carton).
- [ ] **Review finale de tous les textes** (Olga : 3 brouillons ; maman ; commentateur : 2 lignes ; tutoriel ; pensées du joueur ; sortie bloquée ; vendeur ; « décor provisoire »). Tutoriel : Poison, Esquive, cartes créées en main, enchantements, coût « compte comme » ; rejeu depuis un menu ; aide sur les sorts à cible.
- [ ] Voix / marquage d'émotion des dialogues (idée en suspens).

### Art, UI et audio
- [ ] **Revoir l'art de la boutique et de la collection.**
- [ ] **Villes vues du dessus** dans le style chibi (grille de blocs du viewer) ; **écran géant de l'arène** (cartes dessinées au lieu de rectangles) ; **portraits de dialogue**.
- [ ] Harmoniser la résolution des tuiles et des personnages : **après** avoir mieux dessiné les villes.
- [ ] **Sons et musique** : un plan (aujourd'hui générés par code).
- [ ] Symbole H# dans les dialogues (texte brut « H€ » aujourd'hui) ; captures et images pour la page itch.io.
- [ ] Docs 13, 29, 30, 07, 40 : encore mélangés entre catégories (voir README).

### Technique
- [ ] **Mobile et commandes tactiles** (idée à explorer).
- [ ] **ADR** : préparer la liste des questions, y répondre avec Romain, avancer selon les réponses (moteur d'effets en données, sauvegarde exportable, style chibi, déterminisme, remplacement d'un décor par PNG).
- [ ] Mesurer la performance de l'écran de cartes et du constructeur de deck (583 cartes) — *pas urgent*.
- [ ] Scène scriptée perdue au rechargement en plein duel ; animation des attaques du Cyclope hors de son tour ; revue du système de sauvegarde.
- [ ] Parcours complet de l'acte 1 à la main, puis avec des bêta-testeurs.

## TODO Acte 2 (peu prioritaire)
- [ ] **Acte 2 : les régions** (Spartatouille, Hayasi Mo, Shi khan, avec bras droits et aspirants) ; les 2 champions de pays (ShamelessR, Xela) ; archétypes à créer : **Guerriers, Mages, Tsukumogami**.
- [ ] **Compléter les archétypes presque vides** : Oni, Yūrei, Vampires, Mages, Classroom, Robots, Élémentaires, Modern (G5).
- [ ] **Acte 3 : les Worlds** (Lai Shi, Aglom, la ligue) et **grande finale** (choix de l'organisation, cartes de faction A/S).
- [ ] Ouvrir les sets verrouillés (« TO BE ADDED LATER » : Folklore Folks, Magic Academy, Modern phantasy).
