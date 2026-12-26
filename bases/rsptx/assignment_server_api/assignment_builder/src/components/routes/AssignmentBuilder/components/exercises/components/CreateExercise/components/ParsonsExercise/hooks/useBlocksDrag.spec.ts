import { DragEndEvent, DragMoveEvent, DragStartEvent } from "@dnd-kit/core";
import { act, renderHook } from "@testing-library/react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { INDENT_WIDTH } from "../utils/indentation";

import { useBlocksDrag } from "./useBlocksDrag";

const a: ParsonsBlock = { id: "a", content: "a", indent: 0 };
const g1: ParsonsBlock = { id: "g1", content: "g1", indent: 1, groupId: "g" };
const g2: ParsonsBlock = { ...g1, id: "g2" };

const setup = (blocks = [a, g1, g2]) => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useBlocksDrag(blocks, onChange));
  const current = () => result.current;

  return {
    onChange,
    drag: current,
    start: (id: string) =>
      act(() => current().dndProps.onDragStart({ active: { id } } as DragStartEvent)),
    move: (x: number) =>
      act(() => current().dndProps.onDragMove({ delta: { x, y: 0 } } as DragMoveEvent)),
    end: (overId?: string) =>
      act(() =>
        current().dndProps.onDragEnd({ over: overId ? { id: overId } : null } as DragEndEvent)
      )
  };
};

describe("useBlocksDrag", () => {
  it("drags nothing at first", () => {
    const { drag } = setup();

    expect(drag()).toMatchObject({ dragged: null, highlightedIndent: null, maxIndent: 2 });
  });

  it("picks up a block that stands alone", () => {
    const { drag, start } = setup();

    start("a");
    expect(drag().dragged).toMatchObject({ activeId: "a", line: [a] });
  });

  it("picks up a whole group", () => {
    const { drag, start } = setup();

    start("g2");
    expect(drag().dragged).toMatchObject({ activeId: "g2", line: [g1, g2] });
  });

  it("limits the indent by the blocks that are not dragged", () => {
    const { drag, start } = setup([a, { ...a, id: "b", indent: 3 }]);

    start("b");
    expect(drag().maxIndent).toBe(1);
  });

  it("highlights the guide to snap to, and none between guides", () => {
    const { drag, start, move } = setup();

    start("a");
    move(INDENT_WIDTH);
    expect(drag().highlightedIndent).toBe(1);
    move(INDENT_WIDTH / 2);
    expect(drag().highlightedIndent).toBeNull();
  });

  it("moves and indents the line, then ends the drag", () => {
    const { drag, start, move, end, onChange } = setup();

    start("g1");
    move(INDENT_WIDTH);
    end("a");

    expect(onChange).toHaveBeenCalledExactlyOnceWith([
      { ...g1, indent: 2 },
      { ...g2, indent: 2 },
      a
    ]);
    expect(drag()).toMatchObject({ dragged: null, highlightedIndent: null });
  });

  it("keeps the indent when no guide is highlighted", () => {
    const { start, end, onChange } = setup();

    start("g1");
    end("a");

    expect(onChange).toHaveBeenCalledExactlyOnceWith([g1, g2, a]);
  });

  it("only indents when the line is dropped outside the blocks", () => {
    const { start, move, end, onChange } = setup();

    start("a");
    move(INDENT_WIDTH);
    end();

    expect(onChange).toHaveBeenCalledExactlyOnceWith([{ ...a, indent: 1 }, g1, g2]);
  });

  it("ignores events when nothing is dragged", () => {
    const { drag, move, end, onChange } = setup();

    move(INDENT_WIDTH);
    end("a");

    expect(drag().highlightedIndent).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("drags with a pointer and a keyboard", () => {
    const { drag } = setup();

    expect(drag().dndProps.sensors.map(({ sensor }) => sensor.name)).toEqual([
      "PointerSensor",
      "KeyboardSensor"
    ]);
  });
});
