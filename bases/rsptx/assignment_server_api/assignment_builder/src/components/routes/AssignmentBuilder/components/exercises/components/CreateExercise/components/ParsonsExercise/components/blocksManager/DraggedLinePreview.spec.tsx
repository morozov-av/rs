import { ComponentProps } from "react";

import { renderWithMantine } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { DraggedLine } from "../../hooks/useBlocksDrag";
import type { BlockItem } from "../block/BlockItem";

import { DraggedLinePreview } from "./DraggedLinePreview";

type BlockItemProps = ComponentProps<typeof BlockItem>;

const drawn = vi.hoisted(() => ({ blocks: [] as BlockItemProps[] }));

vi.mock("../block/BlockItem", () => ({
  BlockItem: (props: BlockItemProps) => {
    drawn.blocks.push(props);
    return <div>{props.block.id}</div>;
  }
}));

const block: ParsonsBlock = { id: "a", content: "a", indent: 2 };
const group: ParsonsBlock[] = [
  { id: "g1", content: "one", indent: 1, groupId: "g" },
  { id: "g2", content: "two", indent: 1, groupId: "g" }
];

const renderPreview = (dragged: DraggedLine) => {
  drawn.blocks = [];
  const { container } = renderWithMantine(
    <DraggedLinePreview
      dragged={dragged}
      language="python"
      maxIndent={3}
      grader="dag"
      orderMode="custom"
    />
  );

  return {
    blocks: drawn.blocks,
    preview: container.querySelector<HTMLElement>(".drag-overlay-container")!
  };
};

describe("DraggedLinePreview", () => {
  it("draws a block at its indent and the width it had", () => {
    const { blocks, preview } = renderPreview({
      activeId: "a",
      line: [block],
      layout: { blockWidths: { a: 420 } }
    });

    expect(preview).toHaveStyle({
      marginLeft: "78px",
      flexDirection: "column",
      width: "max-content"
    });
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({
      block,
      language: "python",
      maxIndent: 3,
      grader: "dag",
      orderMode: "custom",
      style: { width: "420px", minWidth: "300px" }
    });
    expect(blocks[0].hasAlternatives).toBeFalsy();
  });

  it("draws a whole group in a row, with one handle", () => {
    const { blocks, preview } = renderPreview({
      activeId: "g1",
      line: group,
      layout: { blockWidths: { g1: 300, g2: 310 }, lineWidth: 640 }
    });

    expect(preview).toHaveStyle({ marginLeft: "39px", flexDirection: "row", width: "640px" });
    expect(
      blocks.map((props) => [
        props.block.id,
        props.style?.width,
        props.showDragHandle,
        props.hasAlternatives
      ])
    ).toEqual([
      ["g1", "300px", true, true],
      ["g2", "310px", false, true]
    ]);
  });

  it("falls back to relative widths when nothing was measured", () => {
    const layout = { blockWidths: {} };
    const single = renderPreview({ activeId: "a", line: [block], layout });

    expect(single.blocks[0].style?.width).toBe("100%");

    const grouped = renderPreview({ activeId: "g1", line: group, layout });

    expect(grouped.preview).toHaveStyle({ width: "85%" });
    expect(grouped.blocks.map((props) => props.style?.width)).toEqual(["50%", "50%"]);
  });

  it("does nothing when its controls are used", () => {
    const { blocks } = renderPreview({
      activeId: "a",
      line: [block],
      layout: { blockWidths: {} }
    });

    expect(() => {
      blocks[0].onContentChange("a", "x");
      blocks[0].onRemove("a");
    }).not.toThrow();
  });
});
