import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import userEvent from "@testing-library/user-event";

import { renderWithMantine, screen } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { SortableBlock } from "./SortableBlock";

vi.mock(
  "@components/routes/AssignmentBuilder/components/exercises/components/TipTap/Editor",
  () => ({
    Editor: ({ content }: { content: string }) => <div>{content}</div>
  })
);

vi.mock("../ParsonsCodeHighlighter", () => ({
  ParsonsCodeHighlighter: ({ code }: { code: string }) => <div>{code}</div>
}));

const block: ParsonsBlock = { id: "b1", content: "x = 1", indent: 2 };

const setup = (props: Partial<Parameters<typeof SortableBlock>[0]> = {}) => {
  const onMove = vi.fn();
  const { container } = renderWithMantine(
    // The default sensors take a click on the handle for the start of a drag.
    <DndContext sensors={[]}>
      <SortableContext items={["b1"]}>
        <SortableBlock
          id="b1"
          block={block}
          language="python"
          indentWidth={39}
          maxIndent={3}
          blockWidth={100}
          blockIndex={0}
          onContentChange={vi.fn()}
          onRemove={vi.fn()}
          reorder={{ index: 0, count: 2, onMove }}
          {...props}
        />
      </SortableContext>
    </DndContext>
  );

  return { onMove, wrapper: container.querySelector<HTMLElement>(".sortable-block")! };
};

describe("SortableBlock", () => {
  it("carries the attributes that dragging and the tour look it up by", () => {
    const { wrapper } = setup({
      block: { ...block, groupId: "g1" },
      "data-tour": "first-block"
    });

    expect(wrapper).toHaveAttribute("data-id", "b1");
    expect(wrapper).toHaveAttribute("data-group-id", "g1");
    expect(wrapper).toHaveAttribute("data-indent", "2");
    expect(wrapper).toHaveAttribute("data-tour", "first-block");
  });

  it("indents a block that stands alone", () => {
    expect(setup().wrapper).toHaveStyle({ marginLeft: "78px" });
  });

  it("leaves the indent of an alternative to its group", () => {
    const { wrapper } = setup({ hasAlternatives: true, blockWidth: 50 });

    expect(wrapper).toHaveStyle({ marginLeft: "0px", width: "50%" });
  });

  it("moves its line from the handle's menu", async () => {
    const { onMove } = setup();

    await userEvent.click(screen.getByRole("button", { name: "Reorder line 1" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Move down" }));
    expect(onMove).toHaveBeenCalledWith(1);
  });

  it("has no handle when another block moves the line", () => {
    setup({ showDragHandle: false });

    expect(screen.queryByRole("button", { name: /^Reorder line/ })).not.toBeInTheDocument();
  });

  it("offers the correct-answer checkbox only in a group", () => {
    setup();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("marks the correct answer of a group", async () => {
    const onCorrectChange = vi.fn();

    setup({ block: { ...block, groupId: "g1" }, hasAlternatives: true, onCorrectChange });
    await userEvent.click(screen.getByRole("checkbox", { name: "Block 1 is a correct answer" }));
    expect(onCorrectChange).toHaveBeenCalledWith("b1", true);
  });
});
