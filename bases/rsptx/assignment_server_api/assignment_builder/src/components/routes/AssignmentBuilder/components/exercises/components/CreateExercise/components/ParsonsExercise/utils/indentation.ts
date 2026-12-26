import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

/** The width of one level of indentation, in pixels. */
export const INDENT_WIDTH = 39;

const MAX_INDENT = 10;

/** How close, in pixels, a dragged block must be to a guide to snap to it. */
const SNAP_THRESHOLD = 12;

/** The deepest a block may go: one level past the deepest of the others. */
export const getMaxIndent = (blocks: ParsonsBlock[], activeId?: string): number => {
  const others = blocks.filter((block) => block.id !== activeId);

  if (others.length === 0) return 0;
  return Math.min(MAX_INDENT, Math.max(...others.map((block) => block.indent)) + 1);
};

/** The indent a block dragged sideways would snap to, or null between guides. */
export const snapIndent = (indent: number, deltaX: number, maxIndent: number): number | null => {
  const position = indent * INDENT_WIDTH + deltaX;
  const nearest = Math.max(0, Math.min(maxIndent, Math.round(position / INDENT_WIDTH)));

  return Math.abs(nearest * INDENT_WIDTH - position) < SNAP_THRESHOLD ? nearest : null;
};
