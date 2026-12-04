import { describe, expect, it } from "vitest";
import { validateDeck } from "../core/deckrules";
import { advance, choose, newStory, start, type Output, type StoryState } from "../core/story";
import { isWalkable, type Flags } from "../core/world";
import { CHAMPIONS, CHAMPION_DECKS, CITIES, MESSAGES, TICKET_PRICE, championStatus, deriveFlags, discover, inbox, stations, unreadCount } from "./league";
import { SCENES } from "./scenes";
import { MAPS, seededDeck } from "./world";

/** Plays a scene to its end: duels are won or lost as asked, choices take the first option. */
function play(id: string, flags: Flags, o: { win?: boolean; money?: number } = {}): { story: StoryState; said: string[]; teleports: string[] } {
  const story = { ...newStory(), flags: { ...flags }, money: o.money ?? 1000 };
  const r = start(SCENES[id]);
  const said: string[] = [];
  const teleports: string[] = [];
  for (let guard = 0; guard < 400; guard++) {
    deriveFlags(story.flags);
    const out: Output | null = advance(r, story);
    if (!out) break;
    if (out.t === "say") said.push(`${out.who ?? ""}: ${out.text}`);
    else if (out.t === "choice") choose(r, out, 0);
    else if (out.t === "prompt" && out.kind === "duel") story.flags.lastDuelWon = o.win ?? true;
    else if (out.t === "prompt" && out.kind === "teleport") teleports.push(out.arg ?? "");
  }
  deriveFlags(story.flags);
  return { story, said, teleports };
}

describe("the five champions", () => {
  it("each has a legal deck, a character in a map and a scene", () => {
    for (const c of CHAMPIONS) {
      expect(validateDeck(c.deck), c.id).toEqual([]);
      const holder = Object.values(MAPS).flatMap((m) => m.npcs).find((n) => n.id === c.id);
      expect(holder?.script, c.id).toBe(`champ_${c.id}`);
      expect(SCENES[`champ_${c.id}`], c.id).toBeTruthy();
      expect(seededDeck(c.id).map((x) => x.id)).toEqual(c.deck.map((x) => x.id));
    }
    expect(Object.keys(CHAMPION_DECKS)).toContain("xela");
  });
  it("every script a character points to exists", () => {
    for (const n of Object.values(MAPS).flatMap((m) => m.npcs)) if (n.kind === "script") expect(SCENES[n.script ?? ""], n.id).toBeTruthy();
  });
});

