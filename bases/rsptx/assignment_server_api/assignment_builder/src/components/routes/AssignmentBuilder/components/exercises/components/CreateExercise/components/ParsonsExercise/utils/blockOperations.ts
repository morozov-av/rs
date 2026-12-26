import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { groupIntoLines } from "./blockSelectors";

/** How many blocks a line can hold: the first one and its alternatives. */
export const MAX_ALTERNATIVES = 3;

// Every operation returns a new list, or the list it was given when there is
// nothing to change. New ids are passed in, so results don't depend on time.

const isInSameLine = (a: ParsonsBlock, b: ParsonsBlock): boolean =>
  a.id === b.id || (Boolean(a.groupId) && a.groupId === b.groupId);

export const updateBlock = (
  blocks: ParsonsBlock[],
  id: string,
  changes: Partial<ParsonsBlock>
): ParsonsBlock[] => blocks.map((block) => (block.id === id ? { ...block, ...changes } : block));

export const addBlock = (blocks: ParsonsBlock[], newId: string): ParsonsBlock[] => [
  ...blocks,
  { id: newId, content: "", indent: 0 }
];

/** Moves the dragged block, with its group, to where the block it is over stands. */
export const moveBlockOver = (
  blocks: ParsonsBlock[],
  activeId: string,
  overId: string
): ParsonsBlock[] => {
  const active = blocks.find((block) => block.id === activeId);
  const over = blocks.find((block) => block.id === overId);

  if (!active || !over || activeId === overId) return blocks;

  const moved = blocks.filter((block) => isInSameLine(block, active));
  const rest = blocks.filter((block) => !isInSameLine(block, active));
  const index = blocks.findIndex((block) => isInSameLine(block, over));

  return [...rest.slice(0, index), ...moved, ...rest.slice(index)];
};

/** Moves a whole line, counting a group of alternatives as one line. */
export const moveLine = (
  blocks: ParsonsBlock[],
  fromIndex: number,
  toIndex: number
): ParsonsBlock[] => {
  const lines = groupIntoLines(blocks);
  const [line] = lines.splice(fromIndex, 1);

  lines.splice(toIndex, 0, line);
  return lines.flat();
};

/** Indents a block, and the alternatives it shares a line with. */
export const indentLine = (blocks: ParsonsBlock[], id: string, indent: number): ParsonsBlock[] => {
  const target = blocks.find((block) => block.id === id);

  if (!target) return blocks;
  return blocks.map((block) => (isInSameLine(block, target) ? { ...block, indent } : block));
};

export const removeBlock = (blocks: ParsonsBlock[], id: string): ParsonsBlock[] => {
  const removed = blocks.find((block) => block.id === id);
  const remaining = blocks.filter((block) => block.id !== id);

  if (!removed?.groupId) return remaining;

  const group = remaining.filter((block) => block.groupId === removed.groupId);

  // One block is not a group: it goes back to standing alone.
  if (group.length <= 1) {
    return remaining.map((block) => {
      if (block.groupId !== removed.groupId) return block;

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { groupId, isCorrect, ...rest } = block;

      return rest;
    });
  }

  if (removed.isCorrect && !group.some((block) => block.isCorrect)) {
    return updateBlock(remaining, group[0].id, { isCorrect: true });
  }

  return remaining;
};

/** Copies a block as an alternative to it, at the end of its line. */
export const addAlternative = (
  blocks: ParsonsBlock[],
  id: string,
  newIds: { blockId: string; groupId: string }
): ParsonsBlock[] => {
  const original = blocks.find((block) => block.id === id);

  if (!original) return blocks;

  const groupId = original.groupId || newIds.groupId;
  const line = blocks.filter((block) => isInSameLine(block, original));

  if (line.length >= MAX_ALTERNATIVES) return blocks;

  const alternative: ParsonsBlock = {
    id: newIds.blockId,
    content: original.content,
    indent: original.indent,
    groupId,
    isCorrect: false
  };
  const updated = updateBlock(blocks, id, { groupId, isCorrect: original.isCorrect ?? true });
  const insertAt = blocks.indexOf(line[line.length - 1]) + 1;

  return [...updated.slice(0, insertAt), alternative, ...updated.slice(insertAt)];
};

/** Makes a block the correct one of its group, which has only one. */
export const markCorrect = (blocks: ParsonsBlock[], id: string): ParsonsBlock[] => {
  const correct = blocks.find((block) => block.id === id);

  if (!correct?.groupId) return blocks;
  return blocks.map((block) =>
    block.groupId === correct.groupId ? { ...block, isCorrect: block.id === id } : block
  );
};

/** Splits a block in two before the given line. A block with alternatives stays whole. */
export const splitBlock = (
  blocks: ParsonsBlock[],
  id: string,
  lineIndex: number,
  newId: string
): ParsonsBlock[] => {
  const index = blocks.findIndex((block) => block.id === id);

  if (index === -1) return blocks;

  const block = blocks[index];
  const lines = block.content.split("\n");
  const hasAlternatives = blocks.some((other) => other.id !== id && isInSameLine(other, block));

  if (hasAlternatives || lineIndex <= 0 || lineIndex >= lines.length) return blocks;

  return [
    ...blocks.slice(0, index),
    { ...block, content: lines.slice(0, lineIndex).join("\n") },
    {
      id: newId,
      content: lines.slice(lineIndex).join("\n"),
      indent: block.indent,
      groupId: block.groupId,
      isCorrect: false
    },
    ...blocks.slice(index + 1)
  ];
};

/** Turns a block into a distractor or back. Only a distractor stays paired. */
export const setDistractor = (
  blocks: ParsonsBlock[],
  id: string,
  isDistractor: boolean
): ParsonsBlock[] =>
  blocks.map((block) =>
    block.id === id
      ? {
          ...block,
          isDistractor,
          pairedWithBlockAbove: isDistractor ? block.pairedWithBlockAbove : false
        }
      : block
  );
