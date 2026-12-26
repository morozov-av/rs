import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

/**
 * The blocks as the editor lays them out: each line is a block, or a group of
 * alternatives, which stands where its first block does.
 */
export const groupIntoLines = (blocks: ParsonsBlock[]): ParsonsBlock[][] => {
  const lines: ParsonsBlock[][] = [];
  const groups = new Map<string, ParsonsBlock[]>();

  blocks.forEach((block) => {
    const group = block.groupId ? groups.get(block.groupId) : undefined;

    if (group) {
      group.push(block);
      return;
    }

    const line = [block];

    lines.push(line);
    if (block.groupId) groups.set(block.groupId, line);
  });

  return lines;
};

/** The tags a block can depend on. */
export const getSolutionTags = (blocks: ParsonsBlock[]): string[] =>
  blocks.flatMap((block) => (block.tag && !block.isDistractor ? [block.tag] : []));

export const countBlocks = (blocks: ParsonsBlock[]) => {
  const distractors = blocks.filter((block) => block.isDistractor).length;

  return {
    total: blocks.length,
    solutions: blocks.length - distractors,
    distractors,
    groups: new Set(blocks.flatMap((block) => block.groupId || [])).size
  };
};
