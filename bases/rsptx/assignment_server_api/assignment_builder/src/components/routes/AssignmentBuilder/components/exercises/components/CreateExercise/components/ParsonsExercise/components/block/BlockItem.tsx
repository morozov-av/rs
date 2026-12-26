import { DraggableAttributes, DraggableSyntheticListeners } from "@dnd-kit/core";
import { Checkbox, Tooltip } from "@mantine/core";
import { CSSProperties, FC, RefObject, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { ReorderMenu } from "@/components/ui/sortable/ReorderMenu";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { REMOVE_BLOCK_CONFIRM, confirmRemoval } from "../../../../utils/removeConfirm";
import { getBlockControls } from "../../utils/getBlockControls";
import { stopPropagation } from "../../utils/stopPropagation";
import styles from "../ParsonsExercise.module.css";

import { BlockActions } from "./BlockActions";
import { BlockContentEditor } from "./BlockContentEditor";
import { BlockExplanation } from "./BlockExplanation";
import { InlineDistractorControls } from "./InlineDistractorControls";

/** What dnd-kit gives a block's handle, so that dragging it moves the block. */
export interface DragHandleProps {
  ref?: RefObject<HTMLDivElement>;
  attributes?: DraggableAttributes;
  listeners?: DraggableSyntheticListeners;
}

interface BlockItemProps {
  block: ParsonsBlock;
  language: string;
  isDragging?: boolean;
  indentWidth: number;
  maxIndent: number;
  blockWidth: number;
  blockIndex?: number;
  onContentChange: (id: string, content: string) => void;
  onRemove: (id: string) => void;
  onAddAlternative?: (id: string) => void;
  onCorrectChange?: (id: string, isCorrect: boolean) => void;
  onSplitBlock?: (id: string, lineIndex: number) => void;
  onDistractorChange?: (id: string, isDistractor: boolean) => void;
  onPairedChange?: (id: string, paired: boolean) => void;
  onExplanationChange?: (id: string, explanation: string) => void;
  onTagChange?: (id: string, tag: string) => void;
  onDependsChange?: (id: string, depends: string[]) => void;
  onOrderChange?: (id: string, order: number) => void;
  showCorrectCheckbox?: boolean;
  hasAlternatives?: boolean;
  showAddAlternative?: boolean;
  showDragHandle?: boolean;
  isFirstInLine?: boolean;
  grader?: "line" | "dag";
  orderMode?: "random" | "custom";
  allTags?: string[];
  mode?: "simple" | "enhanced";
  style?: CSSProperties;
  dragHandleProps?: DragHandleProps;
  /** The block's line and how to move it, for the handle's menu of moves. */
  reorder?: { index: number; count: number; onMove: (toIndex: number) => void };
}

const getStripClass = (block: ParsonsBlock, hasAlternatives: boolean): string => {
  if (block.isDistractor) {
    return block.pairedWithBlockAbove ? styles.stripPaired : styles.stripDistractor;
  }
  return hasAlternatives ? styles.stripAlternative : styles.stripSolution;
};

export const BlockItem: FC<BlockItemProps> = ({
  block,
  language,
  isDragging = false,
  blockWidth,
  blockIndex,
  onContentChange,
  onRemove,
  onAddAlternative,
  onCorrectChange,
  onSplitBlock,
  onDistractorChange,
  onPairedChange,
  onExplanationChange,
  onTagChange,
  onDependsChange,
  onOrderChange,
  showCorrectCheckbox = false,
  hasAlternatives = false,
  showAddAlternative = true,
  showDragHandle = true,
  isFirstInLine = false,
  grader = "line",
  orderMode = "random",
  allTags = [],
  mode = "enhanced",
  style = {},
  dragHandleProps,
  reorder
}) => {
  const [showExplanation, setShowExplanation] = useState(Boolean(block.explanation));
  const blockNumber = (blockIndex ?? 0) + 1;

  const controls = getBlockControls({
    block,
    blockIndex,
    mode,
    grader,
    orderMode,
    hasAlternatives,
    isFirstInLine,
    can: {
      changeDistractor: Boolean(onDistractorChange),
      changePaired: Boolean(onPairedChange),
      changeTag: Boolean(onTagChange),
      changeDepends: Boolean(onDependsChange),
      changeOrder: Boolean(onOrderChange),
      changeExplanation: Boolean(onExplanationChange),
      addAlternative: Boolean(onAddAlternative) && showAddAlternative
    }
  });

  const handleDistractorChange = (isDistractor: boolean) =>
    onDistractorChange?.(block.id, isDistractor);

  const handlePairedChange = (paired: boolean) => {
    // Only a distractor can be paired, so pairing makes the block one.
    if (paired && !block.isDistractor) {
      onDistractorChange?.(block.id, true);
    }
    onPairedChange?.(block.id, paired);
  };

  const handleRemove = () =>
    confirmRemoval({
      hasContent: Boolean(block.content.trim() || block.explanation?.trim()),
      ...REMOVE_BLOCK_CONFIRM,
      onConfirm: () => onRemove(block.id)
    });

  const canSplit = Boolean(onSplitBlock) && !isDragging && !hasAlternatives;

  return (
    <div
      className={styles.blockCard}
      data-dragging={isDragging || undefined}
      style={{
        width: `${blockWidth}%`,
        maxWidth: "800px",
        flexShrink: 0,
        ...style
      }}
    >
      <div
        className={`${styles.blockRow} ${block.isDistractor ? styles.blockRowDistractor : ""}`}
        style={
          showExplanation ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : undefined
        }
      >
        <div className={`${styles.blockStrip} ${getStripClass(block, hasAlternatives)}`} />

        {showDragHandle && dragHandleProps && reorder && (
          <div
            ref={dragHandleProps.ref}
            className={styles.dragHandleSlot}
            data-tour={blockIndex === 0 ? "drag-handle" : undefined}
          >
            <ReorderMenu
              label={`Reorder line ${reorder.index + 1}`}
              itemId={block.id}
              index={reorder.index}
              count={reorder.count}
              onMove={reorder.onMove}
              handleProps={{ ...dragHandleProps.attributes, ...dragHandleProps.listeners }}
              className={styles.dragHandle}
            >
              <Icon name="bars" />
            </ReorderMenu>
          </div>
        )}

        {blockIndex !== undefined && !hasAlternatives && (
          <div className={styles.blockNum}>{blockNumber}</div>
        )}

        {controls.placement === "inline" && controls.distractor && (
          <InlineDistractorControls
            block={block}
            blockIndex={blockIndex}
            showPaired={controls.paired}
            onDistractorChange={handleDistractorChange}
            onPairedChange={handlePairedChange}
          />
        )}

        {showCorrectCheckbox && (
          <div className={styles.correctCheckboxWrapper}>
            <Tooltip label="Correct answer" position="top">
              <Checkbox
                id={`correct-${block.id}`}
                size="xs"
                aria-label={`Block ${blockNumber} is a correct answer`}
                checked={block.isCorrect === true}
                onChange={(e) => onCorrectChange?.(block.id, e.currentTarget.checked)}
                onMouseDown={stopPropagation}
              />
            </Tooltip>
          </div>
        )}

        <div className={styles.blockEditor}>
          <BlockContentEditor
            content={block.content}
            language={language}
            blockNumber={blockNumber}
            onChange={(content) => onContentChange(block.id, content)}
            onSplit={canSplit ? (lineIndex) => onSplitBlock?.(block.id, lineIndex) : undefined}
          />
        </div>

        <BlockActions
          block={block}
          blockIndex={blockIndex}
          controls={controls}
          allTags={allTags}
          isExplanationShown={showExplanation}
          onDistractorChange={handleDistractorChange}
          onPairedChange={handlePairedChange}
          onTagChange={(tag) => onTagChange?.(block.id, tag)}
          onDependsChange={(depends) => onDependsChange?.(block.id, depends)}
          onOrderChange={(order) => onOrderChange?.(block.id, order)}
          onAddAlternative={() => onAddAlternative?.(block.id)}
          onToggleExplanation={() => setShowExplanation((shown) => !shown)}
          onRemove={handleRemove}
        />
      </div>

      {showExplanation && onExplanationChange && (
        <BlockExplanation
          explanation={block.explanation}
          blockIndex={blockIndex}
          onChange={(explanation) => onExplanationChange(block.id, explanation)}
        />
      )}
    </div>
  );
};
