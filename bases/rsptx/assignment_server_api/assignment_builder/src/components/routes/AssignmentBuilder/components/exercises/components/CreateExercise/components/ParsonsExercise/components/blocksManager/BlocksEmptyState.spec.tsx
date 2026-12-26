import userEvent from "@testing-library/user-event";

import { renderWithMantine, screen } from "@/test/renderWithMantine";

import { BlocksEmptyState } from "./BlocksEmptyState";

describe("BlocksEmptyState", () => {
  it("offers to add the first block", async () => {
    const onAdd = vi.fn();

    renderWithMantine(<BlocksEmptyState onAdd={onAdd} />);
    const button = screen.getByRole("button", { name: "Add your first block" });

    expect(screen.getByText("No code blocks yet")).toBeInTheDocument();
    expect(button).toHaveAttribute("data-tour", "add-block-btn");

    await userEvent.click(button);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});
