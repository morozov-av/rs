import userEvent from "@testing-library/user-event";

import { fireEvent, renderWithMantine, screen } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockControls } from "../../utils/getBlockControls";

import { BlockOptionsPanel } from "./BlockOptionsPanel";

type PanelProps = Parameters<typeof BlockOptionsPanel>[0];

const block: ParsonsBlock = { id: "b1", content: "x = 1", indent: 0 };

const noControls: BlockControls = {
  placement: "menu",
  distractor: false,
  paired: false,
  tag: false,
  depends: false,
  order: false,
  explanation: false,
  alternative: false
};

const setup = (controls: Partial<BlockControls>, props: Partial<PanelProps> = {}) => {
  const handlers = {
    onDistractorChange: vi.fn(),
    onPairedChange: vi.fn(),
    onTagChange: vi.fn(),
    onDependsChange: vi.fn(),
    onOrderChange: vi.fn(),
    onAddAlternative: vi.fn(),
    onToggleExplanation: vi.fn()
  };

  renderWithMantine(
    <BlockOptionsPanel
      block={block}
      blockIndex={1}
      controls={{ ...noControls, ...controls }}
      allTags={[]}
      isExplanationShown={false}
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

describe("BlockOptionsPanel", () => {
  it("shows only the sections its controls call for, with a divider between them", () => {
    setup({ distractor: true, order: true, explanation: true });

    expect(screen.getByText("Block type")).toBeInTheDocument();
    expect(screen.getByText("Display order")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add explanation" })).toBeInTheDocument();
    expect(screen.queryByText("DAG configuration")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add alternative" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("separator")).toHaveLength(2);
  });

  it("has no divider around a lone section", () => {
    setup({ alternative: true });

    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it.each([
    [undefined, true],
    [true, false]
  ])("flips the block type when isDistractor is %s", async (isDistractor, next) => {
    const { onDistractorChange } = setup(
      { distractor: true },
      { block: { ...block, isDistractor } }
    );
    const toggle = screen.getByRole("switch", { name: "Distractor block" });

    expect(toggle).toHaveAttribute("aria-checked", String(Boolean(isDistractor)));
    await userEvent.click(toggle);
    expect(onDistractorChange).toHaveBeenCalledWith(next);
  });

  it("reports pairing", async () => {
    const { onPairedChange } = setup({ distractor: true, paired: true });

    await userEvent.click(screen.getByRole("checkbox", { name: "Pair with block above" }));
    expect(onPairedChange).toHaveBeenCalledWith(true);
  });

  it("shows a solution block as unpaired, whatever it was paired with before", () => {
    setup({ distractor: true, paired: true }, { block: { ...block, pairedWithBlockAbove: true } });

    expect(screen.getByRole("checkbox", { name: "Pair with block above" })).not.toBeChecked();
  });

  it("edits the tag, and lists the other blocks' tags as dependencies", () => {
    const { onTagChange, onDependsChange } = setup(
      { tag: true, depends: true },
      { block: { ...block, tag: "b", depends: ["a", "c"] }, allTags: ["a", "b", "c"] }
    );
    const depends = screen.getByLabelText(/^Depends on/);

    expect(screen.getByText("(a, c)")).toBeInTheDocument();
    expect(depends).toHaveValue("a, c");
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "z" } });
    fireEvent.change(depends, { target: { value: " a ,, z" } });

    expect(onTagChange).toHaveBeenCalledWith("z");
    expect(onDependsChange).toHaveBeenCalledWith(["a", "z"]);
  });

  it("clears the dependencies when the field is emptied", () => {
    const { onDependsChange } = setup({ depends: true }, { block: { ...block, depends: ["a"] } });

    fireEvent.change(screen.getByLabelText(/^Depends on/), { target: { value: "" } });
    expect(onDependsChange).toHaveBeenCalledWith([]);
  });

  it("shows position 0 as a value and no position as empty", () => {
    setup({ order: true }, { block: { ...block, displayOrder: 0 } });
    expect(screen.getByLabelText("Position")).toHaveValue("0");
  });

  it("reads the position as a number, and anything else as 0", () => {
    const { onOrderChange } = setup({ order: true });
    const position = screen.getByLabelText("Position");

    expect(position).toHaveValue("");
    fireEvent.change(position, { target: { value: "4" } });
    fireEvent.change(position, { target: { value: "x" } });
    expect(onOrderChange.mock.calls).toEqual([[4], [0]]);
  });

  it("runs its actions", async () => {
    const { onAddAlternative, onToggleExplanation } = setup({
      alternative: true,
      explanation: true
    });

    await userEvent.click(screen.getByRole("button", { name: "Add alternative" }));
    await userEvent.click(screen.getByRole("button", { name: "Add explanation" }));
    expect(onAddAlternative).toHaveBeenCalledTimes(1);
    expect(onToggleExplanation).toHaveBeenCalledTimes(1);
  });

  it("marks a block that has an explanation, and offers to hide an open one", () => {
    setup(
      { explanation: true },
      { block: { ...block, explanation: "because" }, isExplanationShown: true }
    );

    expect(screen.getByRole("button", { name: /^Hide explanation/ })).toHaveTextContent("1");
  });
});
