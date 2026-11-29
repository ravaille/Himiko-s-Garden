# Équilibrage : résultats de simulation

Outil : `npm run sim -- <nb de duels>` (IA de base des deux côtés, decks aléatoires tirés du pool de test `src/data/cards.ts`).
**Les cartes du pool sont des placeholders**, et l'IA est volontairement simple : ce sont des tendances, pas des vérités.

## Simulation n°1 (2026-11-27, 3000 duels, Roi 150 PV)
| Mesure | Résultat | Lecture |
|---|---|---|
| Premier joueur | **65,8 %** de victoires | Avantage trop fort → compensation du second joueur à prévoir |
| Durée | moy. **7,7 manches**, médiane 7, p90 10 | ≈ 1,5 min estimées, **plus court** que la cible 2-5 min |
| Attaques par duel | ≈ 18 | Démarrage lent (énergie + délai de déploiement) |
| Nuls (limite de tours) | 0,1 % | Pas de blocage |
| Cartes | Les 2 Colonels (offrande x2) en tête : 54-55 % | L'offrande à 2 énergie est très forte |
| Cartes | Assassins chers (coût 5) en bas : 47,7 % | Frapper le Roi (150 PV) est lent face à des cartes qui tuent |

## Pistes (à décider avec Romain)
- Second joueur : pioche supplémentaire, 1ère offrande à 2, ou énergie +1.
- Durée : augmenter les PV du Roi (200-250) si l'on veut des duels plus longs.
- Offrande à 2 énergie : coût contrepartie (carte plus faible, etc.).

## Simulation n°2 (compensation du second joueur : +1 énergie temporaire au 1er tour)
Premier joueur **51,0 %** / second **48,9 %** (avant : 65,8 / 34,1). Durée inchangée (7,7 manches).

## Simulation n°3 : un point d'ATK vaut-il un point de PV ? (2026-11-29, `npm run sim:stats`)
Decks de 40 créatures neutres (personnalité « Neutre », sans mot-clé), budget de 20 pts/énergie, avec une part d'attaque variable. 800 duels par case, positions alternées, IA de base.

| ATK ↓ contre → | 20 % | 35 % | 50 % | 65 % | 80 % |
|---|---|---|---|---|---|
| **20 %** | | 5 % | 9 % | 19 % | 50 % |
| **35 %** | 94 % | | 38 % | 50 % | 68 % |
| **50 %** | 90 % | 60 % | | 62 % | 62 % |
| **65 %** | 79 % | 50 % | 39 % | | 52 % |
| **80 %** | 50 % | 32 % | 38 % | 49 % | |

Points par énergie nécessaires pour égaler un deck 50/50 à 20 pts : 20 % ATK → ~24,6 · 35 % → ~20,9 · 50 % → ~20,4 · **65 % → ~20,1** · 80 % → ~24,9.

**Lecture** :
- **1 ATK ≈ 1 PV** quand les stats sont équilibrées : entre 35 % et 65 % d'attaque, la valeur est la même (à ±3 pts).
- **Les extrêmes coûtent cher** : un deck presque tout en attaque (80 %) ou presque tout en défense (20 %) doit avoir **~4-5 pts de plus par énergie (≈ +25 %)** pour égaler un deck équilibré. L'hypothèse « tout en attaque marche mieux » n'est **pas** confirmée pour des cartes sans effets.
- **Le premier joueur gagne 57,4 %** dans ce mirroir (compensation du second joueur incluse).
- **Limites** : cartes neutres uniquement, une seule IA, pas de mots-clés ni d'effets. Les barèmes des mots-clés et passifs restent à mesurer (étape suivante).
