import { getMaxIndent, INDENT_WIDTH, snapIndent } from "./indentation";

const block = (id: string, indent: number) => ({ id, content: id, indent });

describe("getMaxIndent", () => {
  it("goes one level past the deepest block", () => {
    expect(getMaxIndent([block("a", 0), block("b", 2)])).toBe(3);
  });

  it("leaves out the dragged block", () => {
    expect(getMaxIndent([block("a", 0), block("b", 2)], "b")).toBe(1);
  });

  it("stops at ten levels", () => {
    expect(getMaxIndent([block("a", 10)])).toBe(10);
  });

  it("allows no indent without other blocks", () => {
    expect(getMaxIndent([])).toBe(0);
    expect(getMaxIndent([block("a", 4)], "a")).toBe(0);
  });
});

describe("snapIndent", () => {
  it.each([
    ["stays on its guide", 1, 0, 1],
    ["snaps to the next guide", 1, INDENT_WIDTH, 2],
    ["snaps to the previous guide", 1, -INDENT_WIDTH, 0],
    ["snaps from just within reach", 0, INDENT_WIDTH - 11, 1],
    ["doesn't snap from just out of reach", 0, INDENT_WIDTH - 12, null],
    ["doesn't snap left of the first guide", 0, -INDENT_WIDTH, null],
    ["doesn't snap past the last guide", 3, INDENT_WIDTH, null]
  ])("%s", (_name, indent, deltaX, expected) => {
    expect(snapIndent(indent, deltaX, 3)).toBe(expected);
  });
});
