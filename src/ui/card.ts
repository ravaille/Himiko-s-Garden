import type { CardDef } from "../core/types";
import { TIER_LABEL, tierOf } from "../core/tiers";
import { archetypeBackground } from "./archetypecolors";
import { KEYWORD_HELP, PERSONALITY, effectLines, keywordLabels } from "./labels";

/**
 * Card layout (docs/design/art/41-apparence-des-cartes.md): a coloured frame (the colour of the archetype, split when there are several)
 * with visible blocks, like most card games: cost + name, illustration, type line (kind or rank icon + personality), rules text, stats.
 */

const STAR = "5,.5 6.2,3.7 9.5,3.8 6.9,5.9 7.8,9.2 5,7.3 2.2,9.2 3.1,5.9 .5,3.8 3.8,3.7";
const star = (x: number, y: number, s: number): string => `<polygon transform="translate(${x} ${y}) scale(${s})" points="${STAR}"/>`;
const chevron = (y: number): string => `<path d="M2 ${y} L10 ${y + 4} L18 ${y}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (h: number, body: string): string => `<svg class="rankic" viewBox="0 0 20 ${h}" aria-hidden="true" fill="currentColor">${body}</svg>`;

/** Grade insignia: General = four stars in a square, Colonel = a star over two chevrons, Lieutenant = two chevrons, plain creature = one chevron. */
const RANK_ICON = {
  general: svg(20, `${star(0, 0, 1)}${star(10, 0, 1)}${star(0, 10, 1)}${star(10, 10, 1)}`),
  colonel: svg(22, `${star(5, 0, 1)}${chevron(11)}${chevron(16)}`),
  lieutenant: svg(14, `${chevron(2)}${chevron(8)}`),
};
/** A creature without a grade: a single chevron, the first step of the same insignia. */
const CREATURE_ICON = svg(8, chevron(2));
const RANK_NAME = { general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" };

/** What the type words of a card mean (shown as tooltips, in bold like the keywords). */
const TYPE_HELP: Record<string, string> = {
  Général: "Chef de ton deck : un seul par deck. Sa capacité définit ton style de jeu.",
  Colonel: "Gradé : 2 au maximum par deck, 2 exemplaires d'une même carte. Il commande, souvent avec une capacité de soutien.",
  Lieutenant: "Gradé : 4 au maximum par deck, 2 exemplaires d'une même carte.",
  Créature: "Se pose sur l'une de tes cases et agit au tour suivant (sauf Célérité). Elle attaque seule selon sa personnalité.",
  Bâtiment: "Se pose sur l'une de tes cases, actif tout de suite. Les attaques automatiques l'ignorent (sauf Démolisseur et Berzerk).",
  Sort: "Se joue depuis la main, puis va au cimetière.",
  Équipement: "Un sort qui améliore une carte alliée, et reste porté par elle.",
};
const tip = (text: string): string => text.replace(/"/g, "&quot;");
/** A highlighted word with its explanation on hover. */
const word = (label: string, help: string, extra = ""): string => `<span class="kw${extra}" data-tip="${tip(help)}">${label}</span>`;
/** A sign alone (no word, to keep room on the type line) with the name and the explanation on hover. */
const sign = (icon: string, label: string): string => `<span class="sign" data-tip="${tip(`${label} : ${TYPE_HELP[label] ?? ""}`)}">${icon}</span>`;

function kindChip(def: CardDef): { icon: string; label: string; art: string } {
  if (def.rank) return { icon: RANK_ICON[def.rank], label: RANK_NAME[def.rank], art: "" };
  if (def.kind === "building") return { icon: "🏰", label: "Bâtiment", art: "🏰" };
  if (def.kind === "spell") {
    const equip = def.equipment ?? (def.spell?.target === "allyUnit" && def.spell.do.some((a) => a.kind === "buff"));
    return { icon: equip ? "🧰" : "✨", label: equip ? "Équipement" : "Sort", art: equip ? "🧰" : "✨" };
  }
  return { icon: CREATURE_ICON, label: "Créature", art: "" };
}

/**
 * Rules text: the keywords (hover for what they do) then the effects, one short line each. The font shrinks, step by step,
 * until the lines fit the block (about 3 lines at the normal size).
 */
function textBlock(def: CardDef): { html: string; size: string } {
  const parts: string[] = [];
  const kws = keywordLabels(def.keywords).map((k) => word(k, KEYWORD_HELP[k.split(" (")[0]] ?? ""));
  const lines: string[] = [];
  if (kws.length) {
    parts.push(`<div class="kwline">${kws.join(" ")}</div>`);
    lines.push(keywordLabels(def.keywords).join(" "));
  }
  for (const l of effectLines(def)) {
    parts.push(`<div class="fx">${l}</div>`);
    lines.push(l);
  }
  if (def.text) {
    parts.push(`<div class="fx">${def.text}</div>`);
    lines.push(def.text);
  }
  if ((def.offering ?? 1) > 1) {
    parts.push(`<div class="fx">Offrande : +${def.offering}⚡</div>`);
    lines.push(`Offrande : +${def.offering}`);
  }
  const plain = lines.map((l) => l.replace(/<[^>]*>/g, ""));
  // Sizes in cqw of the card; the block is about 89 wide and 38 high; a character is about 0.52 of the font size wide.
  const SIZES = [7.4, 6.6, 5.8, 5.2, 4.7];
  const fits = (s: number): boolean => plain.reduce((n, l) => n + Math.max(1, Math.ceil((l.length * 0.52 * s) / 89)), 0) * 1.22 * s <= 38;
  const size = SIZES.find(fits) ?? SIZES[SIZES.length - 1];
  return { html: parts.join(""), size: size === SIZES[0] ? "" : `" style="font-size:${size}cqw` };
}

/** The name stays on one line: the font shrinks with its length (two lines only when it is really long). Returns the end of the class attribute plus a style. */
const nameSize = (n: string): string => {
  if (n.length > 22) return `" style="font-size:6.2cqw;white-space:normal`; // really long: two lines
  const s = Math.min(9.5, 110 / n.length);
  return s < 9.5 ? `" style="font-size:${s.toFixed(1)}cqw` : "";
};

/** Rarity gem (the tier belongs to the card; the player cannot change it). */
function tierBadge(def: CardDef): string {
  const t = tierOf(def);
  return `<div class="tier tier-${t}" title="${TIER_LABEL[t]}">${t}</div>`;
}

/**
 * Generic card layout (see docs/design/art/06-card-layout.md, 41-apparence-des-cartes.md).
 * `hp` overrides the printed HP (damaged unit on the board).
 */
export function cardHtml(def: CardDef, hp: number = def.hp, attack: number = def.attack, maxHp: number = def.hp): string {
  const kind = kindChip(def);
  const text = textBlock(def);
  const bg = `style="background:${archetypeBackground(def)}"`;
  const rank = def.rank ? ` rank-${def.rank}` : "";
  const has = text.html ? " has-text" : "";
  const kindSign = sign(kind.icon, kind.label);
  if (def.kind === "spell" || def.kind === "building") {
    const isBuilding = def.kind === "building";
    return `<div class="card kind-${def.kind}${rank}${has}" ${bg}>
      <div class="cost">${def.cost}</div>${tierBadge(def)}
      <div class="name${nameSize(def.name)}">${def.name}</div>
      <div class="art">${kind.art}</div>
      <div class="pers"><span class="ktype">${kindSign}</span></div>
      <div class="text${text.size}">${text.html}</div>
      <div class="stats solo">${isBuilding ? `<span class="hp">♥ ${hp}</span>` : `<span>${def.spell?.target ? "Cible" : "Libre"}</span>`}</div>
    </div>`;
  }
  const p = PERSONALITY[def.personality];
  const damaged = hp < maxHp ? " damaged" : "";
  const buffedAtk = attack > def.attack ? " buffed" : attack < def.attack ? " damaged" : "";
  const buffedHp = maxHp > def.hp && hp >= maxHp ? " buffed" : "";
  return `<div class="card pers-${def.personality}${rank}${has}" ${bg}>
    <div class="cost">${def.cost}</div>${tierBadge(def)}
    <div class="name${nameSize(def.name)}">${def.name}</div>
    <div class="art">${p.icon}</div>
    <div class="pers"><span class="ktype">${kindSign}</span><span class="pchip">${p.icon}${word(p.label, `${p.label} : ${p.help}`)}</span></div>
    <div class="text${text.size}">${text.html}</div>
    <div class="stats"><span class="atk${buffedAtk}">⚔ ${attack}</span><span class="hp${damaged}${buffedHp}">♥ ${hp}</span></div>
  </div>`;
}
