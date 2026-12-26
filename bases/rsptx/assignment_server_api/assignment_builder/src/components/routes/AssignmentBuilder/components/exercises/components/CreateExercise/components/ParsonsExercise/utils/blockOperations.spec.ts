import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import {
  addAlternative,
  addBlock,
  indentLine,
  markCorrect,
  moveBlockOver,
  moveLine,
  removeBlock,
  setDistractor,
  splitBlock,
  updateBlock
} from "./blockOperations";

const single = (id: string, fields: Partial<ParsonsBlock> = {}): ParsonsBlock => ({
  id,
  content: id,
  indent: 0,
  ...fields
});
const inGroup = (id: string, fields: Partial<ParsonsBlock> = {}): ParsonsBlock =>
  single(id, { groupId: "g", ...fields });
const idsOf = (blocks: ParsonsBlock[]) => blocks.map((block) => block.id).join(" ");

const a = single("a");
const b = single("b");
const c = single("c");
const g1 = inGroup("g1", { isCorrect: true });
const g2 = inGroup("g2", { isCorrect: false });
const g3 = inGroup("g3", { isCorrect: false });

describe("updateBlock", () => {
  it("changes only the given block", () => {
    expect(updateBlock([a, b], "b", { tag: "t" })).toEqual([a, { ...b, tag: "t" }]);
  });
});

describe("addBlock", () => {
  it("adds an empty block at the end", () => {
    expect(addBlock([a], "new")).toEqual([a, { id: "new", content: "", indent: 0 }]);
  });
});

describe("moveBlockOver", () => {
  it.each([
    ["down onto the next block", [a, b, c], "a", "b", "b a c"],
    ["down to the end", [a, b, c], "a", "c", "b c a"],
    ["up", [a, b, c], "c", "a", "c a b"],
    ["up with its group", [a, b, g1, g2], "g2", "b", "a g1 g2 b"],
    ["above a group from below, over any of its blocks", [g1, g2, a], "a", "g2", "a g1 g2"],
    ["below the first block of a group from above", [a, g1, g2, b], "a", "g1", "g1 a g2 b"],
    ["together with a group whose blocks lie apart", [g1, a, g2, b], "g1", "b", "a b g1 g2"]
  ])("moves a block %s", (_name, blocks, activeId, overId, expected) => {
    expect(idsOf(moveBlockOver(blocks, activeId, overId))).toBe(expected);
  });

  it.each([
    ["itself", "a", "a"],
    ["something that is not a block", "a", "other"],
    ["a block, but is not one", "other", "a"]
  ])("changes nothing when what is dragged is over %s", (_name, activeId, overId) => {
    const blocks = [a, b];

    expect(moveBlockOver(blocks, activeId, overId)).toBe(blocks);
  });

  it("keeps the order within a group", () => {
    expect(idsOf(moveBlockOver([a, g1, g2], "g1", "g2"))).toBe("a g1 g2");
  });
});

describe("moveLine", () => {
  it("counts a group as one line", () => {
    expect(idsOf(moveLine([a, g1, g2, b], 0, 1))).toBe("g1 g2 a b");
    expect(idsOf(moveLine([a, g1, g2, b], 1, 2))).toBe("a b g1 g2");
    expect(idsOf(moveLine([a, g1, g2, b], 2, 0))).toBe("b a g1 g2");
  });
});

describe("indentLine", () => {
  it("indents a block that stands alone", () => {
    expect(indentLine([a, b], "a", 2)).toEqual([{ ...a, indent: 2 }, b]);
  });

  it("indents the whole group", () => {
    expect(indentLine([a, g1, g2], "g2", 2).map((block) => block.indent)).toEqual([0, 2, 2]);
  });

  it("changes nothing for an unknown block", () => {
    const blocks = [a];

    expect(indentLine(blocks, "other", 2)).toBe(blocks);
  });
});

