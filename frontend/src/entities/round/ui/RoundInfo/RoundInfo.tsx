import { formatDateTime, RoundDetails } from "entities/round";
import { FC } from "react";

import styles from "./RoundInfo.module.scss";

interface Props {
  round: RoundDetails;
}

export const RoundInfo: FC<Props> = ({ round }) => {
  return (
    <div className={styles.wrapper}>
      <div>
        <div className={styles.itemLabel}>Старт</div>
        <div>{formatDateTime(round.startAt)}</div>
      </div>
      <div>
        <div className={styles.itemLabel}>Финиш</div>
        <div>{formatDateTime(round.endAt)}</div>
      </div>
      <div>
        <div className={styles.itemLabel}>Всего очков</div>
        <div>{round.totalPoints}</div>
      </div>
      <div>
        <div className={styles.itemLabel}>Всего тапов</div>
        <div>{round.totalTaps}</div>
      </div>
    </div>
  );
};
