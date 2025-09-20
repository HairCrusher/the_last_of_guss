import { useQuery } from "@tanstack/react-query";
import { RoundSummary, RoundCard } from "entities/round";
import { useApi } from "shared/api";

import styles from "./RoundsListWidget.module.scss";

export const RoundsListWidget = () => {
  const { get } = useApi();

  const {
    data: rounds = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["rounds"],
    queryFn: () => get<RoundSummary[]>("/rounds"),
    refetchInterval: 1000,
  });

  if (isLoading) {
    return <div>Загружаем раунды...</div>;
  }
  if (error) {
    return (
      <div style={{ color: "#dc2626" }}>
        {error instanceof Error ? error.message : "Ошибка загрузки раундов"}
      </div>
    );
  }
  if (!isLoading && rounds.length === 0) {
    return <div>Ранов ещё нет — создайте первый раунд!</div>;
  }

  return (
    <div className={styles.wrapper}>
      {rounds.map((round) => (
        <RoundCard key={round.id} round={round} />
      ))}
    </div>
  );
};
