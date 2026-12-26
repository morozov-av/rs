import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { countBlocks, getSolutionTags, groupIntoLines } from "./blockSelectors";

const block = (id: string, fields: Partial<ParsonsBlock> = {}): ParsonsBlock => ({
  id,
  content: id,
  indent: 0,
  ...fields
});

describe("groupIntoLines", () => {
  it("puts each group on one line, where its first block stands", () => {
    const g1 = block("g1", { groupId: "g" });
    const g2 = block("g2", { groupId: "g" });
    const h1 = block("h1", { groupId: "h" });
    const a = block("a");

    expect(groupIntoLines([g1, a, h1, g2])).toEqual([[g1, g2], [a], [h1]]);
  });

  it("doesn't group blocks whose group id is empty", () => {
    const blocks = [block("a", { groupId: "" }), block("b", { groupId: "" })];

    expect(groupIntoLines(blocks)).toEqual([[blocks[0]], [blocks[1]]]);
  });
});

describe("getSolutionTags", () => {
  it("leaves out distractors and blocks without a tag", () => {
    const blocks = [
      block("a", { tag: "1" }),
      block("b", { tag: "2", isDistractor: true }),
      block("c", { tag: "" }),
      block("d"),
      block("e", { tag: "3" })
    ];

    expect(getSolutionTags(blocks)).toEqual(["1", "3"]);
  });
});

describe("countBlocks", () => {
  it("counts blocks by kind, and groups once", () => {
    const blocks = [
      block("a"),
      block("b", { isDistractor: true }),
      block("g1", { groupId: "g" }),
      block("g2", { groupId: "g" }),
      block("h1", { groupId: "h" })
    ];

    expect(countBlocks(blocks)).toEqual({ total: 5, solutions: 4, distractors: 1, groups: 2 });
  });

  it("counts nothing in an empty list", () => {
    expect(countBlocks([])).toEqual({ total: 0, solutions: 0, distractors: 0, groups: 0 });
  });
});
