# Bêtes : état des lieux, répartition et plan des prédateurs

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Source : demande de Romain (2026-12-07). 🟡 = proposition de Claude à valider.

## 1. Cadre voulu par Romain
Les Bêtes restent un archétype (set « Beast and creature ») avec **trois petits archétypes de 50 à 60 cartes chacun**, dans l'ordre du tableau : **Loups (prédateurs), Souris (petits, références Disney, un peu Kung Fu Panda), Lapins (herbivores)**. Les bêtes « sans lignée » (19) sont réparties entre les trois.
- **Herbivores (lapins)** : beaucoup de petites cartes qui remplissent vite le terrain, et des **mastodontes** (éléphant) qui gagnent des PV chaque tour et frappent plus de fois (Multihit) quand il y a des petits. Perk inédit : **1 carte qui coûte 0 mais agit comme si elle coûtait 1** (rang A ou B).
- **Prédateurs (loups)** : à la pose, l'unité **mange une unité plus faible (qui coûte moins)** pour gagner un effet : absorber totalement ses stats, ou Célérité, voire les deux à haut rang. Il faut une idée de « règne animal ».
- **Petits (souris)** : références Disney (+ un peu de Kung Fu Panda, en clin d'œil, sans copier les noms).

## 2. Ce qui existe (2026-12-07) : 43 cartes de race Bête
Loups 16 (9/4/2/1/0 en D/C/B/A/S), Souris 5, Lapins 3, sans lignée 19.

## 3. Répartition des 19 sans-lignée 🟡
| Ligne | Cartes reçues | Raison |
|---|---|---|
| **Prédateurs** (+10) | Panthère, Tigre, Chacal, Ours brun, Sharkonado, Chef de meute, Hurlement, Mise bas, Appel de la meute, Allégorie de la caverne | chasseurs, meute, sorts de louveteaux et de meute |
| **Herbivores** (+5) | Jeune pousse (grossit chaque tour), Compagnon fidèle, Ruée (sort de charge), Cyclope, Triclope (Multihit : préfigurent les mastodontes) | croissance, charge, coups multiples |
| **Petits** (+4) | Invasion de souris, Hyène (clin d'œil Le Roi Lion), Renard à deux queues (rusé, Robin des Bois), Dragon (clin d'œil au Guerrier Dragon) | références et ruse |

Types de cartes : on ajoute des types de ligne **`predator`**, **`herbivore`**, **`small`** (les loups gardent `wolf`, les lapins `rabbit`, les souris `mouse`), pour que les effets de ligne marchent sur toutes les cartes de la ligne.
Total après répartition : prédateurs 26, herbivores 8, petits 9.

## 4. Plan des prédateurs (cible 55 cartes) 🟡
Cible : D 18 / C 14 / B 12 / A 7 / S 4. Existant après répartition : D 18, C 5, B 2, A 1, S 0 → **à ajouter : C 9, B 10, A 6, S 4 = 29 cartes**.

### Mécanique : la chaîne alimentaire
Nouvelle action **`eat`** : à la pose, la carte mange une carte **de coût strictement inférieur** et en tire un bénéfice selon son tier.
- **C** : mange **l'allié le plus faible** de coût inférieur et **absorbe ses stats** (comme le Grand méchant loup, mais une fois, à la pose).
- **B** : mange et gagne **Célérité** (agit tout de suite), avec ou sans stats.
- **A / S** : **les deux** (stats + Célérité) ; au sommet, les grands prédateurs peuvent **manger un ennemi** de coût inférieur (il est détruit, ses stats sont absorbées).
Les proies naturelles sont les jetons et les petites bêtes (Lapereau, Souriceau, Louveteau) : les herbivores et les souris nourrissent les loups, ce qui crée le règne animal. Aucune proie : l'effet ne fait rien.

### Pistes de cartes 🟡 (noms provisoires)
- **C (9)** : Louve affamée (mange, absorbe), Renard rusé, Lynx, Coyote, Vautour (profite des morts), Hermine, Sanglier, Chasseur de la meute (lieutenant), Éclaireur alpha (colonel).
- **B (10)** : Lion (mange, Célérité), Ours des cavernes, Léopard, Crocodile, Aigle royal, Chacal de l'aube, Loup polaire, Chef de clan (colonel), Louve mère (colonel), Meute en chasse (sort).
- **A (6)** : Tigre à dents de sabre, Requin blanc, Orque, Lion d'or (Général ?), Fenrir (Général ?), Chasse royale (sort).
- **S (4)** : Roi lion (Général), Léviathan des mers (colosse qui mange un ennemi), Faim de la nature (sort), Alpha primordial.

## 5. Décisions de Romain (2026-12-07) et migration faite
1. **Proie** : un allié par défaut ; **le rang A ne mange pas d'ennemi** mais gagne **Multihit (N)**, où **N = 1 + le coût de la carte mangée**. (Le S n'est pas encore tranché.)
2. **Types** : `wolf`, `mouse`, `rabbit` sont **supprimés** au profit de **`predator`, `small`, `herbivore`** (plus explicites). ✅ Migration codée : les loups et les 10 sans-lignée prédateurs sont `predator`, les souris et Hyène, Renard, Invasion de souris sont `small`, les lapins, Cyclope, Triclope, Compagnon fidèle, Jeune pousse, Ruée sont `herbivore`. Les effets de lignée (Gronus, Ombre de loup, Hurleur, éclaireurs, Mama louve, Allégorie) comptent désormais **tous les prédateurs**.
3. **Dragon supprimé** (carte de test `c6-dragon`).
4. Les Bêtes ne doivent pas être « que du `eat` » : variété d'effets voulue.

