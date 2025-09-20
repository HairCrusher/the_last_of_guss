import type { FC } from "react";
import { Link } from "react-router-dom";
import { RoundSummary } from "../../model/types";
import { formatDateTime, formatDuration } from "../../lib/format";

import styles from "./RoundCard.module.scss";
import { RoundStatusBadge } from "../RoundStatus";

interface Props {
  round: RoundSummary;
}

export const RoundCard: FC<Props> = ({ round }) => {
  return (
    <Link to={`/rounds/${round.id}`} className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>Round ID: {round.id}</div>
        <RoundStatusBadge status={round.status} />
      </div>
      <div className={styles.content}>
        <span>Старт: {formatDateTime(round.startAt)}</span>
        <span>Финиш: {formatDateTime(round.endAt)}</span>
        {round.status === "cooldown" && round.secondsUntilStart !== null && (
          <span>До начала: {formatDuration(round.secondsUntilStart)}</span>
        )}
        {round.status === "active" && round.secondsUntilFinish !== null && (
          <span>До конца: {formatDuration(round.secondsUntilFinish)}</span>
        )}
      </div>
    </Link>
  );
};
