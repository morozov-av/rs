import { fireEvent, renderWithMantine, screen } from "@/test/renderWithMantine";

import { BlockContentEditor } from "./BlockContentEditor";

interface EditorProps {
  content?: string;
  code?: string;
  placeholder?: string;
  ariaLabel: string;
  onChange: (value: string) => void;
}

vi.mock(
  "@components/routes/AssignmentBuilder/components/exercises/components/TipTap/Editor",
  () => ({
    Editor: ({ content, ariaLabel, onChange }: EditorProps) => (
      <textarea
        data-testid="rich-text"
        aria-label={ariaLabel}
        value={content}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  })
);

vi.mock("../ParsonsCodeHighlighter", () => ({
  ParsonsCodeHighlighter: ({ code, placeholder, ariaLabel, onChange }: EditorProps) => (
    <div className="monaco-editor">
      <textarea
        data-testid="code"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={code}
        onChange={(e) => onChange(e.target.value)}
      />
      {code?.split("\n").map((line, index) => (
        <div key={index} className="view-line">
          {line}
        </div>
      ))}
    </div>
  )
}));

const baseProps = { content: "a = 1", blockNumber: 3, onChange: vi.fn() };

describe("BlockContentEditor", () => {
  it.each([
    ["text", "rich-text", "Block 3"],
    ["python", "code", "Code for block 3"]
  ])("edits %s blocks in the %s editor", (language, testId, label) => {
    const onChange = vi.fn();

    renderWithMantine(
      <BlockContentEditor {...baseProps} language={language} onChange={onChange} />
    );

    const editor = screen.getByTestId(testId);

    expect(editor).toHaveValue("a = 1");
    expect(editor).toHaveAttribute("aria-label", label);
    fireEvent.change(editor, { target: { value: "a = 2" } });
    expect(onChange).toHaveBeenCalledWith("a = 2");
  });

  it("names the language in the code editor's placeholder", () => {
    renderWithMantine(<BlockContentEditor {...baseProps} language="java" />);

    expect(screen.getByPlaceholderText("Enter java code…")).toBeInTheDocument();
  });

  it("falls back to a plain field until a language is chosen", () => {
    const onChange = vi.fn();

    renderWithMantine(<BlockContentEditor {...baseProps} language="" onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText("Enter code…"), { target: { value: "b" } });

    expect(onChange).toHaveBeenCalledWith("b");
  });

  it.each(["", "text", "python"])(
    "keeps presses in the editor from reaching the block (language %j)",
    (language) => {
      const onMouseDown = vi.fn();

      renderWithMantine(
        <div role="presentation" onMouseDown={onMouseDown}>
          <BlockContentEditor {...baseProps} language={language} />
        </div>
      );
      fireEvent.mouseDown(screen.getByRole("textbox"));

      expect(onMouseDown).not.toHaveBeenCalled();
    }
  );

  describe("splitting", () => {
    // jsdom puts every line at 0, so the pointer at 0 is on each boundary.
    const hover = () => fireEvent.mouseMove(screen.getByTestId("code"), { clientY: 0 });

    it("splits at the line under the pointer", () => {
      const onSplit = vi.fn();

      renderWithMantine(
        <BlockContentEditor
          {...baseProps}
          content={"a = 1\nb = 2"}
          language="python"
          onSplit={onSplit}
        />
      );
      hover();
      fireEvent.click(screen.getByRole("button", { name: "Split block" }));

      expect(onSplit).toHaveBeenCalledWith(1);
    });

    it("offers no split when the block can't be split", () => {
      renderWithMantine(
        <BlockContentEditor {...baseProps} content={"a = 1\nb = 2"} language="python" />
      );
      hover();

      expect(screen.queryByRole("button", { name: "Split block" })).not.toBeInTheDocument();
    });
  });
});
