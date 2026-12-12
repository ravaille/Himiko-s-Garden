import { describe, expect, it } from "vitest";
import { validateDeck } from "../core/deckrules";
import { advance, choose, newStory, start, type Output, type StoryState } from "../core/story";
import { DIRS, isWalkable, validateMaps, type Flags } from "../core/world";
import { CHAMPIONS, CHAMPION_DECKS, CITIES, DISCIPLES, MESSAGES, TICKET_PRICE, TOURNAMENT_COOLDOWN_MS, championStatus, deriveFlags, discover, inbox, stations, unreadCount } from "./league";
import { SCENES } from "./scenes";
import { MAPS, START, seededDeck } from "./world";

/** Flags of the two disciples of a champion beaten. */
const DISC = (champion: string): Flags => Object.fromEntries(DISCIPLES.filter((d) => d.champion === champion).map((d) => [`beat_${d.id}`, true]));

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
    const { story, said } = play("champ_fullcrate", { beat_pluto: true, metFullCrate: true, ...DISC("fullcrate") });
    expect(said.some((s) => s.includes("une vie sans examen ne vaut pas d'être vécue"))).toBe(true);
    expect(story.flags.beat_fullcrate).toBe(true);
    expect(story.flags.act1Done).toBe(true);
    expect(story.money).toBe(1500);
  });
  it("Gall sends the player for his lenses first, then accepts", () => {
    const first = play("champ_gall", {});
    expect(first.story.flags.gallQuest).toBe(true);
    expect(first.story.flags.beat_gall).toBeFalsy();
    const second = play("champ_gall", { lenses: true, ...DISC("gall") });
    expect(second.said.join(" ")).toContain("Mesure-toi à moi");
    expect(second.story.flags.beat_gall).toBe(true);
    expect(second.said.join(" ")).toContain("Et pourtant elle tourne");
  });
  it("Pluto stays in his rest until the three free champions are beaten", () => {
    expect(play("champ_pluto", {}).story.flags.beat_pluto).toBeFalsy();
    const ok = play("champ_pluto", { beat_confu: true, beat_gall: true, beat_henri: true, ...DISC("pluto") });
    expect(ok.story.flags.beat_pluto).toBe(true);
    expect(ok.said.join(" ")).toContain("Même la caverne finit par laisser entrer la lumière");
  });
  it("Lucius Confu adds the extra line only for the first champion the player meets", () => {
    expect(play("champ_confu", { ...DISC("confu") }).said.join(" ")).toContain("la première de tes pierres");
    expect(play("champ_confu", { beat_henri: true, ...DISC("confu") }).said.join(" ")).not.toContain("la première de tes pierres");
  });
  it("a victory pays and gives the certificate; a defeat costs 15% and sends the player home", () => {
    const win = play("champ_henri", { ...DISC("henri") });
    expect(win.story.money).toBe(1350);
    expect(win.story.flags.cert_henri).toBe(true);
    const lose = play("champ_henri", { ...DISC("henri") }, { win: false, money: 1000 });
    expect(lose.story.money).toBe(850);
    expect(lose.teleports).toEqual(["hamlet:4:5:down"]);
    expect(lose.story.flags.beat_henri).toBeFalsy();
  });
  it("a rematch pays nothing", () => {
    const { story } = play("champ_henri", { beat_henri: true, ...DISC("henri") });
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
  it("the mother's first quest pays 200, the second (checking on Olga the next day) pays 50 and brings Reo", () => {
    const first = play("mom", { olgaDone: true }, { money: 0 });
    expect(first.story.money).toBe(200);
    expect(first.story.flags.reoMet).toBeFalsy();
    const noDuelsYet = play("mom", { olgaDone: true, momGift: true });
    expect(noDuelsYet.story.flags.momCheck).toBeFalsy();
    const asks = play("mom", { olgaDone: true, momGift: true, duelsWon: 2 });
    expect(asks.story.flags.momCheck).toBe(true);
    expect(asks.story.objective).toContain("Olga");
    const notYet = play("mom", { olgaDone: true, momGift: true, momCheck: true }, { money: 0 });
    expect(notYet.story.money).toBe(0);
    const report = play("mom", { olgaDone: true, momGift: true, momCheck: true, olgaChecked: true }, { money: 0 });
    expect(report.story.money).toBe(50);
    expect(report.story.flags.reoMet).toBe(true);
    expect(report.story.flags.leagueKnown).toBe(true);
    expect(report.story.objective).toContain("Full Crate");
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
    const without = reach({ olgaDone: true, reoMet: true });
    expect(without.has("farm_road")).toBe(false);
    expect(without.has("countryside")).toBe(false);
    expect(without.has("barn")).toBe(false);
    expect(without.has("thermal") && without.has("casino_city") && without.has("sea_city") && without.has("mont_obs")).toBe(true);
    expect([...reach({ olgaDone: true, reoMet: true, farmOpen: true })].sort()).toEqual(all.sort());
    expect(reach({ olgaDone: true }).has("downtown")).toBe(false); // the centre waits for the talk with Reo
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

describe("the disciples (right hand and student), fought before the champion", () => {
  it("each champion has two disciples with a legal deck, standing in the champion's place", () => {
    expect(DISCIPLES).toHaveLength(10);
    for (const c of CHAMPIONS) {
      const mine = DISCIPLES.filter((d) => d.champion === c.id);
      expect(mine.map((d) => d.role).sort()).toEqual(["pupil", "right"]);
      for (const d of mine) {
        expect(validateDeck(d.deck), d.id).toEqual([]);
        expect(SCENES[`disc_${d.id}`], d.id).toBeTruthy();
        const holder = Object.entries(MAPS).find(([, m]) => m.npcs.some((n) => n.id === d.id));
        expect(holder, d.id).toBeTruthy();
        const champHolder = Object.entries(MAPS).find(([, m]) => m.npcs.some((n) => n.id === c.id));
        expect(holder![0], d.id).toBe(champHolder![0]);
      }
    }
  });
  it("the champion turns the player away until both disciples are beaten", () => {
    const none = play("champ_confu", {});
    expect(none.story.flags.beat_confu).toBeFalsy();
    expect(none.said.join(" ")).toContain("Mes disciples d'abord");
    const one = play("champ_confu", { beat_hippo: true });
    expect(one.story.flags.beat_confu).toBeFalsy();
    expect(play("champ_confu", { ...DISC("confu") }).story.flags.beat_confu).toBe(true);
    expect(play("champ_fullcrate", { beat_pluto: true, metFullCrate: true }).story.flags.beat_fullcrate).toBeFalsy();
  });
  it("a disciple pays once (200 for the right hand, 150 for the student), and follows the master's gate", () => {
    const win = play("disc_hippo", {}, { money: 0 });
    expect(win.story.money).toBe(200);
    expect(win.story.flags.beat_hippo).toBe(true);
    expect(play("disc_lyn", {}, { money: 0 }).story.money).toBe(150);
    expect(play("disc_hippo", { beat_hippo: true }, { money: 0 }).story.money).toBe(0); // rematch: nothing
    const closed = play("disc_lili", {});
    expect(closed.story.flags.beat_lili).toBeFalsy();
    expect(closed.said.join(" ")).toContain("quête du Gall");
    expect(play("disc_lili", { lenses: true }).story.flags.beat_lili).toBe(true);
    expect(play("disc_xela", {}).story.flags.beat_xela).toBeFalsy(); // Pluto is resting
    expect(play("disc_alpha", {}).story.flags.beat_alpha).toBeFalsy(); // Full Crate takes nobody
  });
  it("a lost duel against a disciple costs 15% and sends the player home", () => {
    const r = play("disc_hippo", {}, { win: false, money: 1000 });
    expect(r.story.money).toBe(850);
    expect(r.teleports).toEqual(["hamlet:4:5:down"]);
  });
});

describe("tournaments", () => {
  const duelArgs = (id: string, flags: Flags, wins: boolean[]): { args: string[]; story: StoryState; said: string[] } => {
    const story = { ...newStory(), flags: { ...flags }, money: 0 };
    const r = start(SCENES[id]);
    const args: string[] = [];
    const said: string[] = [];
    let i = 0;
    for (let g = 0; g < 200; g++) {
      deriveFlags(story.flags);
      const out = advance(r, story);
      if (!out) break;
      if (out.t === "say") said.push(out.text);
      else if (out.t === "choice") choose(r, out, 0);
      else if (out.t === "prompt" && out.kind === "duel") {
        args.push(out.arg ?? "");
        story.flags.lastDuelWon = wins[i++] ?? false;
      }
    }
    return { args, story, said };
  };
  it("a small city has 2 rounds (60 then 140), a big one 3 (50, 100, 250)", () => {
    const small = duelArgs("tourn_thermal", {}, [true, true]);
    expect(small.args).toEqual(["tourn:thermal:1:b", "tourn:thermal:2:b"]);
    expect(small.story.money).toBe(200);
    expect(small.story.flags.tournWon_thermal).toBe(true);
    const big = duelArgs("tourn_casino", {}, [true, true, true]);
    expect(big.args).toHaveLength(3);
    expect(big.story.money).toBe(400);
  });
  it("losing a round ends the tournament without penalty; the prize so far is kept", () => {
    const r = duelArgs("tourn_start", {}, [true, false]);
    expect(r.args).toHaveLength(2);
    expect(r.story.money).toBe(50);
    expect(r.story.flags.tournWon_start).toBeFalsy();
  });
  it("it can be entered again after one real hour only", () => {
    const f: Flags = {};
    const now = 10_000_000_000;
    deriveFlags(f, now);
    expect(f.tournReady_thermal).toBe(true);
    f.tourn_thermal = now;
    deriveFlags(f, now + 1000);
    expect(f.tournReady_thermal).toBe(false);
    expect(f.tournReady_casino).toBe(true);
    deriveFlags(f, now + TOURNAMENT_COOLDOWN_MS);
    expect(f.tournReady_thermal).toBe(true);
    const waiting = duelArgs("tourn_thermal", { tourn_thermal: Date.now() }, [true, true]);
    expect(waiting.args).toEqual([]);
  });
  it("after the champions, the opponents are champions and disciples; before, starter decks, all legal", () => {
    expect(duelArgs("tourn_sea", { act1Done: true }, [true, true]).args[0]).toBe("tourn:sea:1:c");
    for (const key of ["tourn:sea:1:b", "tourn:sea:2:c", "tourn:casino:3:b", "tourn:start:1:c"]) expect(validateDeck(seededDeck(key)), key).toEqual([]);
  });
  it("every city with a tournament has its organiser", () => {
    for (const city of ["start", "thermal", "casino", "sea"]) {
      const n = Object.values(MAPS).flatMap((m) => m.npcs).find((x) => x.script === `tourn_${city}`);
      expect(n, city).toBeTruthy();
    }
  });
});

describe("the maps are well built", () => {
  it("no data errors (tiles, warps, characters in walls)", () => {
    expect(validateMaps(MAPS, START)).toEqual([]);
  });
  it("on every map, every character can be talked to and every warp can be reached from where the player arrives", () => {
    const arrivals: Record<string, [number, number][]> = { [START.map]: [[START.x, START.y]] };
    for (const m of Object.values(MAPS)) for (const w of m.warps) (arrivals[w.to] ??= []).push([w.tx, w.ty]);
    for (const m of Object.values(MAPS)) {
      const seen = new Set<string>();
      const queue: [number, number][] = [];
      for (const [x, y] of arrivals[m.id] ?? []) {
        queue.push([x, y]);
        seen.add(`${x},${y}`);
      }
      expect(queue.length, `${m.id} has no way in`).toBeGreaterThan(0);
      // every story flag on: all characters present (the worst case for blocking)
      const all: Flags = Object.fromEntries(m.npcs.flatMap((n) => [n.when, n.unless]).filter((x): x is string => !!x).map((k) => [k, true]));
      while (queue.length) {
        const [x, y] = queue.shift()!;
        for (const d of Object.values(DIRS)) {
          const nx = x + d.dx;
          const ny = y + d.dy;
          if (!seen.has(`${nx},${ny}`) && isWalkable(m, nx, ny, all)) {
            seen.add(`${nx},${ny}`);
            queue.push([nx, ny]);
          }
        }
      }
      for (const n of m.npcs) expect(Object.values(DIRS).some((d) => seen.has(`${n.x + d.dx},${n.y + d.dy}`)), `${m.id}: ${n.id} cannot be reached`).toBe(true);
      for (const w of m.warps) expect(seen.has(`${w.x},${w.y}`), `${m.id}: warp ${w.x},${w.y} cannot be reached`).toBe(true);
    }
  });
});

describe("boutiques et cartes maîtresses (design/40)", () => {
  it("chaque champion a des cartes maîtresses et chaque ville vend le set de son champion", async () => {
    const { CHAMPIONS, masterCards, shopSetOf, importantBeaten } = await import("./league");
    for (const c of CHAMPIONS) expect(masterCards(c).length).toBeGreaterThan(0);
    expect(shopSetOf("shop")).toBe("Himiko's protector");
    expect(shopSetOf("casino")).toBe("Earth invader");
    expect(shopSetOf("countryside")).toBe("Beast and creature");
    expect(importantBeaten({})).toBe(0);
    expect(importantBeaten({ beat_confu: true, beat_hippo: true, beat_lyn: true })).toBe(2); // a pupil does not count
  });
});
