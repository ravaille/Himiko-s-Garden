# Decks de départ des cinq Généraux — décisions du 2026-12-02

> Catégorie : **gameplay** · dernière vérification des statuts : 2026-12-14

> Source : décisions de Romain pendant l'équilibrage + réglages de Claude (🟡 à valider). Les valeurs ci-dessous **remplacent** celles des docs 16 et 17 là où elles diffèrent.

## Correction du 2026-12-02 (erreur de Claude)
Le deck de départ des Squelettes avait été joué avec des cartes que Romain avait **explicitement exclues du deck de base** (doc 16 : « Éclair nécrotique : trop fort pour le deck de base », « hors deck de base » : *tue une cible*, *sorts de dégâts de zone*, et Sacrifice d'os à 1 énergie = version « plus rare »). Les résultats des simulations n°5 à 10 pour les Squelettes n'étaient donc pas représentatifs. Corrigé : Éclair nécrotique, Rituel d'os, Moisson funèbre et Linceul d'os sortent du deck de départ ; les Démons perdent l'Offrande (« hors deck de base », doc 17). Les cartes de remplacement sont des **versions communes plus faibles** (principe validé par Romain). 🟡 Les Samouraïs et les Démons gardent quelques cartes que *j'ai* étiquetées tier B/C (Arquebusier, Cavalier d'élite, Maître d'armes, Dojo, Cri de guerre, Rassemblement ; Fournaise, Condamnation…) : à confirmer par Romain, qui sait lesquelles sont vraiment communes.

> **Source unique dans le code : `src/data/starters.ts`** (le jeu et la simulation `npm run sim:archetypes` lisent le même fichier ; il contient aussi le deck d'Olga). Si cette liste et le code divergent, le code fait foi : corriger la liste.

## Règles (Romain)
- Un deck de départ = **le Général + 39 cartes communes** (3 exemplaires de 13 cartes) ; **tolérance (Romain, 2026-12-04)** : une ou deux cartes **peu communes (C)** par deck sont acceptables si elles dépassent un peu 20 points/énergie (jamais près de 25). Aujourd'hui : Maître d'armes (21,5) et Arquebusier (22,3) sont C dans le deck de Tomoe. **Aucun colonel ni lieutenant** : ils sont des cartes plus rares.
- Les Généraux offerts par Olga : **Tomoe Gozen** (Samouraïs), **Xol Tol Ok** (Squelettes), **Sylfur** (Démons), **Himura Kenshin** (Ronins), **Le Grand méchant loup** (Bêtes). Musashi et Kojiro existent mais ne sont pas des Généraux de départ.
- Équilibre visé : entre decks de départ, **jamais au-delà de 70 %** (ni sous 30 %) ; idéalement 40-60 %. Olga est hors barème (elle doit gagner ≥ 90 %).
- **Si une carte du deck de départ est trop forte** : elle devient une carte plus rare (non incluse) et on crée une **version commune plus faible**. (La rareté n'est pas encore une donnée du code : voir doc 15.)

## Les cinq decks
| Général | 13 cartes × 3 |
|---|---|
| **Xol Tol Ok** (Squelettes) | Squelette gardien · Squelette mage · Squelette guerrier · Archer squelette · **Squelette lancier** · Armée squelettique · Tour squelettique · Tour d'os · Faux nécrotique · Sacrifice d'os (2 énergies) · **Glanage** · **Éclat d'os** · **Brume d'os** |
| **Sylfur** (Démons) | Diablotin · Chien démon · Rejeton démon · Démon mineur · Cultiste fanatique · Bouchère du clan · Brute fendue · **Démon fendu** · Démon invocateur dément · Autel de sang · Pacte du sacrifice · Condamnation · Fournaise (magie) |
| **Tomoe Gozen** (Samouraïs) | Ashigaru · Samouraï errant · Garde de clan · Cavalier · Moine guerrier · Porte-étendard · Cavalier d'élite · Maître d'armes · Arquebusier · Archer ashigaru · Dojo · Cri de guerre · Rassemblement |
| **Himura Kenshin** (Ronins) | Ronin vagabond · Duelliste · Spadassin errant · **Yojimbo** · Lame solitaire · Escrimeur de l'ombre · Maître sans maître · Ronin légendaire · Duel à mort · Ta lame est ma lame · Concentration · Résolution · Retraite au temple |
| **Le Grand méchant loup** (Bêtes) | Lapereau · Louveteau · Chacal · **Hyène** · Loup gris · Lapine mère · Mère louve · Ours brun · Panthère · Chef de meute · Tigre · Hurlement · Mise bas |

Les cartes en gras sont nouvelles (ajoutées pour compléter le deck à 40 cartes ou pour remplacer une carte trop forte).

## Valeurs actuelles qui remplacent celles des docs précédents
**Squelettes** (−1 à −3 PV et −2 ATK en plusieurs essais ; au plus −30 % par carte) : Gardien **4/12** · Mage **8/4** · Guerrier **8/12** · Archer **23/7** · Armée **28/37**.
**Cartes plus rares (hors deck de départ)** : *Éclair nécrotique* (5 dégâts par squelette), *Rituel d'os* (1 énergie), *Linceul d'os* (5 énergies, 20 dégâts à tous les ennemis), *Moisson funèbre* (3 énergies, détruit un ennemi et invoque un Mage), *Offrande* (Démons). Leurs versions communes plus faibles : **Éclat d'os** (1 énergie, 3 dégâts par squelette), **Brume d'os** (4 énergies, 10 dégâts à tous les ennemis), **Glanage** (3 énergies, 25 dégâts à un ennemi, invoque un Mage). Nouvelles unités : **Squelette lancier** (3 énergies, 12/16), **Démon fendu** (2 énergies, 9/9, à sa mort invoque un Rejeton).
**Démons** : passif de Sylfur à **5** (valeur d'origine : essayé à 6 et 7, mais les Démons dominaient alors) ; Diablotin **11/6**. (Les gradés Chat démon, Gardien du cimetière, Mika, Sita, Pita ne sont plus dans le deck de départ.)
**Ronins** : nouvelle commune **Yojimbo** (2 énergies, 10/13, Gardien, +10 ATK isolé).
**Bêtes** (le pouvoir passe des stats brutes aux passifs de meute) : Lapereau 6/5 (+3 PV aux autres bêtes) · Louveteau 7/5 (+3 ATK) · Chacal 12/9 (+2 ATK par bête posée) · **Hyène 11/8** (+3/+3 quand une bête alliée meurt) · Loup gris 10/9 (+3/+3) · Lapine mère 7/8 · Mère louve 14/16 · Ours brun 25/25 · Panthère 29/19 · Chef de meute 20/28 (aura +5 ATK) · Tigre 36/31 (+4 ATK) · Hurlement +6 ATK.

## Résultats
Voir [BALANCE.md](BALANCE.md) n°11 (n°10 est périmé pour les Squelettes et les Démons).
