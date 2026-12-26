import { findNearestLineBoundary } from "./lineBoundary";

const lines = [
  { top: 0, bottom: 20 },
  { top: 20, bottom: 40 },
  { top: 44, bottom: 64 }
];

describe("findNearestLineBoundary", () => {
  it("returns the line below the nearest boundary", () => {
    expect(findNearestLineBoundary(18, lines)).toEqual({ lineIndex: 1, offsetY: 20 });
  });

  it("puts the boundary midway when there is a gap between lines", () => {
    expect(findNearestLineBoundary(45, lines)).toEqual({ lineIndex: 2, offsetY: 42 });
  });

  it("ignores boundaries 10px away or more", () => {
    expect(findNearestLineBoundary(10, lines)).toBeNull();
    expect(findNearestLineBoundary(11, lines)).toEqual({ lineIndex: 1, offsetY: 20 });
  });

  it("has no boundary with fewer than two lines", () => {
    expect(findNearestLineBoundary(0, [])).toBeNull();
    expect(findNearestLineBoundary(20, [lines[0]])).toBeNull();
  });
});
