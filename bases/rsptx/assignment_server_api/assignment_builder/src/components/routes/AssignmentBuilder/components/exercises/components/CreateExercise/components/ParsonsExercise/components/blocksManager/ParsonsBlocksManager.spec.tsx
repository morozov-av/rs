import type { DndContextProps, DragOverlayProps } from "@dnd-kit/core";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { announce } from "@/components/ui/Announcer";
import { act, fireEvent, renderWithMantine, screen, within } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { ParsonsBlocksManager } from "./ParsonsBlocksManager";

vi.mock("@/components/ui/Announcer", async (importActual) => ({
  ...(await importActual<typeof import("@/components/ui/Announcer")>()),
  announce: vi.fn()
}));

// jsdom lays nothing out, so tests call the drag handlers as dnd-kit would.
const dnd = vi.hoisted(() => ({ props: {} as DndContextProps }));

vi.mock("@dnd-kit/core", async (importActual) => {
  const actual = await importActual<typeof import("@dnd-kit/core")>();

  return {
    ...actual,
    DndContext: (props: DndContextProps) => {
      dnd.props = props;
      return <actual.DndContext {...props} />;
    },
    // The real one waits for a drag that it can measure.
    DragOverlay: ({ children }: DragOverlayProps) => <div data-testid="overlay">{children}</div>
  };
});

vi.mock(
  "@components/routes/AssignmentBuilder/components/exercises/components/TipTap/Editor",
  () => ({
    Editor: ({ content }: { content: string }) => <div data-testid="editor">{content}</div>
  })
);

vi.mock("../ParsonsCodeHighlighter", () => ({
  ParsonsCodeHighlighter: ({ code }: { code: string }) => <div data-testid="monaco">{code}</div>
}));

const blocks: ParsonsBlock[] = [
  { id: "b1", content: "print(1)", indent: 0 },
  { id: "b2", content: "print(2)", indent: 0 }
];

const baseProps = {
  blocks,
  onChange: vi.fn(),
  language: ""
};

