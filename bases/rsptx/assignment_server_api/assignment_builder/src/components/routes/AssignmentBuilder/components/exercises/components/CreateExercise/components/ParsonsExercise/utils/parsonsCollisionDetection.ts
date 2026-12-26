import { CollisionDetection, closestCenter, pointerWithin } from "@dnd-kit/core";

/**
 * A pointer drags over the block under it. Keyboard drags have no pointer, so
 * they go by the nearest block.
 */
export const parsonsCollisionDetection: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : closestCenter(args);
