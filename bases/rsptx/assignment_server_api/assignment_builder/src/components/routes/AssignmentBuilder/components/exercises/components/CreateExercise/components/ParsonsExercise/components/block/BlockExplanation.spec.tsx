import { fireEvent, renderWithMantine, screen } from "@/test/renderWithMantine";

import { BlockExplanation } from "./BlockExplanation";

describe("BlockExplanation", () => {
  it("shows the explanation and reports edits", () => {
    const onChange = vi.fn();

    renderWithMantine(<BlockExplanation explanation="because" onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("because"), { target: { value: "since" } });

    expect(onChange).toHaveBeenCalledWith("since");
  });

  it("is empty for a block with no explanation", () => {
    renderWithMantine(<BlockExplanation onChange={vi.fn()} />);

    expect(screen.getByPlaceholderText(/^Block explanation/)).toHaveValue("");
  });

  it("keeps presses in the field from reaching the block", () => {
    const onMouseDown = vi.fn();

    renderWithMantine(
      <div role="presentation" onMouseDown={onMouseDown}>
        <BlockExplanation onChange={vi.fn()} />
      </div>
    );
    fireEvent.mouseDown(screen.getByPlaceholderText(/^Block explanation/));

    expect(onMouseDown).not.toHaveBeenCalled();
  });

  it("is a tour stop on the first block only", () => {
    const { container, rerender } = renderWithMantine(
      <BlockExplanation blockIndex={0} onChange={vi.fn()} />
    );

    expect(container.querySelector('[data-tour="explanation-row"]')).toBeInTheDocument();
    rerender(<BlockExplanation blockIndex={1} onChange={vi.fn()} />);
    expect(container.querySelector("[data-tour]")).not.toBeInTheDocument();
  });
});
