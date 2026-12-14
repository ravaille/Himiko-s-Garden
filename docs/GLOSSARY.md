# Glossaire

Vocabulaire officiel : un terme = un sens, utilisé de la même façon dans les docs, le code et l'UI.

| Terme (FR) | Identifiant code (EN) | Définition |
|---|---|---|
| Roi | `king` | Le joueur. A ses propres PV ; on perd quand ils tombent à 0. |
| Général / Colonel / Lieutenant | `general` / `colonel` / `lieutenant` | Grades **fixes**, écrits sur la carte (au plus 1 / 2 / 4 par deck de 40 à 50). |
| Offrande | `offer` | Sacrifier une carte de la main pour augmenter l'énergie maximale. 1 par tour. |
| Énergie | `energy` | Ressource pour poser des cartes. Persistante. |
| Déploiement | `deployedOn` | Une carte posée n'agit qu'au tour suivant (sauf Haste/passif). |
| Cimetière | `graveyard` | Cartes mortes ou sacrifiées. |
| Personnalité | `personality` | Comportement autonome d'une carte en duel. |
| Race / Type | `race` / `types` | Race (Humain, Yokai…) et archétype (Guerrier, Chats…) servant aux synergies. |
| Mot-clé | `keyword` | Comportement récurrent (Haste, Multihit, Bushido…). |
| Case centrale | `CENTER_SLOTS` | Les 3 cases du milieu (2, 3, 4) : atteignables par défaut par les attaquants. |
| Pioche vide | `fatigue` | Échec de pioche : −10 PV au Roi. |
| Heuro (H#) | `currency` | Monnaie du jeu (symbole maison H#, `src/ui/currency.ts`). Un seul nom dans les docs : « Heuro ». |
| Tier (D, C, B, A, S) | `tier` | Puissance et rareté d'une carte : D commune, C peu commune, B rare, A légendaire, S mythique. Jamais modifiable par le joueur. |
| Set | `sets.ts` | Groupe d'archétypes sur lequel porte un pack (6 sets, 3 ouverts). |
| Pack / booster | `booster` | 5 cartes d'un set ; chances selon le stade de l'histoire ([40](design/economie/40-boosters-et-boutique.md)). |
| Champion | `champion` | Gardien d'un département (acte 1 : 5), avec bras droit et élève (« disciples »). |
| Certificat | `flag` | Preuve d'avoir battu un champion de département. |
| Silence | `silence` | Passif de Sylfur ascendant : les créatures adverses sur le terrain n'ont plus aucun texte (effets, mots-clés) : ce sont des créatures normales. |
