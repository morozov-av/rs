import { KeyboardEvent } from "react";

/** Makes Enter and Space work a switch that isn't a native button. */
export const toggleOnKeyDown = (toggle: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggle();
  }
};
