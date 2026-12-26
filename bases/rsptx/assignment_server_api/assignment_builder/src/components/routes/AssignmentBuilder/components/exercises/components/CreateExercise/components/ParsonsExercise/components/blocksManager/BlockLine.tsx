import { FC } from "react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockActionHandlers } from "../../hooks/useBlockActions";
import { MAX_ALTERNATIVES } from "../../utils/blockOperations";
import { INDENT_WIDTH } from "../../utils/indentation";
import { SortableBlock } from "../block/SortableBlock";

export interface BlockLineProps {
  /** A block, or a group of alternatives. */
  line: ParsonsBlock[];
  lineIndex: number;
  lineCount: number;
  language: string;
  maxIndent: number;
  grader: "line" | "dag";
  orderMode: "random" | "custom";
  mode: "simple" | "enhanced";
  allTags: string[];
  actions: BlockActionHandlers;
  onMove: (toIndex: number) => void;
}

/** One line of the answer. The first block of a group acts for the whole line. */
export const BlockLine: FC<BlockLineProps> = ({
  line,
  lineIndex,
  lineCount,
  language,
  maxIndent,
  grader,
  orderMode,
  mode,
  allTags,
  actions,
  onMove
}) => {
  const lineActions = {
    onDistractorChange: actions.onDistractorChange,
    onPairedChange: actions.onPairedChange,
    onExplanationChange: actions.onExplanationChange,
    onTagChange: actions.onTagChange,
    onDependsChange: actions.onDependsChange,
    onOrderChange: actions.onOrderChange
  };
  const sharedProps = {
    language,
    indentWidth: INDENT_WIDTH,
    maxIndent,
    blockIndex: lineIndex,
    grader,
    orderMode,
    allTags,
    mode,
    onContentChange: actions.onContentChange,
    onRemove: actions.onRemove,
    onAddAlternative: actions.onAddAlternative,
    onSplitBlock: actions.onSplitBlock,
    reorder: { index: lineIndex, count: lineCount, onMove }
  };
  const [firstBlock] = line;

  if (line.length === 1) {
    return (
      <SortableBlock
        {...sharedProps}
        {...lineActions}
        id={firstBlock.id}
        block={firstBlock}
        blockWidth={100}
        data-tour={lineIndex === 0 ? "first-block" : undefined}
      />
    );
  }

  return (
    <div
      className="flex flex-row w-full align-items-start"
      style={{
        marginLeft: `${firstBlock.indent * INDENT_WIDTH}px`,
        width: "85%",
        minWidth: "max-content"
      }}
      data-group-id={firstBlock.groupId || ""}
    >
      {line.map((block) => {
        const isFirstInLine = block === firstBlock;

        return (
          <SortableBlock
            key={block.id}
            {...sharedProps}
            {...(isFirstInLine ? lineActions : {})}
            id={block.id}
            block={block}
            blockWidth={100 / line.length}
            onCorrectChange={actions.onCorrectChange}
            hasAlternatives
            showAddAlternative={line.length < MAX_ALTERNATIVES}
            showDragHandle={isFirstInLine}
            isFirstInLine={isFirstInLine}
          />
        );
      })}
    </div>
  );
};
