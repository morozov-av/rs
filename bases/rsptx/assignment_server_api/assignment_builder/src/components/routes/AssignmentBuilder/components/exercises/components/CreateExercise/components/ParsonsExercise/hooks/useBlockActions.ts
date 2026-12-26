import { useMemo } from "react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import {
  addAlternative,
  addBlock,
  markCorrect,
  removeBlock,
  setDistractor,
  splitBlock,
  updateBlock
} from "../utils/blockOperations";

/** What the controls on the blocks do, in the shape that a block takes them. */
export const useBlockActions = (
  blocks: ParsonsBlock[],
  onChange: (blocks: ParsonsBlock[]) => void
) =>
  useMemo(() => {
    const apply = (updated: ParsonsBlock[]) => {
      if (updated !== blocks) onChange(updated);
    };
    const update = (id: string, changes: Partial<ParsonsBlock>) =>
      apply(updateBlock(blocks, id, changes));

    return {
      onAdd: () => apply(addBlock(blocks, `block-${Date.now()}`)),
      onRemove: (id: string) => apply(removeBlock(blocks, id)),
      onAddAlternative: (id: string) =>
        apply(
          addAlternative(blocks, id, {
            blockId: `block-${Date.now()}`,
            groupId: `group-${Date.now()}`
          })
        ),
      onSplitBlock: (id: string, lineIndex: number) =>
        apply(splitBlock(blocks, id, lineIndex, `block-${Date.now()}`)),
      // A group always has a correct block, so one is only ever switched on.
      onCorrectChange: (id: string, isCorrect: boolean) => {
        if (isCorrect) apply(markCorrect(blocks, id));
      },
      onDistractorChange: (id: string, isDistractor: boolean) =>
        apply(setDistractor(blocks, id, isDistractor)),
      onContentChange: (id: string, content: string) => update(id, { content }),
      onPairedChange: (id: string, paired: boolean) => update(id, { pairedWithBlockAbove: paired }),
      onExplanationChange: (id: string, explanation: string) => update(id, { explanation }),
      onTagChange: (id: string, tag: string) => update(id, { tag }),
      onDependsChange: (id: string, depends: string[]) => update(id, { depends }),
      onOrderChange: (id: string, order: number) => update(id, { displayOrder: order })
    };
  }, [blocks, onChange]);

export type BlockActionHandlers = ReturnType<typeof useBlockActions>;
