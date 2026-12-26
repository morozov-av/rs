import { ComponentProps } from "react";

import { renderWithMantine } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import type { SortableBlock } from "../block/SortableBlock";

import { BlockLine } from "./BlockLine";

type SortableBlockProps = ComponentProps<typeof SortableBlock>;

const drawn = vi.hoisted(() => ({ blocks: [] as SortableBlockProps[] }));

vi.mock("../block/SortableBlock", () => ({
  SortableBlock: (props: SortableBlockProps) => {
    drawn.blocks.push(props);
    return <div>{props.id}</div>;
  }
}));

const blockActions = {
  onContentChange: vi.fn(),
  onRemove: vi.fn(),
  onAddAlternative: vi.fn(),
  onSplitBlock: vi.fn()
};
const lineActions = {
  onDistractorChange: vi.fn(),
  onPairedChange: vi.fn(),
  onExplanationChange: vi.fn(),
  onTagChange: vi.fn(),
  onDependsChange: vi.fn(),
  onOrderChange: vi.fn()
};
const onCorrectChange = vi.fn();

const inGroup = (id: string): ParsonsBlock => ({ id, content: id, indent: 2, groupId: "g" });

const renderLine = (line: ParsonsBlock[], lineIndex = 0) => {
  const onMove = vi.fn();

  drawn.blocks = [];
  const { container } = renderWithMantine(
    <BlockLine
      line={line}
      lineIndex={lineIndex}
      lineCount={4}
      language="python"
      maxIndent={3}
      grader="dag"
      orderMode="custom"
      mode="simple"
      allTags={["t"]}
      actions={{ ...blockActions, ...lineActions, onCorrectChange, onAdd: vi.fn() }}
      onMove={onMove}
    />
  );

  return {
    blocks: drawn.blocks,
    group: container.querySelector<HTMLElement>("[data-group-id]"),
    shared: {
      language: "python",
      indentWidth: 39,
      maxIndent: 3,
      blockIndex: lineIndex,
      grader: "dag",
      orderMode: "custom",
      mode: "simple",
      allTags: ["t"],
      reorder: { index: lineIndex, count: 4, onMove }
    }
  };
};

describe("BlockLine", () => {
  it("draws a block that stands alone with every control but the correct mark", () => {
    const block = { id: "a", content: "a", indent: 2 };
    const { blocks, group, shared } = renderLine([block], 1);

    expect(group).toBeNull();
    expect(blocks).toEqual([
      { ...shared, ...blockActions, ...lineActions, id: "a", block, blockWidth: 100 }
    ]);
  });

  it("marks the first line for the tour", () => {
    const { blocks } = renderLine([{ id: "a", content: "a", indent: 0 }]);

    expect(blocks[0]["data-tour"]).toBe("first-block");
  });

  it("indents a group as a whole", () => {
    const { group } = renderLine([inGroup("g1"), inGroup("g2")]);

    expect(group).toHaveAttribute("data-group-id", "g");
    expect(group).toHaveStyle({ marginLeft: "78px" });
  });

  it("gives the first block of a group the line's controls, and the others their own", () => {
    const line = [inGroup("g1"), inGroup("g2")];
    const { blocks, shared } = renderLine(line, 2);
    const alternative = {
      ...shared,
      ...blockActions,
      onCorrectChange,
      blockWidth: 50,
      hasAlternatives: true,
      showAddAlternative: true
    };

    expect(blocks).toEqual([
      {
        ...alternative,
        ...lineActions,
        id: "g1",
        block: line[0],
        showDragHandle: true,
        isFirstInLine: true
      },
      { ...alternative, id: "g2", block: line[1], showDragHandle: false, isFirstInLine: false }
    ]);
  });

  it("stops offering alternatives when the group is full", () => {
    const { blocks } = renderLine([inGroup("g1"), inGroup("g2"), inGroup("g3")]);

    expect(blocks.map((block) => block.showAddAlternative)).toEqual([false, false, false]);
  });
});
