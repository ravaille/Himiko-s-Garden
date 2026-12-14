# Documentation — index

> Réorganisée le 2026-12-14 par catégorie. **Règle : le code fait foi sur l'état des lieux ; Romain fait foi sur le design.**
> Chaque doc de design a une ligne « Catégorie » en tête. Les numéros de fichier sont conservés (ils sont cités partout : « design/30 »).
> Légende des statuts : ✅ validé / codé · 🟡 proposition à valider · 🗄️ historique (gardé pour mémoire) · 📌 référence générée.

## À la racine
| Document | Rôle |
|---|---|
| [design/00-vision.md](design/00-vision.md) | Pitch, piliers, ton, « le TCG avant le lore » |
| [GLOSSARY.md](GLOSSARY.md) | Vocabulaire (un terme = un sens) |
| [ROADMAP.md](ROADMAP.md), [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md), [TODO-DEMO-ACTE1.md](TODO-DEMO-ACTE1.md) | ⏳ **En cours de remplacement par `STATUS.md`** (audit : [AUDIT-2026-12-14.md](AUDIT-2026-12-14.md)) ; ne plus les mettre à jour, ils seront archivés |
| [decisions/](decisions/) | Décisions techniques structurantes (ADR) |

## Lore — `design/lore/`
| Document | Contenu | État |
|---|---|---|
| [03-monde-et-lore.md](design/lore/03-monde-et-lore.md) | Deux mondes (réel / Himiko), principe « pas de camps », lore par carte | ✅ |
| [26-organisations.md](design/lore/26-organisations.md) | Les 3 organisations, Himiko, Ter Ming Yinator | ✅ décidé, pas codé |

## Gameplay — `design/gameplay/`
| Document | Contenu | État |
|---|---|---|
| [01-rules.md](design/gameplay/01-rules.md) | Règles du duel | ✅ valeurs mises à jour d'après le code |
| [02-cards.md](design/gameplay/02-cards.md) | Types de cartes, races, raretés | ✅ (catalogue : voir `generated/`) |
| [05-hierarchy.md](design/gameplay/05-hierarchy.md) | Roi, Général, Colonels, Lieutenants | ✅ |
| [07-keywords-and-effects.md](design/gameplay/07-keywords-and-effects.md) | Mots-clés, effets, journal du moteur | ✅ codé |
| [08-effects-format.md](design/gameplay/08-effects-format.md) | Format des effets | ✅ codé |
| [09-archetypes.md](design/gameplay/09-archetypes.md) | Archétypes et types | 🟡 liste ouverte |
| [10-deckbuilding.md](design/gameplay/10-deckbuilding.md) | Règles de construction (40–50, copies, gradés) | ✅ |
| [11-first-set.md](design/gameplay/11-first-set.md) | Premier set de test | 🗄️ |
| [16](design/gameplay/16-archetype-squelettes.md) · [17](design/gameplay/17-archetype-demons.md) · [18](design/gameplay/18-archetype-samourais.md) · [19](design/gameplay/19-archetype-ronins.md) · [20](design/gameplay/20-archetype-betes.md) | Identité des cinq archétypes de départ | ✅ codé |
| [21-decks-de-depart.md](design/gameplay/21-decks-de-depart.md) | Decks de départ des cinq Généraux (source unique : `src/data/starters.ts`) | ✅ |
| [25-lisibilite-des-combats.md](design/gameplay/25-lisibilite-des-combats.md) | Rejeu synchronisé, flèches « qui frappe qui » | ✅ |
| [32](design/gameplay/32-samourais-lot-1.md) · [33](design/gameplay/33-ronins-plan-et-lot-1.md) · [34](design/gameplay/34-ninjas-plan-et-lot-1.md) · [35](design/gameplay/35-squelettes-plan.md) · [36](design/gameplay/36-demons-plan.md) · [37](design/gameplay/37-betes-plan.md) · [38](design/gameplay/38-petits-plan.md) · [39](design/gameplay/39-herbivores-plan.md) | Plans et lots de cartes par archétype | ✅ codés |
| [BALANCE.md](design/gameplay/BALANCE.md) | Simulations d'équilibrage (n°1 à 4 à refaire à 250 PV) | 🟡 vivant |