describe("who can be fought (docs/design/29)", () => {
  it("Lucius Confu and Henri are free; Gall needs his lenses; Pluto the three; Full Crate Pluto", () => {
    expect(championStatus("confu", {})).toBe("available");
    expect(championStatus("henri", {})).toBe("available");
    expect(championStatus("gall", {})).toBe("quest");
    expect(championStatus("gall", { lenses: true })).toBe("available");
    expect(championStatus("pluto", {})).toBe("rest");
    expect(championStatus("pluto", { beat_confu: true, beat_gall: true, beat_henri: true })).toBe("available");
    expect(championStatus("fullcrate", { beat_confu: true, beat_gall: true, beat_henri: true })).toBe("recognised");
    expect(championStatus("fullcrate", { beat_pluto: true })).toBe("available");
    expect(championStatus("henri", { beat_henri: true })).toBe("defeated");
  });
  it("Full Crate throws the beginner out the first time, and the rival laughs", () => {
    const { story, said } = play("champ_fullcrate", {});
    expect(said.some((s) => s.includes("Connais-toi toi-même"))).toBe(true);
    expect(story.flags.metFullCrate).toBe(true);
    expect(story.flags.rivalMet).toBe(true);
    expect(story.flags.beat_fullcrate).toBeFalsy();
    expect(said.some((s) => s.startsWith("Xela"))).toBe(true);
  });
  it("Full Crate accepts once Pluto is beaten, with Romain's line, and ends the act", () => {
    const { story, said } = play("champ_fullcrate", { beat_pluto: true, metFullCrate: true });
    expect(said.some((s) => s.includes("une vie sans examen ne vaut pas d'être vécue"))).toBe(true);
    expect(story.flags.beat_fullcrate).toBe(true);
    expect(story.flags.act1Done).toBe(true);
    expect(story.money).toBe(1500);
  });
  it("Gall sends the player for his lenses first, then accepts", () => {
    const first = play("champ_gall", {});
    expect(first.story.flags.gallQuest).toBe(true);
    expect(first.story.flags.beat_gall).toBeFalsy();
    const second = play("champ_gall", { lenses: true });
    expect(second.said.join(" ")).toContain("Mesure-toi à moi");
    expect(second.story.flags.beat_gall).toBe(true);
    expect(second.said.join(" ")).toContain("Et pourtant elle tourne");
  });
  it("Pluto stays in his rest until the three free champions are beaten", () => {
    expect(play("champ_pluto", {}).story.flags.beat_pluto).toBeFalsy();
    const ok = play("champ_pluto", { beat_confu: true, beat_gall: true, beat_henri: true });
    expect(ok.story.flags.beat_pluto).toBe(true);
    expect(ok.said.join(" ")).toContain("Même la caverne finit par laisser entrer la lumière");
  });
  it("Lucius Confu adds the extra line only for the first champion the player meets", () => {
    expect(play("champ_confu", {}).said.join(" ")).toContain("la première de tes pierres");
    expect(play("champ_confu", { beat_henri: true }).said.join(" ")).not.toContain("la première de tes pierres");
  });
  it("a victory pays and gives the certificate; a defeat costs 15% and sends the player home", () => {
    const win = play("champ_henri", {});
    expect(win.story.money).toBe(1350);
    expect(win.story.flags.cert_henri).toBe(true);
    const lose = play("champ_henri", {}, { win: false, money: 1000 });
    expect(lose.story.money).toBe(850);
    expect(lose.teleports).toEqual(["hamlet:4:5:down"]);
    expect(lose.story.flags.beat_henri).toBeFalsy();
  });
  it("a rematch pays nothing", () => {
    const { story } = play("champ_henri", { beat_henri: true });
    expect(story.money).toBe(1000);
  });
});

describe("Olga leaves, the way depends on who won (docs/design/29)", () => {
  it("if he lost: he is gone at once and the note points at Gall", () => {
    const f: Flags = { olgaDone: true, olgaBeaten: true };
    deriveFlags(f);
    expect(f.olgaGone && f.noteWon).toBeTruthy();
  });
  it("if he won: he stays until Lucius is beaten; then the note depends on Gall", () => {
    const f: Flags = { olgaDone: true };
    deriveFlags(f);
    expect(f.olgaGone).toBeFalsy();
    f.beat_confu = true;
    deriveFlags(f);
    expect(f.olgaGone && f.noteLostGall).toBeTruthy();
    f.beat_gall = true;
    deriveFlags(f);
    expect(f.noteLostPlain).toBe(true);
    expect(f.noteLostGall).toBe(false);
  });
  it("the victory scene sets the flags itself, the defeat scene points at Lucius", () => {
    const won = play("olgaInside", {}, { win: true });
    expect(won.story.flags.olgaGone).toBe(true);
    expect(won.story.flags.olgaBeaten).toBe(true);
    const lost = play("olgaInside", {}, { win: false });
    expect(lost.said.join(" ")).toContain("Lucius Confu");
    expect(lost.story.flags.olgaGone).toBeFalsy();
  });
});

