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

> ➜ Le journal de construction du moteur (décisions du 2026-11-27 et étapes 3 à 7) est dans [07b](07b-journal-du-moteur.md).

## Échelle de puissance des Généraux (exemples de Romain)
1. **Général Démon** *(changement de règle du duel)* : si votre pioche est vide, vous **gagnez** au lieu de perdre 10 PV (ou l'adversaire perd 10 PV à votre place).
2. **Général Samourai** *(change tout le deck)* : toutes vos cartes comptent comme [samourai] ou [oni] ; les [oni] et [samourai] renvoient 10 % de leurs dégâts aux attaquants.
3. **Général Professeur** *(excessivement fort à la pose, rien d'autre)* : tant qu'il est sur votre terrain, à chaque tour, choisissez une carte coûtant ≤ 3 et posez-la gratuitement sur une case vide.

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
