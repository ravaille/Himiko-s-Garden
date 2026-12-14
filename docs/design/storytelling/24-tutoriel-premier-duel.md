# Tutoriel du premier duel

> Catégorie : **storytelling et campagne** · dernière vérification des statuts : 2026-12-14

> Source : demande de Romain (2026-12-02) : « ce qu'il manque pour faire 5 minutes, c'est que le premier duel ait un tutoriel sur comment jouer ». Statut : ✅ premier jet codé (`src/ui/tutorial.ts`, `src/ui/app.ts`). **Textes à réécrire par Romain.**

## Principe
Le tutoriel accompagne **le premier duel (contre Olga)**, une seule fois (marqueur `tutorialDone`, posé à la fin, au bouton « Passer le tutoriel » ou en fin de duel). Un panneau doré en haut de l'écran de duel affiche **une étape à la fois** ; les parties de l'écran concernées **clignotent en doré**. L'étape suivante vient au bouton « Suivant », ou **toute seule quand le joueur fait ce qui est demandé**.

## Les étapes
1. **Ton premier duel** : le Roi et ses PV (surbrillance des Rois).
2. **Le terrain** : 7 cases face à face, les cartes se battent toutes seules.
3. **Ta main** : coût, attaque, PV, personnalité (survol).
4. **L'énergie** : cliquer une carte puis « Sacrifier » (+1⚡ permanent, une offrande par tour). *Attend le sacrifice.*
5. **Pose une carte** : une carte à 1 énergie, sur une case libre du bas. *Attend la pose.*
6. **Pose retardée** : agit au tour suivant (💤), sauf Célérité.
7. **Fin du tour** : ordre d'attaque (en face, centre, Roi). *Attend le clic sur « Fin du tour ».*
8. **Le tour d'Olga** : regarder qui frappe qui. *Attend la fin du tour adverse.*
9. **À chaque tour** : pioche d'une carte, énergie remplie.
10. **Sorts, bâtiments, Général**.
11. **À toi de jouer !**

## Détails
- La main de départ du joueur contient **toujours au moins 2 créatures à 1 énergie** pendant le tutoriel (sinon il pourrait ne rien pouvoir poser après son premier sacrifice).
- Si le joueur termine son tour sans avoir posé de carte, l'étape « Pose une carte » est sautée.
- Pas encore : rejouer le tutoriel depuis un menu, tutoriel des sorts avec une vraie cible, explications des mots-clés en cours de partie.
