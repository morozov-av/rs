import { SyntheticEvent } from "react";

import { stopPropagation } from "./stopPropagation";

describe("stopPropagation", () => {
  it("stops the event without cancelling what it does by default", () => {
    const event = { stopPropagation: vi.fn(), preventDefault: vi.fn() };

    stopPropagation(event as unknown as SyntheticEvent);

    expect(event.stopPropagation).toHaveBeenCalledTimes(1);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });
});
