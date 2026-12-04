# Decks des champions (validés)

> Source : validations de Romain, 2026-12-04. Les entrées encore à valider sont dans [27-todo-personnages-et-decks.md](27-todo-personnages-et-decks.md). Cartes dans `src/data/champions.ts`.
> Règle ([26](26-storyboard-ligue-et-organisations.md)) : un champion de département bat le deck de base de son archétype **60 à 70 %** du temps. Les noms des champions sont ceux du **Roi** (le personnage) ; le Général a un nom de carte à part.

## Lucious Confu (Confucius) — Samouraïs, département ✅
Personnalité : un professeur de dojo. **Des unités qui soignent à leur mort**, un bâtiment qui soigne chaque tour, des alliés faibles qui montent. Mesuré : **66 %** contre le deck de Tomoe ([BALANCE n°12](../BALANCE.md)).

| Carte | Type | Coût | Stats | Effet | Ex. |
|---|---|---|---|---|---|
| **Kōshi, le maître des rites** | Général | 5 | 30/75 | **Toujours actif** : à la fin de ton tour, ton allié le plus faible gagne +5 PV (max et soin), pas d'attaque. | 1 |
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
| **Maître Ipokura, le médecin du dojo** | Général | 5 | 32/85 | **Toujours actif** : à chaque sort que tu lances, ton allié le plus faible gagne +4 PV (max et soin). | 1 |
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
Toutes les valeurs de stats sont ajustées par simulation, voir [BALANCE n°12](../BALANCE.md) : les essais y sont tous listés.

## Full Crate (Socrate) — Ronins, département ✅
Personnalité : **le taon de la cité**. Des ronins patients qui **usent l'attaque ennemie** (la réfutation, l'interrogatoire) : un contre direct de Musashi (multi-coups). Le Général est **Sakura** (femme, un nom plus naturel que « Sokuratesu »). Kojiro revient à une organisation et Musashi à Lai Shi : Full Crate a donc son propre Général. Mesuré : **61 %** contre le deck d'Himura ([BALANCE n°13](../BALANCE.md)).

| Carte | Type | Coût | Stats | Effet | Tier | Ex. |
|---|---|---|---|---|---|---|
| **Sakura, sage illustre** | Général | 5 | 34/95 | **Toujours actif** : chaque fois qu'un de tes ronins est blessé, la carte qui l'a frappé perd 4 ATK pour de bon. | B | 1 |
| **Xianthon, l'époux impitoyable** | Colonel | 4 | 36/66 | Tant qu'il est en jeu : quiconque blesse **un de tes alliés** subit 10 dégâts (« l'eau froide »). | B | 2 |
| **Sophiste rusé** | Ronin | 3 | 28/34 | Multihit (2). Isolé : +6 ATK. Quand il blesse une carte, il lui **vole 2 ATK** (à chaque coup). | C | 3 |
| **Le questionneur** | Ronin | 2 | 22/26 | Isolé : +6 ATK. Quand il est attaqué, l'attaquant perd 4 ATK. | C | 3 |
| **Réfutation** (l'élenchos) | Sort | 2 | — | **Tous** les ennemis perdent 5 ATK pour de bon. | D | 3 |
| **Le condamné serein** | Sort | 2 | — | **Tous** tes ronins en jeu gagnent +5 ATK pour de bon. | D | 2 |
| **L'Agora** | Bâtiment | 2 | 15 PV | Au début de ton tour, l'ennemi le plus fort perd 3 ATK. | D | 3 |

Le reste vient d'Himura : Ronin vagabond, Duelliste, Spadassin errant, Yojimbo, Lame solitaire, Escrimeur de l'ombre, Concentration (×3), Maître sans maître ×2. Total 40, 1 Général, 1 type de colonel (×2), légal.
**Moteur ajouté** : déclencheur `hit` (la carte blesse une autre carte, chaque coup d'un Multihit compte) et sélecteur `damaged` (la carte qui vient d'être blessée).
**Les deux disciples** : **Xéno Alphonse** (Xénophon, bras droit) et **Alpha Bee** (Alcibiade, l'élève) : à proposer.

## Rareté et budget de puissance (vérifié le 2026-12-04)
Charte ([15](15-tiers-sets-acquisition.md)) : points = (ATK + PV) / énergie ; D 15-20 · C 20-25 (ou 20 + passif) · B 25-30 · A ~30 · S 35+. Un gradé est au moins C, un Général au moins B. Outil : `npx tsx scripts/tier-check.ts` ; test : `champions.test.ts`.
Je n'avais **pas** vérifié ça en réglant les stats (j'avais visé le taux de victoire seulement). Résultat de la vérification : quatre unités dépassaient les 20 points d'une commune ; **je ne les ai pas affaiblies** (le réglage de [BALANCE n°12](../BALANCE.md) ne bouge pas), je leur ai donné le **tier que leurs points imposent** (`src/data/tiers.ts`).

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
