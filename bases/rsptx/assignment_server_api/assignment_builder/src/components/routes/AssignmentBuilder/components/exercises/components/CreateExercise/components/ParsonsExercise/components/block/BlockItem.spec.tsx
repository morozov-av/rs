import { DraggableAttributes } from "@dnd-kit/core";
import { fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { renderWithMantine, screen } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockItem } from "./BlockItem";

vi.mock(
  "@components/routes/AssignmentBuilder/components/exercises/components/TipTap/Editor",
  () => ({
    Editor: ({ content }: { content: string }) => <div data-testid="editor">{content}</div>
  })
);

vi.mock("../ParsonsCodeHighlighter", () => ({
  // Monaco draws each line as a .view-line, which is what splitting measures.
  ParsonsCodeHighlighter: ({ code, ariaLabel }: { code: string; ariaLabel?: string }) => (
    <div data-testid="monaco" className="monaco-editor" aria-label={ariaLabel}>
      {code.split("\n").map((line, index) => (
        <div key={index} className="view-line">
          {line}
        </div>
      ))}
    </div>
  )
}));

const block: ParsonsBlock = { id: "b1", content: "print(1)", indent: 0 };

const baseProps = {
  block,
  language: "",
  indentWidth: 20,
  maxIndent: 4,
  blockWidth: 100,
  onContentChange: vi.fn(),
  onRemove: vi.fn()
};

