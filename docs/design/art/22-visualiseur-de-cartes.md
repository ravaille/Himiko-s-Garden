# Visualiseur de cartes (deck-building) — v1

> Catégorie : **art, UI et audio** · dernière vérification des statuts : 2026-12-14

> Source : décisions de Romain (2026-12-02). Statut : ✅ v1 codée (`src/ui/deckbuilder.ts`, `src/ui/cardsearch.ts`), **affichage à vérifier par Romain**.

## Rôle (Romain)
Le visualiseur est l'outil que **le joueur** utilisera pour construire son deck : il doit être **propre et utilisable par un joueur**, c'est un écran central. Pas un outil de debug, pas de mode « comparer deux decks ».
Il est intégré à l'écran de deck-building existant (collection à gauche, deck à droite).

## Ce qu'il fait
- **Recherche** : un champ unique qui lit le **nom**, le **texte de règles** (effets, **mots-clés** comme « Vol de vie », « Bushido », « Multihit »), les types, l'archétype, le set, le grade, la personnalité, la race et la rareté. Sans accents ni majuscules (« celerite » trouve « Célérité »). L'expression entière est cherchée, sinon tous ses mots (3 lettres ou plus).
- **Filtres** : genre (unité, bâtiment, sort), grade (Général, Colonel, Lieutenant, sans grade), **set**, **archétype**, **rareté**, race, coût. Bouton **Réinitialiser** quand un filtre est actif.
- **Tris** : coût, attaque, points de vie, nom, **points par énergie** (ATK + PV par énergie), **rareté**. Les sorts et bâtiments passent après les unités pour les tris d'ATK et de puissance.
- **Affichage** : cartes regroupées en Généraux, Gradés, Unités, Bâtiments, Sorts et équipements, avec le nombre par section ; une ligne de **compteurs** (nombre de cartes, par genre, par rareté). Le nombre d'exemplaires dans le deck est sur chaque carte. La position de défilement est conservée quand on ajoute ou retire une carte.
- **Rareté sur chaque carte** : pastille en haut à droite (D commune · C peu commune · B rare · A légendaire · S mythique), visible aussi en duel.
- La courbe de coût et les compteurs de grades du **deck** étaient déjà dans le panneau de droite.

## Inventaire et mode admin (2026-12-02)
- Le joueur ne peut mettre dans un deck que les cartes qu'il **possède** (et pas plus d'exemplaires que ce qu'il possède), en plus des règles de deck. **Les cartes qu'il ne possède pas ne sont pas affichées du tout** (décision de Romain : meilleur effet de surprise ; c'est donc comme si le filtre « celles que j'ai » était toujours actif). Le résumé indique seulement « N possédées · ✨ M à découvrir » (un nombre, sans détail). En **mode admin**, tout est visible et un filtre « Que celles que j'ai / Celles qui me manquent » apparaît.
- Au départ, la **première collection est le deck de départ** choisi chez Olga (`inventorystore.ts`, logique pure dans `core/inventory.ts`). Les futures sources de cartes (boosters, boutique, récompenses, échanges) ajouteront des exemplaires. Une **ancienne sauvegarde**, où tout était débloqué, garde ce que ses decks utilisent.
- **Mode admin** (Options) : toutes les cartes sont disponibles, sans limite de possession (et le bouton « Compléter » de test apparaît). Pour tester sans jouer. Il est dans les options, pas dans la sauvegarde de la partie.
- Le deck-building n'a **plus de bouton « Lancer le duel »** (il n'y avait pas de sens à en lancer un depuis là). **Échap** y ramène au monde avec le menu Échap ouvert, qui propose **💾 Sauvegarder (exporter)**.

## La rareté (tier) — décisions de Romain
- Le tier est **intrinsèque à la carte** : le joueur **ne peut pas le modifier**, seulement le **voir**.
- Pour l'instant **toutes les cartes sont communes (D)** ou presque : les cartes des decks de départ sont **communes**, sauf le **Général qui est rare ou légendaire** (et une ou deux peu communes tolérées par deck, voir [21](../gameplay/21-decks-de-depart.md)) (les cinq Généraux de départ sont **rares, B**). Un gradé est au moins peu commun (C), un Général au moins rare (B) (règle du [doc 15](../economie/15-tiers-sets-acquisition.md)).
- Valeur par défaut : le plus bas tier que le grade permet (`src/core/tiers.ts`).
- **Table des exceptions : `src/data/tiers.ts`** (une ligne par carte, un seul endroit à modifier). 🟡 Elle contient mes propositions tirées des docs pour les cartes **hors deck de départ** (par exemple Éclair nécrotique B, Linceul d'os B, Offrande C, Nobunaga A, Hachiman S). Romain dira plus tard quelle carte est de quel tier.

## Sets et archétypes (`src/data/sets.ts`)
| Set | Archétypes |
|---|---|
| Himiko's protector | Samouraïs, Ronins |
| Earth invader | Démons, Squelettes |
| Beast and creature | Bêtes |

Les cartes de test d'avant (hors archétypes) apparaissent sous « Hors sets (test) ». Xol Tol Ok est de type *nécromancien* mais appartient à l'archétype Squelettes.

## Tests (`src/ui/cardsearch.test.ts`)
Recherche par mot-clé, effet, nom, archétype, set et rareté ; tris ; chaque carte respecte le tier minimum de son grade ; les decks de départ sont tous communes sauf le Général ; chaque carte d'un deck de départ est dans son archétype.

## À valider / plus tard
- **L'affichage** (disposition des filtres, taille des cartes, lisibilité) : à regarder par Romain, ajustements prévus.
- Filtres utiles pour un joueur qui n'a qu'une partie des cartes : « seulement les cartes que je possède » viendra avec la **collection possédée** (économie, priorité 4).
- Les dialogues affichent encore « H€ » en texte brut (le symbole maison n'y est pas encore).
