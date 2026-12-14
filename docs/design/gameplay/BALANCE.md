# Équilibrage : résultats de simulation

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

Outil : `npm run sim -- <nb de duels>` (IA de base des deux côtés, decks aléatoires tirés du pool de test `src/data/cards.ts`).
**Les cartes du pool sont des placeholders**, et l'IA est volontairement simple : ce sont des tendances, pas des vérités.

## Simulation n°1 (2026-11-27, 3000 duels, Roi 150 PV)
| Mesure | Résultat | Lecture |
|---|---|---|
| Premier joueur | **65,8 %** de victoires | Avantage trop fort → compensation du second joueur à prévoir |
| Durée | moy. **7,7 manches**, médiane 7, p90 10 | ≈ 1,5 min estimées, **plus court** que la cible 2-5 min |
| Attaques par duel | ≈ 18 | Démarrage lent (énergie + délai de déploiement) |
| Nuls (limite de tours) | 0,1 % | Pas de blocage |
| Cartes | Les 2 Colonels (offrande x2) en tête : 54-55 % | L'offrande à 2 énergie est très forte |
| Cartes | Assassins chers (coût 5) en bas : 47,7 % | Frapper le Roi (150 PV) est lent face à des cartes qui tuent |

## Pistes (à décider avec Romain)
- Second joueur : pioche supplémentaire, 1ère offrande à 2, ou énergie +1.
- Durée : augmenter les PV du Roi (200-250) si l'on veut des duels plus longs.
- Offrande à 2 énergie : coût contrepartie (carte plus faible, etc.).

## Simulation n°2 (compensation du second joueur : +1 énergie temporaire au 1er tour)
Premier joueur **51,0 %** / second **48,9 %** (avant : 65,8 / 34,1). Durée inchangée (7,7 manches).

## Simulation n°3 : un point d'ATK vaut-il un point de PV ? (2026-11-29, `npm run sim:stats`)
Decks de 40 créatures neutres (personnalité « Neutre », sans mot-clé), budget de 20 pts/énergie, avec une part d'attaque variable. 800 duels par case, positions alternées, IA de base.

| ATK ↓ contre → | 20 % | 35 % | 50 % | 65 % | 80 % |
|---|---|---|---|---|---|
| **20 %** | | 5 % | 9 % | 19 % | 50 % |
| **35 %** | 94 % | | 38 % | 50 % | 68 % |
| **50 %** | 90 % | 60 % | | 62 % | 62 % |
| **65 %** | 79 % | 50 % | 39 % | | 52 % |
| **80 %** | 50 % | 32 % | 38 % | 49 % | |

Points par énergie nécessaires pour égaler un deck 50/50 à 20 pts : 20 % ATK → ~24,6 · 35 % → ~20,9 · 50 % → ~20,4 · **65 % → ~20,1** · 80 % → ~24,9.

**Lecture** :
- **1 ATK ≈ 1 PV** quand les stats sont équilibrées : entre 35 % et 65 % d'attaque, la valeur est la même (à ±3 pts).
- **Les extrêmes coûtent cher** : un deck presque tout en attaque (80 %) ou presque tout en défense (20 %) doit avoir **~4-5 pts de plus par énergie (≈ +25 %)** pour égaler un deck équilibré. L'hypothèse « tout en attaque marche mieux » n'est **pas** confirmée pour des cartes sans effets.
- **Le premier joueur gagne 57,4 %** dans ce mirroir (compensation du second joueur incluse).
- **Limites** : cartes neutres uniquement, une seule IA, pas de mots-clés ni d'effets. Les barèmes des mots-clés et passifs restent à mesurer (étape suivante).

