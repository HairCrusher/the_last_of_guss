import { ParticipantScore } from "entities/round/model/types";
import { FC } from "react";
import styles from "./Leaderboard.module.scss";

interface Props {
  leaderboard: ParticipantScore[];
}

export const Leaderboard: FC<Props> = ({ leaderboard }) => {
  return (
    <div>
      <h3>Таблица лидеров</h3>
      {leaderboard.length === 0 ? (
        <div>Пока никто не заработал очков.</div>
      ) : (
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Игрок</th>
                <th>Очки</th>
                <th>Тапы</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((item) => (
                <tr key={item.userId}>
                  <td>{item.username}</td>
                  <td>{item.points}</td>
                  <td>{item.taps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
