import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

interface BlockControlsOptions {
  block: ParsonsBlock;
  blockIndex?: number;
  mode: "simple" | "enhanced";
  grader: "line" | "dag";
  orderMode: "random" | "custom";
  hasAlternatives: boolean;
  isFirstInLine: boolean;
  /** The changes the parent lets this block make. */
  can: {
    changeDistractor: boolean;
    changePaired: boolean;
    changeTag: boolean;
    changeDepends: boolean;
    changeOrder: boolean;
    changeExplanation: boolean;
    addAlternative: boolean;
  };
}

export interface BlockControls {
  /** Where the controls go: beside the block, in its options menu, or nowhere. */
  placement: "inline" | "menu" | "none";
  distractor: boolean;
  paired: boolean;
  tag: boolean;
  depends: boolean;
  order: boolean;
  explanation: boolean;
  alternative: boolean;
}

/**
 * Which of a block's optional controls to show. In a group of alternatives the
 * first block carries them for the whole line.
 */
export const getBlockControls = ({
  block,
  blockIndex,
  mode,
  grader,
  orderMode,
  hasAlternatives,
  isFirstInLine,
  can
}: BlockControlsOptions): BlockControls => {
  const carriesOptions = !hasAlternatives || isFirstInLine;
  const isSimple = mode === "simple";
  const hasDag = carriesOptions && !isSimple && grader === "dag" && !block.isDistractor;

  const distractor = carriesOptions && can.changeDistractor;
  const controls = {
    distractor,
    // The first block has none above it. Simple mode offers pairing only once
    // the block is a distractor; the menu makes it one.
    paired:
      distractor &&
      can.changePaired &&
      blockIndex !== 0 &&
      (!isSimple || Boolean(block.isDistractor)),
    tag: hasDag && can.changeTag,
    depends: hasDag && can.changeDepends,
    order: carriesOptions && !isSimple && orderMode === "custom" && can.changeOrder,
    explanation: carriesOptions && can.changeExplanation,
    alternative: carriesOptions && can.addAlternative
  };

  const hasAny = Object.values(controls).some(Boolean);

  return { ...controls, placement: hasAny ? (isSimple ? "inline" : "menu") : "none" };
};
