# Acte 1 : plan de la carte (proposition de Claude, 🟡 à corriger)

> Créé le 2026-12-04. Source : les préceptes de Romain ([29](29-acte-1-experience-de-jeu.md)). Rien n'est codé. Le monde actuel (hameau, maison, boutique, chez Olga, avenue) est un monde **provisoire** : ce plan le reprend comme **quartier de départ** de la ville de Full Crate.

## Schéma d'ensemble
```
                         [ Mont de l'Observatoire ]  (quête de Gall : les lentilles)
                                      |
 [ VILLE DE FULL CRATE ] --Route 2--> [ VILLE DU CASINO : Gall Ill laid ]
   départ, centre-ville                         .
   (tour de bureaux)                            .  (tunnel fermé : quête)
        |                                       v
     Route 1  (la rue des jeunes)      [ CAMPAGNE : Pluto ]   <-- 2ᵉ des 2 derniers... voir plus bas
        |                                       ^
        v                                       .  (route de la ferme, dure d'accès)
 [ VILLE THERMALE : Lucius Confu ] --Route côtière--> [ VILLE DE LA MER : Henri tôtes ]
                                                         (pêche après sa défaite)

   ----  route à pied      . . .  accès conditionné (quête)      TRAM : stations dans chaque ville (voir plus bas)
```
Les **champions libres** : Lucius Confu, Gall Ill laid, Henri tôtes. Les **deux derniers** : **Pluto** (en repos, ville dure d'accès par quête) puis **Full Crate** (dans la ville de départ, n'accepte que les joueurs reconnus).

