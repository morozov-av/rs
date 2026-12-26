import { getBlockControls } from "./getBlockControls";

type Options = Parameters<typeof getBlockControls>[0];

const canDoAll: Options["can"] = {
  changeDistractor: true,
  changePaired: true,
  changeTag: true,
  changeDepends: true,
  changeOrder: true,
  changeExplanation: true,
  addAlternative: true
};

const controlsFor = (overrides: Partial<Options> = {}) =>
  getBlockControls({
    block: { id: "b1", content: "", indent: 0 },
    blockIndex: 1,
    mode: "enhanced",
    grader: "dag",
    orderMode: "custom",
    hasAlternatives: false,
    isFirstInLine: false,
    can: canDoAll,
    ...overrides
  });

const distractor = { id: "b1", content: "", indent: 0, isDistractor: true };

describe("getBlockControls", () => {
  it("puts every control in the menu in enhanced mode", () => {
    expect(controlsFor()).toEqual({
      placement: "menu",
      distractor: true,
      paired: true,
      tag: true,
      depends: true,
      order: true,
      explanation: true,
      alternative: true
    });
  });

  it("leaves DAG and order settings out of simple mode", () => {
    expect(controlsFor({ mode: "simple", block: distractor })).toMatchObject({
      placement: "inline",
      distractor: true,
      paired: true,
      tag: false,
      depends: false,
      order: false
    });
  });

  it("offers pairing in simple mode only on a distractor", () => {
    expect(controlsFor({ mode: "simple" }).paired).toBe(false);
    expect(controlsFor({ mode: "simple", block: distractor }).paired).toBe(true);
  });

  it("never offers pairing on the first block", () => {
    expect(controlsFor({ blockIndex: 0 }).paired).toBe(false);
  });

  it("has DAG settings only with the DAG grader and not on distractors", () => {
    expect(controlsFor({ grader: "line" })).toMatchObject({ tag: false, depends: false });
    expect(controlsFor({ block: distractor })).toMatchObject({ tag: false, depends: false });
  });

  it("gives a line's controls to its first alternative", () => {
    expect(controlsFor({ hasAlternatives: true, isFirstInLine: true }).placement).toBe("menu");
    expect(controlsFor({ hasAlternatives: true }).placement).toBe("none");
  });

  it("shows only what the parent allows", () => {
    expect(controlsFor({ can: { ...canDoAll, addAlternative: false } }).alternative).toBe(false);
  });
});
