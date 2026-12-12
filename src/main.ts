import "./ui/style.css";
import { TEST_POOL } from "./data/cards";
import type { CardDef } from "./core/types";
import { tierOf } from "./core/tiers";
import { COLLECTION } from "./data/collection";
import { ARCHETYPES } from "./data/sets";
import { archetypeNames } from "./ui/archetypecolors";
import { cardHtml } from "./ui/card";
import { startGame } from "./ui/app";
import { startArtViewer } from "./ui/artviewer";
import { installTooltips } from "./ui/tooltip";

installTooltips();
const app = document.querySelector<HTMLDivElement>("#app")!;

if (location.hash === "#art") {
  // Art viewer: characters (classic and proposal) and towns seen from above (docs/design/43).
  startArtViewer(app);
} else if (location.hash === "#gallery") {
  // Card gallery: all test cards, for checking the generic card layout.
  const first = (test: (c: CardDef) => boolean): CardDef | undefined => COLLECTION.find((c) => !c.token && test(c));
  // One common (D) card per archetype, the colours of docs/design/41, then the grades and the kinds of card.
  const perArchetype = ARCHETYPES.flatMap((a) => (a.label === "Bêtes" ? ["Prédateurs", "Petits", "Herbivores"] : [a.label])).map((label) =>
    first((c) => tierOf(c) === "D" && !c.rank && !c.kind && archetypeNames(c).length === 1 && archetypeNames(c)[0] === label),
  );
  const mixed = COLLECTION.filter((c) => !c.token && archetypeNames(c).length > 1).slice(0, 4);
  const specials = [first((c) => c.rank === "general"), first((c) => c.rank === "colonel"), first((c) => c.rank === "lieutenant"), first((c) => c.kind === "spell" && !!c.spell?.target), first((c) => c.kind === "spell" && !c.spell?.target), first((c) => c.kind === "building")];
  const row = (title: string, cards: (CardDef | undefined)[]) =>
    `<h2>${title}</h2><div class="gallery">${cards.filter((c): c is CardDef => !!c).map((c) => `<div class="handcard">${cardHtml(c)}</div>`).join("")}</div>`;
  app.innerHTML = `<h1>Galerie des cartes (test)</h1>${row("Une carte D par archétype", perArchetype)}${row("Plusieurs archétypes", mixed)}${row("Grades et types de carte", specials)}${row("Cartes de test", TEST_POOL)}`;
} else {
  startGame(app);
}
