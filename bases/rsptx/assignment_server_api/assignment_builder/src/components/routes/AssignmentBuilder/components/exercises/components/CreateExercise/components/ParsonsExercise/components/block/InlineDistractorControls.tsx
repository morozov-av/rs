import { Checkbox, Tooltip } from "@mantine/core";
import { FC } from "react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { stopPropagation } from "../../utils/stopPropagation";
import { toggleOnKeyDown } from "../../utils/toggleOnKeyDown";
import styles from "../ParsonsExercise.module.css";

interface InlineDistractorControlsProps {
  block: ParsonsBlock;
  blockIndex?: number;
  showPaired: boolean;
  onDistractorChange: (isDistractor: boolean) => void;
  onPairedChange: (paired: boolean) => void;
}

/** Simple mode's distractor switch, and pairing for a distractor. */
export const InlineDistractorControls: FC<InlineDistractorControlsProps> = ({
  block,
  blockIndex,
  showPaired,
  onDistractorChange,
  onPairedChange
}) => {
  const blockNumber = (blockIndex ?? 0) + 1;
  const toggle = () => onDistractorChange(!block.isDistractor);

  return (
    <div className={styles.inlineDistractorArea}>
      <Tooltip label={block.isDistractor ? "Distractor block" : "Solution block"} position="top">
        <div
          className={`${styles.inlineDistractorPill} ${block.isDistractor ? styles.inlineDistractorPillActive : ""}`}
          data-tour={blockIndex === 0 ? "distractor-pill" : undefined}
          onClick={(e) => {
            e.stopPropagation();
            toggle();
          }}
          onMouseDown={stopPropagation}
          role="switch"
          // "S" and "D" are the visible letters; the switch is on when
          // the block is a distractor.
          aria-label={`Block ${blockNumber} is a distractor`}
          aria-checked={!!block.isDistractor}
          tabIndex={0}
          onKeyDown={toggleOnKeyDown(toggle)}
        >
          {block.isDistractor ? "D" : "S"}
        </div>
      </Tooltip>
      {showPaired && (
        <div className={styles.inlinePairedWrapper}>
          <Tooltip label="Pair with block above" position="top">
            <Checkbox
              id={`paired-inline-${block.id}`}
              size="xs"
              aria-label={`Pair block ${blockNumber} with the block above`}
              checked={block.isDistractor === true && block.pairedWithBlockAbove === true}
              onChange={(e) => onPairedChange(e.currentTarget.checked)}
              onMouseDown={stopPropagation}
            />
          </Tooltip>
        </div>
      )}
    </div>
  );
};
