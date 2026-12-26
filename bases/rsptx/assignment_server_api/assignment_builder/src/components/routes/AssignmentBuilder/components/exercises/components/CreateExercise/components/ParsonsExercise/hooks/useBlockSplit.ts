import { MouseEvent, RefObject, useCallback, useEffect, useState } from "react";

import { LineBoundary, findNearestLineBoundary } from "../utils/lineBoundary";

interface UseBlockSplitOptions {
  content: string;
  /** Holds the editor, and the split button is placed against it. */
  containerRef: RefObject<HTMLElement>;
  enabled: boolean;
}

const findBoundaryInEditor = (
  container: HTMLElement,
  content: string,
  clientY: number
): LineBoundary | null => {
  if (!content.includes("\n")) return null;

  const lines = container.querySelectorAll(".monaco-editor .view-line");
  const boundary = findNearestLineBoundary(
    clientY,
    Array.from(lines, (line) => line.getBoundingClientRect())
  );

  return (
    boundary && {
      ...boundary,
      offsetY: boundary.offsetY - container.getBoundingClientRect().top
    }
  );
};

/** Tracks the line boundary under the pointer, where a block can be split. */
export const useBlockSplit = ({ content, containerRef, enabled }: UseBlockSplitOptions) => {
  const [boundary, setBoundary] = useState<LineBoundary | null>(null);
  const [pointerY, setPointerY] = useState<number | null>(null);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!containerRef.current || !enabled) return;
      setPointerY(e.clientY);
      setBoundary(findBoundaryInEditor(containerRef.current, content, e.clientY));
    },
    [containerRef, content, enabled]
  );

  const handleMouseLeave = useCallback(() => {
    setBoundary(null);
    setPointerY(null);
  }, []);

  const isHovering = boundary !== null;

  // Scrolling moves the lines under a still pointer.
  useEffect(() => {
    if (!isHovering || pointerY === null) return;

    const handleScroll = () => {
      if (!containerRef.current) return;

      const scrolled = findBoundaryInEditor(containerRef.current, content, pointerY);

      if (scrolled) {
        setBoundary((current) => current && { ...current, offsetY: scrolled.offsetY });
      }
    };

    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [isHovering, pointerY, containerRef, content]);

  return { boundary, handleMouseMove, handleMouseLeave };
};
