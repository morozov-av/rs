import { FC } from "react";

import { DraggedLine } from "../../hooks/useBlocksDrag";
import { INDENT_WIDTH } from "../../utils/indentation";
import { BlockItem } from "../block/BlockItem";

interface DraggedLinePreviewProps {
  dragged: DraggedLine;
  language: string;
  maxIndent: number;
  grader: "line" | "dag";
  orderMode: "random" | "custom";
}

const ignore = () => {};

/** What follows the pointer while a line is dragged: the line at the size it had. */
export const DraggedLinePreview: FC<DraggedLinePreviewProps> = ({
  dragged: { activeId, line, layout },
  language,
  maxIndent,
  grader,
  orderMode
}) => {
  const isGroup = line.length > 1;
  const indent = line.find((block) => block.id === activeId)?.indent ?? 0;
  const sharedProps = {
    language,
    indentWidth: INDENT_WIDTH,
    maxIndent,
    onContentChange: ignore,
    onRemove: ignore,
    dragHandleProps: {}
  };

  return (
    <div
      style={{
        marginLeft: `${indent * INDENT_WIDTH}px`,
        display: "flex",
        flexDirection: isGroup ? "row" : "column",
        width: isGroup ? (layout.lineWidth ? `${layout.lineWidth}px` : "85%") : "max-content",
        minWidth: isGroup ? "min-content" : undefined,
        boxSizing: "border-box"
      }}
      className="drag-overlay-container gap-1"
    >
      {line.map((block, index) => {
        const width = layout.blockWidths[block.id];

        if (!isGroup) {
          return (
            <BlockItem
              key={block.id}
              {...sharedProps}
              block={block}
              blockWidth={100}
              grader={grader}
              orderMode={orderMode}
              style={{ width: width ? `${width}px` : "100%", minWidth: "300px" }}
            />
          );
        }

        const blockWidth = 100 / line.length;

        return (
          <BlockItem
            key={block.id}
            {...sharedProps}
            block={block}
            blockWidth={blockWidth}
            hasAlternatives
            showDragHandle={index === 0}
            style={{
              width: width ? `${width}px` : `${blockWidth}%`,
              minWidth: "200px",
              flexShrink: 0,
              flexGrow: 0
            }}
          />
        );
      })}
    </div>
  );
};