describe("ParsonsBlocksManager", () => {
  it("appends a new block when the dashed add row is clicked", async () => {
    const onChange = vi.fn();

    renderWithMantine(<ParsonsBlocksManager {...baseProps} onChange={onChange} />);

    await userEvent.click(screen.getByRole("button", { name: "Add block" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0];

    expect(updated).toHaveLength(3);
    expect(updated.slice(0, 2)).toEqual(blocks);
    expect(updated[2]).toMatchObject({ content: "", indent: 0 });
  });

  it("calls onAddBlock instead of onChange when provided", async () => {
    const onAddBlock = vi.fn();
    const onChange = vi.fn();

    renderWithMantine(
      <ParsonsBlocksManager {...baseProps} onChange={onChange} onAddBlock={onAddBlock} />
    );

    await userEvent.click(screen.getByRole("button", { name: "Add block" }));

    expect(onAddBlock).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("pluralizes the stats bar labels by count", () => {
    const single: ParsonsBlock[] = [{ id: "b1", content: "print(1)", indent: 0 }];
    const { unmount } = renderWithMantine(<ParsonsBlocksManager {...baseProps} blocks={single} />);

    expect(screen.getByText("block")).toBeInTheDocument();
    expect(screen.getByText("solution")).toBeInTheDocument();
    expect(screen.queryByText("blocks")).not.toBeInTheDocument();

    unmount();
    renderWithMantine(<ParsonsBlocksManager {...baseProps} />);

    expect(screen.getByText("blocks")).toBeInTheDocument();
    expect(screen.getByText("solutions")).toBeInTheDocument();
  });

  it("shows the empty state with its own add button and no add row when there are no blocks", () => {
    renderWithMantine(<ParsonsBlocksManager {...baseProps} blocks={[]} />);

    expect(screen.getByText("No code blocks yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Add your first block/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add block" })).not.toBeInTheDocument();
  });

  describe("dragging", () => {
    const INDENT_WIDTH = 39;
    const single = (id: string, indent = 0): ParsonsBlock => ({ id, content: id, indent });
    const inGroup = (id: string, groupId: string, indent = 0): ParsonsBlock => ({
      ...single(id, indent),
      groupId
    });

    const drag = (
      initial: ParsonsBlock[],
      activeId: string,
      { overId, deltaX }: { overId?: string; deltaX?: number }
    ): ParsonsBlock[] => {
      const onChange = vi.fn();
      const active = { id: activeId, data: { current: {} } };

      renderWithMantine(
        <ParsonsBlocksManager {...baseProps} blocks={initial} onChange={onChange} />
      );
      act(() => dnd.props.onDragStart?.({ active } as never));
      if (deltaX !== undefined) {
        act(() => dnd.props.onDragMove?.({ active, delta: { x: deltaX, y: 0 } } as never));
      }
      act(() => dnd.props.onDragEnd?.({ active, over: overId ? { id: overId } : null } as never));

      expect(onChange).toHaveBeenCalledTimes(1);
      return onChange.mock.calls[0][0];
    };
    const idsOf = (result: ParsonsBlock[]) => result.map((b) => b.id).join(" ");

    it.each([
      ["a block down", [single("a"), single("b"), single("c")], "a", "b", "b a c"],
      ["a block up", [single("a"), single("b"), single("c")], "c", "a", "c a b"],
      [
        "a group up, together",
        [single("a"), single("b"), inGroup("g1", "g"), inGroup("g2", "g")],
        "g1",
        "b",
        "a g1 g2 b"
      ],
      [
        "a block above a group",
        [inGroup("g1", "g"), inGroup("g2", "g"), single("a")],
        "a",
        "g2",
        "a g1 g2"
      ]
    ])("moves %s", (_name, initial, activeId, overId, expected) => {
      expect(idsOf(drag(initial, activeId, { overId }))).toBe(expected);
    });

    it("keeps the order when the block is dropped outside the list or on itself", () => {
      const initial = [single("a"), single("b")];

      expect(drag(initial, "a", {})).toEqual(initial);
    });

    it("indents a block dragged sideways onto a guide", () => {
      const result = drag([single("a"), single("b")], "b", { deltaX: INDENT_WIDTH + 5 });

      expect(result.map((b) => b.indent)).toEqual([0, 1]);
    });

    it("keeps the indent when the block is dropped between guides", () => {
      const result = drag([single("a", 1), single("b", 1)], "b", { deltaX: INDENT_WIDTH / 2 });

      expect(result.map((b) => b.indent)).toEqual([1, 1]);
    });

    it("moves and indents a whole group", () => {
      const result = drag([single("a"), inGroup("g1", "g"), inGroup("g2", "g")], "g1", {
        overId: "a",
        deltaX: INDENT_WIDTH
      });

      expect(result.map((b) => [b.id, b.indent])).toEqual([
        ["g1", 1],
        ["g2", 1],
        ["a", 0]
      ]);
    });

    it("highlights the guide the block would snap to", () => {
      const { container } = renderWithMantine(<ParsonsBlocksManager {...baseProps} />);
      const active = { id: "b2", data: { current: {} } };
      const highlighted = () => container.querySelectorAll('[class*="indentGuideHighlighted"]');

      act(() => dnd.props.onDragStart?.({ active } as never));
      act(() => dnd.props.onDragMove?.({ active, delta: { x: INDENT_WIDTH, y: 0 } } as never));
      expect(highlighted()).toHaveLength(1);
      expect(highlighted()[0]).toHaveStyle({ left: `${INDENT_WIDTH}px` });

      act(() => dnd.props.onDragEnd?.({ active, over: null } as never));
      expect(highlighted()).toHaveLength(0);
    });
  });

  it("shows a preview of the dragged line until it is dropped", () => {
    renderWithMantine(<ParsonsBlocksManager {...baseProps} />);
    const active = { id: "b2", data: { current: {} } };
    const overlay = screen.getByTestId("overlay");

    expect(overlay).toBeEmptyDOMElement();
    act(() => dnd.props.onDragStart?.({ active } as never));
    expect(within(overlay).getByDisplayValue("print(2)")).toBeInTheDocument();
    act(() => dnd.props.onDragEnd?.({ active, over: null } as never));
    expect(overlay).toBeEmptyDOMElement();
  });

  it("keeps the elements that the tour points at", () => {
    const { container } = renderWithMantine(<ParsonsBlocksManager {...baseProps} />);
    const markers = [...container.querySelectorAll("[data-tour]")].map((element) =>
      element.getAttribute("data-tour")
    );

    expect(markers).toEqual(
      expect.arrayContaining([
        "blocks-manager",
        "stats-bar",
        "blocks-workspace",
        "first-block",
        "add-block-btn"
      ])
    );
  });

  it("moves a line from its handle's menu", async () => {
    const onChange = vi.fn();

    renderWithMantine(<ParsonsBlocksManager {...baseProps} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Reorder line 1" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Move down" }));

    expect(onChange).toHaveBeenCalledWith([blocks[1], blocks[0]]);
  });

  it("names blocks by their place and content in drag announcements", () => {
    renderWithMantine(<ParsonsBlocksManager {...baseProps} />);

    const { announcements, screenReaderInstructions } = dnd.props.accessibility!;
    const said = announcements!.onDragStart({ active: { id: "b2" } } as never);

    expect(said).toMatch(/^Picked up .*2.*print\(2\).*, position 2 of 2\.$/);
    expect(screenReaderInstructions!.draggable).toContain("move this line");
  });

  it("announces a move from the menu", async () => {
    const Editor = () => {
      const [value, setValue] = useState(blocks);

      return <ParsonsBlocksManager {...baseProps} blocks={value} onChange={setValue} />;
    };

    renderWithMantine(<Editor />);
    fireEvent.click(screen.getByRole("button", { name: "Reorder line 1" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Move down" }));

    expect(vi.mocked(announce).mock.lastCall![0]).toMatch(/print\(1\).* moved to position 2 of 2/);
  });

  it("changes blocks through their controls", async () => {
    const onChange = vi.fn();
    const tagged = { ...blocks[1], tag: "1" };

    renderWithMantine(
      <ParsonsBlocksManager
        {...baseProps}
        blocks={[blocks[0], tagged]}
        onChange={onChange}
        grader="dag"
        orderMode="custom"
      />
    );
    const lastChange = () => onChange.mock.lastCall![0][1];

    fireEvent.change(screen.getByDisplayValue("print(2)"), { target: { value: "x" } });
    expect(onChange).toHaveBeenLastCalledWith([blocks[0], { ...tagged, content: "x" }]);

    await userEvent.click(screen.getAllByRole("button", { name: "Block options" })[1]);
    fireEvent.change(await screen.findByLabelText("Tag"), { target: { value: "t" } });
    expect(lastChange()).toEqual({ ...tagged, tag: "t" });
    fireEvent.change(screen.getByLabelText(/^Depends on/), { target: { value: "0" } });
    expect(lastChange()).toEqual({ ...tagged, depends: ["0"] });
    fireEvent.change(screen.getByLabelText("Position"), { target: { value: "5" } });
    expect(lastChange()).toEqual({ ...tagged, displayOrder: 5 });
    await userEvent.click(screen.getByRole("switch", { name: "Distractor block" }));
    expect(lastChange()).toMatchObject({ isDistractor: true });
    await userEvent.click(screen.getByRole("button", { name: "Add alternative" }));
    expect(onChange.mock.lastCall![0]).toHaveLength(3);
  });

  it("draws a group as one line that its first block controls", async () => {
    const onChange = vi.fn();
    const group: ParsonsBlock[] = [
      { id: "g1", content: "one", indent: 1, groupId: "g", isCorrect: true },
      { id: "g2", content: "two", indent: 1, groupId: "g", isCorrect: false }
    ];
    const { container } = renderWithMantine(
      <ParsonsBlocksManager {...baseProps} blocks={[blocks[0], ...group]} onChange={onChange} />
    );
    const line = container.querySelector<HTMLElement>('[data-group-id="g"]:not(.sortable-block)')!;

    expect(line).toHaveStyle({ marginLeft: "39px" });
    expect(line.querySelectorAll(".sortable-block")).toHaveLength(2);
    expect(within(line).getAllByRole("button", { name: "Block options" })).toHaveLength(1);
    expect(within(line).getByRole("button", { name: "Reorder line 2" })).toBeInTheDocument();
    expect(screen.getByText("group")).toBeInTheDocument();

    await userEvent.click(within(line).getAllByRole("checkbox")[1]);
    expect(onChange).toHaveBeenCalledWith([
      blocks[0],
      { ...group[0], isCorrect: false },
      { ...group[1], isCorrect: true }
    ]);
  });
});