## 6. Prédateurs, lot C codé (9 cartes, `src/data/predators.ts`)
Validé par Romain, avec ses ajustements : Vautour grandit à **chaque mort, alliée ou ennemie** ; Festin de la meute à **+5** ATQ par carte de coût ≤ 1 ; Louve des neiges soigne **10**. « Éclaireur alpha » (bwof) est **remplacé** par le **Pisteur des steppes** (colonel 4, 30/36 : à la pose, tire un prédateur de la pioche).
Louve affamée (2, 12/10, mange et absorbe), Renard rusé (2, 14/10 assassin, esquive 1×/tour), Vautour (2, 12/12), Lynx (3, 26/16, Célérité), Piège à loup (bâtiment 2, 12/12 dégâts à l'attaquant), Festin de la meute (sort 2), Chasseur de la meute (lieutenant 3, 20/22, pioche quand un prédateur est posé), Pisteur des steppes, Louve des neiges (colonel 4, 24/48).
**Moteur** : action `eat {gain: ["stats"|"haste"|"multihit"]}` : mange l'allié le plus faible de coût strictement inférieur ; Multihit = 1 + coût mangé. Prédateurs : 35 cartes (C 14).

## 7. Prédateurs, lot B codé (10 cartes, `src/data/predators.ts`)
Validé par Romain (fan des appâts, des mangeurs et de l'embuscade). Ajustements : **Caméléon coûte 3** ; **Mamba noir inversé** : tout ce qui l'attaque est empoisonné (8 PV/tour, 3 tours).
- **Appâts** : Chèvre attachée (2, 6/16, 3 Chevreaux 4/5), Carcasse fumante (bâtiment 3, 0/20 : 2 Charognes 5/5 à la pose, +1 par tour), Banc de piranhas (sort 2 : 5 Piranhas 4/3 Célérité).
- **Mangeurs (B = Célérité)** : Lion de la savane (lieutenant 4, 34/30 : stats + Célérité), Orque (colonel 5, 36/42 : mange chaque début de tour), Chaîne alimentaire (sort 3 : chaque prédateur mange).
- **Nouveautés** : Crocodile embusqué (3, 26/26 : 20 dégâts à ce qui est posé en face), Aigle royal (4, 30/26 Célérité, 15 dégâts à la plus forte créature ennemie), Caméléon (3, 10/10 : copie l'ATQ/PV de l'ennemi en face), Mamba noir (3, 20/18).
**Moteur** : `eat` accepte `to`/`where` (plusieurs mangeurs), nouvelles actions `poison` et `mimic`. Prédateurs : 45 cartes (B 12).

## 8. Prédateurs, lot A codé (6 cartes) et ajustements
Validé par Romain. **Caméléon passe au rang A** (trop fort pour B). **Point d'eau : coût 3, sans aura.** Le Tigre à dents de sabre est « un peu fort mais ok ».
- Tigre à dents de sabre (lieutenant 5, 48/40) : mange, stats + Multihit (1 + coût). Requin blanc (5, 52/46, vol de vie, rattaque après une mort). **Fenrir** (Général A, 6, 56/90) : mange chaque début de tour (stats + Multihit), aura +6 ATQ aux prédateurs. Anaconda (colonel 4, 34/44, **brave** : une carte « défensive » n'attaque pas, donc sa constriction −40 % ATQ ne se serait jamais déclenchée). Point d'eau (bâtiment 3, 0/30) : 2 Gazelles (6/6) par tour. Meute en chasse (sort 3) : tous les prédateurs attaquent une fois de plus.
- À regarder au tri des doublons : Meute en chasse ressemble à un sort des Ronins (plan de Romain : doublons → cartes multi-archétypes).
Prédateurs : 51 cartes (A 7).

## 9. Prédateurs, lot S codé (4 cartes) : fin des prédateurs (55 cartes)
**Règle S du `eat`** : un S peut manger un **ennemi** de coût inférieur (le plus fort mangeable d'abord), ce que le A ne peut pas.
- **Roi lion** (Général S, 7, 70/110) : un seul passif (Romain : Célérité + chasse ensemble, trop fort) : quand un prédateur allié est posé, si son ATQ est au moins le **double des PV** d'un ennemi de coût ≤ 2, il le dévore (absorbe ses stats).
- **Léviathan des mers** (**colonel** S, 8, 90/130) : chaque début de tour, mange l'ennemi de coût inférieur **dont les PV sont inférieurs à son ATQ**.
- **Faim de la nature** (sort S, 4) : chaque prédateur mange un ennemi de coût inférieur (sinon un allié) : stats + Multihit.
- **Ours de l'hiver** (créature S, 4, 20/80) : après 3 de tes tours, devient l'**Ours éveillé** (110/160, Multihit 2, jeton).
**Moteur** : `eat` accepte `from` (`ally`/`enemy`/`any`) et `hpBelowAttack` ; nouvelle action `devourPlaced`.