## Simulation n°4 : valeur des personnalités (2026-11-29, `npm run sim:perso`)
40 créatures 50/50 à 20 pts/énergie ; la personnalité testée contre un deck 100 % Neutre. 400 duels par case (marge d'erreur ≈ ±5 points). Stratège exclu.

| Personnalité | Deck entier | Moitié du deck | Pts/énergie pour égaler Neutre |
|---|---|---|---|
| Brave | 56 % | 54 % | 19,7 |
| Berzerk | 54 % | 54 % | 19,7 |
| Gardien | 52 % | 52 % | 19,1 |
| Lâche | 52 % | 50 % | 19,1 |
| Défensif | 42 % | 56 % | 20,2 |
| Rancunier | 41 % | 55 % | 20,5 |
| Fidèle | 41 % | 55 % | 20,5 |
| **Assassin** | **17 %** | **25 %** | **25,3** |
| Passif | 0 % | 15 % | injouable seul |
| Démolisseur | 0 % | 20 % | injouable seul (sans bâtiment ennemi, il ne fait que riposter) |

**Lecture** :
- **Brave, Berzerk, Gardien, Lâche, Défensif, Rancunier, Fidèle valent tous ≈ Neutre** (écart de ±1 pt/énergie, dans la marge d'erreur). Les choisir ne demande **pas de compensation de stats** ; c'est un choix de style et de synergie.
- **Assassin** (vise le Roi) est **nettement plus faible** : il faut **~25 pts/énergie au lieu de 20 (+25 %)** pour l'égaler. À réserver à des cartes avec un autre avantage (Célérité, bonus contre le Roi...).
- **Passif et Démolisseur** n'attaquent pas (le Démolisseur seulement s'il y a un bâtiment) : jouables seulement comme **support** dans un deck qui attaque, leur valeur vient de leurs effets, pas de leur comportement.
- Les personnalités **réactives** (Rancunier, Fidèle, Défensif) font moins bien en deck entier mais **mieux mêlées à des cartes neutres**.
- **À vérifier** : Rancunier et Fidèle donnent des résultats identiques à la décimale près, sans doute parce qu'avec des decks neutres leur déclencheur retombe sur le comportement par défaut. À tester dans des decks où l'ordre d'attaque compte.
- **Limites** : cartes sans effets, face à un seul adversaire type (Neutre). Une personnalité vaut surtout par la synergie avec des mots-clés (Gardien + Régénération...), pas mesurée ici.

> **Note 2026-12-02** : les PV du Roi passent de 150 à 250. Les simulations n°1 à 4 ci-dessus ont été faites à 150 PV : leurs chiffres (surtout Assassin, durée des duels, avantage du premier joueur) sont à refaire.

## Simulation n°5 : premiers decks d'archétype (2026-12-02, `npm run sim:archetypes`, Roi 250 PV)
Decks légaux de 40 cartes : **Squelettes** (Xol Tol Ok, Swot, Ximo, NOB, NAB, NIB + unités, bâtiments, sorts), **Démons** (Sylfur, Chat, Gardien du cimetière, Mika, Sita, Pita + unités, Autel, sorts), et le **deck générique** du Shogun (le deck de départ actuel). 200 duels par case, IA de base.

| Ligne contre colonne | Squelettes | Démons | Générique |
|---|---|---|---|
| **Squelettes** | - | 42 % | 50 % |
| **Démons** | **65 %** | - | **76 %** |
| **Générique** | 49 % | 28 % | - |

Durée : 10 à 12 tours en moyenne.

**Lecture** :
- Les **Squelettes sont équilibrés** (≈ 50 % contre le générique, 42 % contre les Démons).
- Les **Démons sont trop forts** : 73-76 % contre le générique. En retirant des cartes une à une : **la Concoction instable de Sylfur explique tout** (sans elle : 55 %). Le Chat, le Gardien et Mika ne changent presque rien (±2 %). Les sorts de sacrifice, mal utilisés par l'IA de base, n'aident pas (sans eux le deck monte à 91 %).
- Réduire de 15 % les stats des cartes non gradées donne 69 % / 54 % (contre générique / Squelettes) ; de 30 %, 54 % / 47 %. Piste : stats plus basses sur les petits Démons, ou une Concoction moins forte (3 dégâts aléatoires au lieu de 5).
- **Limite** : l'IA de base ne sait pas jouer les sacrifices (elle juge un sort qui détruit sa propre carte comme une perte). Les decks de sacrifice sont donc *sous*-estimés par la simulation, pas surestimés.

**Mise à jour (2026-12-02, Démons −25 %)** : à la demande de Romain, les Démons non gradés du deck de base perdent environ 25 % de leurs stats (Diablotin 8/4, Chien 7/5, Rejeton 8/8, Démon mineur 15/15, Cultiste 8/8, Bouchère 8/8, Invocateur 15/45, Brute 19/34, Colosse 23/45 ; gradés inchangés). Nouvelle mesure (200 duels par sens) : Squelettes ≈ 56 % contre Démons (61 % / 49 % selon le sens, bruit de ±5 %), Démons ≈ 67 % contre le deck générique. Seule la comparaison avec les Squelettes compte (le deck générique disparaîtra) : **dans la fourchette 45-55 %**.

## Simulation n°6 : les 4 decks (2026-12-02, `npm run sim:archetypes`, 150 duels par sens)
Decks : Squelettes, Démons (−25 %), **Samouraïs de départ** (Tomoe) et **Olga** (Nobunaga, cartes de force brute). Après un premier passage où les Samouraïs étaient trop forts (60 % contre les Squelettes, 85 % contre les Démons), leurs non-gradés ont été réduits d'environ 10 % (Ashigaru 9/7, Samouraï errant 20/14, Cavalier 31/22, Maître d'armes 36/50, Arquebusier 40/27, Garde de bannière 45/50, etc.).

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Olga |
|---|---|---|---|---|
| **Squelettes** | - | 63 % | 53 % | 21 % |
| **Démons** | 49 % | - | 26 % | 3 % |
| **Samouraïs** | 47 % | 81 % | - | 9 % |
| **Olga** | 89 % | 95 % | 92 % | - |

