import { describe, expect, it } from "vitest";
import { sentencesForBubbles, splitSentences } from "./sentences";

describe("splitting a line into bubbles", () => {
  it("cuts after . ! ? and …", () => {
    expect(splitSentences("Bonjour toi. Ça va ? Très bien !")).toEqual(["Bonjour toi.", "Ça va ?", "Très bien !"]);
  });
  it("does not cut an ellipsis that goes on in lowercase", () => {
    expect(splitSentences("Dix titres… et le seul à en avoir trois.")).toEqual(["Dix titres… et le seul à en avoir trois."]);
  });
  it("repeats the active tone at the start of the next piece and never cuts a mark", () => {
    expect(splitSentences("<calm>Et face à lui, c'est <cheer>{!|AGLOOOM} ! Il est là. Vraiment.")).toEqual([
      "<calm>Et face à lui, c'est <cheer>{!|AGLOOOM} !",
      "<cheer>Il est là.",
      "<cheer>Vraiment.",
    ]);
    expect(splitSentences("{y|Oui. Non.} Peut-être.")).toEqual(["{y|Oui. Non.} Peut-être."]);
  });
  it("keeps a thought in its parentheses", () => {
    expect(splitSentences("(Je pense. Donc je suis.)")).toEqual(["(Je pense.)", "(Donc je suis.)"]);
  });
  it("glues tiny pieces to the next one", () => {
    expect(sentencesForBubbles("Hé ! Justement, je voulais te voir.")).toEqual(["Hé ! Justement, je voulais te voir."]);
    const long = sentencesForBubbles("Tu as sûrement remarqué le nouveau voisin ? Le vieil homme qui vient de s'installer dans la maison.");
    expect(long).toHaveLength(2);
  });
});
