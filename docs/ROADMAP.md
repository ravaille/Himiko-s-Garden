# Roadmap

> Mise à jour : 2026-12-02. **Règle de Romain : cette page et les docs doivent être mises à jour au fur et à mesure**, dans le même commit que le travail.

## Acte 1 : le démonstrateur (décidé par Romain, 2026-12-04)
Battre les **champions de département** (acte 1 de l'histoire) est conçu comme une **expérience complète à part entière**, finie avant de faire le reste. Les 5 champions (15 duels avec bras droits et élèves) sont codés ; voir [design/27](design/27-todo-personnages-et-decks.md) et [28](design/28-decks-des-champions.md). Ce qui manque pour en faire une expérience complète : voir la dernière analyse dans la conversation (carte du monde, adversaires branchés, récompenses, boutique/boosters, progression, certificats, rival, fin d'acte).

## État des lieux (2026-12-02, fin de journée)
**Fait** : 5 archétypes de départ conçus, codés et équilibrés (decks de 40 cartes) ; moteur de jeu ; visualiseur de cartes avec recherche dans le texte, rareté, sets ; inventaire (cartes possédées, cachées sinon) et mode admin ; monde moderne en pixel art (quartier, intérieurs meublés, personnages animés, créateur de personnage) ; parcours des 5 premières minutes (intro, lendemain matin, chez Olga, choix du Général, premier duel avec tutoriel) ; remplacement des graphismes par PNG.

**Du côté de Romain (en cours)** : l'**histoire** et la **carte du monde** ; **beaucoup de cartes et leurs tiers** (idées épuisées pour l'instant) ; réécriture des textes provisoires (scènes, tutoriel, pensées du joueur, sortie bloquée, vendeur) ; contenu du set « Beast and creature » ; archétype Ninja ; dire quelle carte est de quel tier (`src/data/tiers.ts`).

**Du côté de Claude (à faire, par ordre d'utilité)** :
1. **Quand le monde et l'histoire existent** : construire les vraies cartes du monde, les personnages, les duels (70-100) avec de vrais decks de dresseurs (aujourd'hui des decks tirés au hasard), les zones et organisations.
2. **Économie** : borne à boosters (1 par set, 100 H#), boutique (12 cartes, reroll de 20 min non exploitable, prix d'achat/revente), récompenses de victoire (cartes, H#), échanges, champions régionaux et quêtes. Elle alimente l'inventaire, aujourd'hui limité au deck de départ.
3. **Cartes à coder** : Invocation macabre (mot-clé temporaire), Sylfur ascendant (silence des morts adverses), Duel d'honneur (la mécanique de duel existe), puis les cartes que Romain écrira.
4. **Équilibrage** : Ronins trop forts pour un humain qui joue bien (remarque de Romain, 2026-12-02) ; Démons contre Bêtes à 76 % ; Olga à 86-89 % contre les Ronins de Himura et les Bêtes ; refaire les simulations n°1 à 4 (à 150 PV) ; mesurer la valeur de Bushido et de Célérité ; anomalie Rancunier/Fidèle ; IA qui joue mal les sorts de sacrifice et de duel.
5. **Tutoriel et confort** (✅ combats lisibles faits le 2026-12-02 : [design/25](design/25-lisibilite-des-combats.md)) : : rejouer le tutoriel depuis un menu ; aide sur les sorts à cible ; rappel « Bushido : frappe la carte en face, sinon le Roi » à la pose (proposé, non décidé) ; commandes tactiles.
6. **Technique** : animation des attaques du Cyclope hors de son tour ; scène scriptée perdue au rechargement en plein duel ; symbole H# dans les dialogues (texte brut aujourd'hui) ; vrai art fait main, portraits de dialogue, sons non provisoires, captures et images pour la page itch.io.
7. **Documentation** : continuer à tout mettre à jour au fur et à mesure (consigne de Romain).

## Priorités (décidées par Romain, 2026-12-02)
1. ✅ **Fait (2026-12-02) — Vrais decks de départ et duel d'Olga branchés** (`src/data/starters.ts`, partagé avec la simulation) : choix du Général de départ (Tomoe Gozen, Xol Tol Ok, Sylfur, Himura Kenshin, Le Grand méchant loup) avec son deck de 40 cartes ([design/21](design/21-decks-de-depart.md)) à la place des 5 Shogun provisoires ; vrai deck d'Olga (Nobunaga) à la place du deck provisoire.
2. ✅ **v1 faite (2026-12-02) — Visualiseur de cartes** ([design/22](design/22-visualiseur-de-cartes.md)) : outil central du **joueur** pour construire son deck. Recherche dans le nom et le **texte des cartes** (« vol de vie »…), filtres (genre, grade, set, archétype, rareté, race, coût), tris, compteurs, rareté affichée sur chaque carte (non modifiable). **Affichage à vérifier par Romain.** Le champ de rareté existe maintenant (`tier`, table dans `src/data/tiers.ts`) ; reste à Romain à dire quelle carte est de quel tier.
3. **Monde et campagne** *(priorité de Romain : c'est lui qui le conçoit ; le monde a maintenant un vrai aspect, et le parcours des 5 premières minutes de la démo est à optimiser avec lui)* : régions et leurs thèmes, 3 organisations (rivale finale, soutien, neutre), zones suivantes, 70 à 100 duels, histoire du monde réel, boss.
4. **Économie** *(après 3)* — 📌 **la borne à boosters (distributeur du quartier) est repoussée par Romain** : elle affiche « bientôt disponible », le vendeur la mentionne déjà ; à faire : 1 booster par set (Himiko's protector, Earth invader, Beast and creature) à 100 H#, collection possédée par le joueur : boosters de 5 cartes par set, machines à boosters (100 H#), vendeurs de 12 cartes, prix d'achat/revente, reroll déterministe de 20 min, champions régionaux et quêtes, collection possédée par le joueur (**✅ l'inventaire existe depuis le 2026-12-02** : deck de départ = première collection, cartes manquantes grisées, mode admin dans les options ; reste à l'alimenter : boosters, boutique, récompenses), échanges. Le champ de rareté existe déjà (voir priorité 2). *(Le symbole de la monnaie, le « H# » (dièse barré), est dans `src/ui/currency.ts` ; dans les docs on l'écrit H#.)*
5. **Contenu et finition** *(au fil de l'eau, pas prioritaire ; ✅ premier jet du monde en pixel art moderne le 2026-12-02, voir [design/23](design/23-art-et-monde.md) : ville, intérieurs meublés, personnages animés, créateur de personnage, remplacement par PNG)* : catalogue complet, vrai art, animations d'effets, sons non placeholder, captures pour itch.io. Les dialogues affichent encore « H€ » en texte brut : il faudra un rendu du texte qui accepte le symbole.
6. **Technique** *(pas prioritaire, deviendra important au prochain checkpoint)* : animation des attaques du Cyclope hors de son tour ; IA qui joue mieux les sorts de sacrifice et de duel ; simulations n°1 à 4 à refaire (à 150 PV) ; scène scriptée perdue au rechargement en plein duel ; multi-decks.

## Démo des 5 premières minutes (état au 2026-12-02)
✅ Intro, nom et créateur de personnage, **le lendemain matin**, maison, quartier, chez Olga (maison en désordre puis « … »), choix du Général parmi 5, **premier duel avec tutoriel guidé** ([design/24](design/24-tutoriel-premier-duel.md)), retour chez la maman. Reste : tester le parcours de bout en bout, réécrire les textes provisoires (Romain), rythme et sons.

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
