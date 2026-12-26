import { FC } from "react";

import { INDENT_WIDTH } from "../../utils/indentation";
import styles from "../ParsonsExercise.module.css";

interface IndentGuidesProps {
  maxIndent: number;
  /** The guide that the dragged block would snap to. */
  highlightedIndent: number | null;
}

export const IndentGuides: FC<IndentGuidesProps> = ({ maxIndent, highlightedIndent }) => (
  <div className={styles.indentGuidesContainer}>
    {Array.from({ length: maxIndent + 1 }, (_, indent) => (
      <div
        key={`indent-${indent}`}
        className={`${styles.indentGuide} ${indent === highlightedIndent ? styles.indentGuideHighlighted : ""}`}
        style={{ left: `${indent * INDENT_WIDTH}px` }}
      />
    ))}
  </div>
);
