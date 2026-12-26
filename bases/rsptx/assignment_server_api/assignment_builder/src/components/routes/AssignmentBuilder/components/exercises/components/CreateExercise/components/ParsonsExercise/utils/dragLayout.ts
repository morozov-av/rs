import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

export interface DragLayout {
  /** Each dragged block's width in pixels, by block id. */
  blockWidths: Record<string, number>;
  /** The width of the whole line, for a group of alternatives. */
  lineWidth?: number;
}

const measureWidth = (selector: string): number | undefined =>
  document.querySelector(selector)?.getBoundingClientRect().width;

/** Measures a line as it is picked up, so that its drag preview keeps its size. */
export const measureLine = (line: ParsonsBlock[]): DragLayout => {
  const blockWidths: Record<string, number> = {};

  line.forEach(({ id }) => {
    const width = measureWidth(`[data-id="${id}"]`);

    if (width !== undefined) blockWidths[id] = width;
  });

  const groupId = line[0]?.groupId;

  return {
    blockWidths,
    lineWidth: groupId ? measureWidth(`[data-group-id="${groupId}"]`) : undefined
  };
};
