import userEvent from "@testing-library/user-event";

import { renderWithMantine, screen } from "@/test/renderWithMantine";

import { SplitOverlay } from "./SplitOverlay";

describe("SplitOverlay", () => {
  it("sits on the boundary without covering the editor", () => {
    renderWithMantine(<SplitOverlay boundary={{ lineIndex: 2, offsetY: 41 }} onSplit={vi.fn()} />);

    expect(document.querySelector(".line-divider")).toHaveStyle({
      top: "41px",
      pointerEvents: "none"
    });
  });

  it("splits before the boundary's line", async () => {
    const onSplit = vi.fn();
    // jsdom has no stylesheet to turn pointer events back on for the button.
    const user = userEvent.setup({ pointerEventsCheck: 0 });

    renderWithMantine(<SplitOverlay boundary={{ lineIndex: 2, offsetY: 41 }} onSplit={onSplit} />);
    await user.click(screen.getByRole("button", { name: "Split block" }));

    expect(onSplit).toHaveBeenCalledWith(2);
  });
});
