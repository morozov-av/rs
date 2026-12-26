import {
  defaultDropAnimation,
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  UniqueIdentifier
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { UnstyledButton } from "@mantine/core";
import { FC, useMemo, useRef } from "react";

import { Icon } from "@/components/ui/Icon";
import {
  reorderInstructions,
  useReorderMenuMove,
  useSortableAnnouncements
} from "@/components/ui/sortable/sortableAccessibility";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { itemLabel } from "../../../../utils/itemLabel";
import { useBlockActions } from "../../hooks/useBlockActions";
import { useBlocksDrag } from "../../hooks/useBlocksDrag";
import { moveLine } from "../../utils/blockOperations";
import { getSolutionTags, groupIntoLines } from "../../utils/blockSelectors";
import { parsonsCollisionDetection } from "../../utils/parsonsCollisionDetection";
import styles from "../ParsonsExercise.module.css";

import { BlockLine } from "./BlockLine";
import { BlocksEmptyState } from "./BlocksEmptyState";
import { BlocksStatsBar } from "./BlocksStatsBar";
import { DraggedLinePreview } from "./DraggedLinePreview";
import { IndentGuides } from "./IndentGuides";

const dropAnimation = {
  ...defaultDropAnimation,
  dragSourceOpacity: 0.5
};

const measuring = { droppable: { strategy: MeasuringStrategy.Always } };

interface ParsonsBlocksManagerProps {
  blocks: ParsonsBlock[];
  onChange: (blocks: ParsonsBlock[]) => void;
  language: string;
  onAddBlock?: () => void;
  grader?: "line" | "dag";
  orderMode?: "random" | "custom";
  mode?: "simple" | "enhanced";
}

export const ParsonsBlocksManager: FC<ParsonsBlocksManagerProps> = ({
  blocks,
  onChange,
  language,
  onAddBlock,
  grader = "line",
  orderMode = "random",
  mode = "enhanced"
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => groupIntoLines(blocks), [blocks]);
  const allTags = useMemo(() => getSolutionTags(blocks), [blocks]);
  const actions = useBlockActions(blocks, onChange);
  const { dragged, highlightedIndent, maxIndent, dndProps } = useBlocksDrag(blocks, onChange);
  const handleAdd = onAddBlock ?? actions.onAdd;

  // A line's handle is on its first block, so that block's id stands for the line.
  const lineIds = lines.map((line) => line[0].id);
  const lineLabelOf = (id: UniqueIdentifier) => {
    const index = lineIds.indexOf(String(id));

    return itemLabel("line", index, lines[index]?.[0].content);
  };
  const moveLineWithMenu = useReorderMenuMove(lineIds, lineLabelOf, containerRef);

  const blockIds = blocks.map((block) => block.id);
  const announcements = useSortableAnnouncements(blockIds, (id) => {
    const index = blockIds.indexOf(String(id));

    return itemLabel("block", index, blocks[index]?.content);
  });

  return (
    <div className={styles.managerContainer} data-tour="blocks-manager">
      {blocks.length > 0 && <BlocksStatsBar blocks={blocks} />}

      <div className={styles.workspace}>
        <div ref={containerRef} className={styles.blocksOuter} data-tour="blocks-workspace">
          <IndentGuides maxIndent={maxIndent} highlightedIndent={highlightedIndent} />

          <DndContext
            {...dndProps}
            collisionDetection={parsonsCollisionDetection}
            accessibility={{ announcements, screenReaderInstructions: reorderInstructions("line") }}
            measuring={measuring}
          >
            <div className={styles.blocksInner}>
              <SortableContext items={blockIds} strategy={verticalListSortingStrategy}>
                <div className="flex flex-column gap-1 relative z-1">
                  {lines.map((line, lineIndex) => (
                    <BlockLine
                      key={line.length === 1 ? line[0].id : `group-${lineIndex}`}
                      line={line}
                      lineIndex={lineIndex}
                      lineCount={lines.length}
                      language={language}
                      maxIndent={maxIndent}
                      grader={grader}
                      orderMode={orderMode}
                      mode={mode}
                      allTags={allTags}
                      actions={actions}
                      onMove={(toIndex) =>
                        moveLineWithMenu(line[0].id, toIndex, (fromIndex) =>
                          onChange(moveLine(blocks, fromIndex, toIndex))
                        )
                      }
                    />
                  ))}
                </div>
              </SortableContext>
              {blocks.length > 0 && (
                <UnstyledButton
                  className={styles.addRow}
                  onClick={handleAdd}
                  aria-label="Add block"
                  data-tour="add-block-btn"
                >
                  <Icon name="plus" size={14} />
                  Add block
                </UnstyledButton>
              )}
            </div>

            <DragOverlay dropAnimation={dropAnimation}>
              {dragged && (
                <DraggedLinePreview
                  dragged={dragged}
                  language={language}
                  maxIndent={maxIndent}
                  grader={grader}
                  orderMode={orderMode}
                />
              )}
            </DragOverlay>
          </DndContext>

          {blocks.length === 0 && <BlocksEmptyState onAdd={handleAdd} />}
        </div>
      </div>
    </div>
  );
};