## Économie et progression — `design/economie/`
| Document | Contenu | État |
|---|---|---|
| [15-tiers-sets-acquisition.md](design/economie/15-tiers-sets-acquisition.md) | Tiers D→S, prix, sets (§ 3 remplacé par 40) | ✅ |
| [31-sets-et-objectifs-de-cartes.md](design/economie/31-sets-et-objectifs-de-cartes.md) | Six sets, objectifs de cartes | ✅ |
| [40-boosters-et-boutique.md](design/economie/40-boosters-et-boutique.md) | Packs, boutique, revente, booster gratuit | 🟡 codé, prix à équilibrer |

## Storytelling et campagne — `design/storytelling/`
| Document | Contenu | État |
|---|---|---|
| [12-world-and-campaign.md](design/storytelling/12-world-and-campaign.md) | Cadrage monde et campagne (modèle Pokémon) | ✅ |
| [13-intro-story.md](design/storytelling/13-intro-story.md) | Scénario de l'introduction (Olga, Aglom, la maman) | ✅ implémenté |
| [24-tutoriel-premier-duel.md](design/storytelling/24-tutoriel-premier-duel.md) | Tutoriel du premier duel | ✅ textes à réécrire |
| [26-ligue-et-chronologie.md](design/storytelling/26-ligue-et-chronologie.md) | Ligue département → monde, chronologie, champions | ✅ acte 1 codé |
| [27](design/storytelling/27-todo-personnages-et-decks.md) · [28](design/storytelling/28-decks-des-champions.md) | Personnages à valider · decks des champions validés | ✅ |
| [29](design/storytelling/29-acte-1-experience-de-jeu.md) · [30](design/storytelling/30-acte-1-plan-de-la-carte.md) | Acte 1 : préceptes, plan de la carte | 🟡 choix provisoires dans 30 |
| [42-dialogues-vivants.md](design/storytelling/42-dialogues-vivants.md) | Bulles et texte animé | ✅ sons à écouter |

## Art, UI et audio — `design/art/`
| Document | Contenu | État |
|---|---|---|
| [04-ui-ux.md](design/art/04-ui-ux.md) | Écran de duel, pistes UI | ✅ |
| [06-card-layout.md](design/art/06-card-layout.md) | Anatomie d'une carte (v0) | 🗄️ remplacé par 41 |
| [14-art-standard.md](design/art/14-art-standard.md) | Standard graphique : chibi (ton) + Katana ZERO (définition, dialogues) ; direction artistique ; audio ; licences | ✅ |
| [22-visualiseur-de-cartes.md](design/art/22-visualiseur-de-cartes.md) | Visualiseur de cartes du deck-building | ✅ |
| [23-art-et-monde.md](design/art/23-art-et-monde.md) | Art du monde (overworld) | ✅ ancien style 16×24 |
| [41-apparence-des-cartes.md](design/art/41-apparence-des-cartes.md) | Apparence des cartes, couleurs d'archétypes | 🟡 à voir en jeu |
| [43-visualiseur-d-art.md](design/art/43-visualiseur-d-art.md) | Visualiseur `#art`, style chibi, éditeur de look, cinématiques | ✅ chibi adopté |

## Technique et production — `technique/` et `generated/`
| Document | Contenu |
|---|---|
| [technique/ARCHITECTURE.md](technique/ARCHITECTURE.md) | Structure du code, choix techniques |
| [technique/DEPLOYMENT.md](technique/DEPLOYMENT.md) | GitHub Pages et itch.io |
| [technique/ITCH-PAGE.md](technique/ITCH-PAGE.md) | Texte de la page itch.io |
| [technique/PLAYTHROUGH-ACTE1.md](technique/PLAYTHROUGH-ACTE1.md) | Parcours de l'acte 1 en test navigateur automatisé |
| 📌 [generated/INVENTAIRE-CARTES.md](generated/INVENTAIRE-CARTES.md) | Cartes par archétype et tier (`npx tsx scripts/inventory.ts > docs/generated/INVENTAIRE-CARTES.md`) |
| 📌 [generated/LISTE-DES-CARTES.md](generated/LISTE-DES-CARTES.md) | Toutes les cartes (`npx tsx scripts/card-list.ts > docs/generated/LISTE-DES-CARTES.md`) |

## Où est mélangé ce qui devrait être séparé (à couper plus tard)
- [13](design/storytelling/13-intro-story.md) : scénario + mise en scène des cinématiques (art).
- [29](design/storytelling/29-acte-1-experience-de-jeu.md) / [30](design/storytelling/30-acte-1-plan-de-la-carte.md) : récit + prix (économie).
- [07](design/gameplay/07-keywords-and-effects.md) : référence des mots-clés + journal de construction.
- [40](design/economie/40-boosters-et-boutique.md) : règles (économie) + écrans (art/UI).
