# Boosters, boutique et collection

> Catégorie : **économie et progression** · dernière vérification des statuts : 2026-12-14

> Décidé par Romain le 2026-12-12 (réponses à l'audit [TODO-DEMO-ACTE1](../../archive/TODO-DEMO-ACTE1.md)). Code : `src/core/booster.ts` (logique pure, testée), `src/data/boosters.ts` (sets), `src/ui/packs.ts` (écrans). Complète [15](15-tiers-sets-acquisition.md).

## 1. Ce que Romain a décidé
1. Des **pochettes** de boosters, une par **set** (les sets combinent des archétypes). **Un pack = 100 Heuros.** Les **trois premiers sets** (Himiko's protector, Earth invader, Beast and creature) sont ouverts.
2. Un pack **pioche dans les cartes de son set**. Une carte partagée entre deux sets peut sortir des deux (`setsOf` regarde tous les archétypes de la carte).
3. **Animation de révélation** des cartes, **indicateur « nouveau »**, possibilité d'**observer la carte** (stats, texte, rareté, set, exemplaires possédés).
4. **Aspect collection** : un TCG, d'où le grand nombre de cartes (il pourra être réduit plus tard).
5. **Booster gratuit** : la machine choisit d'abord un **set au hasard parmi les sets ouverts**, puis tire les cartes.
6. Les machines **coûtent des Heuros** : la progression est « argent contre cartes ». Les **chefs d'arène** vendent leurs **cartes maîtresses** à un prix « normal » de boutique (à faire, voir §6).
7. Les sets presque vides sont **verrouillés**, avec le texte **« TO BE ADDED LATER »** (Folklore Folks, Magic Academy, Modern phantasy).
8. **Tout est câblé sur le prix d'un pack** : en moyenne **environ 1 pack par duel**.

## 2. Règles codées (mises à jour le 2026-12-12, deuxième tour avec Romain)
- Pack : 5 cartes du set (jetons exclus) ; si les 5 sont communes, l'une est montée en peu commune.
- **Chances par carte, selon le stade de l'histoire** (`packOdds` dans `core/booster.ts`) : au début **S 0,01 % · A 1 % · B 5 % · C 30 %**, le reste en D. Chaque **dresseur important** vaincu (les 5 bras droits et les 5 champions ; les élèves ne comptent pas) ajoute **S +0,02 · A +0,2 · B +0,5** ; **C reste à 30 %** : seul D absorbe la différence (Romain, 2026-12-12). Après 5 bras droits et 5 champions : S 0,21 · A 3 · B 10 · C 30 · D 56,79. Plus tard, les régionaux et nationaux comptent aussi, donc le taux de S dépassera ces valeurs.
- **S dans les packs** : tranché provisoirement par Romain (2026-12-12) : sans quêtes, le tirage des packs est le seul moyen d'avoir des S, donc ils restent, à trancher plus tard (constante `MYTHIC_IN_PACKS`). Les **boutiques** n'ont jamais de S.
- **Boutique** : 12 cartes ; 1 B et 2 C garanties, le reste à D 73,9 % · C 20 % · B 5 % · A 1 %. Stock tiré avec une **graine = boutique + tranche de 20 minutes** (recharger ne change rien). Un article acheté reste « vendu » jusqu'à la tranche suivante. **Une boutique vend le set du champion de sa ville**, et **chaque ville a la sienne** (un vendeur sur le trottoir de la rue principale ; les villes devront gagner en vie et en personnalité, Romain ne les a pas encore vues) (`shopSetOf` : ville de Full Crate = Himiko's protector, casino = Earth invader, campagne = Beast and creature…).
- **Cartes maîtresses d'un champion** : une fois battu, si on lui parle, il demande « Pourquoi es-tu là ? » puis propose un menu **Revanche / Acheter ses cartes maîtresses / Rien** ; ses cartes maîtresses sont ses cartes de tier A ou S, ou ses trois meilleures s'il n'en a pas, au **prix normal** (A 150, S 400), en autant d'exemplaires qu'on veut.
- **Prix d'achat** D 20 · C 50 · B 80 · A 150 · S 400 ; **revente** D 5 · C 15 · B 20 · A 30 · S 60.
- **Revente** : par défaut, tout exemplaire hors du deck actif. Case « seulement les exemplaires en trop » : on ne vend que ce qui dépasse la limite du deck (3 par carte, 2 pour un gradé, 1 pour un Général), et un bouton **« Vendre tous les doublons »** le fait en une fois.
- **Booster gratuit** : toutes les 20 minutes ; **une défaite le rend disponible** (en plus des 15 % d'argent perdus).
- **Mode turbo** (option « révéler automatiquement », dans les options et sur la borne) : les cinq cartes se retournent seules, deux fois plus vite (0,16 s d'écart) et avec une animation de 0,25 s.

## 3. Écrans (`src/ui/packs.ts`)
Une surcouche plein écran avec ses propres événements (Échap la ferme, le monde est en pause).
- **Machine à boosters** : bouton du booster gratuit (compte à rebours), 6 pochettes (3 achetables, 3 verrouillées), argent.
- **Révélation** : 5 dos identiques, sans ordre ; la couleur et la lueur de la rareté n'apparaissent qu'au clic (D gris, C vert, B bleu, A jaune, S orange), badge **NOUVEAU**, « Tout retourner » ou retournement automatique. Un clic sur une carte retournée ouvre la **fiche** (carte agrandie, rareté, type, coût, ATQ/PV, personnalité, race, types, mots-clés, set, exemplaires possédés).
- **Boutique** : onglets Acheter / Vendre.

## 4. Aspect visuel : à revoir (Romain)
Romain veut revoir **l'apparence des cartes** (pas seulement l'image : **où se trouve l'information sur ce que fait la carte**) et adapter le **constructeur de deck à l'aspect collection** (exemplaires, nouveautés, progression par set). Prochaine étape après ce chantier.

## 5. Ce qui n'est pas vérifié
Les écrans n'ont **pas été regardés dans un navigateur** (tests de la logique et build seulement). Romain m'autorise à lancer le jeu pour l'étape « parcours de l'acte 1 ».

## 6. Reste à faire
- Cartes en récompense de duel/tournoi/quête ; d'autres boutiques (une seule existe : le hameau).
- Régler les **prix et récompenses** sur « 1 pack par duel » (aujourd'hui : rue 75 à 120, champions 350 à 500).
- Réglage des chances des packs (début de jeu → fin de jeu) et de la « pitié ».
- Constructeur de deck orienté collection ; refonte de l'affichage des cartes.