(Les cases symétriques ne somment pas à 100 % : bruit de ±5 %.)

**Objectifs de Romain** : Olga gagne **≥ 90 %** contre tous les decks de départ ; le **deck de départ Samouraï doit être équilibré** (45-55 %).
- ✅ Olga : 89 à 95 % (à la limite contre les Squelettes : un peu de marge si besoin).
- ✅ Samouraïs de départ ≈ 50 % contre les Squelettes.
- ⚠ **Les Démons sont en retrait** : environ 44 % contre les Squelettes et 20-26 % contre les Samouraïs. Après le −25 %, il leur faudrait environ +10 % de stats pour rejoindre les deux autres.
- Durée : 8 à 13 tours.

## Simulation n°7 : Démons +10 %, Olga renforcée (2026-12-02, 150 duels par sens)
Démons du deck de base remontés d'environ 10 % (Diablotin 9/4, Chien 8/6, Démon mineur 17/17, Invocateur 17/50, Brute 21/37, Colosse 25/50…). Olga reçoit des **clones rares** de cartes communes, avec beaucoup plus de stats brutes : Ashigaru du shogun (1, 15/11), Samouraï du shogun (2, 29/22), Cavalier cuirassé (3, 43/36), Cavalier du shogun (3, 44/36 Célérité), Maître d'armes du shogun (4, 54/49). Les gradés ne changent pas. (Un premier essai plus fort donnait 99 %, trop : le joueur doit pouvoir gagner de temps en temps.)

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Olga |
|---|---|---|---|---|
| **Squelettes** | - | 58 % | 53 % | 7 % |
| **Démons** | 51 % | - | 34 % | 0 % |
| **Samouraïs** | 47 % | 66 % | - | 3 % |
| **Olga** | **94 %** | **97 %** | **95 %** | - |

- ✅ Olga : **94 à 97 %** contre les trois decks de départ (objectif ≥ 90 %).
- ✅ Squelettes / Démons / Samouraïs : dans la fourchette 45-55 % entre eux, sauf **Démons contre Samouraïs (34 %)**, encore trop bas.

## Simulation n°8 : le 4ᵉ archétype, les Ronins (2026-12-02, 150 duels par sens)
Trois variantes du même deck Ronin (41 cartes), avec Musashi, Kojiro ou Himura comme Général. L'IA de simulation espace maintenant les cartes qui veulent être isolées (sans cela : 25-30 %). Stats des unités remontées d'environ 10 % après un premier essai.

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Olga |
|---|---|---|---|---|
| **Ronins (Musashi)** | 32 % | 53 % | 55 % | 9 % |
| **Ronins (Kojiro)** | 43 % | 54 % | 54 % | 9 % |
| **Ronins (Himura)** | 34 % | 52 % | 54 % | 12 % |
| **Olga** | 94 % | 97 % | 94 % | 86-89 % contre les Ronins |

