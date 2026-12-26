import userEvent from "@testing-library/user-event";

import { renderWithMantine, screen, waitFor } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockControls } from "../../utils/getBlockControls";

import { BlockActions } from "./BlockActions";

type ActionsProps = Parameters<typeof BlockActions>[0];

const block: ParsonsBlock = { id: "b1", content: "x = 1", indent: 0 };

const controls: BlockControls = {
  placement: "menu",
  distractor: true,
  paired: false,
  tag: false,
  depends: false,
  order: false,
  explanation: true,
  alternative: true
};

const setup = (props: Partial<ActionsProps> = {}) => {
  const handlers = {
    onAddAlternative: vi.fn(),
    onToggleExplanation: vi.fn(),
    onRemove: vi.fn()
  };

  renderWithMantine(
    <BlockActions
      block={block}
      blockIndex={1}
      controls={controls}
      allTags={[]}
      isExplanationShown={false}
      onDistractorChange={vi.fn()}
      onPairedChange={vi.fn()}
      onTagChange={vi.fn()}
      onDependsChange={vi.fn()}
      onOrderChange={vi.fn()}
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

describe("BlockActions", () => {
  it("opens and closes the options menu", async () => {
    setup();
    const trigger = screen.getByRole("button", { name: "Block options" });

    expect(screen.queryByText("Block type")).not.toBeInTheDocument();
    await userEvent.click(trigger);
    expect(await screen.findByText("Block type")).toBeInTheDocument();
    await userEvent.click(trigger);
    await waitFor(() => expect(screen.queryByText("Block type")).not.toBeInTheDocument());
  });

  it.each([
    ["Add alternative", "onAddAlternative"],
    ["Add explanation", "onToggleExplanation"]
  ] as const)("runs %s from the menu and closes it", async (name, handler) => {
    const handlers = setup();

    await userEvent.click(screen.getByRole("button", { name: "Block options" }));
    await userEvent.click(await screen.findByRole("button", { name }));

    expect(handlers[handler]).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText("Block type")).not.toBeInTheDocument());
  });

  it("puts the actions beside the block instead of in a menu when they are inline", async () => {
    const { onAddAlternative, onToggleExplanation } = setup({
      controls: { ...controls, placement: "inline" }
    });

    expect(screen.queryByRole("button", { name: "Block options" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add alternative" }));
    await userEvent.click(screen.getByRole("button", { name: "Add explanation" }));
    expect(onAddAlternative).toHaveBeenCalledTimes(1);
    expect(onToggleExplanation).toHaveBeenCalledTimes(1);
  });

  it("offers to hide an explanation that is shown", () => {
    setup({ controls: { ...controls, placement: "inline" }, isExplanationShown: true });

    expect(screen.getByRole("button", { name: "Hide explanation" })).toBeInTheDocument();
  });

  it("always lets the block be removed", async () => {
    const { onRemove } = setup({
      controls: { ...controls, distractor: false, placement: "none" }
    });

    expect(screen.getAllByRole("button")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Remove block 2" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
