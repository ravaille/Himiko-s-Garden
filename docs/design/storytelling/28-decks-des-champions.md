# Decks des champions (validés)

> Catégorie : **storytelling et campagne** · dernière vérification des statuts : 2026-12-14

> Source : validations de Romain, 2026-12-04. Les entrées encore à valider sont dans [27-todo-personnages-et-decks.md](27-todo-personnages-et-decks.md). Cartes dans `src/data/champions.ts`.
> Règle ([26](26-ligue-et-chronologie.md)) : un champion de département bat le deck de base de son archétype **60 à 70 %** du temps. Les noms des champions sont ceux du **Roi** (le personnage) ; le Général a un nom de carte à part.

## Lucius Confu (Confucius) — Samouraïs, département ✅
Personnalité : un professeur de dojo. **Des unités qui soignent à leur mort**, un bâtiment qui soigne chaque tour, des alliés faibles qui montent. Mesuré : **66 %** contre le deck de Tomoe ([BALANCE n°12](../gameplay/BALANCE.md)).

| Carte | Type | Coût | Stats | Effet | Ex. |
|---|---|---|---|---|---|
| **Kōshi, le maître des rites** | Général | 5 | 34/90 | **Toujours actif** : à la fin de ton tour, ton allié le plus faible gagne +5 PV (max et soin), pas d'attaque. | 1 |
| **Yan Hui, le disciple modèle** | Commandant (lieutenant) | 2 | 20/26 | Bushido. À sa mort, ton Général gagne +10 PV (max et soin) et est soigné de 50 % de ses PV. | 2 |
| **Zengzi, gardien des rites** | Lieutenant | 3 | 24/40 | Les alliés adjacents gagnent +5 PV (aura). | 2 |
| **Mencius, le bon naturel** | Colonel | 4 | 26/48 | Quand un allié est soigné, il gagne +5 ATK. | 2 |
| **Novice du dojo** | Unité | 1 | 12/16 | À sa mort, soigne l'allié le plus blessé de 10. | 3 |
| **Vieux maître d'armes** | Unité | 2 | 24/26 | Bushido. À sa mort, soigne ton Roi de 25. | 3 |
| **Moine apothicaire** | Unité | 3 | 22/36 | À sa mort, soigne tous tes alliés de 8. | 3 |
| **Maison de thé** | Bâtiment | 2 | 15 PV | Au début de ton tour, soigne l'**allié le plus blessé** de 5. | 3 |
| **Les Entretiens** (*Supply lines*) | Sort | 2 | — | Un allié gagne +8 ATK et +10 PV, et tu **pioches 2**. | 2 |
| **Cérémonie du thé** | Sort | 1 | — | Soigne 15 PV un allié et 15 PV ton Roi. | 3 |

Le reste du deck vient de celui de Tomoe : Ashigaru ×3, Garde de clan ×3, Moine guerrier ×3, Cavalier ×3, Porte-étendard ×2, Samouraï errant ×2. Total : 40 cartes, un Général, 2 colonels, 4 lieutenants (légal).

Les valeurs de stats sont les miennes, ajustées par simulation pour viser la cible. Romain a fixé les effets et les noms.

### Moteur ajouté pour ces cartes
Déclencheur `turnEnd` (fin de tour), `allyHealed` (un allié est soigné) ; sélecteurs `mostWoundedAlly`, `ownGeneral`, `healed` ; montant `{pct, of: "targetMaxHp"}`. Tests : `src/core/champions.test.ts`.

### Hippo gras (Hippocrate), bras droit de Confu ✅
Deck de **sorts et de thé**, plus faible que Kōshi. Mesuré : **51 %** contre Tomoe (Confu : 65 %). Il reprend la Maison de thé, la Cérémonie du thé et les Entretiens de Confu.

| Carte | Type | Coût | Stats | Effet | Ex. |
|---|---|---|---|---|---|
| **Maître Ipokura, le médecin du dojo** | Général | 5 | 36/95 | **Toujours actif** : à chaque sort que tu lances, ton allié le plus faible gagne +4 PV (max et soin). | 1 |
| **Herboriste du dojo** | Unité | 2 | 24/32 | Quand tu lances un sort, elle se soigne de 4. | 3 |
| **Infirmier de campagne** | Unité | 3 | 24/40 | À sa mort, soigne l'allié le plus blessé de 12. | 3 |
| **Herbes médicinales** | Sort | 1 | — | Soigne un allié de 12 et pioche 1. | 3 |
| **Serment du médecin** | Sort | 2 | — | Soigne tous tes alliés de 6. | 3 |