describe("BlockItem", () => {
  it("renders the block content in the fallback text input", () => {
    renderWithMantine(<BlockItem {...baseProps} />);

    expect(screen.getByDisplayValue("print(1)")).toBeInTheDocument();
  });

  it("removes an empty block immediately", async () => {
    const onRemove = vi.fn();

    renderWithMantine(
      <BlockItem {...baseProps} block={{ id: "b1", content: "", indent: 0 }} onRemove={onRemove} />
    );

    await userEvent.click(
      screen.getByRole("button", { name: /^Remove (block|source item|target match)/ })
    );
    expect(onRemove).toHaveBeenCalledWith("b1");
  });

  it("asks for confirmation before removing a block with content", async () => {
    const onRemove = vi.fn();

    renderWithMantine(<BlockItem {...baseProps} onRemove={onRemove} />);

    await userEvent.click(
      screen.getByRole("button", { name: /^Remove (block|source item|target match)/ })
    );
    expect(onRemove).not.toHaveBeenCalled();

    expect(
      await screen.findByText("Remove this block? Its content can't be restored.")
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith("b1");
  });

  it("marks only the first block's remove button for the tour", () => {
    const { unmount } = renderWithMantine(<BlockItem {...baseProps} blockIndex={0} />);

    expect(screen.getByRole("button", { name: "Remove block 1" })).toHaveAttribute(
      "data-tour",
      "remove-block"
    );
    unmount();

    renderWithMantine(<BlockItem {...baseProps} blockIndex={1} />);
    expect(screen.getByRole("button", { name: "Remove block 2" })).not.toHaveAttribute("data-tour");
  });

  it("names the correct-answer checkbox after its block number", async () => {
    const onCorrectChange = vi.fn();

    renderWithMantine(
      <BlockItem
        {...baseProps}
        blockIndex={1}
        showCorrectCheckbox
        onCorrectChange={onCorrectChange}
      />
    );

    const checkbox = screen.getByRole("checkbox", { name: "Block 2 is a correct answer" });

    await userEvent.click(checkbox);
    expect(onCorrectChange).toHaveBeenCalledWith("b1", true);
  });

  it("names the inline paired checkbox after its block number", async () => {
    const onPairedChange = vi.fn();

    renderWithMantine(
      <BlockItem
        {...baseProps}
        block={{ ...block, isDistractor: true }}
        blockIndex={2}
        mode="simple"
        onDistractorChange={vi.fn()}
        onPairedChange={onPairedChange}
      />
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "Pair block 3 with the block above"
    });

    await userEvent.click(checkbox);
    expect(onPairedChange).toHaveBeenCalledWith("b1", true);
  });

  describe("content editor", () => {
    it("edits content in the fallback input when no language is set", () => {
      const onContentChange = vi.fn();

      renderWithMantine(<BlockItem {...baseProps} onContentChange={onContentChange} />);

      fireEvent.change(screen.getByDisplayValue("print(1)"), { target: { value: "print(2)" } });
      expect(onContentChange).toHaveBeenCalledWith("b1", "print(2)");
    });

    it("uses the rich text editor for text blocks", () => {
      renderWithMantine(<BlockItem {...baseProps} language="text" />);

      expect(screen.getByTestId("editor")).toHaveTextContent("print(1)");
      expect(screen.queryByTestId("monaco")).not.toBeInTheDocument();
    });

    it("uses the code editor for code blocks and names it after the block number", () => {
      renderWithMantine(<BlockItem {...baseProps} language="python" blockIndex={1} />);

      expect(screen.getByTestId("monaco")).toHaveAttribute("aria-label", "Code for block 2");
      expect(screen.queryByTestId("editor")).not.toBeInTheDocument();
    });

    it.each(["", "text", "python"])(
      "keeps the same editor element when the content changes (language %j)",
      (language) => {
        const findEditor = () =>
          language === ""
            ? screen.getByRole("textbox")
            : screen.getByTestId(language === "text" ? "editor" : "monaco");

        const { rerender } = renderWithMantine(<BlockItem {...baseProps} language={language} />);
        const before = findEditor();

        rerender(
          <BlockItem {...baseProps} language={language} block={{ ...block, content: "changed" }} />
        );
        expect(findEditor()).toBe(before);
      }
    );
  });

  describe("splitting", () => {
    const LINE_HEIGHT = 20;
    let scrolledBy = 0;
    const multiline: ParsonsBlock = { id: "b1", content: "a = 1\nb = 2\nc = 3", indent: 0 };

    beforeEach(() => {
      scrolledBy = 0;
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
        this: HTMLElement
      ) {
        const index = this.classList.contains("view-line")
          ? Array.from(this.parentElement!.children).indexOf(this)
          : 0;
        const scrolled = this.classList.contains("view-line") ? scrolledBy : 0;

        return new DOMRect(0, index * LINE_HEIGHT - scrolled, 100, LINE_HEIGHT);
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const hoverAt = (clientY: number) =>
      fireEvent.mouseMove(screen.getByTestId("monaco"), { clientX: 10, clientY });

    it("offers a split at the line boundary under the pointer", async () => {
      const onSplitBlock = vi.fn();

      renderWithMantine(
        <BlockItem {...baseProps} block={multiline} language="python" onSplitBlock={onSplitBlock} />
      );

      expect(screen.queryByRole("button", { name: "Split block" })).not.toBeInTheDocument();
      hoverAt(LINE_HEIGHT * 2 + 1);
      fireEvent.click(screen.getByRole("button", { name: "Split block" }));

      expect(onSplitBlock).toHaveBeenCalledWith("b1", 2);
    });

    it("hides the split button away from a boundary and when the pointer leaves", () => {
      renderWithMantine(
        <BlockItem {...baseProps} block={multiline} language="python" onSplitBlock={vi.fn()} />
      );

      hoverAt(LINE_HEIGHT);
      expect(screen.getByRole("button", { name: "Split block" })).toBeInTheDocument();
      hoverAt(LINE_HEIGHT * 3 + 1);
      expect(screen.queryByRole("button", { name: "Split block" })).not.toBeInTheDocument();

      hoverAt(LINE_HEIGHT);
      fireEvent.mouseLeave(screen.getByTestId("monaco").parentElement!);
      expect(screen.queryByRole("button", { name: "Split block" })).not.toBeInTheDocument();
    });

    it("keeps the split button on its boundary while scrolling", () => {
      renderWithMantine(
        <BlockItem {...baseProps} block={multiline} language="python" onSplitBlock={vi.fn()} />
      );
      hoverAt(LINE_HEIGHT);

      const divider = document.querySelector(".line-divider");

      expect(divider).toHaveStyle({ top: "20px" });
      scrolledBy = 4;
      fireEvent.scroll(window);
      expect(divider).toHaveStyle({ top: "16px" });
    });

    it.each([
      ["a one-line block", { block }],
      ["a block with alternatives", { hasAlternatives: true }],
      ["a block being dragged", { isDragging: true }],
      ["a block that can't be split", { onSplitBlock: undefined }]
    ])("does not offer a split for %s", (_name, props) => {
      renderWithMantine(
        <BlockItem
          {...baseProps}
          block={multiline}
          language="python"
          onSplitBlock={vi.fn()}
          {...props}
        />
      );

      hoverAt(LINE_HEIGHT);
      expect(screen.queryByRole("button", { name: "Split block" })).not.toBeInTheDocument();
    });
  });

  describe("drag handle", () => {
    const attributes = { "aria-describedby": "dnd-help" } as DraggableAttributes;

    it("names the handle after its line and passes the drag attributes on", () => {
      renderWithMantine(
        <BlockItem
          {...baseProps}
          blockIndex={0}
          dragHandleProps={{ attributes, listeners: {} }}
          reorder={{ index: 2, count: 4, onMove: vi.fn() }}
        />
      );

      expect(screen.getByRole("button", { name: "Reorder line 3" })).toHaveAttribute(
        "aria-describedby",
        "dnd-help"
      );
    });

    it("has no handle when the block can't be reordered on its own", () => {
      renderWithMantine(
        <BlockItem
          {...baseProps}
          showDragHandle={false}
          dragHandleProps={{ attributes, listeners: {} }}
          reorder={{ index: 0, count: 1, onMove: vi.fn() }}
        />
      );

      expect(screen.queryByRole("button", { name: /^Reorder line/ })).not.toBeInTheDocument();
    });
  });

  describe("enhanced mode options", () => {
    const enhancedProps = {
      ...baseProps,
      blockIndex: 1,
      onDistractorChange: vi.fn(),
      onPairedChange: vi.fn(),
      onExplanationChange: vi.fn(),
      onAddAlternative: vi.fn(),
      onTagChange: vi.fn(),
      onDependsChange: vi.fn(),
      onOrderChange: vi.fn()
    };

    const openOptions = () =>
      userEvent.click(screen.getByRole("button", { name: "Block options" }));

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("toggles the block type by click and by keyboard", async () => {
      renderWithMantine(<BlockItem {...enhancedProps} />);
      await openOptions();

      const toggle = await screen.findByRole("switch", { name: "Distractor block" });

      expect(toggle).not.toBeChecked();
      await userEvent.click(toggle);
      fireEvent.keyDown(toggle, { key: "Enter" });
      fireEvent.keyDown(toggle, { key: " " });

      expect(enhancedProps.onDistractorChange.mock.calls).toEqual([
        ["b1", true],
        ["b1", true],
        ["b1", true]
      ]);
    });

    it("makes a solution block a distractor when it is paired", async () => {
      renderWithMantine(<BlockItem {...enhancedProps} />);
      await openOptions();
      await userEvent.click(await screen.findByRole("checkbox", { name: "Pair with block above" }));

      expect(enhancedProps.onDistractorChange).toHaveBeenCalledWith("b1", true);
      expect(enhancedProps.onPairedChange).toHaveBeenCalledWith("b1", true);
    });

    it("does not offer pairing on the first block", async () => {
      renderWithMantine(<BlockItem {...enhancedProps} blockIndex={0} />);
      await openOptions();

      expect(await screen.findByRole("switch", { name: "Distractor block" })).toBeInTheDocument();
      expect(
        screen.queryByRole("checkbox", { name: "Pair with block above" })
      ).not.toBeInTheDocument();
    });

    it("edits the DAG tag and dependencies", async () => {
      renderWithMantine(
        <BlockItem
          {...enhancedProps}
          block={{ ...block, tag: "1" }}
          grader="dag"
          allTags={["0", "1", "2"]}
        />
      );
      await openOptions();

      expect(await screen.findByText("(0, 2)")).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "x" } });
      fireEvent.change(screen.getByLabelText(/^Depends on/), { target: { value: "0, ,2 " } });

      expect(enhancedProps.onTagChange).toHaveBeenCalledWith("b1", "x");
      expect(enhancedProps.onDependsChange).toHaveBeenCalledWith("b1", ["0", "2"]);
    });

    it.each([
      ["with the line grader", { grader: "line" as const }],
      ["on a distractor", { grader: "dag" as const, block: { ...block, isDistractor: true } }]
    ])("has no DAG fields %s", async (_name, props) => {
      renderWithMantine(<BlockItem {...enhancedProps} {...props} />);
      await openOptions();

      expect(await screen.findByText("Block type")).toBeInTheDocument();
      expect(screen.queryByText("DAG configuration")).not.toBeInTheDocument();
    });

    it("edits the display position only with a custom order", async () => {
      const { rerender } = renderWithMantine(<BlockItem {...enhancedProps} orderMode="custom" />);

      await openOptions();
      const position = await screen.findByLabelText("Position");

      fireEvent.change(position, { target: { value: "3" } });
      fireEvent.change(position, { target: { value: "abc" } });
      expect(enhancedProps.onOrderChange.mock.calls).toEqual([
        ["b1", 3],
        ["b1", 0]
      ]);

      rerender(<BlockItem {...enhancedProps} orderMode="random" />);
      expect(screen.queryByLabelText("Position")).not.toBeInTheDocument();
    });

    it("adds an alternative from the menu", async () => {
      renderWithMantine(<BlockItem {...enhancedProps} />);
      await openOptions();
      await userEvent.click(await screen.findByRole("button", { name: "Add alternative" }));

      expect(enhancedProps.onAddAlternative).toHaveBeenCalledWith("b1");
    });

    it("shows and edits the explanation", async () => {
      renderWithMantine(<BlockItem {...enhancedProps} />);
      expect(screen.queryByPlaceholderText(/^Block explanation/)).not.toBeInTheDocument();

      await openOptions();
      await userEvent.click(await screen.findByRole("button", { name: "Add explanation" }));
      fireEvent.change(screen.getByPlaceholderText(/^Block explanation/), {
        target: { value: "because" }
      });

      expect(enhancedProps.onExplanationChange).toHaveBeenCalledWith("b1", "because");
    });

    it("opens with the explanation shown when the block has one", () => {
      renderWithMantine(
        <BlockItem {...enhancedProps} block={{ ...block, explanation: "because" }} />
      );

      expect(screen.getByDisplayValue("because")).toBeInTheDocument();
    });

    it("keeps the options on the first alternative only", () => {
      const { rerender } = renderWithMantine(
        <BlockItem {...enhancedProps} hasAlternatives isFirstInLine />
      );

      expect(screen.getByRole("button", { name: "Block options" })).toBeInTheDocument();
      rerender(<BlockItem {...enhancedProps} hasAlternatives />);
      expect(screen.queryByRole("button", { name: "Block options" })).not.toBeInTheDocument();
    });
  });

  describe("simple mode", () => {
    const simpleProps = {
      ...baseProps,
      mode: "simple" as const,
      blockIndex: 0,
      onDistractorChange: vi.fn(),
      onPairedChange: vi.fn(),
      onExplanationChange: vi.fn(),
      onAddAlternative: vi.fn()
    };

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it("shows inline controls instead of the options menu", async () => {
      renderWithMantine(<BlockItem {...simpleProps} />);
      expect(screen.queryByRole("button", { name: "Block options" })).not.toBeInTheDocument();

      const pill = screen.getByRole("switch", { name: "Block 1 is a distractor" });

      expect(pill).toHaveTextContent("S");
      await userEvent.click(pill);
      fireEvent.keyDown(pill, { key: "Enter" });
      expect(simpleProps.onDistractorChange).toHaveBeenCalledTimes(2);

      await userEvent.click(screen.getByRole("button", { name: "Add alternative" }));
      expect(simpleProps.onAddAlternative).toHaveBeenCalledWith("b1");

      await userEvent.click(screen.getByRole("button", { name: "Add explanation" }));
      expect(screen.getByPlaceholderText(/^Block explanation/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Hide explanation" }));
      expect(screen.queryByPlaceholderText(/^Block explanation/)).not.toBeInTheDocument();
    });

    it("offers pairing only on a distractor after the first block", () => {
      const distractor = { ...block, isDistractor: true };
      const { rerender } = renderWithMantine(<BlockItem {...simpleProps} block={distractor} />);

      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
      rerender(<BlockItem {...simpleProps} block={distractor} blockIndex={1} />);
      expect(screen.getByRole("checkbox")).toBeInTheDocument();
      rerender(<BlockItem {...simpleProps} blockIndex={1} />);
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });
  });

  it("carries every tour anchor on the first block only", async () => {
    const allControls = {
      ...baseProps,
      block: { ...block, explanation: "because" },
      dragHandleProps: {},
      reorder: { index: 0, count: 2, onMove: vi.fn() },
      onDistractorChange: vi.fn(),
      onExplanationChange: vi.fn(),
      onTagChange: vi.fn(),
      onOrderChange: vi.fn()
    };
    const anchors = () =>
      Array.from(document.querySelectorAll("[data-tour]"), (el) => el.getAttribute("data-tour"));

    const simple = renderWithMantine(<BlockItem {...allControls} mode="simple" blockIndex={0} />);

    expect(anchors()).toEqual([
      "drag-handle",
      "distractor-pill",
      "remove-block",
      "explanation-row"
    ]);
    simple.unmount();

    const enhanced = renderWithMantine(
      <BlockItem {...allControls} grader="dag" orderMode="custom" blockIndex={0} />
    );

    await userEvent.click(screen.getByRole("button", { name: "Block options" }));
    await screen.findByText("Block type");
    expect(anchors()).toEqual(
      expect.arrayContaining(["block-type-toggle", "dag-config", "position-field"])
    );
    enhanced.unmount();

    renderWithMantine(<BlockItem {...allControls} mode="simple" blockIndex={1} />);
    expect(anchors()).toEqual([]);
  });
});
