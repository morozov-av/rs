import { renderWithMantine } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlocksStatsBar } from "./BlocksStatsBar";

const block = (id: string, fields: Partial<ParsonsBlock> = {}): ParsonsBlock => ({
  id,
  content: id,
  indent: 0,
  ...fields
});

const statsOf = (blocks: ParsonsBlock[]) => {
  const { container } = renderWithMantine(<BlocksStatsBar blocks={blocks} />);
  const bar = container.querySelector('[data-tour="stats-bar"]')!;

  return [...bar.querySelectorAll('[class*="statItem"]')].map((stat) =>
    [...stat.children]
      .map((part) => part.textContent)
      .join(" ")
      .trim()
  );
};

describe("BlocksStatsBar", () => {
  it("shows only blocks and solutions when there is nothing else", () => {
    expect(statsOf([block("a")])).toEqual(["1 block", "1 solution"]);
  });

  it("shows distractors and groups once there are any", () => {
    expect(
      statsOf([
        block("a"),
        block("b", { isDistractor: true }),
        block("g1", { groupId: "g" }),
        block("g2", { groupId: "g" })
      ])
    ).toEqual(["4 blocks", "3 solutions", "1 distractor", "1 group"]);
  });

  it("uses the plural for zero", () => {
    expect(statsOf([block("a", { isDistractor: true })])).toEqual([
      "1 block",
      "0 solutions",
      "1 distractor"
    ]);
  });
});
