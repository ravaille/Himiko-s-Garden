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
| **Pays** | **2 champions** | Affrontables seulement après avoir battu les 3 champions régionaux. Le joueur commence à être connu. **L'un des deux champions change de nom pour devenir le rival du joueur, Xela,** au cours du jeu. Les deux champions nationaux sont conviés aux Worlds. |
| **Worlds** | **16 participants** (8 pays × 2 champions), **1 champion** | Un seul tournoi. Le champion actuel est **Aglom (= Olga)** ; le temps que le joueur arrive, ce sera **Lai Shi** (voir calendrier). |

### Règle « on prend la place du champion »
À partir du niveau régional, **quand le joueur bat un champion, il devient le champion** (de ce poste). Conséquence assumée : un adversaire qui bat le joueur plus tard peut devenir **momentanément** le champion. Le joueur prend ainsi la place d'un des deux champions nationaux, ce qui règle le nombre des 16 des Worlds. (Détail du rival : voir « À préciser ».)

### Certificats
Le certificat d'un département est un **objet d'inventaire** (le plus simple). Les cinq certificats ouvrent l'accès **permanent** au niveau régional.

## Chronologie (le temps passe pendant que le joueur progresse)
1. **Début** : Olga a pris sa retraite dans son **village natal**, comme un papi normal. Il veut du repos : les organisations le **harcèlent**. (Il ne tient pas de boutique.)
2. Le joueur monte les départements. 
3. **Quand il devient champion régional**, un **tournoi mondial** a lieu (avant qu'il soit champion du pays). **Sans Aglom, son rival devient champion en titre** (Lai Shi, à ne pas confondre avec Xela, la rivale du joueur).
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
- Les noms et cartes des champions, la carte du monde et le village d'Olga sont encore **à écrire par Romain** (voir la fin).

## Précisions de Romain (2026-12-04)
- **Le rival** : quand le joueur arrive au lieu du 2ᵉ champion national, ce champion est devenu **bras droit** et dit qu'**un nouveau champion l'a battu** : c'est le rival, **Xela** (une femme, deck Bêtes à thème). Elle a donc pris la place avant le joueur.
- **Tier des cartes de faction** : A et S seront présents. **TODO**, cartes à écrire par Romain.
- **Perte de titre** : **seulement narratif**, dans les dialogues, pour l'instant. Aucune règle de code.
- **Le tournoi mondial manqué** : narratif lui aussi. Il explique que Lai Shi est n°1 et plus Aglom, et montre que **le temps passe et que le monde bouge** pendant que le joueur joue.
- **Combat final, contre qui** :
  - Le joueur s'oppose à **Gardener's game** (il choisit Béhémoth) : il affronte des **généraux d'Himiko**, puis **Himiko** elle-même.
  - Le joueur s'oppose au **démon primordial** (il choisit Gardener's game) : il affronte des **généraux démons**, puis le **démon primordial** (nom à trouver éventuellement).
- Les **chefs du jeu** de la section Chronologie sont donc ces généraux. (Le mapping exact reste à écrire par Romain.)

## Boss caché : Aglom
Si le joueur a battu **Lai Shi** et lui dit qu'il est venu là parce qu'**un vieux l'a humilié quand il a commencé**, en donnant le nom du vieux (**« Olga »**), Lai Shi le reconnaît et révèle qui il est vraiment : **Aglom** (*Aglom = Olga à l'envers, avec un M en plus*). Aglom est un **boss caché**. Les conditions de déclenchement exactes (dialogue à choix, lieu, deck) sont à préciser avec Romain.

## Les champions (liste de Romain, 2026-12-04)
Les noms sont des clins d'œil à des figures historiques. **[orga N]** = l'organisation qui soutient le champion.
Règle : **les bras droits, élèves et aspirants jouent le même archétype que leur champion, en plus faible.**

**Département** (decks proches des decks de base, **plus faibles qu'Olga**)
| Champion | Clin d'œil | Deck |
|---|---|---|
| Lucious Confu | Confucius | Samouraïs |
| Full Crate | Socrate | Ronins |
| Pluto | Platon | Bêtes (grand méchant loup) |
| Henri tôtes | Aristote | **Ninjas** (archétype pas encore codé) |
| Gall Ill laid | Galilée | Démons (alchimiste) |

**Région** (3 champions, chacun avec un bras droit et un aspirant)
| Champion | Clin d'œil | Deck | Orga |
|---|---|---|---|
| Spartatouille | Spartacus | **Guerriers** (archétype à créer) | 3 |
| Hayasi Mo | Simo Häyhä (sniper) | Basé sur les **sorts** (TODO) | 1 |
| Shi khan | Gengis Khan | Basé sur les **bâtiments** (TODO) | 2 |

**Pays** (2 champions)
| Champion | Deck | Orga |
|---|---|---|
| ShamelessR | **Démon / nécromancien, très dur !** | 2 |
| Le panda | Synergie Bêtes | 1 |

Le panda est **remplacé par le Rival, Xela** (une femme), qui joue lui aussi un deck de **Bêtes** (archétype à thème). Le panda devient alors le bras droit battu par le rival (voir Précisions).

**Worlds** : **Lai Shi** (deck TBD, certainement un nouveau deck à créer, probablement basé sur des **Oni**). **Aglom** (= Olga) en boss caché.

**Le démon primordial s'appelle Ter Ming Yinator.**

## Ce que ça implique côté cartes (Claude, à faire quand Romain aura écrit)
Archétypes absents du jeu : **Ninjas**, **Guerriers**, **Sorts**, **Bâtiments**, **Oni**. Les cinq premiers champions de département peuvent déjà se jouer avec les 4 archétypes codés (Samouraïs, Ronins, Bêtes, Démons), le Ninja restant à faire. Les decks de région et au-delà demandent du contenu neuf.

## Échelle de puissance des decks (Romain, 2026-12-04)
Les decks forment des **grades**. Chaque grade bat le précédent dans la proportion visée (cible, à calibrer par simulation) :
| Grade | Face à | Victoires visées |
|---|---|---|
| **Département** (Général + quelques cartes hors deck de base) | le deck de base du **même archétype** | **60 à 70 %** (soit 10 à 20 % de plus) |
| **Région** | les decks de département | **70 à 90 %** |
| **Pays** | les decks de région | **~90 %** |
| **Himiko / Ter Ming Yinator** | les decks de pays | **~90 %** |

- **Olga (Aglom)**, même en étant gentil, doit être **au moins au niveau d'un régional**. Aujourd'hui son deck de départ fait 86 à 89 % contre Himura et les Bêtes ([BALANCE](../BALANCE.md)) : cohérent avec ce palier, mais il reste un deck de départ.
- **Aglom** (boss caché) peut aller doucement : un deck de niveau région, voire plus.
- Les bras droits, élèves et aspirants : même archétype, plus faibles que leur champion.
- Il faut **créer les cartes nécessaires**, originales et avec de la **personnalité**. Les champions de département ont un Général et quelques cartes hors deck de base.
- Les **organisations** ne s'intéressent pas aux départements (« pas assez haut niveau ») : les champions de département sont neutres.
- Les **Ninjas** deviennent un **vrai archétype** (pour Henri tôtes).

## À préciser / à venir (Romain)
Romain doit encore apporter : les **noms** des bras droits, élèves et aspirants, les **cartes** de faction (Général, gradés), les archétypes à créer ci-dessus, la **carte du monde**. Questions ouvertes : les noms des généraux d'Himiko et des généraux démons, les conditions du combat contre Aglom.
