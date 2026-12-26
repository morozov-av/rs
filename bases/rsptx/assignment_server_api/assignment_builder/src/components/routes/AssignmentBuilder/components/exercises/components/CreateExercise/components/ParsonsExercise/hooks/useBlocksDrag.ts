import {
  DragEndEvent,
  DragMoveEvent,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useState } from "react";

import { REORDER_KEYBOARD_CODES } from "@/components/ui/sortable/sortableAccessibility";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { indentLine, moveBlockOver } from "../utils/blockOperations";
import { groupIntoLines } from "../utils/blockSelectors";
import { DragLayout, measureLine } from "../utils/dragLayout";
import { getMaxIndent, snapIndent } from "../utils/indentation";

export interface DraggedLine {
  activeId: string;
  /** The line as it was picked up: a block, or a group of alternatives. */
  line: ParsonsBlock[];
  layout: DragLayout;
}

/**
 * Drags lines of blocks: up and down to reorder them, sideways to indent them.
 * `dndProps` go to the DndContext around the blocks.
 */
export const useBlocksDrag = (
  blocks: ParsonsBlock[],
  onChange: (blocks: ParsonsBlock[]) => void
) => {
  const [dragged, setDragged] = useState<DraggedLine | null>(null);
  const [highlightedIndent, setHighlightedIndent] = useState<number | null>(null);
  const maxIndent = getMaxIndent(blocks, dragged?.activeId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        delay: 250,
        distance: 5
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: REORDER_KEYBOARD_CODES
    })
  );

  const onDragStart = ({ active }: DragStartEvent) => {
    const activeId = String(active.id);
    const line = groupIntoLines(blocks).find((lineBlocks) =>
      lineBlocks.some((block) => block.id === activeId)
    );

    if (line) setDragged({ activeId, line, layout: measureLine(line) });
  };

  const onDragMove = ({ delta }: DragMoveEvent) => {
    const block = blocks.find(({ id }) => id === dragged?.activeId);

    if (block) setHighlightedIndent(snapIndent(block.indent, delta.x, maxIndent));
  };

  const onDragEnd = ({ over }: DragEndEvent) => {
    if (dragged) {
      const { activeId } = dragged;
      const moved = over ? moveBlockOver(blocks, activeId, String(over.id)) : blocks;

      onChange(highlightedIndent === null ? moved : indentLine(moved, activeId, highlightedIndent));
    }

    setDragged(null);
    setHighlightedIndent(null);
  };

  return {
    dragged,
    highlightedIndent,
    maxIndent,
    dndProps: { sensors, onDragStart, onDragMove, onDragEnd }
  };
};
