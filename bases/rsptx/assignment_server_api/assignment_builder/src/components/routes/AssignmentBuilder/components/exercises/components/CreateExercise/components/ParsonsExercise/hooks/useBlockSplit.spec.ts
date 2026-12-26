import { act, fireEvent, renderHook } from "@testing-library/react";
import { MouseEvent } from "react";

import { useBlockSplit } from "./useBlockSplit";

const LINE_HEIGHT = 20;
const CONTAINER_TOP = 100;

/** An editor 100px down the page, whose lines move up as it scrolls. */
const buildEditor = (lineCount: number) => {
  const container = document.createElement("div");
  const editor = document.createElement("div");
  const position = { scrolledBy: 0 };

  editor.className = "monaco-editor";
  container.append(editor);
  container.getBoundingClientRect = () => new DOMRect(0, CONTAINER_TOP, 100, 200);

  for (let i = 0; i < lineCount; i++) {
    const line = document.createElement("div");

    line.className = "view-line";
    line.getBoundingClientRect = () =>
      new DOMRect(0, CONTAINER_TOP + i * LINE_HEIGHT - position.scrolledBy, 100, LINE_HEIGHT);
    editor.append(line);
  }

  return { container, position };
};

const setup = ({ content = "a\nb\nc", enabled = true, lineCount = 3 } = {}) => {
  const { container, position } = buildEditor(lineCount);
  const containerRef = { current: container };
  const hook = renderHook((props) => useBlockSplit({ containerRef, ...props }), {
    initialProps: { content, enabled }
  });
  const moveTo = (y: number) =>
    act(() => hook.result.current.handleMouseMove({ clientY: CONTAINER_TOP + y } as MouseEvent));

  return { ...hook, moveTo, position };
};

describe("useBlockSplit", () => {
  it("has no boundary before the pointer moves", () => {
    expect(setup().result.current.boundary).toBeNull();
  });

  it("finds the boundary under the pointer, measured from the container", () => {
    const { result, moveTo } = setup();

    moveTo(LINE_HEIGHT * 2 + 3);
    expect(result.current.boundary).toEqual({ lineIndex: 2, offsetY: LINE_HEIGHT * 2 });
  });

  it("clears the boundary when the pointer moves off it or leaves", () => {
    const { result, moveTo } = setup();

    moveTo(LINE_HEIGHT);
    moveTo(LINE_HEIGHT / 2);
    expect(result.current.boundary).toBeNull();

    moveTo(LINE_HEIGHT);
    act(() => result.current.handleMouseLeave());
    expect(result.current.boundary).toBeNull();
  });

  it("finds nothing when splitting is off", () => {
    const { result, moveTo } = setup({ enabled: false });

    moveTo(LINE_HEIGHT);
    expect(result.current.boundary).toBeNull();
  });

  it("finds nothing in one line of content, even when it wraps", () => {
    const { result, moveTo } = setup({ content: "one long line" });

    moveTo(LINE_HEIGHT);
    expect(result.current.boundary).toBeNull();
  });

  it("finds nothing in an editor that isn't Monaco", () => {
    const { result, moveTo } = setup({ lineCount: 0 });

    moveTo(LINE_HEIGHT);
    expect(result.current.boundary).toBeNull();
  });

  it("follows the boundary while scrolling, and keeps it once it is out of reach", () => {
    const { result, moveTo, position } = setup();

    moveTo(LINE_HEIGHT);
    position.scrolledBy = 6;
    fireEvent.scroll(window);
    expect(result.current.boundary).toEqual({ lineIndex: 1, offsetY: LINE_HEIGHT - 6 });

    position.scrolledBy = 10;
    fireEvent.scroll(window);
    expect(result.current.boundary).toEqual({ lineIndex: 1, offsetY: LINE_HEIGHT - 6 });
  });

  it("listens for scrolling only while a boundary is shown", () => {
    const added = vi.spyOn(window, "addEventListener");
    const removed = vi.spyOn(window, "removeEventListener");
    const scrollCalls = (spy: typeof added | typeof removed) =>
      spy.mock.calls.filter(([type]) => type === "scroll").length;
    const { result, moveTo } = setup();

    expect(scrollCalls(added)).toBe(0);
    moveTo(LINE_HEIGHT);
    expect(scrollCalls(added)).toBe(1);
    act(() => result.current.handleMouseLeave());
    expect(scrollCalls(removed)).toBe(1);

    vi.restoreAllMocks();
  });
});