describe("removeBlock", () => {
  it("removes a block that stands alone", () => {
    expect(removeBlock([a, b], "a")).toEqual([b]);
  });

  it("dissolves a group that is down to one block", () => {
    expect(removeBlock([a, g1, g2], "g1")).toEqual([a, single("g2")]);
  });

  it("marks the first remaining block correct when the correct one is removed", () => {
    expect(removeBlock([g1, g2, g3], "g1")).toEqual([{ ...g2, isCorrect: true }, g3]);
  });

  it("leaves the correct block alone when another one is removed", () => {
    expect(removeBlock([g2, g1, g3], "g2")).toEqual([g1, g3]);
  });
});

describe("addAlternative", () => {
  const newIds = { blockId: "new", groupId: "new-group" };

  it("groups a block with its copy and marks the original correct", () => {
    const original = single("a", { content: "x = 1", indent: 2, tag: "t" });

    expect(addAlternative([original, b], "a", newIds)).toEqual([
      { ...original, groupId: "new-group", isCorrect: true },
      { id: "new", content: "x = 1", indent: 2, groupId: "new-group", isCorrect: false },
      b
    ]);
  });

  it("adds to the end of an existing group", () => {
    const result = addAlternative([g1, g2, b], "g1", newIds);

    expect(idsOf(result)).toBe("g1 g2 new b");
    expect(result[2].groupId).toBe("g");
  });

  it("keeps the original's own mark", () => {
    expect(addAlternative([g1, g2], "g2", newIds)[1].isCorrect).toBe(false);
  });

  it("changes nothing when the group is full or the block is unknown", () => {
    const blocks = [g1, g2, g3];

    expect(addAlternative(blocks, "g1", newIds)).toBe(blocks);
    expect(addAlternative(blocks, "other", newIds)).toBe(blocks);
  });
});

describe("markCorrect", () => {
  it("moves the mark within the group", () => {
    const other = single("x", { groupId: "other", isCorrect: true });

    expect(markCorrect([a, g1, g2, other], "g2")).toEqual([
      a,
      { ...g1, isCorrect: false },
      { ...g2, isCorrect: true },
      other
    ]);
  });

  it("changes nothing for a block without a group", () => {
    const blocks = [a, b];

    expect(markCorrect(blocks, "a")).toBe(blocks);
  });
});

describe("splitBlock", () => {
  const lines = single("a", { content: "1\n2\n3", indent: 1, tag: "t" });

  it("splits before the given line and keeps the rest on the first half", () => {
    expect(splitBlock([lines, b], "a", 1, "new")).toEqual([
      { ...lines, content: "1" },
      { id: "new", content: "2\n3", indent: 1, groupId: undefined, isCorrect: false },
      b
    ]);
  });

  it.each([0, 3, -1])("changes nothing when there is no split before line %i", (lineIndex) => {
    const blocks = [lines];

    expect(splitBlock(blocks, "a", lineIndex, "new")).toBe(blocks);
  });

  it("changes nothing for a block with alternatives or an unknown one", () => {
    const blocks = [inGroup("g1", { content: "1\n2" }), g2];

    expect(splitBlock(blocks, "g1", 1, "new")).toBe(blocks);
    expect(splitBlock(blocks, "other", 1, "new")).toBe(blocks);
  });

  it("splits a block that is alone in its group", () => {
    expect(splitBlock([inGroup("g1", { content: "1\n2" }), a], "g1", 1, "new")[1]).toMatchObject({
      id: "new",
      groupId: "g"
    });
  });
});

describe("setDistractor", () => {
  const paired = single("a", { isDistractor: true, pairedWithBlockAbove: true });

  it("unpairs a block that is no longer a distractor", () => {
    expect(setDistractor([paired, b], "a", false)).toEqual([
      { ...paired, isDistractor: false, pairedWithBlockAbove: false },
      b
    ]);
  });

  it("keeps the pairing of a distractor", () => {
    expect(setDistractor([paired], "a", true)).toEqual([paired]);
  });
});
