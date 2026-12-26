import userEvent from "@testing-library/user-event";

import { fireEvent, renderWithMantine, screen } from "@/test/renderWithMantine";
import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { InlineDistractorControls } from "./InlineDistractorControls";

const solution: ParsonsBlock = { id: "b1", content: "x = 1", indent: 0 };
const distractor: ParsonsBlock = { ...solution, isDistractor: true };

const setup = (props: Partial<Parameters<typeof InlineDistractorControls>[0]> = {}) => {
  const onDistractorChange = vi.fn();
  const onPairedChange = vi.fn();

  renderWithMantine(
    <InlineDistractorControls
      block={solution}
      blockIndex={1}
      showPaired={false}
      onDistractorChange={onDistractorChange}
      onPairedChange={onPairedChange}
      {...props}
    />
  );
  return { onDistractorChange, onPairedChange };
};

describe("InlineDistractorControls", () => {
  it.each([
    ["S", "off", solution, true],
    ["D", "on", distractor, false]
  ])("shows %s with the switch %s, and flips it", async (letter, state, block, next) => {
    const { onDistractorChange } = setup({ block });
    const pill = screen.getByRole("switch", { name: "Block 2 is a distractor" });

    expect(pill).toHaveTextContent(letter);
    expect(pill).toHaveAttribute("aria-checked", String(state === "on"));
    await userEvent.click(pill);
    expect(onDistractorChange).toHaveBeenCalledWith(next);
  });

  it("flips from the keyboard", () => {
    const { onDistractorChange } = setup();

    fireEvent.keyDown(screen.getByRole("switch"), { key: " " });
    expect(onDistractorChange).toHaveBeenCalledWith(true);
  });

  it("offers pairing only when asked to", () => {
    setup({ block: distractor });
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it.each([
    [false, true],
    [true, false]
  ])("changes pairing from %s to %s", async (pairedWithBlockAbove, next) => {
    const { onPairedChange } = setup({
      block: { ...distractor, pairedWithBlockAbove },
      showPaired: true
    });
    const checkbox = screen.getByRole("checkbox", { name: "Pair block 2 with the block above" });

    expect(checkbox).toHaveProperty("checked", pairedWithBlockAbove);
    await userEvent.click(checkbox);
    expect(onPairedChange).toHaveBeenCalledWith(next);
  });
});
