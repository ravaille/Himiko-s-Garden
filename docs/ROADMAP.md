# Roadmap

- [x] **M0 — Infra** : repo, build, tests, déploiement, docs squelette
- [~] **M1 — Specs** : vision, règles, cartes, hiérarchie validés dans les grandes lignes ; effets de cartes et campagne à venir
- [~] **M2 — Moteur** : v0 fait (stats, 10 personnalités, ciblage, offrande, simulateur `npm run sim`). Étapes 1-3 du moteur d'effets faites (stats en direct, bus d'événements, 7 mots-clés, petit lot d'effets, voir design/08). Sorts, équipements, jetons et bâtiments faits. Stratège, conditions, scaling et passifs faits. Effets depuis le deck (Général Démon) faits. IA qui joue sorts/bâtiments faite ; tous les effets du brouillon sont codés. Reste : écrire les sets, grades, effets de case, ordres du Stratège
- [~] **M3 — Prototype jouable** : v0 en ligne (duel joueur vs IA, 14 cases, cartes placeholder). Reste : consignes du Stratège, grades, effets, sauvegarde
- [~] **M3b — Deck-building & partie hors duel** : écran de deck-building v0 fait (collection debug, règles 40-50, gradés, contrainte de Général, menu Échap). Reste : multi-decks, boosters, histoire du monde réel
- [~] **M3c — Monde & campagne** (modèle Pokémon, voir design/12 et 13) : overworld jouable, introduction scénarisée (cinématique, nom, mère, Olga, choix de la carte de départ, H€), écran titre, options, 5 decks, sauvegarde exportable. Reste : boutique, boosters, collection possédée, échanges, zones suivantes, duel d'Olga (tous dépendent du design des cartes)
- [~] **M4 — Contenu & polish** : sons et musique générés par code faits (placeholder) ; standard graphique posé (design/14). Reste : catalogue complet, vrai art, vraies animations d'effets
- [~] **M5 — Release** : icône, métadonnées, texte de la page itch.io prêts (ITCH-PAGE.md). Reste : images de couverture/captures, retours joueurs
- [ ] **Visualiseur de deck (à concevoir)** : tri/filtre par type de carte (unité, bâtiment, sort), grade, archétype/type (Squelette, Démon…), tier et coût ; regroupement lisible, compteurs par catégorie, courbe de coût. À spécifier avec Romain avant de coder.
