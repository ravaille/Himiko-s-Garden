# Sets, archétypes et objectifs de cartes (Romain, 2026-12-05)

> Catégorie : **économie et progression** · dernière vérification des statuts : 2026-12-14

> Décidé par Romain après la première vue d'ensemble ([INVENTAIRE-CARTES.md](../../generated/INVENTAIRE-CARTES.md), généré par `scripts/inventory.ts`).

## Six sets (~200 cartes chacun, ~1200 au total)
| Set | Archétypes | Accès |
|---|---|---|
| 1. Himiko's protector | Samouraïs, Ronins, Ninjas | dès le début |
| 2. Earth invader | Squelettes, Démons | dès le début |
| 3. Beast and creature | Loups, Souris, Lapins (lignées des Bêtes) | dès le début |
| 4. Folklore Folks | Oni, Yūrei (spectral), Vampires, Tsukumogami (bâtiments et unités, probablement le deck de Shi khan) | champion de département |
| 5. Magic Academy | Classroom, Mages, Élémentaires | champion de département |
| 6. Modern phantasy | Robots, Modern | champion de région |

Démo = sets 1 à 3, environ 600 cartes. Chaque élément listé après un set est un archétype suivi délibérément.
Noms corrigés par Claude (fautes de frappe) : « Magic Academy », « Modern phantasy ».
**Tsukumogami** : set 4 (Folklore Folks), décidé par Romain le 2026-12-05.
**Guerriers** : plus d'archétype. Le duelliste qui les utilise (Spartatouille) aura un deck qui emprunte des cartes de Himiko's protector et un peu des trois archétypes du set, pour être plus fort qu'un deck sans mélange.

## Objectifs par archétype (minimum)
- 2 à 10 S, 5 à 20 A, au moins 10 B, 20 C, ~20 D : **60 à 70 cartes minimum** par archétype, idéal ~100 plus tard.
- **A, B et C répartis équitablement entre gradés et non gradés** (point le plus en retard sur les archétypes avancés).
- Un deck = 40 cartes.

## Priorités
1. Archétypes vides : Mages (presque), Élémentaires, Yūrei, Tsukumogami.
2. Les plus en retard : **Oni**, **Ninjas**.
3. Le reste ensuite.

## Cartes de démonstration
Les cartes de test qui entrent dans un archétype restent. Les 14 qui n'entraient dans aucun (gardes, archer, daimyo, tengu, prêtresse, moine, sorts et bâtiments génériques…) ont été supprimées le 2026-12-05.

## Volume par archétype (Romain, 2026-12-06)
Les Samouraïs, les Démons et les Squelettes sont des decks « nombreux » : ils ont le plus de cartes. Les autres archétypes peuvent en avoir un peu moins, de 3 à 10 cartes de moins (pas davantage).

## Cartes dans deux archétypes (Romain, 2026-12-06)
Une carte peut appartenir à deux archétypes. Première application : **toute carte de personnalité Assassin du même set (Himiko's protector) compte aussi comme un Ninja** (`alsoPersonalities` dans `src/data/sets.ts`, fonction `archetypesOf`). Elle reste dans son archétype d'origine et apparaît dans les deux filtres du deck builder. Cinq cartes sont concernées aujourd'hui : Lancier ashigaru, Saitō Hajime, Okada Izō, Kawakami Gensai, Takechi Hanpeita.
Plus tard, quand les archétypes majeurs seront finis : cartes « pont » (bridge) avec plusieurs tags pour tous les archétypes.

## Objectif Ninjas (archétype mineur, Romain 2026-12-06)
Environ 60 cartes, assassins des autres archétypes compris : 2 à 3 S, 5 à 8 A, 10 à 12 B, ~15 C, ~20 D. Situation (24 cartes) : 14/6/3/1/0.
