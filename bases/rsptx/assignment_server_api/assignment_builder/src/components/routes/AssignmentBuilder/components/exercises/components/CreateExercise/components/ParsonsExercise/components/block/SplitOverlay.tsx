import { ActionIcon } from "@mantine/core";
import { FC } from "react";

import { Icon } from "@/components/ui/Icon";

import { LineBoundary } from "../../utils/lineBoundary";

interface SplitOverlayProps {
  boundary: LineBoundary;
  onSplit: (lineIndex: number) => void;
}

export const SplitOverlay: FC<SplitOverlayProps> = ({ boundary, onSplit }) => (
  <div className="line-divider" style={{ top: `${boundary.offsetY}px`, pointerEvents: "none" }}>
    <div className="split-button-container" style={{ right: "0px" }}>
      <ActionIcon
        radius="xl"
        size="sm"
        onClick={() => onSplit(boundary.lineIndex)}
        className="split-button"
        aria-label="Split block"
      >
        <Icon name="plus" size={14} />
      </ActionIcon>
    </div>
  </div>
);
