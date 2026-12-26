import { ActionIcon, Popover, Tooltip } from "@mantine/core";
import { ComponentProps, FC, useState } from "react";

import { Icon } from "@/components/ui/Icon";

import { stopPropagation } from "../../utils/stopPropagation";
import styles from "../ParsonsExercise.module.css";

import { BlockOptionsPanel } from "./BlockOptionsPanel";

type BlockActionsProps = ComponentProps<typeof BlockOptionsPanel> & {
  onRemove: () => void;
};

/** The buttons at the end of a block: its options, or simple mode's few, and Remove. */
export const BlockActions: FC<BlockActionsProps> = ({ onRemove, ...panelProps }) => {
  const { block, blockIndex, controls, isExplanationShown, onAddAlternative, onToggleExplanation } =
    panelProps;
  const [optionsOpened, setOptionsOpened] = useState(false);
  const isInline = controls.placement === "inline";
  const explanationLabel = isExplanationShown ? "Hide explanation" : "Add explanation";

  return (
    <div className={styles.blockActions}>
      {controls.placement === "menu" && (
        <Popover
          opened={optionsOpened}
          onChange={setOptionsOpened}
          position="bottom-end"
          withArrow
          shadow="md"
        >
          <Popover.Target>
            <ActionIcon
              variant="subtle"
              radius="xl"
              onClick={(e) => {
                e.stopPropagation();
                setOptionsOpened((opened) => !opened);
              }}
              onMouseDown={stopPropagation}
              className={styles.actionBtn}
              aria-label="Block options"
            >
              <Icon name="ellipsis-v" size={16} />
            </ActionIcon>
          </Popover.Target>
          <Popover.Dropdown className={styles.optionsPanelOverlay} p={0}>
            <BlockOptionsPanel
              {...panelProps}
              onAddAlternative={() => {
                setOptionsOpened(false);
                onAddAlternative();
              }}
              onToggleExplanation={() => {
                setOptionsOpened(false);
                onToggleExplanation();
              }}
            />
          </Popover.Dropdown>
        </Popover>
      )}
      {isInline && controls.alternative && (
        <Tooltip label="Add alternative" position="top">
          <ActionIcon
            variant="subtle"
            radius="xl"
            onClick={(e) => {
              e.stopPropagation();
              onAddAlternative();
            }}
            onMouseDown={stopPropagation}
            className={styles.actionBtn}
            aria-label="Add alternative"
          >
            <Icon name="copy" size={16} />
          </ActionIcon>
        </Tooltip>
      )}
      {isInline && controls.explanation && (
        <Tooltip label={explanationLabel} position="top">
          <ActionIcon
            variant="subtle"
            radius="xl"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExplanation();
            }}
            onMouseDown={stopPropagation}
            className={`${styles.actionBtn} ${block.explanation ? styles.actionBtnHighlight : ""}`}
            aria-label={explanationLabel}
          >
            <Icon name="comment" size={16} />
          </ActionIcon>
        </Tooltip>
      )}
      <ActionIcon
        variant="subtle"
        radius="xl"
        color="red"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
        aria-label={`Remove block ${(blockIndex ?? 0) + 1}`}
        data-tour={blockIndex === 0 ? "remove-block" : undefined}
      >
        <Icon name="trash" size={16} />
      </ActionIcon>
    </div>
  );
};
