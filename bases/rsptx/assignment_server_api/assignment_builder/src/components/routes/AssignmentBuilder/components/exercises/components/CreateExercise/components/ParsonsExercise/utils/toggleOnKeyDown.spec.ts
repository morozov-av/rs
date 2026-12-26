import { KeyboardEvent } from "react";

import { toggleOnKeyDown } from "./toggleOnKeyDown";

const press = (key: string) => {
  const toggle = vi.fn();
  const preventDefault = vi.fn();

  toggleOnKeyDown(toggle)({ key, preventDefault } as unknown as KeyboardEvent);
  return { toggle, preventDefault };
};

describe("toggleOnKeyDown", () => {
  it.each(["Enter", " "])("toggles on %j and keeps the page from scrolling", (key) => {
    const { toggle, preventDefault } = press(key);

    expect(toggle).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it.each(["Tab", "Escape", "a"])("leaves %j alone", (key) => {
    const { toggle, preventDefault } = press(key);

    expect(toggle).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
  });
});
