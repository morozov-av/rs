import { renderHook } from "@testing-library/react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { BlockActionHandlers, useBlockActions } from "./useBlockActions";

const a: ParsonsBlock = { id: "a", content: "1\n2", indent: 0 };
const g1: ParsonsBlock = { id: "g1", content: "x", indent: 0, groupId: "g", isCorrect: true };
const g2: ParsonsBlock = { ...g1, id: "g2", isCorrect: false };
const blocks = [a, g1, g2];

const run = (act: (actions: BlockActionHandlers) => void) => {
  const onChange = vi.fn();
  const { result } = renderHook(() => useBlockActions(blocks, onChange));

  act(result.current);
  return onChange;
};

describe("useBlockActions", () => {
  beforeEach(() => {
    vi.spyOn(Date, "now").mockReturnValue(7);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each<[string, (actions: BlockActionHandlers) => void, Partial<ParsonsBlock>]>([
    ["content", (actions) => actions.onContentChange("a", "new"), { content: "new" }],
    ["pairing", (actions) => actions.onPairedChange("a", true), { pairedWithBlockAbove: true }],
    ["explanation", (actions) => actions.onExplanationChange("a", "why"), { explanation: "why" }],
    ["tag", (actions) => actions.onTagChange("a", "t"), { tag: "t" }],
    ["dependencies", (actions) => actions.onDependsChange("a", ["t"]), { depends: ["t"] }],
    ["position", (actions) => actions.onOrderChange("a", 3), { displayOrder: 3 }],
    [
      "distractor mark",
      (actions) => actions.onDistractorChange("a", true),
      { isDistractor: true, pairedWithBlockAbove: undefined }
    ]
  ])("changes a block's %s", (_name, act, changes) => {
    expect(run(act)).toHaveBeenCalledExactlyOnceWith([{ ...a, ...changes }, g1, g2]);
  });

  it("adds a block", () => {
    expect(run((actions) => actions.onAdd())).toHaveBeenCalledExactlyOnceWith([
      ...blocks,
      { id: "block-7", content: "", indent: 0 }
    ]);
  });

  it("removes a block", () => {
    expect(run((actions) => actions.onRemove("a"))).toHaveBeenCalledExactlyOnceWith([g1, g2]);
  });

  it("adds an alternative in a new group", () => {
    const group = { groupId: "group-7" };

    expect(run((actions) => actions.onAddAlternative("a"))).toHaveBeenCalledExactlyOnceWith([
      { ...a, ...group, isCorrect: true },
      { ...a, ...group, id: "block-7", isCorrect: false },
      g1,
      g2
    ]);
  });

  it("splits a block", () => {
    expect(run((actions) => actions.onSplitBlock("a", 1))).toHaveBeenCalledExactlyOnceWith([
      { ...a, content: "1" },
      { id: "block-7", content: "2", indent: 0, isCorrect: false },
      g1,
      g2
    ]);
  });

  it("marks another block of a group correct", () => {
    expect(run((actions) => actions.onCorrectChange("g2", true))).toHaveBeenCalledExactlyOnceWith([
      a,
      { ...g1, isCorrect: false },
      { ...g2, isCorrect: true }
    ]);
  });

  it("doesn't leave a group without a correct block", () => {
    expect(run((actions) => actions.onCorrectChange("g1", false))).not.toHaveBeenCalled();
  });

  it("reports nothing when nothing changes", () => {
    expect(run((actions) => actions.onSplitBlock("a", 0))).not.toHaveBeenCalled();
  });
});
