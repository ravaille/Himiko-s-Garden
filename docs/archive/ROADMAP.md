# Roadmap

> 🗄️ **Archivé le 2026-12-14** : remplacé par [STATUS.md](../STATUS.md). Gardé pour mémoire, ne plus mettre à jour.

> Mise à jour : 2026-12-02. **Règle de Romain : cette page et les docs doivent être mises à jour au fur et à mesure**, dans le même commit que le travail.

## TODO : de l'acte 1 à la grande finale (décidé par Romain, 2026-12-04)
Battre les **champions de département** (acte 1) est conçu comme une **expérience complète à part entière**, finie en **démonstrateur** avant de faire le reste. Les 5 champions de département (15 duels avec bras droits et élèves) sont codés et équilibrés : [design/27](../design/storytelling/27-todo-personnages-et-decks.md), [28](../design/storytelling/28-decks-des-champions.md). Ordre de travail proposé ci-dessous ; **les étapes 1 et 2 passent en premier** (Romain donne ses préceptes, puis questions-réponses pour codifier le worldbuilding).

### Acte 1 : les départements (démonstrateur) : où on en est (2026-12-04, le soir)
Légende : ✅ fait · 🟡 première version codée (à valider/compléter) · ⬜ à faire.
| # | Étape | État | Notes |
|---|---|---|---|
| 1 | Carte et monde de l'acte 1 | ✅ v1 | 15 maps reliées, tram, quêtes ; reste : vrai art, mini-quêtes des PNJ, pêche |
| 2 | Adversaires branchés sur la carte | ✅ v1 | 5 champions, **10 disciples**, 16 duellistes de rue, **tournois** (4 ou 8, toutes les heures) ; reste : les vraies phrases de Romain |
| 3 | Certificats et progression | 🟡 | certificats = drapeaux ; l'accès régional n'existe pas encore (acte 2) |
| 4 | Récompenses | 🟡 | Heuros par duel, tournoi, quête ; pas de cartes |
| 5 | **Économie et cartes du joueur** | ⬜ **le design de cartes de l'acte 1 est fini (2026-12-12 : Samouraïs, Ninjas, Squelettes, Démons, Prédateurs, Petits, Herbivores ; Romain fait une pause) : prochaine étape, boutique et boosters** ; ancienne note : après le design de cartes (Romain, 2026-12-04 : les cartes doivent exister avant d'être vendues ; design ce week-end, boutique et boosters ensuite) | boutique, boosters, booster gratuit (20 min, remis à zéro à la défaite), revente de cartes, échanges. **Sans elle, le joueur ne peut pas obtenir de nouvelles cartes** (Romain : « sans possibilité d'en avoir de nouvelles, le joueur n'a aucune chance »). Inclut la **liste des archétypes et de la répartition des tiers**, repérer les trous A/B et créer les cartes manquantes (**Romain : design de cartes ce week-end**) |
| 6 | Tiers : Romain dit quelle carte est de quel tier | ⬜ après 5 | `src/data/tiers.ts` |
| 7 | Première rencontre avec la rivale | ✅ | Xela se moque devant Full Crate, puis elle est l'élève de Pluto |
| 8 | Fin d'acte | 🟡 | message à la défaite de Full Crate ; pas de vraie scène |
| 9 | Difficulté et test humain | ⬜ | tester à la main ; avant les bêta-testeurs, les simulations font foi |
| 10 | Tutoriel et confort | ⬜ | expliquer Poison, Esquive, cartes créées dans la main ; rejouer le tutoriel |
| 11 | Technique | ⬜ | **rien n'a été testé dans un navigateur** (tests et build seulement) ; textes provisoires ; « H€ » en texte brut |
| 12 | Art | ⬜ | tuiles et personnages provisoires |
Le détail de ce qui est codé, et les **choix provisoires à corriger**, est dans [design/30](../design/storytelling/30-acte-1-plan-de-la-carte.md).

### Suite du jeu
| # | Étape | Notes |
|---|---|---|
| 13 | **Acte 2 : les régions** | Spartatouille (deck mixte, sans archétype Guerriers), Hayasi Mo (Sorts), Shi khan (Tsukumogami) avec bras droits et aspirants, archétypes à créer : Mages, Tsukumogami ; les 2 champions de pays (ShamelessR, Xela/le panda). |
| 14 | **Acte 3 : les Worlds** | Le tournoi, Lai Shi (Oni), le boss caché Aglom (Olga), la ligue (voir [design/26](../design/storytelling/26-ligue-et-chronologie.md)). |
| 15 | **Grande finale** | Choix final d'organisation, Himiko et ses généraux ou Ter Ming Yinator et ses généraux démons, cartes de faction de rang A et S. |