describe("Reo and the phone", () => {
  it("the mother's second visit brings Reo, and the league opens", () => {
    const { story } = play("mom", { olgaDone: true });
    expect(story.flags.reoMet).toBe(true);
    expect(story.flags.leagueKnown).toBe(true);
    expect(story.objective).toContain("Full Crate");
  });
  it("messages arrive with the story and count as unread until read", () => {
    const f: Flags = {};
    expect(inbox(f)).toEqual([]);
    f.reoMet = true;
    expect(inbox(f).map((m) => m.id)).toEqual(["reo-hello"]);
    expect(unreadCount(f)).toBe(1);
    f.read_reo_hello = true; // (the id uses a dash: only the real key counts)
    expect(unreadCount(f)).toBe(1);
    f["read_reo-hello"] = true;
    expect(unreadCount(f)).toBe(0);
    expect(new Set(MESSAGES.map((m) => m.id)).size).toBe(MESSAGES.length);
  });
  it("stations are discovered by walking there; the line is free once the champion of the city is beaten, else the ticket costs", () => {
    const f: Flags = {};
    deriveFlags(f);
    expect(stations(f, "downtown")).toEqual([]);
    discover(f, "thermal");
    deriveFlags(f);
    expect(stations(f, "downtown").map((s) => [s.city.id, s.free])).toEqual([["thermal", false]]);
    f.beat_confu = true;
    deriveFlags(f);
    expect(stations(f, "downtown")[0].free).toBe(true);
    expect(stations(f, "thermal")).toEqual([]); // you are in that city
    expect(TICKET_PRICE).toBeGreaterThan(0);
    // Full Crate's city is always free
    discover(f, "downtown");
    deriveFlags(f);
    expect(stations(f, "thermal").find((s) => s.city.id === "start")?.free).toBe(true);
  });
  it("every station is a walkable tile of its own city", () => {
    for (const c of CITIES) {
      expect(c.maps).toContain(c.station.map);
      expect(isWalkable(MAPS[c.station.map], c.station.x, c.station.y), c.id).toBe(true);
    }
  });
});

describe("the world of act 1", () => {
  const reach = (flags: Flags): Set<string> => {
    const seen = new Set<string>(["hamlet"]);
    const queue = ["hamlet"];
    while (queue.length) {
      const m = MAPS[queue.shift()!];
      for (const w of m.warps) if (!(w.needs && !flags[w.needs]) && !seen.has(w.to)) {
        seen.add(w.to);
        queue.push(w.to);
      }
    }
    return seen;
  };
  it("everything can be reached on foot once the farm quest is done; the countryside needs it", () => {
    const all = Object.keys(MAPS);
    const without = reach({ olgaDone: true });
    expect(without.has("farm_road")).toBe(false);
    expect(without.has("countryside")).toBe(false);
    expect(without.has("barn")).toBe(false);
    expect(without.has("thermal") && without.has("casino_city") && without.has("sea_city") && without.has("mont_obs")).toBe(true);
    expect([...reach({ olgaDone: true, farmOpen: true })].sort()).toEqual(all.sort());
  });
  it("the duelists of the roads give 75 to 120 H-euros and play a legal starter deck", () => {
    const trainers = Object.values(MAPS).flatMap((m) => m.npcs).filter((n) => n.kind === "trainer");
    expect(trainers.length).toBeGreaterThan(10);
    for (const t of trainers) {
      expect(t.reward, t.id).toBeGreaterThanOrEqual(75);
      expect(t.reward, t.id).toBeLessThanOrEqual(120);
      expect(validateDeck(seededDeck(t.id)), t.id).toEqual([]);
    }
  });
  it("the dog and the lenses quests open the farm and Gall", () => {
    expect(play("findLenses", {}).story.flags.lenses).toBe(true);
    expect(play("farmer", {}).story.flags.farmerAsked).toBe(true);
    const dog = play("findDog", {});
    expect(dog.story.flags.dogFound).toBe(true);
    const done = play("farmer", { dogFound: true }, { money: 0 });
    expect(done.story.flags.farmOpen).toBe(true);
    expect(done.story.money).toBe(100);
  });
});
