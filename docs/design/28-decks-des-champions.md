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

### Son bras droit et son élève (à proposer)
- **Hippo gras** (Hippocrate), bras droit : même archétype, plus faible. **Deck de sorts et de thé**, avec un Général adapté : *pour chaque sort joué, l'allié le plus faible gagne X PV*.
- **Lyn Cena** (Ibn Sina + John Cena), élève : plus agressif, basé sur le colonel, **sans thé et sans Général**.
- Tous deux plus faibles que Confu (l'élève sans Général sera facile, le bras droit moins).
