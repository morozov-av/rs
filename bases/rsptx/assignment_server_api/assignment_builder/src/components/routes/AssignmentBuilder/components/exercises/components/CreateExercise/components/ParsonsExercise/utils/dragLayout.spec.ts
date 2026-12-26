import { measureLine } from "./dragLayout";

const addElement = (dataset: Record<string, string>, width: number) => {
  const element = document.createElement("div");

  Object.assign(element.dataset, dataset);
  element.getBoundingClientRect = () => ({ width }) as DOMRect;
  document.body.append(element);
};

const block = (id: string, groupId?: string) => ({ id, content: id, indent: 0, groupId });

describe("measureLine", () => {
  afterEach(() => document.body.replaceChildren());

  it("measures a block that stands alone", () => {
    addElement({ id: "a" }, 320);

    expect(measureLine([block("a")])).toEqual({ blockWidths: { a: 320 }, lineWidth: undefined });
  });

  it("measures a group and each block in it", () => {
    addElement({ groupId: "g" }, 640);
    addElement({ id: "g1" }, 300);
    addElement({ id: "g2" }, 310);

    expect(measureLine([block("g1", "g"), block("g2", "g")])).toEqual({
      blockWidths: { g1: 300, g2: 310 },
      lineWidth: 640
    });
  });

  it("leaves out what is not on the page", () => {
    expect(measureLine([block("g1", "g")])).toEqual({ blockWidths: {}, lineWidth: undefined });
  });
});