## État des lieux (2026-12-02, fin de journée)
**Fait** : 5 archétypes de départ conçus, codés et équilibrés (decks de 40 cartes) ; moteur de jeu ; visualiseur de cartes avec recherche dans le texte, rareté, sets ; inventaire (cartes possédées, cachées sinon) et mode admin ; monde moderne en pixel art (quartier, intérieurs meublés, personnages animés, créateur de personnage) ; parcours des 5 premières minutes (intro, lendemain matin, chez Olga, choix du Général, premier duel avec tutoriel) ; remplacement des graphismes par PNG.

**Du côté de Romain (en cours)** : l'**histoire** et la **carte du monde** ; **beaucoup de cartes et leurs tiers** (idées épuisées pour l'instant) ; réécriture des textes provisoires (scènes, tutoriel, pensées du joueur, sortie bloquée, vendeur) ; contenu du set « Beast and creature » ; archétype Ninja ; dire quelle carte est de quel tier (`src/data/tiers.ts`).

**Du côté de Claude (à faire, par ordre d'utilité)** :
1. **Quand le monde et l'histoire existent** : construire les vraies cartes du monde, les personnages, les duels (70-100) avec de vrais decks de dresseurs (aujourd'hui des decks tirés au hasard), les zones et organisations.
2. **Économie** : borne à boosters (1 par set, 100 H#), boutique (12 cartes, reroll de 20 min non exploitable, prix d'achat/revente), récompenses de victoire (cartes, H#), échanges, champions régionaux et quêtes. Elle alimente l'inventaire, aujourd'hui limité au deck de départ.
3. **Cartes à coder** : Invocation macabre (mot-clé temporaire), Sylfur ascendant (silence des morts adverses), Duel d'honneur (la mécanique de duel existe), puis les cartes que Romain écrira.
4. **Équilibrage** : Ronins trop forts pour un humain qui joue bien (remarque de Romain, 2026-12-02) ; Démons contre Bêtes à 76 % ; Olga à 86-89 % contre les Ronins de Himura et les Bêtes ; refaire les simulations n°1 à 4 (à 150 PV) ; mesurer la valeur de Bushido et de Célérité ; anomalie Rancunier/Fidèle ; IA qui joue mal les sorts de sacrifice et de duel.
5. **Tutoriel et confort** (✅ combats lisibles faits le 2026-12-02 : [design/25](../design/gameplay/25-lisibilite-des-combats.md)) : : rejouer le tutoriel depuis un menu ; aide sur les sorts à cible ; rappel « Bushido : frappe la carte en face, sinon le Roi » à la pose (proposé, non décidé) ; commandes tactiles.
6. **Technique** : animation des attaques du Cyclope hors de son tour ; scène scriptée perdue au rechargement en plein duel ; symbole H# dans les dialogues (texte brut aujourd'hui) ; vrai art fait main, portraits de dialogue, sons non provisoires, captures et images pour la page itch.io.
7. **Documentation** : continuer à tout mettre à jour au fur et à mesure (consigne de Romain).

## Priorités (décidées par Romain, 2026-12-02)
1. ✅ **Fait (2026-12-02) — Vrais decks de départ et duel d'Olga branchés** (`src/data/starters.ts`, partagé avec la simulation) : choix du Général de départ (Tomoe Gozen, Xol Tol Ok, Sylfur, Himura Kenshin, Le Grand méchant loup) avec son deck de 40 cartes ([design/21](../design/gameplay/21-decks-de-depart.md)) à la place des 5 Shogun provisoires ; vrai deck d'Olga (Nobunaga) à la place du deck provisoire.
2. ✅ **v1 faite (2026-12-02) — Visualiseur de cartes** ([design/22](../design/art/22-visualiseur-de-cartes.md)) : outil central du **joueur** pour construire son deck. Recherche dans le nom et le **texte des cartes** (« vol de vie »…), filtres (genre, grade, set, archétype, rareté, race, coût), tris, compteurs, rareté affichée sur chaque carte (non modifiable). **Affichage à vérifier par Romain.** Le champ de rareté existe maintenant (`tier`, table dans `src/data/tiers.ts`) ; reste à Romain à dire quelle carte est de quel tier.
3. **Monde et campagne** *(priorité de Romain : c'est lui qui le conçoit ; le monde a maintenant un vrai aspect, et le parcours des 5 premières minutes de la démo est à optimiser avec lui)* : régions et leurs thèmes, 3 organisations (rivale finale, soutien, neutre), zones suivantes, 70 à 100 duels, histoire du monde réel, boss.
4. **Économie** *(après 3)* — 📌 **la borne à boosters (distributeur du quartier) est repoussée par Romain** : elle affiche « bientôt disponible », le vendeur la mentionne déjà ; à faire : 1 booster par set (Himiko's protector, Earth invader, Beast and creature) à 100 H#, collection possédée par le joueur : boosters de 5 cartes par set, machines à boosters (100 H#), vendeurs de 12 cartes, prix d'achat/revente, reroll déterministe de 20 min, champions régionaux et quêtes, collection possédée par le joueur (**✅ l'inventaire existe depuis le 2026-12-02** : deck de départ = première collection, cartes manquantes grisées, mode admin dans les options ; reste à l'alimenter : boosters, boutique, récompenses), échanges. Le champ de rareté existe déjà (voir priorité 2). *(Le symbole de la monnaie, le « H# » (dièse barré), est dans `src/ui/currency.ts` ; dans les docs on l'écrit H#.)*
5. **Contenu et finition** *(au fil de l'eau, pas prioritaire ; ✅ premier jet du monde en pixel art moderne le 2026-12-02, voir [design/23](../design/art/23-art-et-monde.md) : ville, intérieurs meublés, personnages animés, créateur de personnage, remplacement par PNG)* : catalogue complet, vrai art, animations d'effets, sons non placeholder, captures pour itch.io. Les dialogues affichent encore « H€ » en texte brut : il faudra un rendu du texte qui accepte le symbole.
6. **Technique** *(pas prioritaire, deviendra important au prochain checkpoint)* : animation des attaques du Cyclope hors de son tour ; IA qui joue mieux les sorts de sacrifice et de duel ; simulations n°1 à 4 à refaire (à 150 PV) ; scène scriptée perdue au rechargement en plein duel ; multi-decks.

## Démo des 5 premières minutes (état au 2026-12-02)
✅ Intro, nom et créateur de personnage, **le lendemain matin**, maison, quartier, chez Olga (maison en désordre puis « … »), choix du Général parmi 5, **premier duel avec tutoriel guidé** ([design/24](../design/storytelling/24-tutoriel-premier-duel.md)), retour chez la maman. Reste : tester le parcours de bout en bout, réécrire les textes provisoires (Romain), rythme et sons.

## Sets (décidés par Romain, 2026-12-02)
| Set | Archétypes |
|---|---|
| **Himiko's protector** | Ronins + Samouraïs |
| **Earth invader** | Démons + Squelettes |
| **Beast and creature** | Bêtes (le plus vide pour l'instant ; à compléter avec des créatures) |

Les **Ninjas** viendront plus tard, peut-être dans un autre set.

## Cartes à finir (signalées, non codées)
- **Invocation macabre** (Squelettes, 4 énergies : invoque un Mage, pioche 2, les Mages gagnent le Vol de vie ce tour) : il faut un mot-clé temporaire.
- **Sylfur ascendant** (Démons, 6 énergies, 30/60) : il faut un « silence » des effets de mort adverses.
- **Duel d'honneur** (Samouraïs) : la mécanique de duel existe maintenant, il reste à écrire la carte.
- Archétype **Ninja** (plus tard).

## Jalons
- [x] **M0 — Infra** : repo, build, tests, déploiement, docs
- [~] **M1 — Specs** : vision, règles, cartes, hiérarchie validés ; **cinq archétypes de départ conçus** (design/16 à 21) ; reste la campagne
- [~] **M2 — Moteur** : fait : stats, personnalités, ciblage, offrande, mots-clés, effets (déclencheurs, conditions, passifs, effets depuis le deck), sorts, équipements, bâtiments, jetons, Stratège, duels, magies à deux cibles, Résurrection, cadence « tous les N tours », duplication, IA qui joue sorts/bâtiments, simulateurs (`sim:archetypes`…). Reste : voir « Cartes à finir » et « Technique »
- [~] **M3 — Prototype jouable** : en ligne (duel joueur vs IA, plateau de 14 cases = 7 par camp). Decks réels branchés
- [~] **M3b — Deck-building & partie hors duel** : écran de deck-building v0 (collection de test, règles 40-50, gradés, contrainte de Général, menu Échap). Reste : multi-decks, visualiseur (priorité 2), boosters
- [~] **M3c — Monde & campagne** (modèle Pokémon, voir design/12 et 13) : overworld jouable, introduction scénarisée implémentée (cinématique, nom, mère, Olga, choix de la carte de départ, H#), écran titre, options, sauvegarde exportable. Reste : priorités 3 et 4
- [~] **M4 — Contenu & polish** : sons et musique générés par code (placeholder) ; standard graphique (design/14) ; 150 cartes environ dans la collection de test, dont les cinq archétypes. Reste : priorité 5
- [~] **M5 — Release** : icône, métadonnées, texte de la page itch.io prêts (ITCH-PAGE.md). Reste : images de couverture/captures, retours joueurs
