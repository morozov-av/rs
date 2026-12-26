import { FC } from "react";

import { ParsonsBlock } from "@/utils/preview/parsonsPreview";

import { countBlocks } from "../../utils/blockSelectors";
import styles from "../ParsonsExercise.module.css";

interface StatProps {
  count: number;
  noun: string;
  dotClassName?: string;
}

const Stat: FC<StatProps> = ({ count, noun, dotClassName }) => (
  <div className={styles.statItem}>
    {dotClassName && <span className={`${styles.statDot} ${dotClassName}`} />}
    <span className={styles.statCount}>{count}</span>
    <span className={styles.statLabel}>{count === 1 ? noun : `${noun}s`}</span>
  </div>
);

/** Counts the blocks by kind. Distractors and groups show once there are any. */
export const BlocksStatsBar: FC<{ blocks: ParsonsBlock[] }> = ({ blocks }) => {
  const { total, solutions, distractors, groups } = countBlocks(blocks);

  return (
    <div className={styles.statsBar} data-tour="stats-bar">
      <Stat count={total} noun="block" />
      <div className={styles.statDivider} />
      <Stat count={solutions} noun="solution" dotClassName={styles.statDotSolution} />
      {distractors > 0 && (
        <>
          <div className={styles.statDivider} />
          <Stat count={distractors} noun="distractor" dotClassName={styles.statDotDistractor} />
        </>
      )}
      {groups > 0 && (
        <>
          <div className={styles.statDivider} />
          <Stat count={groups} noun="group" dotClassName={styles.statDotGroup} />
        </>
      )}
    </div>
  );
};
