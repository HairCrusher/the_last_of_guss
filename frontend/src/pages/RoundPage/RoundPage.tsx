import { useNavigate, useParams } from "react-router-dom";
import {
  GooseArea,
  Leaderboard,
  RoundInfo,
  RoundTimerText,
  WinnerBlock,
  RoundStatusBadge,
  useRound,
  RoundScoreText,
} from "entities/round";
import { SecondaryButton } from "shared/ui/SecondaryButton";

import styles from "./RoundPage.module.scss";
import { PrimaryButton } from "shared/ui/PrimaryButton";
import { useTapGoose } from "features/tap-goose";

export const RoundPage = () => {
  const { roundId } = useParams<{ roundId: string }>();
  const navigate = useNavigate();

  const enabled = Boolean(roundId);

  const {
    data: round,
    isLoading,
    error,
  } = useRound({ roundId: roundId!, enabled });

  const { handleTapGoose } = useTapGoose(roundId);

  if (!enabled) {
    return <div>Некорректный идентификатор раунда</div>;
  }

  if (isLoading) {
    return <div>Загружаем информацию о раунде...</div>;
  }

  if (error) {
    return (
      <div>
        <p style={{ color: "#dc2626" }}>
          {error instanceof Error ? error.message : "Ошибка загрузки раунда"}
        </p>
        <PrimaryButton onClick={() => navigate("/rounds")}>
          Вернуться к списку
        </PrimaryButton>
      </div>
    );
  }

  if (!round) {
    return <div>Раунд не найден</div>;
  }

  return (
    <div className={styles.wrapper}>
      <div>
        <SecondaryButton reversed onClick={() => navigate("/rounds")}>
          ← Назад к списку
        </SecondaryButton>
      </div>
      <div className={styles.headerWrapper}>
        <h2>Раунд {round.id}</h2>
        <RoundStatusBadge status={round.status} />
      </div>
      <RoundInfo round={round} />
      <WinnerBlock round={round} />
      <GooseArea
        active={round.status === "active"}
        onGooseClick={handleTapGoose}
        bottomSlot={
          <>
            <RoundTimerText round={round} />
            <RoundScoreText round={round} />
          </>
        }
      />
      <Leaderboard leaderboard={round.leaderboard} />
    </div>
  );
};
