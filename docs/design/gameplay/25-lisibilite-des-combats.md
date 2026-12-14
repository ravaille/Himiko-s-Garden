# Lisibilité des combats (duel)

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Source : retours de Romain (2026-12-02) : « les animations de la baisse de PV du roi sont désynchronisées ; les animations en combat pas forcément claires (surtout en ×2) : qui tape qui et comment doit être bien plus évident, avant la fin de tour et pendant le tour ». Statut : ✅ premier jet codé (`src/ui/app.ts`, `src/ui/fx.ts`, `src/core/replay.ts`). **À tester par Romain.**

## Le défaut
Le moteur calcule tout le tour d'un coup, puis l'écran rejouait les attaques **sur un plateau déjà à jour** : jauge du Roi et PV des cartes déjà au niveau final, cartes mortes déjà parties, avant même que le coup soit montré.

## Ce qui est fait (version du 2026-12-02, après les retours de Romain)
- **Rejeu sur une copie de l'état d'avant** : chaque événement du tour (`attack`, `damaged`, `kingHit`, `healed`, `died`, `played`, `projectile`…) est appliqué à la copie **au moment où il est animé** (`core/replay.ts`, testé sur 25 duels complets). La jauge du Roi, les PV et les cartes mortes changent **au moment du coup**. Les changements qui ne sont pas des événements (auras, bonus permanents, soin du Roi, résurrection) apparaissent à la fin.
- **Une attaque, sans flèche** (idée de Romain) : la carte qui attaque **se lève, fonce vers sa cible et la heurte** (ou heurte le Roi), la cible clignote, les dégâts s'affichent, les PV ou la jauge baissent, un ☠ précède la disparition d'une carte tuée, puis l'attaquant **retourne à sa place**. Une ligne « ⚔ *Carte* attaque *Cible* » complète. Comme c'est le mouvement qui parle, on peut **accélérer** sans perdre en clarté (×2 : phases réduites de 38 %).
- **Les intentions, au repos** : tant que rien ne bouge, des **flèches en pointillés** montrent ce qui se passera **si rien ne change** : **bleues** pour tes cartes (à la fin de ton tour), **rouges** pour celles de l'adversaire (à son prochain tour). Elles tiennent compte des personnalités, du Bushido, des ordres du Stratège et des Gardiens (`predictTarget`, testé). Pas de flèche pour une carte Berserk (cible au hasard), une carte qui vient d'être posée (pour toi) ou qui n'attaque pas. Elles disparaissent pendant les animations. Bouton **🎯 Intentions** dans le duel et option **« Cacher les intentions au repos »** dans les Options.
- **Effets de cartes animés** : quand un effet fait des dégâts ou soigne (le **Squelette mage** à chaque sort, un bâtiment, un sort, un effet de mort), une **boule** part de la carte (ou du **Roi** pour un sort) vers sa cible juste avant l'effet : violette pour les dégâts, verte pour les soins. Une zone envoie plusieurs boules d'affilée. Cela se joue aussi quand **tu** poses une carte ou lances un sort, et pendant la **pose de l'adversaire**. Événement `projectile` du moteur (visuel seulement, aucune carte n'y réagit).

## Pas encore
- Barre de PV des cartes animée en douceur (elle saute au moment du coup).
- Boules pour les effets déclenchés au **début** de tour (Xol Tol Ok, tours…).
- Aperçu de la cible pour les cartes Berserk.
