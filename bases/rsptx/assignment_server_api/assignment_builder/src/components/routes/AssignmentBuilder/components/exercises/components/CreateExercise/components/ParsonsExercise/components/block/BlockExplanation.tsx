import { Textarea } from "@mantine/core";
import { FC } from "react";

import { Icon } from "@/components/ui/Icon";

import { stopPropagation } from "../../utils/stopPropagation";
import styles from "../ParsonsExercise.module.css";

interface BlockExplanationProps {
  explanation?: string;
  blockIndex?: number;
  onChange: (explanation: string) => void;
}

export const BlockExplanation: FC<BlockExplanationProps> = ({
  explanation,
  blockIndex,
  onChange
}) => (
  <div
    className={styles.explanationRow}
    data-tour={blockIndex === 0 ? "explanation-row" : undefined}
  >
    <span className={styles.explanationIcon}>
      <Icon name="comment" size={14} />
    </span>
    <Textarea
      value={explanation || ""}
      onChange={(e) => onChange(e.target.value)}
      className={styles.explanationInput}
      onMouseDown={stopPropagation}
      placeholder="Block explanation (shown to students after solving)…"
      autosize
      minRows={1}
      style={{ flex: 1 }}
    />
  </div>
);
