import { Editor } from "@components/routes/AssignmentBuilder/components/exercises/components/TipTap/Editor";
import { TextInput } from "@mantine/core";
import { FC, useRef } from "react";

import { useBlockSplit } from "../../hooks/useBlockSplit";
import { stopPropagation } from "../../utils/stopPropagation";
import { ParsonsCodeHighlighter } from "../ParsonsCodeHighlighter";

import { SplitOverlay } from "./SplitOverlay";

interface BlockContentEditorProps {
  content: string;
  language: string;
  blockNumber: number;
  onChange: (content: string) => void;
  /** Left out when the block can't be split. */
  onSplit?: (lineIndex: number) => void;
}

export const BlockContentEditor: FC<BlockContentEditorProps> = ({
  content,
  language,
  blockNumber,
  onChange,
  onSplit
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { boundary, handleMouseMove, handleMouseLeave } = useBlockSplit({
    content,
    containerRef,
    enabled: Boolean(onSplit)
  });

  if (!language) {
    return (
      <TextInput
        value={content}
        onChange={(e) => onChange(e.target.value)}
        onMouseDown={stopPropagation}
        size="xs"
        placeholder="Enter code…"
        style={{ width: "100%", maxWidth: "100%" }}
      />
    );
  }

  const isText = language === "text";

  return (
    <div
      ref={containerRef}
      className="w-full relative"
      role="presentation"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={stopPropagation}
      style={{ minHeight: "32px", width: "100%", overflow: isText ? undefined : "hidden" }}
    >
      {isText ? (
        <Editor content={content} onChange={onChange} ariaLabel={`Block ${blockNumber}`} />
      ) : (
        <ParsonsCodeHighlighter
          code={content}
          language={language}
          onChange={onChange}
          placeholder={`Enter ${language} code…`}
          className="parsons-monaco-editor"
          readOnly={false}
          ariaLabel={`Code for block ${blockNumber}`}
        />
      )}
      {boundary && onSplit && <SplitOverlay boundary={boundary} onSplit={onSplit} />}
    </div>
  );
};
