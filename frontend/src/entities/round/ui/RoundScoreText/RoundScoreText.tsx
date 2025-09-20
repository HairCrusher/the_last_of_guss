import { RoundDetails } from "entities/round";
import styles from "./RoundScoreText.module.scss";

interface Props {
  round: RoundDetails;
}

export const RoundScoreText = ({ round }: Props) => {
  return (
    <div className={styles.wrapper}>
      Мои очки: {round.myScore.points} (тапов: {round.myScore.taps})
    </div>
  );
};
