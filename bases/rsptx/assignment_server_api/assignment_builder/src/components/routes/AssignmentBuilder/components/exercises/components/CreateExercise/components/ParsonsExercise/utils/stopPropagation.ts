import { SyntheticEvent } from "react";

/** Keeps a press inside a block's controls from reaching the block around them. */
export const stopPropagation = (e: SyntheticEvent) => e.stopPropagation();