- Entre elles, les trois variantes sont à 47-53 % : aucun Général ne domine.
- ✅ Contre Démons et Samouraïs : 52-55 %.
- ⚠ Contre les Squelettes : 32-43 % (un contre naturel : essaim contre peu d'unités). Kojiro tient le mieux.
- ⚠ **Olga est à 86-89 % contre les Ronins**, juste sous l'objectif de 90 %. Piste : un clone rare de plus dans son deck.
- Le résultat dépend de l'IA : elle n'utilise pas les magies de duel aussi bien qu'un joueur.

## Simulation n°9 : le 5ᵉ archétype, les Bêtes (2026-12-02, 150 duels par sens)
Deck de 41 cartes (Loup + 2 colonels + 2 lieutenants + 10 communes ×3 + 2 magies ×3). Trois passes de stats : base trop faible (9-23 %), puis +35 %, +12 %, −6 %. Romain a validé de laisser les decks de départ « full communes » avec de la marge pour les cartes plus rares, et d'accepter les contres (Ronins contre Squelettes, etc.).

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Ronins (3 variantes) | Olga |
|---|---|---|---|---|---|
| **Bêtes** | 45 % | 31 % | 55 % | 55 à 69 % | 11 % |

- ✅ 45 % contre les Squelettes, 55 % contre les Samouraïs.
- ⚠ **Démons : 31 %** (les Démons font 69 %) ; contre naturel, comme Ronins contre Squelettes.
- Les Bêtes écrasent les Ronins (un seul gros duelliste isolé contre une meute) : contre accepté.
- ⚠ Olga gagne **87 %** contre les Bêtes (objectif ≥ 90 %), comme contre les Ronins (86-89 %).

## Simulation n°10 : decks de départ sans gradés (2026-12-02, 200 duels par sens)
Nouvelle règle de Romain : général + 39 communes, aucun colonel ni lieutenant ([design/21](21-decks-de-depart.md)). Squelettes : PV et ATK réduits (au plus −30 % par carte) ; Sylfur 7 ; Diablotin 11/6 ; les deux cartes trop fortes du deck des Squelettes (Linceul d'os, Moisson funèbre) deviennent plus rares et sont remplacées par des versions communes plus faibles (Brume d'os, Glanage). Ronins : seul Himura est un Général de départ.

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Ronins (Himura) | Bêtes | Olga |
|---|---|---|---|---|---|---|
| **Squelettes** | - | 56 % | 48 % | 54 % | 68 % | 1 % |
| **Démons** | 45 % | - | 42 % | 36 % | 62 % | 1 % |
| **Samouraïs** | 57 % | 66 % | - | 40 % | 43 % | 5 % |
| **Ronins (Himura)** | 52 % | 63 % | 62 % | - | 42 % | 12 % |
| **Bêtes** | 42 % | 45 % | 59 % | 63 % | - | 19 % |
| **Olga** | 100 % | 99 % | 99 % | 89 % | 86 % | - |

- ✅ Aucun duel de départ au-delà de 70 % (maximum : Squelettes contre Bêtes, 68 %).
- Avant les versions communes, les Squelettes étaient à 65-77 % contre les Démons et les Bêtes : **les deux cartes rares dans le deck de départ en étaient la cause principale** (plus que leurs stats).
- ⚠ Olga : 89 % contre Himura et 86 % contre les Bêtes ; hors barème pour Romain.
- Points bas : Démons contre Ronins (36 %) et contre Samouraïs (42 %).

## Simulation n°11 : deck des Squelettes corrigé (2026-12-02, 200 duels par sens)
Erreur de Claude corrigée : le deck de départ des Squelettes contenait des cartes que Romain avait exclues du deck de base (Éclair nécrotique, Rituel d'os, Moisson funèbre, Linceul d'os) ; les Démons contenaient l'Offrande (exclue aussi). Voir [design/21](21-decks-de-depart.md). Remplacements : Éclat d'os, Glanage, Brume d'os, Squelette lancier ; Démon fendu. Sylfur revenu à 5.

| Ligne contre colonne | Squelettes | Démons | Samouraïs | Ronins (Himura) | Bêtes | Olga |
|---|---|---|---|---|---|---|
| **Squelettes** | - | 45 % | 43 % | 46 % | 61 % | 1 % |
| **Démons** | 53 % | - | 43 % | 46 % | 76 % | 1 % |
| **Samouraïs** | 57 % | 60 % | - | 40 % | 43 % | 5 % |
| **Ronins (Himura)** | 54 % | 57 % | 62 % | - | 42 % | 12 % |
| **Bêtes** | 45 % | 24 % | 59 % | 63 % | - | 19 % |
| **Olga** | 99 % | 100 % | 99 % | 89 % | 86 % | - |

- ✅ Presque tout est entre 40 et 62 %.
- ⚠ **Démons contre Bêtes : 76 %** (au-delà de 70 %).
- Les Squelettes sans leurs cartes exclues tombaient à 27-31 % contre les Démons (avant que les Démons soient aussi corrigés).
- Leçon : l'Offrande (sort de sacrifice) était mal jouée par l'IA ; la remplacer par une unité a fait monter les Démons de 15-20 points.

## Simulation n°12 : le département de Lucius Confu (2026-12-04)
Cible de Romain : un champion de département bat le deck de base de son archétype **60 à 70 %** du temps ; son bras droit et son élève sont **plus faibles** (l'élève, sans Général, est le plus facile). Outil : `npx tsx scripts/vs.ts 600`.

**Tous les essais, dans l'ordre.** Chaque ligne donne ce qui a **changé** (avant → après, stats en ATK/PV). Seuls les nombres ont bougé : les effets validés par Romain sont restés tels quels. Les % sont des victoires contre le deck de base de Tomoe (±5 % de bruit).

**Départ** (premières valeurs proposées, deck de Confu) : Kōshi 25/70, Yan Hui 14/22, Zengzi 18/36, Mencius 20/45, Novice 8/12, Vieux maître 18/22, Moine apothicaire 16/30. Le deck n'avait que 38 cartes : j'ai ajouté 2 Samouraïs errants (sans effet sur le résultat, 63 % puis 32 % mesurés avec 300 duels).

| Essai | Changements (avant → après) | Résultat |
|---|---|---|
| 1 | Aucun : mesure du départ. | Confu **32 %** (trop faible : le deck de soin est lent, Tomoe l'attaque plus vite) |
| 2 | **Confu :** Kōshi 25/70 → 30/75 · Yan Hui 14/22 → 20/26 · Zengzi 18/36 → 24/40 · Mencius 20/45 → 28/50 · Novice 8/12 → 12/16 · Vieux maître 18/22 → 24/26 · Apothicaire 16/30 → 22/36 | Confu **70 %** (un peu haut) |
| 3 | **Confu :** Mencius 28/50 → 26/48 · Vieux maître 24/26 → 22/24 | Confu **61 %** (deux petites touches ont fait perdre 9 points) |
| 4 | **Confu :** Vieux maître 22/24 → 24/26 (retour en arrière). Mencius reste 26/48. **Valeurs finales de Confu.** | Confu **66 %** |
| 5 | **Création** des decks d'Hippo (Ipokura 22/65, Herboriste 14/24, Infirmier 16/32, Herbes soigne 12, Serment soigne 6) et de Lyn (John 38/52 avec aura +8 ATK, Élève turbulent 24/14, Coup de bambou 20 dégâts). Le deck de Lyn n'avait que 36 cartes : ajout de 3 Gardes de clan et 1 Moine guerrier supplémentaire. | Hippo **20 %** (trop faible) · Lyn **65 %** (aussi fort que Confu) |
| 6 | **Hippo :** Ipokura 22/65 → 28/75 · Herboriste 14/24 → 20/28 · Infirmier 16/32 → 22/38. **Lyn :** John 38/52 → 32/46, aura +8 → +6 · Élève 24/14 → 20/14 · Bambou 20 → 15 dégâts | Hippo **45 %** · Lyn **60 %** |
| 7 | **Hippo :** Ipokura 28/75 → 30/80 · Herboriste 20/28 → 22/30 · Infirmier 22/38 → 24/40. **Lyn :** John 32/46 → 28/42, aura +6 → +5 · Élève 20/14 → 18/14 | Hippo **48 %** · Lyn **54 %** (Lyn encore au-dessus d'Hippo) |
| 8 | **Hippo :** Ipokura 30/80 → 32/85 · Herboriste 22/30 → 24/32. **Lyn :** John 28/42 → 26/40 · Élève 18/14 → 16/14 · Bambou 15 → 12 dégâts. **Valeurs finales.** | Hippo **51 %** · Lyn **49 %** |

Les valeurs finales (Confu, essai 4 ; Hippo et Lyn, essai 8) sont dans le [doc 28](../storytelling/28-decks-des-champions.md). Pour Hippo, les sorts (Herbes 12, Serment 6) et l'effet d'Ipokura (+4 PV par sort) n'ont **jamais été changés**.

**Résultat final** : Confu 65 % > Hippo gras 51 % ≈ Lyn Cena 49 % contre Tomoe. Entre eux : Confu bat Hippo 66 % et Lyn 64 % ; Hippo bat Lyn 52 %.
Autres duels de Confu (200 duels) : Squelettes 89 %, Démons 93 %, Ronins 61 %, Bêtes 88 %, Olga 2 %. Pas inquiétant tant que ce sont des champions de département.
**Pourquoi le deck de soin est faible au début** : il ne frappe pas plus fort, il gagne en durant. Il a donc besoin de stats un peu plus hautes que ses cartes « de base » pour tenir les premiers tours.

## Simulation n°13 : le département de Full Crate (Socrate), 2026-12-04
Cible : Full Crate bat le deck d'Himura (Ronins) **60 à 70 %** du temps. Outil : `npx tsx scripts/vs.ts`. Seuls les nombres ont bougé, jamais les effets validés (Sakura, Xianthon, sophiste, questionneur, Réfutation −5, Condamné serein, Agora). Stats en ATK/PV.

**Départ** : Sakura 20/75, Xianthon 20/45, Sophiste rusé 12/18, Le questionneur 12/16 ; Réfutation, Condamné serein et Agora à 2 énergie ; Agora 15 PV.

| Essai | Changements (avant → après) | Résultat |
|---|---|---|
| 1 | Aucun : mesure du départ. | **28 %** (trop faible) |
| 2 | Sakura 20/75 → 25/85 · Xianthon 20/45 → 28/55 · Sophiste 12/18 → 18/24 · Questionneur 12/16 → 16/20 | **49 %** |
| 3 | Sakura 25/85 → 30/90 · Xianthon 28/55 → 32/60 · Sophiste 18/24 → 22/28 · Questionneur 16/20 → 20/24 | **54 %** |
| 4 | Xianthon 32/60 → 36/66 · Sophiste 22/28 → 26/32 · Questionneur 20/24 → 22/26 | **60 %** |
| 5 | Sakura 30/90 → 34/95 | **60 %** (1000 duels : aucun effet mesurable) |
| 6 | Sophiste 26/32 → 28/34. **Valeurs finales.** | **61 %** (1000 duels) |

**Valeurs finales** : Sakura 34/95, Xianthon 36/66, Sophiste rusé 28/34, Le questionneur 22/26. Rien d'autre n'a changé.
**Tiers** (stats mesurées d'abord, puis tier selon les points ; voir [28](../storytelling/28-decks-des-champions.md)) : Sakura B (25,8), Xianthon **B** (25,5, colonel avec un passif fort), Sophiste **C** (20,7), Questionneur **C** (24).

## Simulation n°14 : les deux disciples de Full Crate (2026-12-04)
Cibles : Xéno Alphonse (bras droit) autour de **50 %** et Alpha Bee (élève) autour de **45 %** contre le deck d'Himura, tous deux sous Full Crate (61 %). Stats en ATK/PV ; seuls les nombres ont bougé, jamais les effets.

**Xéno Alphonse** : une seule mesure (valeurs de départ gardées : Kusenofon 24/80, Mercenaire 26/22, Hoplite 18/20) : **55 %** contre Himura, 44 % contre Full Crate. Ordre respecté, un peu au-dessus de la cible : je n'ai pas touché aux cartes.

**Alpha Bee** : départ Alcibiade 38/42, Disciple fougueux 20/12, Discours +4 ATK.
| Essai | Changements (avant → après) | Contre Himura |
|---|---|---|
| 1 | Aucun (deck à 37 cartes, donc illégal : mesure indicative) | 79 % |
| 2 | +3 Ronin légendaire pour arriver à 40 | 75 % |
| 3 | Ronin légendaire ×3 → Retraite au temple ×3 (cartes du deck de base d'Himura) | 79 % |
| 4 | Alcibiade 38/42 → 30/34 · Disciple 20/12 → 16/10 | 74 % |
| 5 | Discours enflammé +4 → +2 ATK | 72 % |
| 6 | Disciple fougueux 16/10 → 10/8 | 57 % |
| 7 | Alcibiade 30/34 → 24/28. **Valeurs finales.** | **53 %** |

**Diagnostic fait à l'essai 5** (une carte remplacée par un Duelliste à la fois) : sans Alcibiade 64 % ; **sans le Disciple fougueux 55 %** ; sans le Discours 78 % (le Discours est donc la carte la plus faible) ; le deck d'Himura sans Général fait 51 % contre lui-même. **Le coupable était le Disciple fougueux** : une unité à Célérité pour 2 énergie est très forte face au deck d'Himura, d'où les 17 points gagnés par ce seul changement.
**Résultat** : 53 % contre Himura et 35 % contre Full Crate. Je me suis arrêté à 53 % plutôt qu'à 45 % : Alcibiade n'est déjà plus qu'à 10 points par énergie (le minimum d'un colonel est C), et affaiblir davantage videra la carte.
**Tiers** : tout est D, sauf Kusenofon (Général, B, 20,8) et Alcibiade (colonel, C, 10,4). Aucun A ni S.

## Simulation n°15 : Généraux de champions plus robustes (2026-12-04)
Demande de Romain : les Généraux doivent ressembler à des unités plus **robustes**, maîtresses du deck, pour que la carte soit intéressante à jouer. Un seul essai, avant → après :

| Carte | Avant | Après |
|---|---|---|
| Kōshi | 30/75 | 34/90 |
| Ipokura | 32/85 | 36/95 |
| Sakura | 34/95 | 40/105 |
| Kusenofon | 24/80 | 30/95 |

Résultats (600 duels) : Confu 65 → **66 %**, Hippo 51 → **52 %**, Lyn 49 % (inchangé, sans Général), Full Crate 61 % (inchangé), Xéno 55 → **57 %** (contre Full Crate 44 → 45 %), Alpha 53 %. Aucun écart hors bruit (±5 %). Tiers : Sakura 29 pts, Ipokura 26, Kusenofon 25 → tous B. Valeurs finales.

## Simulation n°16 : Pluto, Mike, Xela (2026-12-04, 600 duels contre le deck de départ du Grand méchant loup)
Cible : Pluto 60-70 %, Mike 50-55 %, Xela 45-50 %.
| # | Changement (avant → après) | Pluto | Mike | Xela |
|---|---|---|---|---|
| 0 | Valeurs de départ (Gronus 36/95, Ombre 5/6, Hurleur 16/20, Allégorie +4/loup) | 44 % | 49 % | 51 % |
| 1 | Gronus 36/95 → 40/110 · Ombre 5/6 → 8/8 · Hurleur 16/20 → 20/26 | 47 % | 49 % | 51 % |
| 2 | Gronus 40/110 → 44/120 · Allégorie +4 → +8 par loup | 48 % | 49 % | 51 % |
| diag | Gronus à +6/loup : 48 % (rien). Sans Gronus : 48 %. Ombre ×3 stats : 67 %. Hurleur ×2 : 60 % | | | |
| 3 | Ombre 8/8 → 12/12 · Hurleur 20/26 → 24/30 · Gronus aura +6 → +3 par loup (valeur voulue) | **63 %** | **49 %** | **51 %** |
| 4 | Louvette 20/16 → 18/14 | 63 % | 49 % | 51 % (aucun effet mesurable) |
Diagnostic : Gronus (1 exemplaire, 5 énergie) pèse presque rien dans la simulation ; la force du deck vient de l'Ombre et du Hurleur. Contre Pluto : Mike 39 %, Xela 36 %. Valeurs finales = essai 4. Xela est à 51 % (cible 45-50 %), Mike 49 % (cible 50-55 %) : à ajuster si Romain le veut.

### Suite n°16 : vérification de Gronus et nouvelles cartes (2026-12-04)
Romain doutait que le passif de Gronus serve. Mesure sur 400 parties du deck de Pluto (version du tableau ci-dessus) : le passif **est actif** (+15,8 ATK en moyenne sur les loups quand il est là), mais Gronus n'est **joué que dans 27 % des parties** (1 exemplaire, tour 5 en moyenne) et il n'y avait en moyenne **1,8 loup** sur le terrain. D'où l'effet invisible. Correctifs : 7 cartes de loups ou de souris en plus et un jeton de Louveteau par tour pour Gronus.
| # | Changement (avant → après) | Pluto | Mike | Xela |
|---|---|---|---|---|
| 5 | Nouvelles cartes (Loup des cavernes, Vieux loup, Appel de la meute ; Reine des égouts, Invasion ; Louveteau enragé, Ruée) ; Gronus invoque un Louveteau par tour ; Pluto remplace Chacal/Ours/Panthère/Hyène | **78 %** | 54 % | 53 % |
| 6 | Ombre 12/12 → 9/9 · Loup des cavernes 12/10 → 10/8 | 72 % | 54 % | 53 % |
| 7 | Hurleur 24/30 → 20/26 · Vieux loup 24/34 → 20/30 | 71 % | 54 % | 53 % |
| 8 | Allégorie +8 → +6 par loup · Louveteau enragé 10/5 → 8/5 · Ruée +6 → +4 | **71 %** | **54 %** | **52 %** |
Après : 3,0 loups en moyenne sur le terrain, +17,6 ATK sur les loups quand Gronus est là. Valeurs finales = essai 8. Pluto bat Mike 65 % et Xela 68 %. Pluto un peu au-dessus de 70 % ; Xela 52 % (cible 45-50 %) : pas touchée sans accord de Romain. Gronus reste « rarement tiré » : c'est le lot d'un Général à un exemplaire.

### Suite n°16 bis : pioche pour la meute (2026-12-04)
Demande de Romain : retirer l'invocation de Gronus (mesure : 70 % sans, contre 71 % avec, même nombre de loups), puis des loups faibles qui aident à piocher. Nouvelle action « prendre une carte du deck dans la main ».
| # | Changement (avant → après) | Pluto |
|---|---|---|
| 8 | départ (Gronus invoquait) | 71 % |
| 9 | Gronus sans invocation ; Éclaireur 5/4, Traqueur 7/6, Mama 10/12 ×3 chacun, à la place de Chef de meute et Hyène | 76 % puis 80 % (Tigre retiré pour revenir à 40 cartes) |
| 10 | Stats des 3 cartes affaiblies : 7/5 → 5/4 · 10/8 → 7/6 · 14/18 → 10/12 | 82 % (les stats pèsent peu : la pioche fait tout) |
| 11 | Appel de la meute ×3 retiré · Éclaireur/Traqueur/Mama 3 → 2 exemplaires · + Tigre ×3 + Hyène ×3 | **70 %** (Mike 66 %, Xela 66 % contre lui) |
Valeurs finales = essai 11. Mike 54 %, Xela 52 % inchangés.

## Simulation n°17 : Gall Ill laid, Levia, Lili (2026-12-04, 600 duels contre le deck de départ de Sylfur)
Cibles : Gall 60-70 %, Levia 50-55 %, Lili 35-45 %.
| # | Changement (avant → après) | Gall | Levia | Lili |
|---|---|---|---|---|
| 0 | Valeurs de départ (aura PV +10 ; Grand Œuvre +10/+10 ; Abyssia 30/85 ; Infirmière 16/30, soin 8) | 78 % | 73 % | 59 % |
| 1 | Aura PV +10 → +5 · Grand Œuvre +10/+10 → +6/+6 · Abyssia 30/85 → 26/70 · Infirmière 16/30 → 12/24, soin 8 → 5 | 77 % | 72 % | 56 % |
| diag | Retirer l'aura d'Héliodor : 76 %. Remplacer Four ou Bain par un Démon mineur : 81 %, 83 %. Le deck de Sylfur contre lui-même : 50 %. | | | |
| 2 | Decks refaits comme celui de Sylfur : Gall Rejeton/Chien démon → Autel de sang + Condamnation ; Levia et Lili : Chien démon/Diablotin → Autel de sang, Condamnation (Levia) ou Pacte (Lili) | **61 %** | 55 % | **40 %** |
| 3 | Levia : Abyssia 26/70 → 22/60 ; Dernier souffle 2 → 1 ; Pierre 1 → 2 | 61 % | 57 % | 40 % |
| 4 | Correction d'un bug : l'effet « quand un allié est soigné » ignorait son filtre de type (Abyssia ne se déclenchait jamais) | 61 % | **58 %** | **40 %** |
Diagnostic : la force vient de la **composition** (beaucoup d'unités simples à 1-2 énergie), pas des cartes à effet, comme pour Gronus : retirer l'aura d'Héliodor ne change presque rien (76 %). Valeurs finales = essai 4. Levia bat Gall 47 % et perd contre lui à 58 % ; Lili est la plus faible de la famille (28 % contre Gall). Levia à 58 % (cible 50-55 %) : pas retouchée sans accord.

## Simulation n°18 : Henri tôtes, Théo raste, Alex mandre (2026-12-04, 600 duels contre le deck de départ de Tomoe)
Cibles : Henri 60-70 %, Théo 50-55 %, Alex ~45 %.
| # | Changement (avant → après) | Henri | Théo | Alex |
|---|---|---|---|---|
| 0 | Valeurs de départ (tous les ninjas Assassin) | 53 % | 38 % | 30 % |
| 1 | Personnalité Assassin → **Brave** | 78 % | 58 % | 56 % |
| 2 | Stagirite +4 → +3 ATK, 4 → 3 au Roi · Assassin +8 → +6 · Cadet 20/16 → 16/12 · Shinobu 30/80 → 26/70 | 77 % | 57 % | 51 % |
| 3 | Deck : Pluie ×2 → ×1, Volée ×3 → ×2, + Sôhei | 79 % | 57 % | 51 % |
| 4 | Genin 11/6 → 9/6 · Apprenti 9/7 → 8/6 · Artificier 20/24 → 16/20 · Kunoichi Poison 3 → 2 · Infiltré 8 → 5 au Roi | 77 % | 49 % | 46 % |
| 5 | Stagirite +3 → +2 · Assassin +6 → +4 | 75 % | 49 % | 46 % |
| 6 | Maître du kunaï : chaque tour → tous les 2 tours | 74 % | 47 % | 46 % |
| diag | Henri sans l'Assassin tapi : 60 % (le reste : 69-77 %). Sans les effets de Stagirite : 73 %. | | | |
| 7 | **Assassin tapi 18/40, +4 → 14/30, +3** | **67 %** | 47 % | 46 % |
| 8 | Shinobu 26/70 → 32/90 | **67 %** | **50 %** | **46 %** |
Valeurs finales = essai 8. Le colonel qui grandit était la carte qui tirait le deck (comme prévu par Romain, la croissance va aux gradés). Henri bat Théo 60 %, Alex 66 %.
