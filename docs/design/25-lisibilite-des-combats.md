# Lisibilité des combats (duel)

> Source : retours de Romain (2026-12-02) : « les animations de la baisse de PV du roi sont désynchronisées ; les animations en combat pas forcément claires (surtout en ×2) : qui tape qui et comment doit être bien plus évident, avant la fin de tour et pendant le tour ». Statut : ✅ premier jet codé (`src/ui/app.ts`, `src/ui/fx.ts`, `src/core/replay.ts`). **À tester par Romain.**

## Le défaut
Le moteur calcule tout le tour d'un coup, puis l'écran rejouait les attaques **sur un plateau déjà à jour** : jauge du Roi et PV des cartes déjà au niveau final, cartes mortes déjà parties, avant même que le coup soit montré.

## Ce qui est fait
- **Rejeu sur une copie de l'état d'avant** : chaque événement du tour (`attack`, `damaged`, `kingHit`, `healed`, `died`, `played`…) est appliqué à la copie **au moment où il est animé** (`core/replay.ts`, testé sur 25 duels complets : la copie finit exactement sur l'état réel). La jauge du Roi, les PV et les cartes mortes changent donc **au moment du coup**. Les changements qui ne sont pas des événements (auras, bonus permanents, soin du Roi, résurrection) apparaissent à la fin, quand l'état réel reprend.
- **Chaque coup en trois temps** : (1) **annonce** : une flèche de l'attaquant à sa cible, l'attaquant cerclé d'or et la cible cerclée de rouge, et une ligne « ⚔ *Carte* attaque *Cible* » ; (2) **élan** : l'attaquant fonce vers la cible ; (3) **impact** : la cible clignote, le nombre de dégâts s'affiche, la jauge ou les PV baissent, et une carte tuée montre un ☠ avant de disparaître.
- **Vitesse ×2** : le temps de chaque phase est réduit de 38 % seulement (au lieu de la moitié), pour que l'annonce reste lisible.
- **Avant la fin du tour** : des **flèches bleues en pointillés** relient chacune de tes cartes qui peuvent agir à la carte (ou au Roi) qu'elle va frapper, en tenant compte des personnalités, du Bushido, des ordres du Stratège et des Gardiens qui détournent le coup (`predictTarget`, testé). Une carte Berserk (cible au hasard) ou qui vient d'être posée n'a pas de flèche. Bouton **🎯 Cibles : oui/non** dans le duel, et une option dans les Options.

## Pas encore
- Barre de PV des cartes animée en douceur (elle saute au moment du coup).
- Flèches pour les cartes de l'adversaire avant son tour (on ne sait pas encore ce qu'il va poser).
- Aperçu de la cible pour les cartes Berserk (zone possible).
