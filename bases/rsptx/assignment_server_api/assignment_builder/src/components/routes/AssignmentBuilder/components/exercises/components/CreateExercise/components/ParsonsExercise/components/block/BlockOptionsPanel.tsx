import { Checkbox, Divider, TextInput } from "@mantine/core";
import { FC, Fragment, ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockControls } from "../../utils/getBlockControls";
import { stopPropagation } from "../../utils/stopPropagation";
import { toggleOnKeyDown } from "../../utils/toggleOnKeyDown";
import styles from "../ParsonsExercise.module.css";

interface BlockOptionsPanelProps {
  block: ParsonsBlock;
  blockIndex?: number;
  controls: BlockControls;
  allTags: string[];
  isExplanationShown: boolean;
  onDistractorChange: (isDistractor: boolean) => void;
  onPairedChange: (paired: boolean) => void;
  onTagChange: (tag: string) => void;
  onDependsChange: (depends: string[]) => void;
  onOrderChange: (order: number) => void;
  onAddAlternative: () => void;
  onToggleExplanation: () => void;
}

const parseDepends = (value: string): string[] =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "");

const BlockTypeSection: FC<BlockOptionsPanelProps> = ({
  block,
  blockIndex,
  controls,
  onDistractorChange,
  onPairedChange
}) => {
  const toggle = () => onDistractorChange(!block.isDistractor);

  return (
    <div className={styles.optionsPanelSection}>
      <span className={styles.optionsPanelSectionTitle}>Block type</span>
      <div className={styles.blockTypeToggleWrapper}>
        <div
          className={styles.blockTypeToggle}
          data-tour={blockIndex === 0 ? "block-type-toggle" : undefined}
          onClick={(e) => {
            e.stopPropagation();
            toggle();
          }}
          onMouseDown={stopPropagation}
          role="switch"
          aria-label="Distractor block"
          aria-checked={!!block.isDistractor}
          tabIndex={0}
          onKeyDown={toggleOnKeyDown(toggle)}
        >
          <span
            className={`${styles.blockTypeToggleLabel} ${!block.isDistractor ? styles.blockTypeToggleLabelActive : ""}`}
          >
            <Icon name="check-circle" size={14} />
            Solution
          </span>
          <span
            className={`${styles.blockTypeToggleLabel} ${block.isDistractor ? styles.blockTypeToggleLabelActive : ""}`}
          >
            <Icon name="times-circle" size={14} />
            Distractor
          </span>
          <div
            className={`${styles.blockTypeToggleSlider} ${block.isDistractor ? styles.blockTypeToggleSliderRight : ""}`}
          />
        </div>
      </div>

      {controls.paired && (
        <div className={styles.pairedCheckboxRow}>
          <Checkbox
            id={`paired-${block.id}`}
            checked={block.isDistractor === true && block.pairedWithBlockAbove === true}
            onChange={(e) => onPairedChange(e.currentTarget.checked)}
            onMouseDown={stopPropagation}
            label={
              <span className={styles.pairedCheckboxLabel}>
                <Icon name="link" size={14} />
                Pair with block above
              </span>
            }
          />
        </div>
      )}
    </div>
  );
};

const DagSection: FC<BlockOptionsPanelProps> = ({
  block,
  blockIndex,
  controls,
  allTags,
  onTagChange,
  onDependsChange
}) => (
  <div
    className={styles.optionsPanelSection}
    data-tour={blockIndex === 0 ? "dag-config" : undefined}
  >
    <span className={styles.optionsPanelSectionTitle}>DAG configuration</span>
    {controls.tag && (
      <div className={styles.optionsPanelField}>
        <label className={styles.optionsPanelLabel} htmlFor={`parsons-tag-${block.id}`}>
          Tag
        </label>
        <TextInput
          id={`parsons-tag-${block.id}`}
          value={block.tag || ""}
          onChange={(e) => onTagChange(e.target.value)}
          className={styles.optionsPanelInput}
          onMouseDown={stopPropagation}
          placeholder={`${blockIndex ?? 0}`}
        />
      </div>
    )}
    {controls.depends && (
      <div className={styles.optionsPanelField}>
        <label className={styles.optionsPanelLabel} htmlFor={`parsons-depends-${block.id}`}>
          Depends on
          {allTags.length > 0 && (
            <span className={styles.optionsPanelHint}>
              ({allTags.filter((tag) => tag !== block.tag).join(", ")})
            </span>
          )}
        </label>
        <TextInput
          id={`parsons-depends-${block.id}`}
          value={block.depends?.join(", ") || ""}
          onChange={(e) => onDependsChange(parseDepends(e.target.value))}
          className={styles.optionsPanelInput}
          onMouseDown={stopPropagation}
          placeholder="e.g. 0, 1"
        />
      </div>
    )}
  </div>
);

const DisplayOrderSection: FC<BlockOptionsPanelProps> = ({ block, blockIndex, onOrderChange }) => (
  <div
    className={styles.optionsPanelSection}
    data-tour={blockIndex === 0 ? "position-field" : undefined}
  >
    <span className={styles.optionsPanelSectionTitle}>Display order</span>
    <div className={styles.optionsPanelField}>
      <label className={styles.optionsPanelLabel} htmlFor={`parsons-position-${block.id}`}>
        Position
      </label>
      <TextInput
        id={`parsons-position-${block.id}`}
        value={block.displayOrder !== undefined ? String(block.displayOrder) : ""}
        onChange={(e) => {
          const order = parseInt(e.target.value);

          onOrderChange(isNaN(order) ? 0 : order);
        }}
        className={styles.optionsPanelInput}
        onMouseDown={stopPropagation}
        placeholder="Auto"
      />
    </div>
  </div>
);

const ActionsSection: FC<BlockOptionsPanelProps> = ({
  block,
  controls,
  isExplanationShown,
  onAddAlternative,
  onToggleExplanation
}) => (
  <div className={styles.optionsPanelSection}>
    {controls.alternative && (
      <button
        className={styles.optionsPanelAction}
        onClick={(e) => {
          e.stopPropagation();
          onAddAlternative();
        }}
        onMouseDown={stopPropagation}
      >
        <Icon name="copy" size={14} />
        <span>Add alternative</span>
      </button>
    )}
    {controls.explanation && (
      <button
        className={styles.optionsPanelAction}
        onClick={(e) => {
          e.stopPropagation();
          onToggleExplanation();
        }}
        onMouseDown={stopPropagation}
      >
        <Icon name="comment" size={14} />
        <span>{isExplanationShown ? "Hide explanation" : "Add explanation"}</span>
        {block.explanation && <span className={styles.optionsPanelBadge}>1</span>}
      </button>
    )}
  </div>
);

/** The options menu of a block in enhanced mode. */
export const BlockOptionsPanel: FC<BlockOptionsPanelProps> = (props) => {
  const { controls } = props;
  const sections: [string, ReactNode][] = [];

  if (controls.distractor) sections.push(["type", <BlockTypeSection {...props} />]);
  if (controls.tag || controls.depends) sections.push(["dag", <DagSection {...props} />]);
  if (controls.order) sections.push(["order", <DisplayOrderSection {...props} />]);
  if (controls.alternative || controls.explanation) {
    sections.push(["actions", <ActionsSection {...props} />]);
  }

  return (
    <div className={styles.optionsPanel} role="presentation" onMouseDown={stopPropagation}>
      {sections.map(([key, section], index) => (
        <Fragment key={key}>
          {index > 0 && <Divider className={styles.optionsPanelDivider} />}
          {section}
        </Fragment>
      ))}
    </div>
  );
};
