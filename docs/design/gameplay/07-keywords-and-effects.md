# Mots-clés et effets de cartes

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Principe (Romain) : **tout ce qui fait qu'une carte fait plus que ses stats** est possible. On s'inspire des mots-clés de Magic.
> Légende : ✅ cité par Romain · 💡 proposition de Claude (à valider ou jeter).
> **Mis à jour le 2026-12-14 : tout ce document est codé** (`src/core/effects.ts`, `engine.ts`) ; les sections « Décisions » et « étape N » plus bas sont le **journal de construction du moteur** (2026-11-27), à lire comme historique. Un effet = une donnée + un déclencheur.

## Mots-clés (comportements récurrents)
| Mot-clé | Effet | Origine |
|---|---|---|
| **Haste (Célérité)** | Peut attaquer dès le tour où elle est posée (ignore le délai de déploiement). Exemple : un Assassin. | ✅ |
| **Bushido** | Ne frappe qu'en ligne (la carte en face), mais plus fort et plus résistant. | ✅ |
| **Ghostly (Spectral)** | Ne peut être ciblée que par d'autres Ghostly et par les sorts. Contrepartie : très peu de PV et d'ATK. | ✅ |
| **Multihit** | Frappe une fois de plus. | ✅ |
| Croissance | Devient plus forte à chaque tour. | ✅ (exemple d'effet) |
| Dernières paroles | À la mort : inflige des dégâts aux ennemis en face. | ✅ (exemple d'effet) |
| Vampirisme | Se soigne de sa force de frappe après chaque combat. | ✅ (exemple d'effet) |
| Perforant | Les dégâts en trop passent au Roi / à la carte derrière. | ✅ validé |
| Régénération | Récupère des PV chaque tour. | ✅ validé |
| ~~Provocation~~ | Écartée pour la v1 (peut revenir). | ❌ |
| Vol de vie du Roi / Soin du Roi | Soigne les PV du Roi. | ✅ validé |
| Offrande ×N | Donne N énergie quand sacrifiée (déjà en jeu). | ✅ |

## Déclencheurs d'effets (vocabulaire de design)
- À la pose · À chaque tour · Quand elle attaque · Quand elle est attaquée · À la mort · Quand une autre carte meurt / est posée · Quand une carte est sacrifiée · Passif permanent · **Quand le Roi est touché** · **Quand on pioche** · **Quand on attaque une case précise**.

## Portée selon le grade
Voir [05-hierarchy.md](05-hierarchy.md) : le Général touche aux règles fondamentales, les Colonels au terrain et aux groupes, les Lieutenants au local.

## Effets de case
**Créés par les Colonels et les Généraux** (pas fixes sur le plateau).
Exemple de Romain : **+10/+10 pour toute unité posée sur la case centrale, mais son coût augmente de 1.**

## Questions ouvertes
- Ghostly : qui peut quand même la cibler ?
- Plafond du nombre de mots-clés par carte ?
- Les effets sont-ils écrits dans un langage de données commun (pour que Claude puisse créer des centaines de cartes sans coder à chaque fois) ? *Je recommande oui.*

## Décisions (session du 2026-11-27)
- **Complexité des cartes : libre, façon Magic** → moteur d'effets en données (déclencheur + condition + cible + action).
- **Types de carte** : créature, **sort instantané**, **bâtiment/structure**, **équipement/aura**. (Pas de piège pour l'instant.)
- **Tout est automatique** pendant le duel (le joueur pose puis regarde). Seule exception à gérer : les **consignes du Stratège**.
- **Ressources manipulables par les effets** : énergie, jetons (invocations), pioche/main/deck, cimetière.
- **Puissance liée au grade** : un effet très fort est réservé à un haut gradé, ou conditionné à l'être.
- Priorités de design : 1) collection/progression, 2) combos/synergies, 3) spectacle. Le deck-building (1+2) est le cœur ; le placement en découle.
- **Équipement/aura** : s'attache à **une carte**.
- **Bâtiment** : s'attache à **une case** (« équipement de la case »). Il occupe la case **sans empêcher** d'y poser une unité. Peu de PV, mais difficile à cibler en premier ; ne peut être détruit que par des cartes/sorts **dédiés**.
- **Sorts** : joués depuis la main, ne vont jamais sur le plateau. Exemples : tuer une créature, piocher, renforcer les troupes.
- **Stratège** : pendant son tour, le joueur clique sur la carte Stratège puis choisit la **cible** (tout est ciblable : Roi, carte, bâtiment). Seuls les **Gardiens** dévient ensuite l'attaque de cette cible.
- **Plafond de mots-clés** : aucun a priori ; l'équilibre vient des contreparties, à régler au cas par cas.

## Décisions (suite, 2026-11-27)
- **Modifications de stats : permanentes par défaut.** La liste d'actions reste **ouverte** (dégâts/soin, ATK/PV/coût, énergie, pioche/défausse/recherche, jeton, détruire/bannir/renvoyer, réanimer, déplacer/échanger, changer la personnalité, donner/retirer un mot-clé, et tout ce qui viendra).
- **Sorts** : coûtent de l'énergie, **pas de limite par tour**.
- **Bâtiments** : posés **chez soi uniquement**, coûtent de l'énergie. Jamais ciblés par l'automatique, sauf Démolisseur (si la case est vide) et Berzerk. Seuls des cartes/sorts dédiés peuvent aussi les détruire.
- **Équipements** : sont des **sorts de buff** sur une unité ; vont au cimetière dès l'utilisation ; une unité peut en cumuler plusieurs.
- **Jetons** : occupent une case libre ; si le terrain est plein l'invocation échoue (et rien ne va au cimetière) ; un jeton qui meurt va au cimetière.

## Échelle de puissance des Généraux (exemples de Romain)
1. **Général Démon** *(changement de règle du duel)* : si votre pioche est vide, vous **gagnez** au lieu de perdre 10 PV (ou l'adversaire perd 10 PV à votre place).
2. **Général Samourai** *(change tout le deck)* : toutes vos cartes comptent comme [samourai] ou [oni] ; les [oni] et [samourai] renvoient 10 % de leurs dégâts aux attaquants.
3. **Général Professeur** *(excessivement fort à la pose, rien d'autre)* : tant qu'il est sur votre terrain, à chaque tour, choisissez une carte coûtant ≤ 3 et posez-la gratuitement sur une case vide.

## Décisions (suite 2, 2026-11-27) : bâtiments, ciblage, sorts
- **Démolisseur** : s'il y a un bâtiment ennemi, il le cible ; sinon il est **revanchard** (n'attaque que s'il a été agressé en premier). *À clarifier : le texte de Romain parlait de « la personne sur le bâtiment », voir OPEN-QUESTIONS.*
- Un bâtiment sur une case **occupée** est intouchable tant que l'unité vit ; il redevient ciblable à sa mort.
- **Gardien** : protège aussi les bâtiments adjacents. **Stratège** : peut viser un bâtiment, même sur case occupée.
- **Perforant** : l'excédent passe aussi au-delà d'un bâtiment. **Multihit** : frappe la même cible les 2 fois ; si elle meurt au 1er coup, le 2e va à la cible suivante de la liste ; liste vide → le Roi.
- **Un seul bâtiment par case.** Les **sorts de zone touchent les bâtiments.** Un bâtiment peut mourir **avant** le Lâche.
- **Sorts ciblés** : le joueur choisit la cible **à la pose**, la résolution est **instantanée**, puis la cible n'est plus liée au sort.
- **Général Démon** : actif **dès qu'il est dans le deck** (pas besoin d'être sur le terrain). Si les deux en ont un : le premier qui vide son deck gagne, ou inflige les dégâts à l'autre *(à trancher)*.
- **Bâtiments et sorts comptent dans le deck** ; le total passera peut-être de 30 à **40** (à tester).
- **Bâtiment posé : actif immédiatement.**
- **Effets de case = bâtiments** posés par un effet, qui agissent comme des **jetons** (invocation, hors deck).

## Décisions (suite 3, 2026-11-27)
- **Démolisseur (précisé)** : bâtiment sur case vide → il le détruit ; bâtiment sur case occupée → il attaque **l'unité dessus** pour vider la case ; sans bâtiment ennemi → revanchard.
- **Deux Démons** : deux versions à deux raretés : *instantanée* (le premier qui vide son deck **gagne**) et *dégâts* (inflige des PV à l'autre). La version instantanée est tenable car les parties sont rapides (deck de 30 ou 40).
- **Pioche vide avec Démon** : s'applique à **chaque pioche ratée**.
- **Chaînes d'effets** : pas de limite de conception ; **garde-fou technique ≈ 200 effets** par résolution (au-delà = boucle infinie, on coupe).

## Mots-clés codés (étape 2 du moteur, 2026-11-27)
| Mot-clé | Comportement exact | Paramètre |
|---|---|---|
| **Haste** | Agit dès le tour où elle est posée. | : |
| **Bushido** | Ne frappe que la carte **en face**, sinon le Roi (les cartes du centre sont ignorées). **Tuer une cible que personne d'autre n'a touchée soigne entièrement la carte.** Les bonus de stats sont dans les chiffres de la carte. | : |
| **Ghostly** | Invisible aux attaques normales (elles passent à la cible suivante, puis au Roi). Ciblable par les autres Ghostly et par les sorts. | : |
| **Multihit** | Frappe plusieurs fois. Même cible ; si elle est morte, la suivante de sa liste ; liste vide → le Roi. | **N** = nombre total de frappes (2 à 5) : Multihit (2), (3)… pour des spécialistes « j'achève les petits » ou « je profite de + de dégâts » |
| **Perforant** | Dégâts en trop → carte suivante, puis Roi. | : |
| **Vol de vie** | Se soigne de la moitié des dégâts réellement infligés (jamais au-delà de ses PV max). | : |
| **Régénération** | Soigne N PV au début du tour de son propriétaire. | **N** (Régén. 10, Régén. 20…) |
Le **Gardien** dévie même vers un Spectral (l'IA frappe bêtement le Gardien spectral : voulu par Romain, pour le côté drôle).

## Effets codés (étape 3, 2026-11-27)
- **Déclencheurs** : à la pose, début de tour, quand elle attaque, quand elle est touchée, à sa mort, quand un allié/ennemi meurt, quand le Roi est touché, quand on pioche, quand on sacrifie.
- **Cibles** : elle-même, l'ennemi en face, tous les ennemis, tous les alliés, alliés adjacents, ennemi au hasard, ennemi le plus fort, Roi adverse, son Roi, l'attaquant.
- **Actions** : dégâts, soin (**le Roi peut dépasser ses PV de départ**, décision de Romain ; une carte ne dépasse pas ses PV max), bonus de stats **permanent**, piocher N (pioche vide = -10 PV), énergie (temporaire, ce tour).
- Les effets **ne peuvent pas cibler un ennemi Spectral** (seulement les attaques de Spectraux et les sorts).
- Le texte des cartes est **généré depuis les données** : il ne peut pas contredire l'effet.
- Pas encore : conditions, scaling, durées limitées, sorts/équipements/bâtiments/jetons (étape 4), filtres par race/type.

## Sorts, équipements, jetons (étape 4a, 2026-11-27)
- **Se jouent sur le terrain** : on sélectionne le sort dans la main, puis on clique sur le plateau.
  - **Sort ciblé** : clic sur une cible valide (surbrillance bleue). Un clic ailleurs est refusé, sans consommer la carte ni l'énergie.
  - **Sort sans cible** : **n'importe quelle case** (ou le Roi) le lance : évite les mis-clics.
- Un sort coûte de l'énergie, **sans limite par tour**, se résout **immédiatement**, puis va au cimetière.
- **Les sorts peuvent cibler un Spectral** ; pas les effets de cartes.
- **Équipement** = sort qui buffe une carte alliée (cumulable, permanent).
- **Déclencheurs de sort** : « quand tu lances un sort » (ses propres sorts) et « quand un sort est lancé » (tous).
- **Nouvelles actions** : détruire, invoquer (jeton) sur la première case libre, centre d'abord (échoue sans erreur si le terrain est plein). Nouvelle cible : « la cible » choisie.
- L'IA de base joue aussi sorts et bâtiments (voir « IA » plus bas).

## Bâtiments et Démolisseur (étape 4b, 2026-11-27)
- Un bâtiment se pose **sur une de ses propres cases** (jamais chez l'adversaire), **une seule par case**, **même sous une carte**. Il coûte de l'énergie et est **actif tout de suite**.
- Il a des PV ; détruit, il va au cimetière. Les attaques automatiques **l'ignorent**, sauf le **Démolisseur** et le **Berzerk** (hasard sur tout, bâtiments compris).
- **Démolisseur** : bâtiment sur case vide d'abord ; sinon la carte posée sur un bâtiment ; sans bâtiment ennemi : riposte seulement (n'attaque que qui l'a touché).
- Le **Gardien** protège les bâtiments voisins. Perforant et Multihit fonctionnent sur les bâtiments.
- **Sorts** : par défaut ils **peuvent cibler les bâtiments** (cible « ennemi, bâtiment ou Roi »). Seule une carte explicite (« ennemi » = cartes seulement, « bâtiment ennemi » = bâtiments seulement) restreint. Les sorts de zone et « tous les ennemis » (dégâts, destruction) touchent aussi les bâtiments.
- **Effets de bâtiment** : mêmes déclencheurs que les cartes, plus « quand cette case est attaquée » (même case vide) ; cible « la carte sur cette case ». Un bâtiment ne peut pas cibler les Spectraux.
- **Pas encore** : le bâtiment qui se transforme en unité (Tsukumogami), les bâtiments-jetons posés par un sort, le Stratège sur un bâtiment.

## Stratège (étape 5, 2026-11-27)
- **Ordre** : en phase de pose, clic sur son Stratège, puis clic sur la cible (surbrillance bleue). Cibles légales : toute carte ennemie qu'il peut cibler (pas les Spectraux), tout bâtiment ennemi, le Roi adverse. Un clic ailleurs annule.
- L'ordre **persiste d'un tour à l'autre** tant que la cible vit ; ensuite le Stratège combat comme un **Brave**. Un nouvel ordre remplace l'ancien.
- Marqueur 🎯 rouge sur la cible ; anneau jaune sur le Stratège en cours d'ordre.
- Le **Gardien** dévie toujours l'attaque ordonnée ; Perforant/Multihit/Bushido fonctionnent comme d'habitude.
- L'IA adverse ne donne pas d'ordre : ses Stratèges agissent en Brave.

## Conditions, scaling et passifs (étape 6, 2026-11-27)
- **Condition** (`if`, toutes requises) : « mesure » + comparaison (`<`, `<=`, `>`, `>=`, `==`) + valeur. Un effet déclenché n'a lieu que si elles tiennent ; un passif ne s'applique que tant qu'elles tiennent.
- **Mesures** (avec filtre race / type / grade / coût, et option « autres » qui exclut la carte elle-même) : cartes alliées, cartes ennemies, bâtiments alliés/ennemis, cimetière (le sien / adverse), main, pioche, PV du Roi (brut ou en % des PV de départ, pouvant dépasser 100 %).
- **Montants** : un nombre, ou `base + par × (mesure)`, ou un **% des dégâts reçus** (renvoi de dégâts). Utilisables pour dégâts, soin, bonus de stats, pioche, énergie, invocation.
- **Passifs** (`on: "passive"`) : bonus de stats **dynamiques** (« aura ») recalculés après chaque événement, sur soi, les alliés, les voisins ou les ennemis (malus possibles), avec filtre. Ils suivent le plateau : plus d'élèves, plus d'attaque ; la source meurt, le bonus disparaît (les PV bonus partent aussi, sans tuer).
- **Types accordés** (`grantType`) : « toutes vos cartes comptent comme [samourai] » ; accordés **avant** les filtres des autres auras, et comptés par les mesures.
- Le bonus d'un passif est du vrai stat : utilisé par le combat, affiché en bleu sur la carte.
- Les Généraux Shuten (Oni +20/+10) et Shogun (tous samouraï, +5 ATK aux samouraï) utilisent maintenant leurs effets réels.
- **Pas encore** : les durées limitées.

## Effets depuis le deck : Général Démon (étape 7, 2026-11-27)
- Un effet peut avoir `zone: "deck"` : il est **actif dès que la carte fait partie du deck de départ**, où qu'elle soit (pioche, main, terrain, cimetière). Les effets sans zone ne marchent que depuis le terrain (et inversement).
- Nouveau déclencheur **« quand ta pioche est vide »** (chaque pioche ratée) et nouvelle propriété **`replaces: "fatigue"`** : l'effet **remplace** la perte de 10 PV du Roi.
- Nouvelle action **`win`** : le propriétaire gagne sur-le-champ.
- **Deux versions de Général Démon** (deux raretés à prévoir) : *Asmodée, le vide* (**instantané** : à la première pioche ratée, tu gagnes) et *Belphégor, la faim* (**dégâts** : à chaque pioche ratée, l'adversaire perd 10 PV **au lieu de toi**).
- Si les deux joueurs en ont un, celui dont la pioche se vide **le premier** en profite. Sans Démon, la pioche vide coûte toujours 10 PV.
- Les passifs peuvent aussi venir du deck.

## IA qui joue sorts et bâtiments (2026-11-27)
- **Sorts** : l'IA **simule** chaque sort sur chaque cible légale sur une copie de la partie, et le lance si la position s'améliore. Position = stats des cartes + PV des bâtiments/2 + PV du Roi/2 + 6 par carte en main, moins celle de l'adversaire. Un sort qui la fait gagner vaut l'infini ; un sort qui la fait perdre n'est jamais lancé.
- **Ordre de jeu** : sorts clairement bons (gain ≥ 10) ; puis créature la plus forte abordable ; puis bâtiment (posé de préférence sous une de ses cartes, centre d'abord) ; puis sorts encore utiles (gain ≥ 5).
- **Offrande** : elle sacrifie la carte la plus faible ; un sort ou bâtiment vaut ≈ 20 points par énergie de coût, comme une créature.
- **Limites connues** : pas d'ordre donné aux Stratèges (ils jouent en Brave), pas de plan à plusieurs tours, pas de garde d'énergie pour un gros sort.
- Le deck de l'adversaire dans l'interface est maintenant tiré **une fois** de la collection (40 cartes, sorts et bâtiments compris) au lieu du deck de test à créatures seules.

## Les derniers effets du brouillon (2026-11-27)
- **Renvoi de dégâts par carte** : déclencheur « quand une de tes cartes est touchée » (`allyDamaged`, elle-même comprise) + `subject` (filtre sur la carte touchée). Le **Shogun** accorde [samourai] et [oni] à toutes tes cartes ; chacune renvoie **10 %** des dégâts reçus à son attaquant.
- **Équipement compté** : un sort marqué `equipment` reste compté sur la carte qui le porte (mesure « équipement porté »). Le **Ronin solitaire** gagne +10 ATK par équipement et +10 PV tant que tu as 3 cartes ou moins.
- **Pose gratuite** (`freePlay`, **Général Professeur**) : au début de ton tour, tu peux poser **gratuitement** une carte de ta main (créature ou bâtiment, coût ≤ 3) **de ton choix**, sur une case libre. Bouton « 🎁 Pose gratuite » dans l'interface, puis clic sur la carte et sur la case. Non utilisée, elle **expire en fin de tour**. Variante `random` (version « nerfée ») : une carte éligible est posée au hasard, tout de suite. L'IA l'utilise sur sa meilleure carte éligible.
- Tous les effets du brouillon de premier set (11-first-set.md) sont maintenant exprimables ; reste à écrire les cartes.

## Correction : la pose gratuite du Professeur (2026-11-27)
- Elle vient de la **pioche**, pas de la main. **Version aléatoire d'abord** : au début de ton tour, une créature de coût ≤ 3 tirée **au hasard dans ta pioche** est posée gratuitement sur une case libre (rien si aucune ne convient ou si le terrain est plein). La pioche diminue d'une carte.
- Le **choix du joueur** parmi les cartes de la pioche viendra plus tard (il faudra un sélecteur de pioche). Le mécanisme « pose gratuite depuis la main » reste disponible pour d'autres cartes (`from: "hand"`).
