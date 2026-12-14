# Acte 1 : systèmes demandés et état de l'implémentation (2026-12-04)

> Catégorie : **technique** · extrait le 2026-12-14 de [30-acte-1-plan-de-la-carte.md](../design/storytelling/30-acte-1-plan-de-la-carte.md). Le plan de la carte et le déroulement restent dans 30 ; état historique, le code fait foi.

## Les systèmes que ce plan demande (pour le chiffrage)
| Système | État |
|---|---|
| **Téléphone / menu Échap** (application Ligue, messages, trams, inventaire) | à faire |
| **Cartes à plusieurs maps** reliées (routes, villes à 2-3 écrans), transitions | un moteur de maps existe (`src/core/world.ts`), 5 maps provisoires |
| **Quêtes** (états, objets, récompenses) | `StoryState` existe, pas de système de quêtes |
| **Duellistes fixes et champions** (dialogues, difficulté, revanches) | à brancher sur les decks de [28](../design/storytelling/28-decks-des-champions.md) |
| **Tram** (stations, conditions) | à faire |
| **Tournois** (4 ou 8, deck aléatoire, toutes les heures réelles) | à faire |
| **Pêche** (mini-jeu « clique au bon moment ») | à faire |
| **Boutique, booster gratuit (20 min, remis à zéro à une défaite), revente de cartes** | à faire (économie, étape 5) |


## État de l'implémentation (2026-12-04, mis à jour le soir)
**Codé** :
- un **téléphone** sur Échap (applications Ligue avec les disciples vaincus, Messages avec pastille, Transport, plus Cartes, sauvegarde, options) ;
- **15 nouvelles maps** reliées (ville de Full Crate et sa tour, route et ville thermale avec les bains, route et ville des néons avec le casino et le mont de l'Observatoire, route côtière et Port-aux-Fléchettes avec la salle de fléchettes, route de la ferme, campagne et grange de Pluto) ;
- **16 duellistes de rue** à 75-120 Heuros (decks de départ) ;
- les **5 champions** et leurs **10 disciples** (bras droit 200 Heuros, élève 150) : le champion ne reçoit le joueur qu'après avoir battu son bras droit et son élève ; leurs decks viennent de [28](../design/storytelling/28-decks-des-champions.md) ; les disciples suivent la même porte que leur maître (quête, repos, reconnaissance) ;
- **la quête du Gall** (lentilles sur le mont), la **quête du fermier** (le chien perdu ouvre la route de la ferme) ;
- **le début de l'histoire** : quête 1 (Olga, 200 Heuros), 2-3 duels dans l'avenue (le centre-ville reste fermé), quête 2 (« va vérifier qu'Olga va bien le lendemain », 50 Heuros), puis **Réo** arrive et la Ligue s'ouvre ;
- **les deux cas d'Olga** (trois mots possibles) ;
- **les tournois** : 4 joueurs dans les petites villes (thermale, port : 60 puis 140 Heuros), 8 dans les grandes (centre-ville, néons : 50, 100, 250), toutes les heures réelles, decks de départ tirés au sort, **puis decks de champions et de disciples une fois l'acte 1 fini** ; une défaite en tournoi n'a pas de pénalité ;
- **la défaite** (15 % de l'argent perdu, retour à la maison) ; **les tram** (station découverte en y marchant, gratuite après le champion de la ville, sinon 40 Heuros) ; 11 messages.
Raccourci de test : ouvrir le jeu avec `#act1` à la fin de l'adresse (début d'acte 1, 800 Heuros, deck de Tomoe).

**Pas encore codé** : pêche (Henri la propose seulement), **booster gratuit** (20 min, remis à zéro à une défaite), **boutique, boosters, revente** (voir ROADMAP étape 5 : sans elle, le joueur n'obtient aucune nouvelle carte), mini-quêtes des PNJ, échanges, certificats utilisés par la suite, **Réo = ShamelessR** (plus tard), vrais décors et vraie musique (tuiles et personnages provisoires), tests dans un navigateur.

