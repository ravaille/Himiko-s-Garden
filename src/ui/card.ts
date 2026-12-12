import type { CardDef } from "../core/types";
import { TIER_LABEL, tierOf } from "../core/tiers";
import { archetypeBackground, archetypeNames } from "./archetypecolors";
import { KEYWORD_HELP, PERSONALITY, effectLines, keywordLabels } from "./labels";

/**
 * Card layout (docs/design/41-apparence-des-cartes.md): a coloured frame (the colour of the archetype, split when there are several)
 * with visible blocks, like most card games: cost + name, illustration, type line (kind or rank icon + personality), rules text, stats.
 */

const STAR = "5,.5 6.2,3.7 9.5,3.8 6.9,5.9 7.8,9.2 5,7.3 2.2,9.2 3.1,5.9 .5,3.8 3.8,3.7";
const star = (x: number, y: number, s: number): string => `<polygon transform="translate(${x} ${y}) scale(${s})" points="${STAR}"/>`;
const chevron = (y: number): string => `<path d="M2 ${y} L10 ${y + 4} L18 ${y}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (h: number, body: string): string => `<svg class="rankic" viewBox="0 0 20 ${h}" aria-hidden="true" fill="currentColor">${body}</svg>`;

/** Grade insignia: General = four stars in a square, Colonel = a star over two chevrons, Lieutenant = two chevrons. */
const RANK_ICON = {
  general: svg(20, `${star(0, 0, 1)}${star(10, 0, 1)}${star(0, 10, 1)}${star(10, 10, 1)}`),
  colonel: svg(22, `${star(5, 0, 1)}${chevron(11)}${chevron(16)}`),
  lieutenant: svg(14, `${chevron(2)}${chevron(8)}`),
};
const RANK_NAME = { general: "Général", colonel: "Colonel", lieutenant: "Lieutenant" };

function kindChip(def: CardDef): { icon: string; label: string; art: string } {
  if (def.rank) return { icon: RANK_ICON[def.rank], label: RANK_NAME[def.rank], art: "" };
  if (def.kind === "building") return { icon: "🏯", label: "Bâtiment", art: "🏯" };
  if (def.kind === "spell") {
    const equip = def.equipment ?? (def.spell?.target === "allyUnit" && def.spell.do.some((a) => a.kind === "buff"));
    return { icon: equip ? "🗡️" : "✨", label: equip ? "Équipement" : "Sort", art: equip ? "🗡️" : "✨" };
  }
  return { icon: "⚔️", label: "Créature", art: "" };
}

/** Rules text: the keywords (hover for what they do) then the effects, one short line each. */
function textBlock(def: CardDef): { html: string; size: string } {
  const parts: string[] = [];
  const kws = keywordLabels(def.keywords).map((k) => {
    const base = k.split(" (")[0];
    return `<span class="kw" title="${KEYWORD_HELP[base] ?? ""}">${k}</span>`;
  });
  if (kws.length) parts.push(`<div class="kwline">${kws.join(" ")}</div>`);
  for (const l of effectLines(def)) parts.push(`<div class="fx">${l}</div>`);
  if (def.text) parts.push(`<div class="fx">${def.text}</div>`);
  if ((def.offering ?? 1) > 1) parts.push(`<div class="fx">Offrande : +${def.offering}⚡</div>`);
  const plain = parts.join(" ").replace(/<[^>]*>/g, "").length;
  return { html: parts.join(""), size: plain > 190 ? " t-xs" : plain > 120 ? " t-s" : "" };
}

/** Rarity gem (the tier belongs to the card; the player cannot change it). */
function tierBadge(def: CardDef): string {
  const t = tierOf(def);
  return `<div class="tier tier-${t}" title="${TIER_LABEL[t]}">${t}</div>`;
}

/**
 * Generic card layout (see docs/design/06-card-layout.md, 41-apparence-des-cartes.md).
 * `hp` overrides the printed HP (damaged unit on the board).
 */
export function cardHtml(def: CardDef, hp: number = def.hp, attack: number = def.attack, maxHp: number = def.hp): string {
  const kind = kindChip(def);
  const text = textBlock(def);
  const archs = archetypeNames(def);
  const tip = `${archs.join(" + ") || "Sans archétype"} · ${TIER_LABEL[tierOf(def)]}`;
  const bg = `style="background:${archetypeBackground(def)}"`;
  const rank = def.rank ? ` rank-${def.rank}` : "";
  const has = text.html ? " has-text" : "";
  if (def.kind === "spell" || def.kind === "building") {
    const isBuilding = def.kind === "building";
    return `<div class="card kind-${def.kind}${rank}${has}" ${bg} title="${tip}">
      <div class="cost">${def.cost}</div>${tierBadge(def)}
      <div class="name">${def.name}</div>
      <div class="art">${kind.art}</div>
      <div class="pers"><span class="ktype">${kind.icon}<span class="klabel">${kind.label}</span></span><span class="pchip"><span class="plabel">${isBuilding ? "Se pose sur une case" : def.spell?.target ? "🎯 cible" : "🌀 libre"}</span></span></div>
      <div class="text${text.size}">${text.html}</div>
      <div class="stats">${isBuilding ? `<span class="hp">♥ ${hp}</span>` : ""}</div>
    </div>`;
  }
  const p = PERSONALITY[def.personality];
  const damaged = hp < maxHp ? " damaged" : "";
  const buffedAtk = attack > def.attack ? " buffed" : attack < def.attack ? " damaged" : "";
  const buffedHp = maxHp > def.hp && hp >= maxHp ? " buffed" : "";
  return `<div class="card pers-${def.personality}${rank}${has}" ${bg} title="${tip}">
    <div class="cost">${def.cost}</div>${tierBadge(def)}
    <div class="name">${def.name}</div>
    <div class="art">${p.icon}</div>
    <div class="pers"><span class="ktype">${kind.icon}<span class="klabel">${kind.label}</span></span><span class="pchip" title="${p.label} : ${p.help}">${p.icon}<span class="plabel">${p.label}</span></span></div>
    <div class="text${text.size}">${text.html}</div>
    <div class="stats"><span class="atk${buffedAtk}">⚔ ${attack}</span><span class="hp${damaged}${buffedHp}">♥ ${hp}</span></div>
  </div>`;
}
