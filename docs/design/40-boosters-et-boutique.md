# Boosters, boutique et collection

> Décidé par Romain le 2026-12-12 (réponses à l'audit [TODO-DEMO-ACTE1](../TODO-DEMO-ACTE1.md)). Code : `src/core/booster.ts` (logique pure, testée), `src/data/boosters.ts` (sets), `src/ui/packs.ts` (écrans). Complète [15](15-tiers-sets-acquisition.md).

## 1. Ce que Romain a décidé
1. Des **pochettes** de boosters, une par **set** (les sets combinent des archétypes). **Un pack = 100 Heuros.** Les **trois premiers sets** (Himiko's protector, Earth invader, Beast and creature) sont ouverts.
2. Un pack **pioche dans les cartes de son set**. Une carte partagée entre deux sets peut sortir des deux (`setsOf` regarde tous les archétypes de la carte).
3. **Animation de révélation** des cartes, **indicateur « nouveau »**, possibilité d'**observer la carte** (stats, texte, rareté, set, exemplaires possédés).
4. **Aspect collection** : un TCG, d'où le grand nombre de cartes (il pourra être réduit plus tard).
5. **Booster gratuit** : la machine choisit d'abord un **set au hasard parmi les sets ouverts**, puis tire les cartes.
6. Les machines **coûtent des Heuros** : la progression est « argent contre cartes ». Les **chefs d'arène** vendent leurs **cartes maîtresses** à un prix « normal » de boutique (à faire, voir §6).
7. Les sets presque vides sont **verrouillés**, avec le texte **« TO BE ADDED LATER »** (Folklore Folks, Magic Academy, Modern phantasy).
8. **Tout est câblé sur le prix d'un pack** : en moyenne **environ 1 pack par duel**.

## 2. Règles codées
- Pack : 5 cartes du set (jetons exclus) ; si les 5 sont communes, l'une est montée en peu commune.
- **Chances par carte d'un pack (provisoires)** : D 52,8 % · C 35 % · B 10 % · A 2 % · S 0,2 %. Le moteur ignore les tiers absents du set. Les cartes sont affichées de la moins rare à la plus rare, pour finir sur la meilleure.
- **Boutique** : 12 cartes ; 1 B et 2 C garanties, le reste à D 73,9 % · C 20 % · B 5 % · A 1 %, **jamais de S** (Romain : S seulement en récompense ou chez un boss). Le stock est tiré avec une **graine = boutique + tranche de 20 minutes** : recharger la page ne le change pas. Un article acheté reste « vendu » jusqu'à la tranche suivante.
- **Prix d'achat** D 20 · C 50 · B 80 · A 150 · S 400 (S : provisoire, pour les chefs d'arène) ; **revente** D 5 · C 15 · B 20 · A 30 · S 60. On ne peut revendre que les exemplaires **hors du deck actif**.
- **Booster gratuit** : toutes les **20 minutes** de temps réel ; **une défaite le rend disponible tout de suite** (interprétation de « remis à zéro à la défaite » : à confirmer par Romain). Le drapeau `freePackAt` est dans la sauvegarde.
- Boutique actuelle : toutes les cartes des trois sets ouverts (plus tard : cartes de la région de la boutique, voir design/15).

## 3. Écrans (`src/ui/packs.ts`)
Une surcouche plein écran avec ses propres événements (Échap la ferme, le monde est en pause).
- **Machine à boosters** : bouton du booster gratuit (compte à rebours), 6 pochettes (3 achetables, 3 verrouillées), argent.
- **Révélation** : 5 dos de cartes ; clic = retournement animé, lueur selon la rareté (C vert, B bleu, A or, S rose qui pulse), badge **NOUVEAU**, « Tout retourner ». Un clic sur une carte retournée ouvre la **fiche** (carte agrandie, rareté, type, coût, ATQ/PV, personnalité, race, types, mots-clés, set, exemplaires possédés).
- **Boutique** : onglets Acheter / Vendre.

## 4. Aspect visuel : à revoir (Romain)
Romain veut revoir **l'apparence des cartes** (pas seulement l'image : **où se trouve l'information sur ce que fait la carte**) et adapter le **constructeur de deck à l'aspect collection** (exemplaires, nouveautés, progression par set). Prochaine étape après ce chantier.

## 5. Ce qui n'est pas vérifié
Les écrans n'ont **pas été regardés dans un navigateur** (tests de la logique et build seulement). Romain m'autorise à lancer le jeu pour l'étape « parcours de l'acte 1 ».

## 6. Reste à faire
- Boutiques des **chefs d'arène** (cartes maîtresses à prix normal), cartes en récompense de duel/tournoi/quête, boutiques par région.
- Régler les **prix et récompenses** sur « 1 pack par duel » (aujourd'hui : rue 75 à 120, champions 350 à 500).
- Réglage des chances des packs (début de jeu → fin de jeu) et de la « pitié ».
- Constructeur de deck orienté collection ; refonte de l'affichage des cartes.