## Les écrans (par ville ou route)
| Zone | Écrans | Ce qu'on y trouve |
|---|---|---|
| **Ville de Full Crate** (grande ville, tournois à 8) | 1. **Quartier de départ** (maison, boutique de cartes, maison d'Olga) 2. **Avenue** 3. **Centre-ville**, **tour de bureaux** à parcourir 4. **Station de tram** | maman, Réo, boutique, PNJ, peu de duellistes ; **Full Crate** tout en haut |
| **Route 1 : la rue des jeunes** | 1 écran, puis 1 écran de plus | duellistes de rue (75 à 120 Heuros) ; mène à la ville thermale |
| **Ville thermale** (petite ville, tournois à 4) | bains, maison de thé, vieux quartier (2 écrans) + tram | **Lucius Confu**, PNJ de soins, mini-quêtes |
| **Route 2** | 1 à 2 écrans | duellistes, ouvriers ; mène au casino |
| **Ville du casino** (grande ville, tournois à 8) | rue éclairée, casino, arrière-cours sombres (3 écrans) + tram | **Gall Ill laid**, PNJ louches, tournois, échanges |
| **Mont de l'Observatoire** | 1 écran | quête de **Gall** : retrouver les lentilles du télescope |
| **Route côtière** | 1 à 2 écrans | pêcheurs, duellistes ; mène à la ville de la mer |
| **Ville de la mer** (petite ville, tournois à 4) | port, fête foraine, jeux de fléchettes (2 écrans) + tram | **Henri tôtes** ; la **pêche** s'ouvre après sa défaite (il en fait son hobby) |
| **Route de la ferme** | 1 à 2 écrans | accès à **Pluto**, **conditionné par une quête** |
| **Campagne de Pluto** | ferme, grotte (2 écrans) | **Pluto**, en repos ; le rival Xela l'a pris comme maître |

## Les trams
- Une **station dans chaque ville**, déjà **découverte** dès qu'on y entre. Une fois découverte, on peut s'y téléporter depuis le téléphone (menu Échap).
- **Débloqués** par : un champion battu (« un champion d'arène n'a pas à payer »), ou un PNJ qui préfère payer en cartes plutôt que la compagnie de train, trop chère.
- **Ligne interrompue** vers la campagne de Pluto tant que la quête n'est pas faite : le joueur y va à pied par la route de la ferme.

## Le déroulement conseillé (sans rien forcer)
1. **Intro, duel d'Olga** (déjà codé), retour chez soi : la maman donne de l'argent, le joueur achète des cartes.
2. **Rue des jeunes** (l'avenue) : 2-3 duels, 75 à 120 Heuros chacun. Le joueur est rappelé chez lui (la maman : « va voir Olga »).
3. **Chez Olga** : le mot (papi sympa, clin d'œil complice). Rapport à la maman (50 Heuros). **Réo** entre en scène : le plan, le net. Ils peuvent faire ce qu'ils veulent.
4. **Full Crate** (près de chez soi) : rejet, discours, rencontre du **rival** qui se moque et part voir un autre champion.
5. **Ouverture** : trois champions libres (Lucius, Gall, Henri) dans l'ordre que le joueur veut. **Une quête** (le télescope de Gall), les tournois, la pêche et les mini-quêtes entre les duels.
6. **Pluto** (quête d'accès à la ferme), puis le retour chez **Full Crate**, **reconnu** : « Sache qu'une vie sans examen ne vaut pas d'être vécue ». **Fin de l'acte 1.**

### Olga : deux cas, qui décident de son départ (précision de Romain)
| Cas | Quand Olga disparaît | Le mot qu'il laisse | Où il oriente |
|---|---|---|---|
| **Le joueur perd** (le cas voulu, 98 % sur le papier) | **Quand Lucius Confu est battu** (étape 5-6) | « Parti m'entraîner pour ne pas perdre contre toi la prochaine fois » **quoi qu'il arrive** | **Gall Ill laid** s'il n'est pas encore battu, sinon rien de plus. Avant, Olga recommande Lucius Confu (« si tu ne me crois pas, va sur le net ») |
| **Le joueur gagne** (2 % ou plus) | **Tout de suite** (étape 2) | « Parti m'entraîner **pour ne plus perdre** contre toi » (un mot de différence, fort de sens) | **Gall Ill laid** directement |
Dans les deux cas, le ton est celui d'un papi sympa qui agit avec un clin d'œil complice, par esprit de compétition bon enfant.

## Les systèmes que ce plan demande (pour le chiffrage)
| Système | État |
|---|---|
| **Téléphone / menu Échap** (application Ligue, messages, trams, inventaire) | à faire |
| **Cartes à plusieurs maps** reliées (routes, villes à 2-3 écrans), transitions | un moteur de maps existe (`src/core/world.ts`), 5 maps provisoires |
| **Quêtes** (états, objets, récompenses) | `StoryState` existe, pas de système de quêtes |
| **Duellistes fixes et champions** (dialogues, difficulté, revanches) | à brancher sur les decks de [28](28-decks-des-champions.md) |
| **Tram** (stations, conditions) | à faire |
| **Tournois** (4 ou 8, deck aléatoire, toutes les heures réelles) | à faire |
| **Pêche** (mini-jeu « clique au bon moment ») | à faire |
| **Boutique, booster gratuit (20 min, remis à zéro à une défaite), revente de cartes** | à faire (économie, étape 5) |

## État de l'implémentation (2026-12-04, première version, à vérifier par Romain)
**Codé** : un **téléphone** sur Échap (applications Ligue, Messages, Transport, plus Cartes, sauvegarde, options) ; **15 nouvelles maps** reliées (ville de Full Crate et sa tour, route et ville thermale avec les bains, route et ville des néons avec le casino et le mont de l'Observatoire, route côtière et Port-aux-Fléchettes avec la salle de fléchettes, route de la ferme, campagne et grange de Pluto) ; **16 duellistes** de rue avec 75 à 120 Heuros chacun (decks de départ) ; les **5 champions** avec leurs vraies phrases, leur deck, leur récompense et leur certificat (drapeau) ; la **porte fermée** de Full Crate la première fois et **la rivale Xela** qui se moque ; les **quêtes** des lentilles de Gall et du chien du fermier (ouvre la route de la ferme) ; **Réo** qui arrive après la maman et ouvre la Ligue ; les **deux cas d'Olga** avec les trois mots possibles ; la **défaite** (15 % de l'argent perdu, retour à la maison) ; les **tram** (station découverte en y marchant, gratuite après le champion de la ville, sinon 40 Heuros) ; 11 messages de Réo et d'Olga. Raccourci de test : ouvrir le jeu avec `#act1` à la fin de l'adresse (début d'acte 1, 800 Heuros, deck de Tomoe).
**Pas encore codé** : tournois, pêche (Henri la propose après sa défaite, c'est tout), booster gratuit (20 min, remis à zéro à une défaite), boutique et revente, mini-quêtes des PNJ, échanges, certificats utilisés par la suite, chaîne bras droit → élève → champion (les champions se défient directement avec leur deck ; les 10 autres duellistes de département existent dans [28](28-decks-des-champions.md)), rival Xela comme duelliste de Pluto, **Réo = ShamelessR** (spoiler à poser plus tard), vrais décors et vraie musique (tuiles et personnages provisoires), l'ouverture exacte du storyboard (la maman donne toujours 200 Heuros et non 50 ; les 2-3 duels dehors ne sont pas forcés).
