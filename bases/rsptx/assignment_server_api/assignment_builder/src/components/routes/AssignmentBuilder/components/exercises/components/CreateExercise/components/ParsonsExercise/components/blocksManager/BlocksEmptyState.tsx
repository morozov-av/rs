import { Button } from "@mantine/core";
import { FC } from "react";

import { Icon } from "@/components/ui/Icon";

import styles from "../ParsonsExercise.module.css";

export const BlocksEmptyState: FC<{ onAdd: () => void }> = ({ onAdd }) => (
  <div className={styles.emptyState}>
    <div className={styles.emptyStateIcon}>
      <Icon name="code" />
    </div>
    <p className={styles.emptyStateTitle}>No code blocks yet</p>
    <p className={styles.emptyStateDesc}>Add your first code block to get started.</p>
    <Button
      leftSection={<Icon name="plus" size={14} />}
      className={styles.emptyStateBtn}
      onClick={onAdd}
      variant="outline"
      size="xs"
      data-tour="add-block-btn"
    >
      Add your first block
    </Button>
  </div>
);
