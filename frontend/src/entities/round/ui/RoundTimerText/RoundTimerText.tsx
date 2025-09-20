import { RoundDetails } from "entities/round";
import { formatDuration } from "../../lib/format";
import { useEffect, useState } from "react";
import styles from "./RoundTimerText.module.scss";

interface Props {
  round: RoundDetails;
}

export const RoundTimerText = ({ round }: Props) => {
  const [displaySeconds, setDisplaySeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!round) {
      setDisplaySeconds(null);
      return;
    }

    if (round.status === "active") {
      setDisplaySeconds(round.secondsUntilFinish ?? null);
      return;
    }

    if (round.status === "cooldown") {
      setDisplaySeconds(round.secondsUntilStart ?? null);
      return;
    }

    setDisplaySeconds(null);
  }, [round?.status, round?.secondsUntilFinish, round?.secondsUntilStart]);

  useEffect(() => {
    if (displaySeconds === null) {
      return;
    }

    if (displaySeconds === 0) {
      setDisplaySeconds(null);
      return;
    }

    const timer = window.setInterval(() => {
      setDisplaySeconds((previous) => {
        if (previous === null || previous === 0) {
          return previous;
        }
        return previous - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [displaySeconds]);

  if (round.status === "cooldown" && displaySeconds !== null) {
    return (
      <div className={styles.wrapper}>
        До начала раунда: {formatDuration(displaySeconds)}
      </div>
    );
  }

  if (round.status === "active" && displaySeconds !== null) {
    return (
      <div className={styles.wrapper}>
        Тапай по гусю!
        <br />
        До конца раунда осталось:
        <br />
        {formatDuration(displaySeconds)}
      </div>
    );
  }

  if (round.status === "finished") {
    return <div className={styles.wrapper}>Раунд закончен</div>;
  }

  return null;
};