### Lyn Cena (Ibn Sina + John Cena), élève de Confu ✅
Deck **agressif** basé sur un colonel, **sans Général** (un Général n'est pas exigé : les Généraux sont réservés aux personnages importants moralement) et **sans thé**. Mesuré : **49 %** contre Tomoe, le plus facile des trois.

| Carte | Type | Coût | Stats | Effet | Ex. |
|---|---|---|---|---|---|
| **John, le rouge** (clin d'œil à John Cena) | Colonel | 5 | 26/40 | Bushido. Les samouraïs adjacents gagnent +5 ATK (aura). | 2 |
| **Élève turbulent** | Unité | 2 | 16/14 | Célérité. | 3 |
| **Coup de bambou** | Sort | 2 | — | Inflige 12 dégâts à une unité ennemie. | 3 |

Le reste vient de Tomoe : Ashigaru, Samouraï errant, Cavalier, Cavalier d'élite, Arquebusier, Archer ashigaru, Porte-étendard, Dojo, Cri de guerre (×3 chacun), Garde de clan ×3, Moine guerrier ×2.
Toutes les valeurs de stats sont ajustées par simulation, voir [BALANCE n°12](../gameplay/BALANCE.md) : les essais y sont tous listés.

## Full Crate (Socrate) — Ronins, département ✅
Personnalité : **le taon de la cité**. Des ronins patients qui **usent l'attaque ennemie** (la réfutation, l'interrogatoire) : un contre direct de Musashi (multi-coups). Le Général est **Sakura** (femme, un nom plus naturel que « Sokuratesu »). Kojiro revient à une organisation et Musashi à Lai Shi : Full Crate a donc son propre Général. Mesuré : **61 %** contre le deck d'Himura ([BALANCE n°13](../gameplay/BALANCE.md)).

| Carte | Type | Coût | Stats | Effet | Tier | Ex. |
|---|---|---|---|---|---|---|
| **Sakura, sage illustre** | Général | 5 | 40/105 | **Toujours actif** : chaque fois qu'un de tes ronins est blessé, la carte qui l'a frappé perd 4 ATK pour de bon. | B | 1 |
| **Xianthon, l'époux impitoyable** | Colonel | 4 | 36/66 | Tant qu'il est en jeu : quiconque blesse **un de tes alliés** subit 10 dégâts (« l'eau froide »). | B | 2 |
| **Sophiste rusé** | Ronin | 3 | 28/34 | Multihit (2). Isolé : +6 ATK. Quand il blesse une carte, il lui **vole 2 ATK** (à chaque coup). | C | 3 |
| **Le questionneur** | Ronin | 2 | 22/26 | Isolé : +6 ATK. Quand il est attaqué, l'attaquant perd 4 ATK. | C | 3 |
| **Réfutation** (l'élenchos) | Sort | 2 | — | **Tous** les ennemis perdent 5 ATK pour de bon. | D | 3 |
| **Le condamné serein** | Sort | 2 | — | **Tous** tes ronins en jeu gagnent +5 ATK pour de bon. | D | 2 |
| **L'Agora** | Bâtiment | 2 | 15 PV | Au début de ton tour, l'ennemi le plus fort perd 3 ATK. | D | 3 |

Le reste vient d'Himura : Ronin vagabond, Duelliste, Spadassin errant, Yojimbo, Lame solitaire, Escrimeur de l'ombre, Concentration (×3), Maître sans maître ×2. Total 40, 1 Général, 1 type de colonel (×2), légal.
**Moteur ajouté** : déclencheur `hit` (la carte blesse une autre carte, chaque coup d'un Multihit compte) et sélecteur `damaged` (la carte qui vient d'être blessée).
**Les deux disciples** : Xéno Alphonse (bras droit) et Alpha Bee (élève), ci-dessous.

### Xéno Alphonse (Xénophon), bras droit de Full Crate ✅
Des ronins qui **achèvent** : retraite des Dix-Mille et sens tactique. Mesuré : **55 %** contre Himura (Full Crate : 61 %).

| Carte | Type | Coût | Stats | Effet | Tier | Ex. |
|---|---|---|---|---|---|---|
| **Kusenofon, le stratège des Dix-Mille** | Général | 5 | 30/95 | **Toujours actif** : tes ronins **achèvent toute cible qu'ils peuvent tuer** avec leurs dégâts (le plus fort des ennemis atteignables qu'ils peuvent achever), sinon ils visent comme d'habitude ; et ils ont **Percée** (les dégâts en trop passent à la cible suivante). | B | 1 |
| **Mercenaire des Dix-Mille** | Ronin | 3 | 26/22 | Bushido. Isolé : +8 ATK. | D | 3 |
| **Hoplite de l'Anabase** | Ronin | 2 | 18/20 | Isolé : +8 ATK. Quand il tue, +3 PV (max et soin). | D | 3 |
| **Marche vers la mer** | Sort | 2 | — | Un ronin gagne +8 ATK et attaque **tout de suite une fois de plus** (puis normalement à son tour). | D | 3 |

Le reste vient d'Himura (Ronin vagabond, Duelliste, Spadassin errant, Yojimbo, Lame solitaire, Escrimeur de l'ombre, Concentration, Duel à mort ×3 chacun ; Maître sans maître et Ronin légendaire ×2 ; Résolution ×2). L'idée de l'achèvement et de Percée est celle de Romain (elle remplace « tu choisis les cibles », qui ressemblait trop à Munenori).
**Moteur ajouté** : action `grantFinisher` (passif : achever toute cible tuable), Percée accordable par `grantKeyword`, `extraAttack` utilisable depuis un sort.

### Alpha Bee (Alcibiade), élève de Full Crate ✅
Deck **agressif**, **sans Général**, bâti sur son colonel, **sans les cartes d'usure** de Full Crate. Mesuré : **53 %** contre Himura (35 % contre Full Crate).

| Carte | Type | Coût | Stats | Effet | Tier | Ex. |
|---|---|---|---|---|---|---|
| **Alcibiade, le transfuge** | Colonel | 5 | 24/28 | Célérité. Quand il tue une carte, il gagne +5 ATK pour de bon. | C | 2 |
| **Disciple fougueux** | Ronin | 2 | 10/8 | Célérité. Isolé : +6 ATK. | D | 3 |
| **Discours enflammé** | Sort | 2 | — | Tous tes ronins gagnent +2 ATK pour de bon. | D | 3 |

Le reste vient d'Himura : Ronin vagabond, Duelliste, Spadassin errant, Yojimbo, Lame solitaire, Escrimeur de l'ombre, Concentration, Duel à mort, Résolution, Retraite au temple (×3 chacun), Maître sans maître ×2. Pas de changement de camp pour Alcibiade (Romain : pas besoin). Valeurs de stats et essais : [BALANCE n°14](../gameplay/BALANCE.md).

## Rareté et budget de puissance (vérifié le 2026-12-04)
Charte ([15](../economie/15-tiers-sets-acquisition.md)) : points = (ATK + PV) / énergie ; D 15-20 · C 20-25 (ou 20 + passif) · B 25-30 · A ~30 · S 35+. Un gradé est au moins C, un Général au moins B. Outil : `npx tsx scripts/tier-check.ts` ; test : `champions.test.ts`.
Je n'avais **pas** vérifié ça en réglant les stats (j'avais visé le taux de victoire seulement). Résultat de la vérification : quatre unités dépassaient les 20 points d'une commune ; **je ne les ai pas affaiblies** (le réglage de [BALANCE n°12](../gameplay/BALANCE.md) ne bouge pas), je leur ai donné le **tier que leurs points imposent** (`src/data/tiers.ts`).

