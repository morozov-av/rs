import { renderWithMantine } from "@/test/renderWithMantine";

import { IndentGuides } from "./IndentGuides";

const guidesOf = (maxIndent: number, highlightedIndent: number | null) => {
  const { container } = renderWithMantine(
    <IndentGuides maxIndent={maxIndent} highlightedIndent={highlightedIndent} />
  );

  return [...container.querySelectorAll<HTMLElement>('[class*="indentGuide"][style]')].map(
    (guide) => [guide.style.left, guide.className.includes("indentGuideHighlighted")]
  );
};

describe("IndentGuides", () => {
  it("draws a guide for every level, the first one included", () => {
    expect(guidesOf(2, null)).toEqual([
      ["0px", false],
      ["39px", false],
      ["78px", false]
    ]);
  });

  it("highlights the guide to snap to", () => {
    expect(guidesOf(1, 0)).toEqual([
      ["0px", true],
      ["39px", false]
    ]);
  });
});
