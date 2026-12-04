# Storyboard : la ligue et les trois organisations

> Source : storyboard et réponses de Romain (2026-12-04). Statut : 📝 **décisions de design validées, pas encore codées**. Ce document est le cadre de la campagne ; il complète [12-world-and-campaign.md](12-world-and-campaign.md) et [13-intro-story.md](13-intro-story.md).
> Rappel du principe ([00-vision](00-vision.md)) : le lore ne **contraint jamais** le gameplay. Les factions donnent des **cartes à débloquer**, jamais une obligation de deck.

## Les trois organisations
| # | Organisation | Idée | Cartes proposées (Général + gradés, obtenus par leurs quêtes) | Boss final si on la choisit |
|---|---|---|---|---|
| 1 | **Les enfants de Béhémoth** | Veulent que les cartes **deviennent réalité** et contrôler le monde par les démons. Ont eu un succès **partiel**. Au début, on les prend pour des gens à l'imagination débordante (aucune preuve de succès). | **Démons** (Himiko incluse, totalement) | **Himiko** (ils veulent la battre) |
| 2 | **Gardener's game** | La **société qui a créé le jeu de cartes** (dans le lore) ; son chef est acclamé publiquement comme créateur. Organise le **tournoi mondial** le plus célèbre pour lutter contre la 1. | **Humains** | **Le démon primordial** (ils veulent le battre) |
| 3 | **Les élus du bon sens** | « Tout ça, c'est des conneries : un jeu sert à s'amuser. » Olga est proche d'eux, parce qu'il refuse de croire ce qu'il a vu. | **Un peu de tout** (pas que des Bêtes, mais notamment des Bêtes) | Aucun boss : le joueur affronte les humains des deux autres organisations « pour rétablir le silence » |

- **Himiko et le démon primordial s'opposent** dans le lore. Ils sont les boss respectifs selon la faction choisie.
- Chaque organisation a un **Général** et des **gradés spécifiques**, obtenus en suivant ses quêtes.
- Quelle que soit la faction choisie, les différences idéologiques obligent à battre les deux autres.
- **Quand choisir ?** Le choix **définitif** se fait une fois **champion du monde**, après l'explication de Gardener's game (voir Worlds). **Avant, on peut tout faire** : quêtes de toutes les organisations, cartes de toutes.

## La ligue : du local au mondial
Pour le lore : une région compte 2 à 4 départements (au niveau régional on voit les meilleurs des départements) ; un pays compte 5 régions ; le monde compte 8 pays principaux. **Seule la filière du joueur se joue** : un département, une région, un pays. Le reste est du lore, juste là pour expliquer d'où viennent les autres duellistes.

| Niveau | Adversaires | Règles de progression |
|---|---|---|
| **Département** | **5 champions**, professeurs locaux, gardiens d'un **certificat**. Chacun a un **bras droit**, parfois un **élève** en plus, à vaincre avant le test ultime (le champion). | Les duels sont **délibérément un peu plus durs** : ce sont des tests (des dojos locaux qui valident que le joueur est prêt pour le niveau régional). Battre les 5 champions **garantit à vie l'accès aux duellistes de région**. Le joueur n'est alors plus un simple joueur de loisir. |
| **Région** | **3 champions**, chacun avec un **bras droit** et un **aspirant**. | Premiers vrais compétiteurs. La plupart des organisations s'intéressent au joueur après sa **première victoire ici**. |
| **Pays** | **2 champions** | Affrontables seulement après avoir battu les 3 champions régionaux. Le joueur commence à être connu. **L'un des deux champions change de nom pour devenir le rival du joueur** au cours du jeu. Les deux champions nationaux sont conviés aux Worlds. |
| **Worlds** | **16 participants** (8 pays × 2 champions), **1 champion** | Un seul tournoi. Le champion actuel est **Aglom (= Olga)** ; le temps que le joueur arrive, ce sera **Lai Shi** (voir calendrier). |

### Règle « on prend la place du champion »
À partir du niveau régional, **quand le joueur bat un champion, il devient le champion** (de ce poste). Conséquence assumée : un adversaire qui bat le joueur plus tard peut devenir **momentanément** le champion. Le joueur prend ainsi la place d'un des deux champions nationaux, ce qui règle le nombre des 16 des Worlds. (Détail du rival : voir « À préciser ».)

### Certificats
Le certificat d'un département est un **objet d'inventaire** (le plus simple). Les cinq certificats ouvrent l'accès **permanent** au niveau régional.

## Chronologie (le temps passe pendant que le joueur progresse)
1. **Début** : Olga a pris sa retraite dans son **village natal**, comme un papi normal. Il veut du repos : les organisations le **harcèlent**. (Il ne tient pas de boutique.)
2. Le joueur monte les départements. 
3. **Quand il devient champion régional**, un **tournoi mondial** a lieu (avant qu'il soit champion du pays). **Sans Aglom, son rival devient champion en titre** (Lai Shi).
4. Le joueur devient champion du pays, est convié aux **Worlds**.
5. **Worlds** : le joueur y bat Lai Shi et devient **champion du monde**. **Gardener's game** lui explique alors l'origine du tournoi : une fois champion du monde, on peut aller dans un **monde alternatif** pour sauver le monde des démons.
6. **Choix final de la faction**, puis combat final adapté :
   - **Gardener's game (2)** : membres de l'organisation ennemie, puis des « chefs du jeu », jusqu'au **démon primordial**.
   - **Béhémoth (1)** : jusqu'à **Himiko**.
   - **Neutre (3)** : les humains des deux autres organisations, « pour rétablir le silence ».

## Pour le code (à faire, rien n'est codé)
- `StoryState` : faction choisie (aucune jusqu'au choix final), certificats, champions vaincus par niveau, titre de champion actuel.
- Données `src/data/league.ts` : département → champions → bras droit / élève ; région → champions → bras droit / aspirant ; pays → 2 champions. Chaque combattant a un **deck** (cartes) et un **niveau de difficulté** (les tests départementaux un peu plus durs).
- Quêtes de faction : donnent Général et gradés (cartes **hors decks de départ**, à définir par Romain).
- Les noms et cartes des champions, la carte du monde et le village d'Olga sont encore **à écrire par Romain**.

## À préciser (Romain)
- **Le rival** : lequel des deux champions nationaux, et à quel moment change-t-il de nom ?
- **Les cartes** de chaque faction (Général et gradés), et leur tier (probablement A ou S pour les Généraux de faction, à confirmer).
- **Comment un duel peut redonner le titre à un adversaire** (règles exactes de la perte de titre, si on la code).
- **Le moment exact du tournoi mondial** (avant le champion du pays) : le joueur y participe-t-il ? (D'après le storyboard : non, il n'est pas encore champion du pays.)
- **Qui sont les « chefs du jeu »** du combat final de Gardener's game.
