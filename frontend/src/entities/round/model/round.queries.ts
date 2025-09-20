import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useApi } from "shared/api";
import { RoundDetails, TapResult } from "./types";

interface RoundQueryProps {
  roundId: string;
  enabled: boolean;
}

export const useRound = ({ roundId, enabled }: RoundQueryProps) => {
  const { get } = useApi();
  return useQuery({
    queryKey: ["round", roundId],
    queryFn: () => get<RoundDetails>(`/rounds/${roundId}`),
    enabled,
    refetchInterval: (data) => {
      const round = data?.state?.data;
      if (!round) {
        return false;
      }

      if (round.status === "cooldown" && round.secondsUntilStart) {
        return round.secondsUntilStart * 1000;
      }

      if (round.status === "active" && round.secondsUntilFinish) {
        return round.secondsUntilFinish * 1000;
      }

      return false;
    },
  });
};

export const useTapMutation = (roundId: string) => {
  const { post } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => post<TapResult>(`/rounds/${roundId}/tap`, {}),
    onSuccess: (result) => {
      queryClient.setQueryData<RoundDetails>(["round", roundId], (current) => {
        if (!current) {
          return current;
        }

        const isIgnored = result.awardedPoints === 0;
        const nextMyScore = isIgnored
          ? current.myScore
          : {
              ...current.myScore,
              points: result.points,
              taps: result.taps,
            };

        let nextLeaderboard = current.leaderboard;

        if (!isIgnored) {
          const withoutCurrent = current.leaderboard.filter(
            (item) => item.userId !== current.myScore.userId,
          );
          const updatedEntry = {
            userId: current.myScore.userId,
            username: current.myScore.username,
            points: result.points,
            taps: result.taps,
          };
          nextLeaderboard = [...withoutCurrent, updatedEntry].sort((a, b) => {
            if (b.points !== a.points) {
              return b.points - a.points;
            }
            if (b.taps !== a.taps) {
              return b.taps - a.taps;
            }
            return a.username.localeCompare(b.username);
          });
        }

        const nextState: RoundDetails = {
          ...current,
          myScore: nextMyScore,
          totalPoints: isIgnored
            ? current.totalPoints
            : current.totalPoints + result.awardedPoints,
          totalTaps: isIgnored ? current.totalTaps : current.totalTaps + 1,
          leaderboard: nextLeaderboard,
        };

        return nextState;
      });
    },
  });
};
