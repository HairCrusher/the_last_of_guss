import { RoundDetails } from "entities/round/model/types";
import { FC } from "react";
import styles from "./WinnerBlock.module.scss";

interface Props {
  round: RoundDetails;
}

export const WinnerBlock: FC<Props> = ({ round }) => {
  if (!round.winner || round.status !== "finished") {
    return null;
  }

  const { winner } = round;

  return (
    <div className={styles.wrapper}>
      <strong>Победитель:</strong> {winner.username} — {winner.points} очков (
      {winner.taps} тапов)
    </div>
  );
};