| Carte | Pts/énergie | Tier |
|---|---|---|
| Kōshi (Général) | 21,0 | B |
| Maître Ipokura (Général) | 23,4 | B |
| Yan Hui (commandant) | 23,0 | C |
| Zengzi (lieutenant) | 21,3 | C |
| Mencius (colonel) | 18,5 | C (minimum du grade ; passif fort en contrepartie) |
| John, le rouge (colonel) | 13,2 | C (stats basses, aura +5 ATK en contrepartie) |
| Novice du dojo | 28,0 | **B** (était D par défaut) |
| Herboriste du dojo | 28,0 | **B** (était D) |
| Vieux maître d'armes | 25,0 | **C** (était D) |
| Infirmier de campagne | 21,3 | **C** (était D) |
| Moine apothicaire | 19,3 | D |
| Élève turbulent | 15,0 | D |

À savoir :
- Les **Généraux** (21 et 23 points) sont sous la fourchette B (25-30), comme les cinq Généraux de départ (14 à 23) : leur puissance est dans le passif.
- Les **sorts et bâtiments** n'ont pas de budget chiffré dans la charte : leur tier reste D par défaut, **à décider par Romain** (les Entretiens, qui donnent +8/+10 et 2 cartes pour 2 énergie, sont probablement au-dessus d'une commune).
- Deux cartes de départ existantes dépassent aussi 20 points (Maître d'armes 21,5 et Arquebusier 22,3), avant ce travail ; non touchées.

## Pluto (Platon), Mike (Mickey) et Xela : la meute de loups (✅ validé)
Département Bêtes, deck de base : « Le Grand méchant loup ». Le type **loup** a été ajouté aux loups existants (Louveteau, Loup gris, Mère louve, Grand méchant loup, jeton Louveteau), sans changer leurs stats. Les noms des Généraux sont **différents** des noms des champions (règle de Romain).

**Pluto** : cartes « efficaces si on les laisse se poser ».
| Carte | Grade | Coût | Stats | Effet | Tier |
|---|---|---|---|---|---|
| **Gronus, l'alpha de la caverne** | Général | 5 | 44/120 | Chaque loup gagne **+3 ATK par loup en jeu** (passif seul, sans invocation). | A (32,8 pts, à valider) |
| **Ombre de loup** | - | 1 | 9/9 | **+5 ATK par autre loup** en jeu. | C (passif fort, 18 pts) |
| **Loup des cavernes** | - | 2 | 10/8 | À sa pose, invoque un Louveteau. | D |
| **Hurleur des cavernes** | Lieutenant | 3 | 20/26 | À sa pose et à chaque loup posé : tous tes loups gagnent **+5 ATK** pour de bon. | C |
| **Vieux loup des cavernes** | Colonel | 4 | 20/30 | Tous les 2 tours, invoque un Louveteau. | C |
| **Louveteau éclaireur** | - | 1 | 5/4 | À sa pose, **prend dans ta main un loup de coût 2** de ton deck. | D |
| **Loup traqueur** | - | 2 | 7/6 | À sa pose, **prend dans ta main un loup de coût 3** de ton deck. | D |
| **Mama louve** | - | 3 | 10/12 | Chaque fois que tu poses un **loup de coût 1**, pioche 1 carte. | D |
| **Appel de la meute** (sort) | - | 1 | - | Invoque un Louveteau et pioche 1 carte. | D |
| **Allégorie de la caverne** (sort) | - | 2 | - | Chaque loup gagne **+6 ATK par loup** en jeu, pour de bon. | D |
Deck : Gronus, Hurleur ×2, Vieux loup ×2, Allégorie ×2, Éclaireur ×2, Traqueur ×2, Mama ×2, Ombre ×3, Loup des cavernes ×3, plus 21 cartes du deck de base Bêtes (Louveteau, Loup gris, Mère louve, Tigre, Hyène, Hurlement, Mise bas). Appel de la meute n'est plus dans le deck de Pluto.

**Mike** (bras droit, humain ; deck à thème souris, clin d'œil à Mickey) : **Sauriso, chef de meute** (Général humain à oreilles de souris, 5 énergie, 30/80 : chaque souris gagne **+2 ATK par souris**) ; Souris de laboratoire (1, 5/6, **Poison 2**) ; Souris des égouts (2, 9/10, Poison 3) ; **Rat pestiféré** (lieutenant, 3, 12/22, Poison 6) ; **Reine des égouts** (colonel, 4, 16/30, Poison 4, tous les 2 tours invoque un **Souriceau** 5/4 Poison 2) ; **Invasion de souris** (sort, 2 : invoque 2 Souriceaux).

**Xela** (élève de Pluto ; **première rencontre avec la rivale**) : la **seule élève avec un Général** ; deck Célérité / agro allégé, thème qui changera à chaque rencontre. **Lupa, la louve rouge** (Général, 5, 30/75 : tes bêtes de coût ≤ 2 ont **Célérité**) ; Jeune croc (2, 14/9) ; **Louvette rouge** (colonel, 3, 18/14, Célérité, +5 ATK à chaque kill) ; **Louveteau enragé** (1, 8/5, Célérité) ; **Ruée** (sort, 2 : une de tes bêtes gagne +4 ATK et attaque une fois de plus).

**Mécanique ajoutée : « prendre une carte du deck dans la main »** (loups appelés en chaîne : éclaireur → coût 2 → traqueur → coût 3).
**Mécanique ajoutée : Poison N** (mot-clé) : une carte blessée (et pas tuée) par une carte à Poison N perd N PV au début de chacun de ses 3 prochains tours (relancé à chaque blessure). Validé par Romain.
**Idée de Romain, pour Gall Ill laid** : des cartes dont la force dépend de leurs PV pleins (il faudra une condition « PV au maximum »).

## Gall Ill laid (Galilée), Levia et Lili : les démons qui aiment les PV pleins (✅ validé)
Département Démons, deck de base : Sylfur. Noms des Généraux : différents des champions. Mécaniques ajoutées : filtre **« à PV pleins »** et sélecteur **« un allié à PV pleins »** (le plus faible).

**Gall Ill laid**
| Carte | Grade | Coût | Stats | Effet | Tier |
|---|---|---|---|---|---|
| **Héliodor, l'astronome alchimiste** | Général | 5 | 38/105 | Tes démons **à PV pleins gagnent +10 ATK** ; **tous** tes démons gagnent **+5 PV**. | B (28,6 pts) |
| **Apprenti alchimiste** | - | 1 | 8/9 | À sa mort, pioche 1. | D |
| **Homoncule** | - | 2 | 10/10 | À sa mort, invoque 2 Diablotins. | D |
| **Alchimiste du dernier souffle** | Lieutenant | 3 | 16/22 | À sa mort, soigne ton Général à fond et tes alliés de 10. | C |
| **Le Grand Œuvre** | Colonel | 4 | 28/40 | Chaque début de tour, **un démon déjà à PV pleins** (le plus faible) gagne +6/+6. | C |
| **Four d'athanor** (bâtiment) | - | 1 | 12 PV | Chaque début de tour, un démon à PV pleins gagne +5 ATK. | D |
| **Pierre de mercure** (sort) | - | 2 | - | Un démon choisi gagne +20 PV max, est soigné à fond, tu pioches 1. (Le nom « Pierre philosophale » est réservé à une carte de rang S.) | D |
| **Bain de soufre** (sort) | - | 2 | - | Soigne tous tes alliés de 15. | D |
Le +5 PV d'Héliodor est **inconditionnel** (pas « à PV pleins ») : une aura de PV conditionnelle à PV pleins se retirerait dès le moindre coup. À confirmer par Romain.
Deck : Héliodor, Grand Œuvre ×2, Dernier souffle ×2, Pierre ×2, Apprenti ×3, Homoncule ×3, Four ×3, Bain ×3, plus 18 cartes de base de Sylfur (Démon mineur, Rejeton, Cultiste, Brute fendue, Démon invocateur, Autel de sang, Condamnation).

**Levia** (bras droit) : **Abyssia, la marée d'ombre** (Général, 5, 22/60) : quand un de tes démons est soigné, **un Diablotin arrive** (une fois par tour). Deck : Abyssia, Dernier souffle ×1, Pierre ×2, soin et pioche (Apprenti, Homoncule, Bain) et le reste du deck de base.

**Lili** (élève, **volontairement l'une des pires**) : pas de Général, des soins et des démons à effet de mort. **Infirmière des ombres** (colonel, 4, 12/24 : chaque début de tour soigne l'allié le plus blessé de 5) ; **Fiole instable** (1, 8/8 : à sa mort, 8 dégâts à un ennemi au hasard et ton Roi gagne 6 PV).

## Henri tôtes (Aristote), Théo raste et Alex mandre : les ninjas lanceurs (✅ validé)
Archétype Ninja : **dégâts au Roi** et **armes de lancer** (sorts à 0-3 énergie, cible au choix : carte, bâtiment ou Roi), que des ninjas **créent dans la main du joueur**. Comparaison : le **deck de départ des Samouraïs** (Tomoe), pas de deck de base ninja (décision de Romain). Constat : la personnalité **Assassin** rend les ninjas très faibles (53 % → 78 % en la remplaçant par Brave). La croissance (« de la puissance à l'acte ») est réservée aux **gradés** (assassin qui attend dans l'ombre).

| Carte | Grade | Coût | Stats | Effet | Tier |
|---|---|---|---|---|---|
| **Shuriken** (sort) | - | 0 | - | 7 dégâts à une cible au choix (carte, bâtiment, Roi). | D |
| **Kunaï** (sort) | - | 1 | - | 15 dégâts à une cible au choix. | D |
| **Volée de shurikens** (sort) | - | 2 | - | 10 dégâts à **tous** les ennemis. | D |
| **Pluie de kunaïs** (sort) | - | 3 | - | 40 dégâts à une cible au choix. | D |
| **Stagirite, le maître du lancé** | Général | 5 | 38/100 | Au début de ton tour, **tous tes ninjas gagnent +2 ATK** pour de bon ; chaque sort lancé inflige **3 dégâts au Roi adverse**. | B |
| **Ninja apprenti** | - | 1 | 8/6 | Célérité ; à sa pose, **crée un Shuriken dans ta main**. | D |
| **Genin fébrile** | - | 1 | 9/6 | Célérité. | D |
| **Lanceur de l'ombre** | - | 2 | 13/14 | À sa pose, **crée un Kunaï dans ta main**. | D |
| **Infiltré** | - | 2 | 14/12 | Célérité ; à sa pose, **5 dégâts au Roi adverse**. | D |
| **Kunoichi empoisonneuse** | - | 2 | 14/14 | **Poison 2**. | D |
| **Artificier de fumée** | - | 3 | 16/20 | À sa pose, 20 dégâts à l'ennemi en face. | D |
| **Maître du kunaï** | Lieutenant | 3 | 18/22 | **Tous les 2 tours**, crée un Kunaï dans ta main. | C |
| **Assassin tapi dans l'ombre** | Colonel | 4 | 14/30 | Gagne **+3 ATK à chaque début de tour** ; une fois par tour, **esquive** le premier coup reçu. | C |
Les ninjas existants (Éclaireur, Kunoichi, Ninja d'ombre, Artificier) sont gardés tels quels. Tous les ninjas sont **Brave** sauf l'Éclaireur, la Kunoichi et le Ninja d'ombre existants (Assassin).
Deck de Henri : Stagirite, Assassin ×2, Maître du kunaï ×2, Pluie ×1, Volée ×1, Apprenti, Lanceur, Infiltré, Genin, Kunoichi, Artificier, Shuriken, Kunaï ×3 chacun, plus Ashigaru, Garde de clan, Sôhei ×3.

**Théo raste** (bras droit) : **Shinobu, le lanceur discret** (Général, 5, 32/90) : chaque sort lancé inflige **5 dégâts au Roi adverse** (pas de croissance). Moins de cartes de lancer que Henri.
**Alex mandre** (élève, pas de Général) : des ninjas apprentis et **Cadet impatient** (colonel, 3, 16/12, Célérité, crée **2 Shurikens** dans la main à sa pose).
Idées de Romain gardées pour la suite : cartes de rang S « Pierre philosophale » ; **davantage d'assassins et de gameplay autour de l'assassinat** (quitte à avoir des stats de niveau B ou A, pour l'originalité, avec les armes de lancer pour contrôler le terrain) ; cartes qui grandissent réservées aux gradés.


## Cartes créées pour ces duellistes mais retirées des decks
Toutes les cartes préparées sont **conservées dans la collection** (`CHAMPION_CARDS`) et iront dans les sets, même si aucun duelliste ne les joue (décision de Romain, 2026-12-04) : par exemple Appel de la meute, Chef de meute et Tigre côté Pluto, Souris, Rat pestiféré côté Mike, Four d'athanor et Bain de soufre côté Gall.
