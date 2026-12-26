/** How close, in pixels, the pointer must be to a boundary to offer a split. */
const SPLIT_THRESHOLD = 10;

export interface LineBoundary {
  /** The line the block would be split before. */
  lineIndex: number;
  /** The boundary's vertical position, in the same coordinates as the lines. */
  offsetY: number;
}

/** The boundary between two lines nearest to `y`, if one is close enough. */
export const findNearestLineBoundary = (
  y: number,
  lines: Pick<DOMRect, "top" | "bottom">[]
): LineBoundary | null => {
  let nearest: LineBoundary | null = null;
  let nearestDistance = SPLIT_THRESHOLD;

  for (let i = 1; i < lines.length; i++) {
    const offsetY = (lines[i - 1].bottom + lines[i].top) / 2;
    const distance = Math.abs(y - offsetY);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = { lineIndex: i, offsetY };
    }
  }

  return nearest;
};
