import { useRound, useTapMutation } from "entities/round";

export const useTapGoose = (roundId?: string) => {
  const enabled = Boolean(roundId);
  const { mutateAsync: tap, isPending: isPendingTap } = useTapMutation(
    roundId!,
  );
  const { data: round, refetch } = useRound({
    roundId: roundId!,
    enabled: enabled,
  });

  const handleTapGoose = async () => {
    if (!roundId || round?.status !== "active" || isPendingTap) {
      return;
    }
    try {
      await tap();
    } catch (err) {
      refetch();
    }
  };

  return { handleTapGoose };
};
